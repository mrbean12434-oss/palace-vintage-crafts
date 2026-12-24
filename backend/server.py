import asyncio
import logging
import os
from contextlib import suppress

from fastapi import FastAPI
from pymongo import ASCENDING, DESCENDING, IndexModel
from starlette.middleware.cors import CORSMiddleware

from db import client, db  # loads backend/.env first
from clerk_auth import clerk_router
import authz
import catalog

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

# One entry per collection: every field a route filters, sorts or dedupes on. Add the index in the same edit as the query.
INDEXES: dict[str, list[IndexModel]] = {
    "products": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("slug", ASCENDING)], name="slug", unique=True),
        IndexModel([("is_deleted", ASCENDING), ("created_at", DESCENDING)], name="live_newest"),
        IndexModel([("is_deleted", ASCENDING), ("category", ASCENDING), ("created_at", DESCENDING)], name="live_category_newest"),
        IndexModel([("featured", ASCENDING)], name="featured"),
    ],
    "offers": [
        IndexModel([("created_at", DESCENDING)], name="created_desc"),
        IndexModel([("email", ASCENDING), ("created_at", DESCENDING)], name="email_created"),
    ],
    "subscribers": [
        IndexModel([("email", ASCENDING)], name="email", unique=True),
        IndexModel([("created_at", DESCENDING)], name="created_desc"),
    ],
    "files": [IndexModel([("storage_path", ASCENDING)], name="storage_path", unique=True)],
    "users": [
        IndexModel([("user_id", ASCENDING)], name="user_id", unique=True),
        IndexModel([("env", ASCENDING), ("role", ASCENDING)], name="env_role"),
    ],
    "meta": [IndexModel([("key", ASCENDING)], name="key", unique=True)],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:  # one at a time so a bad spec skips only itself
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:  # never block boot on an index; the log line names what to fix
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


async def prepare_database() -> None:
    await ensure_indexes()
    await catalog.seed_catalog()
    await authz.move_retired_roles()


app = FastAPI()
app.include_router(clerk_router)  # /api/clerk/config and /api/__clerk/*
app.include_router(authz.router)
app.include_router(catalog.router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=False,  # the app signs requests with a Bearer token; other sites must not ride the session cookie
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def start_database_prep():
    app.state.prep_task = asyncio.create_task(prepare_database())  # background: a big index build must not block boot


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.prep_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.prep_task
    client.close()
