from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.core.dependencies import get_current_user
from app.schemas.admin import DataSubjectRequestCreate, DataSubjectRequestOut
from app.schemas.common import DataAccessLogOut
from app.models.data_subject_request import DataSubjectRequest
from app.models.audit_log import AuditLog
from app.models.user import User
from sqlalchemy import select


router = APIRouter()


@router.post("/account/request-data-export", response_model=DataSubjectRequestOut)
async def request_data_export(payload: DataSubjectRequestCreate, db: AsyncSession = Depends(get_db), current_user: object = Depends(get_current_user)):
    if payload.request_type != "export":
        raise HTTPException(status_code=400, detail="Invalid request type")
    req = DataSubjectRequest(user_id=current_user.id, request_type="export", status="pending")
    db.add(req)
    await db.flush()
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


@router.get("/account/my-data-requests", response_model=list[DataSubjectRequestOut])
async def my_data_requests(db: AsyncSession = Depends(get_db), current_user: object = Depends(get_current_user)):
    result = await db.execute(select(DataSubjectRequest).where(DataSubjectRequest.user_id == current_user.id).order_by(DataSubjectRequest.requested_at.desc()))
    return result.scalars().all()


@router.get("/account/data-access-log", response_model=list[DataAccessLogOut])
async def my_data_access_log(db: AsyncSession = Depends(get_db), current_user: object = Depends(get_current_user)):
    result = await db.execute(
        select(AuditLog, User)
        .join(User, User.id == AuditLog.user_id)
        .where(AuditLog.action == "admin_session_access")
        .order_by(AuditLog.created_at.desc())
    )
    entries: list[DataAccessLogOut] = []
    for audit_log, admin_user in result.all():
        metadata = audit_log.metadata_json or {}
        if str(metadata.get("target_user_id")) != str(current_user.id):
            continue
        entries.append(
            DataAccessLogOut(
                admin_user_id=admin_user.id,
                admin_email=admin_user.email,
                client_user_id=current_user.id,
                client_email=getattr(current_user, "email", None),
                session_id=audit_log.entity_id,
                session_name=metadata.get("session_name"),
                module=metadata.get("module"),
                reason=metadata.get("reason", ""),
                accessed_at=audit_log.created_at,
            )
        )
    return entries
