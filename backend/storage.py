import hashlib
import logging
import mimetypes
import os
import re
from pathlib import Path

import requests

# `or`, not a default= argument: the platform sets this to "" when it has no value.
STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"
APP_NAME = "palace-vintage-crafts"
STORAGE_BACKEND = (os.environ.get("STORAGE_BACKEND") or ("emergent" if os.environ.get("EMERGENT_STORAGE_KEY") else "local")).strip().lower()
LOCAL_STORAGE_DIR = Path(os.environ.get("LOCAL_STORAGE_DIR") or Path(__file__).parent / "uploads")
logger = logging.getLogger(__name__)

if STORAGE_BACKEND not in {"emergent", "local"}:
    raise RuntimeError("STORAGE_BACKEND must be 'emergent' or 'local'")

if STORAGE_BACKEND == "local" and not os.environ.get("STORAGE_BACKEND"):
    logger.info("EMERGENT_STORAGE_KEY is not set; using local photo storage at %s", LOCAL_STORAGE_DIR)


def storage_key() -> str:
    key = os.environ.get("EMERGENT_STORAGE_KEY")
    if not key:  # storage_init has not run for this app
        raise RuntimeError("EMERGENT_STORAGE_KEY is not set")
    return key


def _local_object_path(path: str) -> Path:
    parts = path.split("/")
    if (
        "\\" in path
        or not parts
        or parts[0] != APP_NAME
        or any(part in {"", ".", ".."} or not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]*", part) for part in parts)
    ):
        raise RuntimeError("Invalid local storage path")

    root = LOCAL_STORAGE_DIR.resolve()
    target = root.joinpath(*parts).resolve()
    try:
        target.relative_to(root)
    except ValueError as exc:
        raise RuntimeError("Invalid local storage path") from exc
    return target


def put_object(path: str, data: bytes, content_type: str) -> dict:
    """Upload (overwrites silently if path exists). Returns {"path", "size", "etag"}."""
    if STORAGE_BACKEND == "local":
        target = _local_object_path(path)
        try:
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
        except OSError as exc:
            raise RuntimeError("Local photo storage write failed") from exc
        return {"path": path, "size": len(data), "etag": hashlib.sha256(data).hexdigest()}

    resp = requests.put(f"{STORAGE_URL}/objects/{path}",
                        headers={"X-Storage-Key": storage_key(), "Content-Type": content_type},
                        data=data, timeout=120)
    resp.raise_for_status()
    return resp.json()


def get_object(path: str) -> tuple[bytes, str]:
    """Download. Returns (content_bytes, content_type)."""
    if STORAGE_BACKEND == "local":
        target = _local_object_path(path)
        try:
            data = target.read_bytes()
        except OSError as exc:
            raise RuntimeError("Local photo storage read failed") from exc
        return data, mimetypes.guess_type(target.name)[0] or "application/octet-stream"

    resp = requests.get(f"{STORAGE_URL}/objects/{path}",
                        headers={"X-Storage-Key": storage_key()}, timeout=60)
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")
