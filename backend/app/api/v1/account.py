from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.core.dependencies import get_current_user
from app.schemas.admin import DataSubjectRequestCreate, DataSubjectRequestOut
from app.schemas.common import DataAccessLogOut
from app.models.data_subject_request import DataSubjectRequest
from app.models.session_access_log import SessionAccessLog
from app.models.user import User
from app.services.audit_service import log as log_audit


router = APIRouter()


@router.post("/account/request-data-export", response_model=DataSubjectRequestOut)
async def request_data_export(payload: DataSubjectRequestCreate, db: AsyncSession = Depends(get_db), current_user: object = Depends(get_current_user)):
    if payload.request_type != "export":
        raise HTTPException(status_code=400, detail="Invalid request type")
    req = DataSubjectRequest(user_id=current_user.id, request_type="export", status="pending")
    db.add(req)
    await db.flush()
    await log_audit(
        db,
        str(current_user.id),
        action="data_export_submitted",
        entity_type="data_export_request",
        entity_id=str(req.id),
        metadata={"request_type": "export"},
    )
    await db.commit()
    await db.refresh(req)
    return req


@router.post("/account/request-data-deletion", response_model=DataSubjectRequestOut)
async def request_data_deletion(payload: DataSubjectRequestCreate, db: AsyncSession = Depends(get_db), current_user: object = Depends(get_current_user)):
    if payload.request_type != "deletion":
        raise HTTPException(status_code=400, detail="Invalid request type")
    req = DataSubjectRequest(user_id=current_user.id, request_type="deletion", status="pending")
    db.add(req)
    await db.flush()
    await db.commit()
    await db.refresh(req)
    return req


@router.post("/account/data-export-requests/{request_id}/confirm-download", response_model=DataSubjectRequestOut)
async def confirm_data_export_download(
    request_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: object = Depends(get_current_user),
):
    result = await db.execute(
        select(DataSubjectRequest).where(
            DataSubjectRequest.id == request_id,
            DataSubjectRequest.user_id == current_user.id,
            DataSubjectRequest.request_type == "export",
        )
    )
    req = result.scalar_one_or_none()
    if not req:
        raise HTTPException(status_code=404, detail="Export request not found")
    if not req.drive_download_url:
        raise HTTPException(status_code=400, detail="Export link is not available yet")
    if req.link_expires_at and req.link_expires_at <= datetime.now(timezone.utc):
        raise HTTPException(status_code=410, detail="Export link has expired")

    req.downloaded_at = datetime.now(timezone.utc)
    if req.status in {"approved", "pending"}:
        req.status = "completed"

    await log_audit(
        db,
        str(current_user.id),
        action="data_export_download_confirmed",
        entity_type="data_export_request",
        entity_id=str(req.id),
        metadata={
            "downloaded_at": req.downloaded_at.isoformat() if req.downloaded_at else None,
            "admin_id": str(req.processed_by) if req.processed_by else None,
        },
    )
    await db.commit()
    await db.refresh(req)
    return req


@router.get("/account/my-data-requests", response_model=list[DataSubjectRequestOut])
async def my_data_requests(db: AsyncSession = Depends(get_db), current_user: object = Depends(get_current_user)):
    result = await db.execute(select(DataSubjectRequest).where(DataSubjectRequest.user_id == current_user.id).order_by(DataSubjectRequest.requested_at.desc()))
    return result.scalars().all()


@router.get("/account/data-access-log", response_model=list[DataAccessLogOut])
async def my_data_access_log(db: AsyncSession = Depends(get_db), current_user: object = Depends(get_current_user)):
    result = await db.execute(
        select(SessionAccessLog, User)
        .join(User, User.id == SessionAccessLog.admin_user_id)
        .where(SessionAccessLog.client_user_id == current_user.id)
        .order_by(SessionAccessLog.accessed_at.desc())
    )
    entries: list[DataAccessLogOut] = []
    for access_log, admin_user in result.all():
        entries.append(
            DataAccessLogOut(
                admin_user_id=admin_user.id,
                admin_email=admin_user.email,
                client_user_id=current_user.id,
                client_email=getattr(current_user, "email", None),
                session_id=access_log.session_id,
                session_name=access_log.session_name,
                module=access_log.module,
                reason=access_log.reason,
                accessed_at=access_log.accessed_at,
            )
        )
    return entries
