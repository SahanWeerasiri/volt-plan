from __future__ import annotations

import asyncio
from datetime import datetime, timedelta, timezone
import logging

from fastapi.encoders import jsonable_encoder
from sqlalchemy import select

from app.core.config import settings
from app.db.session import AsyncSessionLocal
from app.models.data_subject_request import DataSubjectRequest
from app.models.generated_report import GeneratedReport
from app.models.lead import Lead
from app.models.saved_session import SavedSession
from app.models.user import User
from app.services.audit_service import log as log_audit
from app.services.google_drive_service import delete_file, has_google_drive_credentials, upload_json

logger = logging.getLogger(__name__)


async def build_export_payload(db, user_id) -> dict:
    user_result = await db.execute(select(User).where(User.id == user_id))
    user = user_result.scalar_one_or_none()

    sessions_res = await db.execute(select(SavedSession).where(SavedSession.user_id == user_id))
    sessions = sessions_res.scalars().all()

    reports_res = await db.execute(select(GeneratedReport).where(GeneratedReport.user_id == user_id))
    reports = reports_res.scalars().all()

    leads_res = await db.execute(select(Lead).where(Lead.user_id == user_id))
    leads = leads_res.scalars().all()

    def _to_dict(model):
        raw_values = {k: v for k, v in model.__dict__.items() if not k.startswith("_")}
        return jsonable_encoder(raw_values)

    return {
        "user": _to_dict(user) if user else None,
        "saved_sessions": [_to_dict(s) for s in sessions],
        "generated_reports": [_to_dict(r) for r in reports],
        "leads": [_to_dict(l) for l in leads],
    }


async def process_data_export_queue_once() -> None:
    if not has_google_drive_credentials():
        logger.warning("Skipping data export queue processing because Google Drive credentials are not configured")
        return

    async with AsyncSessionLocal() as db:
        result = await db.execute(
            select(DataSubjectRequest)
            .where(DataSubjectRequest.request_type == "export")
            .where(DataSubjectRequest.drive_queue_status == "pending_upload")
            .where(DataSubjectRequest.export_payload.is_not(None))
            .order_by(DataSubjectRequest.requested_at.asc())
        )
        items = result.scalars().all()

        for item in items:
            try:
                now = datetime.now(timezone.utc)
                file_name = f"voltplan_export_{item.user_id}_{item.id}_{now.strftime('%Y%m%d%H%M%S')}.json"
                payload = item.export_payload if isinstance(item.export_payload, dict) else {}
                file_id, download_url = await asyncio.to_thread(upload_json, file_name, payload)

                item.drive_file_name = file_name
                item.drive_file_id = file_id
                item.drive_download_url = download_url
                item.drive_uploaded_at = now
                item.link_expires_at = now + timedelta(hours=settings.DATA_EXPORT_LINK_EXPIRY_HOURS)
                item.drive_queue_status = "uploaded"

                await log_audit(
                    db,
                    user_id=str(item.user_id),
                    action="data_export_link_generated",
                    entity_type="data_export_request",
                    entity_id=str(item.id),
                    metadata={
                        "admin_id": str(item.processed_by) if item.processed_by else None,
                        "drive_file_id": file_id,
                        "link_expires_at": item.link_expires_at.isoformat() if item.link_expires_at else None,
                    },
                )
            except Exception:
                logger.exception("Failed to upload export payload for request %s", item.id)
                item.drive_queue_status = "failed_upload"

        await db.commit()


async def cleanup_expired_exports_once() -> None:
    if not has_google_drive_credentials():
        return

    async with AsyncSessionLocal() as db:
        now = datetime.now(timezone.utc)
        result = await db.execute(
            select(DataSubjectRequest)
            .where(DataSubjectRequest.request_type == "export")
            .where(DataSubjectRequest.drive_queue_status == "uploaded")
            .where(DataSubjectRequest.drive_file_id.is_not(None))
            .where(DataSubjectRequest.drive_deleted_at.is_(None))
            .where(DataSubjectRequest.link_expires_at.is_not(None))
            .where(DataSubjectRequest.link_expires_at <= now)
            .order_by(DataSubjectRequest.link_expires_at.asc())
        )
        expired_items = result.scalars().all()

        for item in expired_items:
            try:
                await asyncio.to_thread(delete_file, item.drive_file_id)
                item.drive_deleted_at = now
                item.drive_queue_status = "deleted"
                item.cleanup_attempted = True
                item.drive_download_url = None

                if item.downloaded_at is None and item.status in {"approved", "pending"}:
                    item.status = "expired"

                await log_audit(
                    db,
                    user_id=str(item.user_id),
                    action="data_export_link_expired",
                    entity_type="data_export_request",
                    entity_id=str(item.id),
                    metadata={
                        "admin_id": str(item.processed_by) if item.processed_by else None,
                        "drive_file_id": item.drive_file_id,
                    },
                )
            except Exception:
                logger.exception("Failed to delete expired Google Drive file for request %s", item.id)
                item.cleanup_attempted = True

        await db.commit()
