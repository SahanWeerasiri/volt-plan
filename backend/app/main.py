import asyncio
import contextlib
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.v1 import router as api_v1_router
from app.db.base import Base
from app.db.session import async_engine
from app.scripts.voltplan_data_fetcher import run_and_persist_once
from app.services.data_export_queue_service import cleanup_expired_exports_once, process_data_export_queue_once

logger = logging.getLogger(__name__)
_reference_sync_task: asyncio.Task | None = None
_data_export_queue_task: asyncio.Task | None = None


async def _daily_reference_sync_loop() -> None:
    while True:
        await asyncio.sleep(24 * 60 * 60)
        try:
            await run_and_persist_once()
            logger.info("Daily reference data sync completed")
        except Exception:
            logger.exception("Daily reference data sync failed")


async def _data_export_queue_loop() -> None:
    while True:
        try:
            await process_data_export_queue_once()
            await cleanup_expired_exports_once()
        except Exception:
            logger.exception("Data export queue cycle failed")
        await asyncio.sleep(max(30, settings.DATA_EXPORT_QUEUE_POLL_SECONDS))

app = FastAPI(
    title="Volt-Plan API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_v1_router, prefix="/api/v1")


@app.on_event("startup")
async def create_database_tables() -> None:
    global _reference_sync_task, _data_export_queue_task

    async with async_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    try:
        await run_and_persist_once()
        logger.info("Startup reference data sync completed")
    except Exception:
        logger.exception("Startup reference data sync failed")

    _reference_sync_task = asyncio.create_task(_daily_reference_sync_loop())
    _data_export_queue_task = asyncio.create_task(_data_export_queue_loop())


@app.on_event("shutdown")
async def stop_background_tasks() -> None:
    global _reference_sync_task, _data_export_queue_task
    if _reference_sync_task:
        _reference_sync_task.cancel()
        with contextlib.suppress(asyncio.CancelledError):
            await _reference_sync_task
        _reference_sync_task = None
    if _data_export_queue_task:
        _data_export_queue_task.cancel()
        with contextlib.suppress(asyncio.CancelledError):
            await _data_export_queue_task
        _data_export_queue_task = None

@app.get("/health")
async def health():
    return {"status": "ok"}
