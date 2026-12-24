"""Catalog, offers, newsletter signups and product photos.
Public: browse pieces, read photos, send an offer, join the list. Owner (admin) only: everything under /admin."""

import logging
import os
import re
import uuid
from datetime import datetime, timedelta, timezone
from typing import Literal, Optional
from urllib.parse import quote
from xml.sax.saxutils import escape as xml_escape

import requests
from fastapi import APIRouter, BackgroundTasks, Depends, File, HTTPException, Query, Response, UploadFile
from pymongo.errors import BulkWriteError
from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator
from starlette.concurrency import run_in_threadpool

from authz import require_admin
from db import db
from emailer import send_offer_alert, send_offer_confirmation
from seed import sample_products
from storage import APP_NAME, get_object, put_object

router = APIRouter(prefix="/api")
logger = logging.getLogger(__name__)

CATEGORIES = ["Furniture", "Doors & Architectural", "Lighting", "Decor & Objects", "Jewelry & Watches", "Fine Art", "Fashion"]
SUBSCRIBER_ROLES = ["Collector", "Interior Designer"]
MAX_IMAGE_BYTES = 8 * 1024 * 1024
IMAGE_TYPES = {"jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png", "webp": "image/webp"}
PUBLIC_FIELDS = {"_id": 0, "is_deleted": 0}


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def make_slug(title: str, pid: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")[:70] or "piece"
    return f"{base}-{pid[:8]}"


def present(doc: dict) -> dict:
    """A piece as visitors see it: an expired sale no longer applies."""
    if doc.get("sale_ends_at") and doc["sale_ends_at"] <= now_iso():
        doc["sale_price"], doc["sale_ends_at"] = None, None
    doc["sold"] = bool(doc.get("sold"))
    return doc


def on_sale_filter() -> dict:
    return {"sale_price": {"$ne": None}, "sold": {"$ne": True}, "$or": [{"sale_ends_at": None}, {"sale_ends_at": {"$gt": now_iso()}}]}


async def seed_catalog() -> None:
    """Sample pieces go in once; the marker is written last so a failed start retries."""
    if await db.meta.find_one({"key": "catalog_seeded"}):
        return
    docs = sample_products()
    for d in docs:
        d["slug"] = make_slug(d["title"], d["id"])
    try:
        await db.products.insert_many(docs, ordered=False)
    except BulkWriteError:  # some were already inserted by an interrupted start
        pass
    await db.meta.insert_one({"key": "catalog_seeded", "at": now_iso()})


# ---------- public: catalog ----------

@router.get("/categories")
async def categories():
    return CATEGORIES


@router.get("/products")
async def list_products(
    q: str = Query("", max_length=80),
    category: str = Query("", max_length=60),
    sale: bool = False,
    featured: bool = False,
    ids: str = Query("", max_length=2000),
    limit: int = Query(24, ge=1, le=60),
    skip: int = Query(0, ge=0),
):
    query: dict = {"is_deleted": False}
    if category:
        query["category"] = category
    if sale:
        query.update(on_sale_filter())
    if featured:
        query["featured"] = True
    if ids:
        query["id"] = {"$in": [i for i in ids.split(",") if i][:60]}
    if q.strip():
        rx = {"$regex": re.escape(q.strip()), "$options": "i"}
        query["$and"] = [{"$or": [{"title": rx}, {"category": rx}, {"origin": rx}, {"dealer": rx}, {"description": rx}]}]
    total = await db.products.count_documents(query)
    items = await db.products.find(query, PUBLIC_FIELDS).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    return {"items": [present(i) for i in items], "total": total}


@router.get("/products/{slug}")
async def get_product(slug: str):
    doc = await db.products.find_one({"slug": slug, "is_deleted": False}, PUBLIC_FIELDS)
    if not doc:
        raise HTTPException(404, "Piece not found")
    return present(doc)


@router.get("/sitemap.xml")
async def sitemap():
    """Every public page, on the shop's own domain."""
    site = os.environ["SITE_URL"].rstrip("/")
    today = now_iso()[:10]
    urls = [(f"{site}/", today), (f"{site}/shop", today)]
    urls += [(f"{site}/shop?category={quote(c)}", today) for c in CATEGORIES]
    pieces = db.products.find({"is_deleted": False}, {"_id": 0, "slug": 1, "updated_at": 1}).sort("created_at", -1).limit(5000)
    urls += [(f"{site}/piece/{p['slug']}", p["updated_at"][:10]) async for p in pieces]
    body = "".join(f"<url><loc>{xml_escape(loc)}</loc><lastmod>{day}</lastmod></url>" for loc, day in urls)
    xml = f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{body}</urlset>'
    return Response(content=xml, media_type="application/xml")


@router.get("/files/{path:path}")
async def read_file(path: str):
    """Product photos are public; only paths this app uploaded are served."""
    record = await db.files.find_one({"storage_path": path, "is_deleted": False}, {"_id": 0})
    if not record:
        raise HTTPException(404, "File not found")
    try:
        data, content_type = await run_in_threadpool(get_object, path)
    except (requests.RequestException, RuntimeError):
        raise HTTPException(502, "The photo could not be loaded right now")
    # Paths are unique per upload, so browsers may keep the photo: every read is metered.
    return Response(content=data, media_type=record.get("content_type", content_type),
                    headers={"Cache-Control": "public, max-age=31536000, immutable"})


# ---------- public: offers and newsletter ----------

class OfferIn(BaseModel):
    product_id: str = Field(min_length=1, max_length=64)
    amount: float = Field(gt=0)
    name: str = Field(min_length=1, max_length=80)
    email: EmailStr
    phone: str = Field(pattern=r"^\+?[\d\s().-]{7,20}$")

    @field_validator("name")
    @classmethod
    def name_not_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Name is required")
        return v.strip()


CONFIRMATION_GAP = timedelta(minutes=10)


async def _send(offer: dict, what: str, sender) -> str:
    try:
        await sender(offer)
        return "sent"
    except Exception as exc:
        logger.warning("Offer %s email for %s was not sent: %s", what, offer["id"], getattr(exc, "detail", exc))
        return "failed"


async def send_offer_emails(offer: dict) -> None:
    """The offer is saved either way; the owner's list shows whether each email went out.
    A buyer address gets at most one confirmation every ten minutes, so the form cannot be used to flood an inbox."""
    if offer["email"].endswith("@example.com"):  # reserved test domain: never a real buyer
        result = {"alert": "skipped", "confirmation": "skipped"}
    else:
        since = (datetime.now(timezone.utc) - CONFIRMATION_GAP).isoformat()
        recent = await db.offers.count_documents({"email": offer["email"], "confirmation": "sent", "created_at": {"$gt": since}})
        result = {
            "alert": await _send(offer, "alert", send_offer_alert),
            "confirmation": "skipped" if recent else await _send(offer, "confirmation", send_offer_confirmation),
        }
    await db.offers.update_one({"id": offer["id"]}, {"$set": result})


@router.post("/offers", status_code=201)
async def create_offer(body: OfferIn, background: BackgroundTasks):
    product = await db.products.find_one({"id": body.product_id, "is_deleted": False}, PUBLIC_FIELDS)
    if not product:
        raise HTTPException(404, "Piece not found")
    product = present(product)
    if product["sold"]:
        raise HTTPException(409, "This piece has been sold")
    ask = product["sale_price"] or product["price"]
    if body.amount > ask:
        raise HTTPException(422, "An offer cannot be higher than the asking price")
    offer = {
        "id": str(uuid.uuid4()), "product_id": product["id"], "product_title": product["title"],
        "product_slug": product["slug"], "ask_price": ask, "amount": round(body.amount, 2),
        "name": body.name, "email": body.email.lower(), "phone": body.phone.strip(),
        "alert": "pending", "confirmation": "pending", "created_at": now_iso(),
    }
    await db.offers.insert_one(offer.copy())
    background.add_task(send_offer_emails, offer)
    return {"ok": True}


class SubscriberIn(BaseModel):
    email: EmailStr
    role: Literal["Collector", "Interior Designer"] = "Collector"


@router.post("/subscribers", status_code=201)
async def subscribe(body: SubscriberIn):
    # Same answer whether or not the address was already on the list.
    email = body.email.lower()
    await db.subscribers.update_one(
        {"email": email},
        {"$setOnInsert": {"id": str(uuid.uuid4()), "email": email, "role": body.role, "created_at": now_iso()}},
        upsert=True,
    )
    return {"ok": True}


# ---------- owner: catalog ----------

class ProductIn(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    description: str = Field("", max_length=4000)
    category: str
    origin: str = Field("", max_length=120)
    dealer: str = Field("", max_length=120)
    dimensions: str = Field("", max_length=120)
    material: str = Field("", max_length=120)
    condition: str = Field("", max_length=120)
    price: float = Field(gt=0)
    sale_price: Optional[float] = Field(None, gt=0)
    sale_ends_at: Optional[datetime] = None
    images: list[str] = Field(min_length=1, max_length=12)
    featured: bool = False
    sold: bool = False

    @field_validator("category")
    @classmethod
    def known_category(cls, v: str) -> str:
        if v not in CATEGORIES:
            raise ValueError("Unknown category")
        return v

    @model_validator(mode="after")
    def sale_below_price(self):
        if self.sale_price is not None and self.sale_price >= self.price:
            raise ValueError("Sale price must be lower than the price")
        if self.sale_price is None:
            self.sale_ends_at = None
        return self


async def product_fields(body: ProductIn, existing_images: list[str]) -> dict:
    """Whitelisted fields only. A photo must be one this app uploaded, or one the piece already had."""
    new = [i for i in body.images if i not in existing_images]
    if new:
        known = await db.files.count_documents({"storage_path": {"$in": new}, "is_deleted": False})
        if known != len(set(new)):
            raise HTTPException(422, "Upload each photo before saving the piece")
    ends = body.sale_ends_at
    if ends is not None:
        ends = (ends if ends.tzinfo else ends.replace(tzinfo=timezone.utc)).astimezone(timezone.utc).isoformat()
    return {
        "title": body.title.strip(), "description": body.description.strip(), "category": body.category,
        "origin": body.origin.strip(), "dealer": body.dealer.strip(), "price": body.price,
        "dimensions": body.dimensions.strip(), "material": body.material.strip(), "condition": body.condition.strip(),
        "sale_price": body.sale_price, "sale_ends_at": ends, "images": body.images,
        "featured": body.featured, "sold": body.sold, "updated_at": now_iso(),
    }


async def keep_one_featured(product_id: str) -> None:
    await db.products.update_many({"featured": True, "id": {"$ne": product_id}}, {"$set": {"featured": False}})


@router.post("/admin/products", status_code=201)
async def create_product(body: ProductIn, admin: dict = Depends(require_admin)):
    pid = str(uuid.uuid4())
    fields = await product_fields(body, [])
    doc = {"id": pid, "slug": make_slug(fields["title"], pid), **fields,
           "is_sample": False, "is_deleted": False, "created_at": fields["updated_at"]}
    await db.products.insert_one(doc.copy())
    if doc["featured"]:
        await keep_one_featured(pid)
    doc.pop("is_deleted")
    return doc


@router.put("/admin/products/{product_id}")
async def update_product(product_id: str, body: ProductIn, admin: dict = Depends(require_admin)):
    current = await db.products.find_one({"id": product_id, "is_deleted": False}, {"_id": 0})
    if not current:
        raise HTTPException(404, "Piece not found")
    fields = await product_fields(body, current["images"])
    await db.products.update_one({"id": product_id}, {"$set": {**fields, "is_sample": False}})
    if fields["featured"]:
        await keep_one_featured(product_id)
    return present(await db.products.find_one({"id": product_id}, PUBLIC_FIELDS))


@router.delete("/admin/products/{product_id}", status_code=204)
async def delete_product(product_id: str, admin: dict = Depends(require_admin)):
    done = await db.products.update_one({"id": product_id, "is_deleted": False},
                                        {"$set": {"is_deleted": True, "featured": False, "updated_at": now_iso()}})
    if done.matched_count == 0:
        raise HTTPException(404, "Piece not found")


def _looks_like(ext: str, data: bytes) -> bool:
    if ext in ("jpg", "jpeg"):
        return data[:3] == b"\xff\xd8\xff"
    if ext == "png":
        return data[:8] == b"\x89PNG\r\n\x1a\n"
    return data[:4] == b"RIFF" and data[8:12] == b"WEBP"


STORAGE_ERRORS = {
    402: (402, "Photo storage is out of credits. Add balance, then try again."),
    403: (403, "Photo storage is turned off for this account."),
    439: (507, "Photo storage is full. Contact support to raise the limit."),
}


@router.post("/admin/upload", status_code=201)
async def upload_photo(file: UploadFile = File(...), admin: dict = Depends(require_admin)):
    data = await file.read()
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(413, "Photo is too large (8 MB at most)")
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in (file.filename or "") else ""
    if ext not in IMAGE_TYPES or not _looks_like(ext, data):
        raise HTTPException(415, "Photos must be JPG, PNG or WebP")
    content_type = IMAGE_TYPES[ext]
    path = f"{APP_NAME}/products/{uuid.uuid4()}.{ext}"
    try:
        result = await run_in_threadpool(put_object, path, data, content_type)
    except requests.HTTPError as exc:
        code, message = STORAGE_ERRORS.get(exc.response.status_code, (502, "Photo storage did not respond. Try again."))
        raise HTTPException(code, message)
    except (requests.RequestException, RuntimeError):
        raise HTTPException(503, "Photo storage is not available right now. Try again shortly.")
    record = {"id": str(uuid.uuid4()), "owner_id": admin["user_id"], "storage_path": result["path"],
              "original_filename": file.filename, "content_type": content_type, "size": result["size"],
              "is_deleted": False, "created_at": now_iso()}
    await db.files.insert_one(record.copy())
    return record


# ---------- owner: review lists ----------

async def _page(collection, limit: int, skip: int) -> dict:
    total = await collection.count_documents({})
    items = await collection.find({}, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    return {"items": items, "total": total}


@router.get("/admin/offers")
async def list_offers(limit: int = Query(50, ge=1, le=100), skip: int = Query(0, ge=0), admin: dict = Depends(require_admin)):
    return await _page(db.offers, limit, skip)


@router.get("/admin/subscribers")
async def list_subscribers(limit: int = Query(50, ge=1, le=100), skip: int = Query(0, ge=0), admin: dict = Depends(require_admin)):
    return await _page(db.subscribers, limit, skip)
