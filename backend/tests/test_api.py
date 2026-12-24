"""Who can do what, checked against the running API."""
import io
import uuid

import pytest
import requests

from conftest import BASE

PNG = (b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89"
       b"\x00\x00\x00\rIDATx\x9cc\xf8\xcf\xc0\xf0\x1f\x00\x05\x00\x01\xff\x89\x99=\x1d\x00\x00\x00\x00IEND\xaeB`\x82")
ADMIN_ROUTES = [("get", "/admin/offers"), ("get", "/admin/subscribers"), ("get", "/users"),
                ("post", "/admin/products"), ("put", "/admin/products/p1"), ("delete", "/admin/products/p1"),
                ("post", "/admin/upload"), ("patch", "/users/someone/role")]


def piece(**over):
    return {"title": "Test Teak Door", "category": "Doors & Architectural", "price": 1000, "images": [], **over}


@pytest.fixture(scope="module")
def photo(admin):
    r = requests.post(f"{BASE}/admin/upload", headers=admin["headers"], files={"file": ("door.png", io.BytesIO(PNG), "image/png")})
    assert r.status_code == 201, r.text
    return r.json()["storage_path"]


# ---------- public ----------

def test_catalog_is_public_and_hides_internal_fields():
    data = requests.get(f"{BASE}/products").json()
    assert data["total"] >= 1 and data["items"]
    assert all("is_deleted" not in p and "_id" not in p for p in data["items"])


def test_search_and_filters():
    assert all("marble" in p["title"].lower() for p in requests.get(f"{BASE}/products", params={"q": "MARBLE"}).json()["items"])
    assert requests.get(f"{BASE}/products", params={"q": ".*"}).json()["total"] == 0  # the text is matched literally
    assert all(p["sale_price"] for p in requests.get(f"{BASE}/products", params={"sale": "true"}).json()["items"])
    assert [p["id"] for p in requests.get(f"{BASE}/products", params={"ids": "p1,nope"}).json()["items"]] == ["p1"]
    assert requests.get(f"{BASE}/products/no-such-piece").status_code == 404


def test_offer_validation_and_storage(admin):
    good = {"product_id": "p1", "amount": 4000, "name": "Jane Buyer", "email": "Jane@Example.com", "phone": "+1 202 555 0143"}
    assert requests.post(f"{BASE}/offers", json={**good, "amount": 999999}).status_code == 422  # above the ask
    assert requests.post(f"{BASE}/offers", json={**good, "phone": "abc"}).status_code == 422
    assert requests.post(f"{BASE}/offers", json={**good, "email": "nope"}).status_code == 422
    assert requests.post(f"{BASE}/offers", json={**good, "product_id": "missing"}).status_code == 404
    assert requests.post(f"{BASE}/offers", json={k: v for k, v in good.items() if k != "phone"}).status_code == 422
    assert requests.post(f"{BASE}/offers", json=good).status_code == 201
    newest = requests.get(f"{BASE}/admin/offers", headers=admin["headers"]).json()["items"][0]
    assert (newest["email"], newest["amount"], newest["ask_price"], newest["phone"]) == ("jane@example.com", 4000, 4850, "+1 202 555 0143")


def test_newsletter_signup_is_saved_once(admin):
    email = f"reader-{uuid.uuid4().hex[:8]}@example.com"
    for _ in range(2):
        assert requests.post(f"{BASE}/subscribers", json={"email": email.upper(), "role": "Interior Designer"}).status_code == 201
    assert requests.post(f"{BASE}/subscribers", json={"email": "bad", "role": "Collector"}).status_code == 422
    assert requests.post(f"{BASE}/subscribers", json={"email": email, "role": "Hacker"}).status_code == 422
    rows = [s for s in requests.get(f"{BASE}/admin/subscribers", headers=admin["headers"], params={"limit": 100}).json()["items"] if s["email"] == email]
    assert len(rows) == 1 and rows[0]["role"] == "Interior Designer"


# ---------- access ----------

@pytest.mark.parametrize("method,path", ADMIN_ROUTES)
def test_owner_routes_need_sign_in_and_owner_role(method, path, member):
    assert requests.request(method, BASE + path).status_code == 401
    assert requests.request(method, BASE + path, headers=member["headers"], json={}).status_code == 403


def test_me_reports_role_from_database(admin, member, mongo):
    assert requests.get(f"{BASE}/me").status_code == 401
    assert requests.get(f"{BASE}/me", headers=admin["headers"]).json()["role"] == "admin"
    assert requests.get(f"{BASE}/me", headers=member["headers"]).json()["role"] == "member"
    mongo.users.update_one({"user_id": admin["id"]}, {"$set": {"role": "member"}})  # demoted mid-session
    try:
        assert requests.get(f"{BASE}/admin/offers", headers=admin["headers"]).status_code == 403
    finally:
        mongo.users.update_one({"user_id": admin["id"]}, {"$set": {"role": "admin"}})


def test_role_changes(admin, member, mongo):
    url = f"{BASE}/users/{member['id']}/role"
    assert requests.patch(url, headers=admin["headers"], json={"role": "superuser"}).status_code == 403
    assert requests.patch(url, headers=admin["headers"], json={"role": "admin"}).status_code == 200
    assert requests.patch(url, headers=admin["headers"], json={"role": "member"}).status_code == 200
    others = list(mongo.users.find({"role": "admin", "user_id": {"$ne": admin["id"]}}))
    mongo.users.update_many({"role": "admin", "user_id": {"$ne": admin["id"]}}, {"$set": {"role": "member"}})
    try:  # the last owner cannot be demoted
        assert requests.patch(f"{BASE}/users/{admin['id']}/role", headers=admin["headers"], json={"role": "member"}).status_code == 409
    finally:
        for o in others:
            mongo.users.update_one({"user_id": o["user_id"]}, {"$set": {"role": "admin"}})
    mongo.users.insert_one({"user_id": "user_other_env", "role": "admin", "env": "other"})
    try:  # people from another environment are not listed and cannot be changed
        listed = requests.get(f"{BASE}/users", headers=admin["headers"]).json()
        assert "user_other_env" not in [u["user_id"] for u in listed["users"]] and listed["roles"] == ["admin", "member"]
        assert requests.patch(f"{BASE}/users/user_other_env/role", headers=admin["headers"], json={"role": "member"}).status_code == 404
    finally:
        mongo.users.delete_one({"user_id": "user_other_env"})


# ---------- owner: catalog and photos ----------

def test_upload_rejects_non_images(admin):
    r = requests.post(f"{BASE}/admin/upload", headers=admin["headers"], files={"file": ("x.png", io.BytesIO(b"not an image"), "image/png")})
    assert r.status_code == 415
    r = requests.post(f"{BASE}/admin/upload", headers=admin["headers"], files={"file": ("x.exe", io.BytesIO(PNG), "image/png")})
    assert r.status_code == 415


def test_photo_is_public_and_unknown_paths_are_not(photo):
    r = requests.get(f"{BASE}/files/{photo}")
    assert r.status_code == 200 and r.content == PNG and r.headers["content-type"] == "image/png"
    # The preview gateway rewrites caching headers, so read what the backend itself sends.
    assert "immutable" in requests.get(f"http://localhost:8001/api/files/{photo}").headers["cache-control"]
    assert requests.get(f"{BASE}/files/palace-vintage-crafts/products/unknown.png").status_code == 404


def test_piece_lifecycle(admin, photo, mongo):
    h = admin["headers"]
    assert requests.post(f"{BASE}/admin/products", headers=h, json=piece(images=["https://evil.example/x.jpg"])).status_code == 422
    assert requests.post(f"{BASE}/admin/products", headers=h, json=piece(images=[photo], category="Nope")).status_code == 422
    assert requests.post(f"{BASE}/admin/products", headers=h, json=piece(images=[photo], sale_price=2000)).status_code == 422
    assert requests.post(f"{BASE}/admin/products", headers=h, json=piece(images=[])).status_code == 422

    before = mongo.products.find_one({"featured": True})
    body = piece(images=[photo], featured=True, sale_price=800, sale_ends_at="2020-01-01T00:00:00Z", id="hacked", is_deleted=True, slug="hacked")
    made = requests.post(f"{BASE}/admin/products", headers=h, json=body)
    assert made.status_code == 201, made.text
    p = made.json()
    try:
        assert p["id"] != "hacked" and p["slug"].startswith("test-teak-door-") and p["is_sample"] is False
        shown = requests.get(f"{BASE}/products/{p['slug']}").json()
        assert shown["sale_price"] is None  # the sale already ended
        assert [x["id"] for x in requests.get(f"{BASE}/products", params={"featured": "true"}).json()["items"]] == [p["id"]]
        assert p["id"] not in [x["id"] for x in requests.get(f"{BASE}/products", params={"sale": "true", "limit": 60}).json()["items"]]

        edited = requests.put(f"{BASE}/admin/products/{p['id']}", headers=h, json=piece(images=[photo], title="Carved Teak Door", price=1500, sale_price=1200, dimensions=" 210 x 120 cm ", material="Teak", condition="Good"))
        assert edited.status_code == 200 and edited.json()["title"] == "Carved Teak Door" and edited.json()["slug"] == p["slug"]
        assert (edited.json()["dimensions"], edited.json()["material"], edited.json()["condition"]) == ("210 x 120 cm", "Teak", "Good")
        assert requests.put(f"{BASE}/admin/products/{p['id']}", headers=h, json=piece(images=[photo], material="x" * 121)).status_code == 422
        assert requests.post(f"{BASE}/offers", json={"product_id": p["id"], "amount": 1300, "name": "A", "email": "a@example.com", "phone": "2025550143"}).status_code == 422
        assert requests.post(f"{BASE}/offers", json={"product_id": p["id"], "amount": 1100, "name": "A", "email": "a@example.com", "phone": "2025550143"}).status_code == 201
        sold = requests.put(f"{BASE}/admin/products/{p['id']}", headers=h, json=piece(images=[photo], price=1500, sale_price=1200, sold=True))
        assert sold.status_code == 200 and sold.json()["sold"] is True
        assert requests.get(f"{BASE}/products/{p['slug']}").json()["sold"] is True  # still listed
        assert p["id"] not in [x["id"] for x in requests.get(f"{BASE}/products", params={"sale": "true", "limit": 60}).json()["items"]]
        assert requests.post(f"{BASE}/offers", json={"product_id": p["id"], "amount": 1100, "name": "A", "email": "a@example.com", "phone": "2025550143"}).status_code == 409
    finally:
        assert requests.delete(f"{BASE}/admin/products/{p['id']}", headers=h).status_code == 204
        if before:
            mongo.products.update_one({"id": before["id"]}, {"$set": {"featured": True}})
    assert requests.get(f"{BASE}/products/{p['slug']}").status_code == 404
    assert requests.delete(f"{BASE}/admin/products/{p['id']}", headers=h).status_code == 404
    assert requests.put(f"{BASE}/admin/products/{p['id']}", headers=h, json=piece(images=[photo])).status_code == 404
