import pytest

import storage


def test_local_storage_round_trip(tmp_path, monkeypatch):
    monkeypatch.setattr(storage, "STORAGE_BACKEND", "local")
    monkeypatch.setattr(storage, "LOCAL_STORAGE_DIR", tmp_path)
    path = f"{storage.APP_NAME}/products/test.png"
    content = b"local photo bytes"

    result = storage.put_object(path, content, "image/png")

    assert result["path"] == path
    assert result["size"] == len(content)
    assert storage.get_object(path) == (content, "image/png")


def test_local_storage_rejects_paths_outside_app_root(tmp_path, monkeypatch):
    monkeypatch.setattr(storage, "STORAGE_BACKEND", "local")
    monkeypatch.setattr(storage, "LOCAL_STORAGE_DIR", tmp_path)

    with pytest.raises(RuntimeError, match="Invalid local storage path"):
        storage.put_object("../outside.png", b"photo", "image/png")
