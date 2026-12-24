"""Signed-in test users on the preview Clerk instance (development only). Never prints a key."""
import json
import os
import urllib.parse
import urllib.request
from pathlib import Path

import pytest
from dotenv import dotenv_values
from pymongo import MongoClient

ROOT = Path(__file__).resolve().parents[2]
BACKEND_ENV = dotenv_values(ROOT / "backend" / ".env")
BASE = dotenv_values(ROOT / "frontend" / ".env")["REACT_APP_BACKEND_URL"].rstrip("/") + "/api"


def _secret(name="CLERK_SECRET_KEY"):
    value = os.environ.get(name) or BACKEND_ENV.get(name)
    if not value:
        raise SystemExit(name + " is not set: clerk_init has not reached the preview")
    return value


def bapi(path, body=None):
    req = urllib.request.Request(
        "https://api.clerk.com/v1" + path, None if body is None else json.dumps(body).encode(),
        headers={"Authorization": "Bearer " + _secret(), "Content-Type": "application/json", "User-Agent": "emergent-test"})
    return json.load(urllib.request.urlopen(req))


def test_user(name):
    email = f"{name}+clerk_test@example.com"
    found = bapi("/users?" + urllib.parse.urlencode({"email_address": email}))
    return found[0] if found else bapi("/users", {"email_address": [email], "password": "Test-pass-12345!", "skip_password_checks": True})


def token_for(user):
    session = bapi("/sessions", {"user_id": user["id"]})
    return bapi(f"/sessions/{session['id']}/tokens", {"expires_in_seconds": 600})["jwt"]


@pytest.fixture(scope="session")
def mongo():
    return MongoClient(BACKEND_ENV["MONGO_URL"])[BACKEND_ENV["DB_NAME"]]


def _signed_in(mongo, name, role):
    user = test_user(name)
    mongo.users.update_one({"user_id": user["id"]},
                           {"$set": {"role": role, "env": "preview", "email": f"{name}+clerk_test@example.com"}}, upsert=True)
    return {"id": user["id"], "headers": {"Authorization": "Bearer " + token_for(user)}}


@pytest.fixture(scope="session")
def admin(mongo):
    return _signed_in(mongo, "admin", "admin")


@pytest.fixture(scope="session")
def member(mongo):
    return _signed_in(mongo, "member", "member")


@pytest.fixture(scope="session", autouse=True)
def remove_test_records(mongo):
    """Offers, signups and photos made by the tests do not stay in the owner's lists."""
    yield
    mongo.offers.delete_many({"email": {"$regex": "@example\\.com$"}})
    mongo.subscribers.delete_many({"email": {"$regex": "@example\\.com$"}})
    mongo.files.update_many({"original_filename": "door.png"}, {"$set": {"is_deleted": True}})
