from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.core.dependencies import get_current_user
from app.schemas.admin import DataSubjectRequestCreate, DataSubjectRequestOut
from app.models.data_subject_request import DataSubjectRequest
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
