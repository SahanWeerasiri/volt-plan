from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.byd_vehicle import BydVehicle
from app.models.charger_spec import ChargerSpec
from app.models.financing_partner import FinancingPartner
from app.models.reference_data_config import ReferenceDataConfig
from app.schemas.admin import (
    BydVehicleOut,
    ChargerSpecOut,
    FinancingPartnerOut,
    ReferenceDataConfigOut,
)

router = APIRouter(dependencies=[Depends(get_current_user)])


@router.get("/vehicles", response_model=list[BydVehicleOut])
async def list_active_vehicles(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
           select(BydVehicle).where(BydVehicle.is_active.is_(True)).order_by(BydVehicle.model_name.asc())
    )
    return result.scalars().all()


@router.get("/financing-partners", response_model=list[FinancingPartnerOut])
async def list_active_financing_partners(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(FinancingPartner)
        .where(FinancingPartner.is_active.is_(True))
        .order_by(FinancingPartner.partner_name.asc())
    )
    return result.scalars().all()


@router.get("/charger-specs", response_model=list[ChargerSpecOut])
async def list_active_charger_specs(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(ChargerSpec)
        .where(ChargerSpec.is_active.is_(True))
        .order_by(ChargerSpec.charger_type.asc())
    )
    return result.scalars().all()


@router.get("/config", response_model=ReferenceDataConfigOut | None)
async def get_reference_config(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(ReferenceDataConfig).order_by(ReferenceDataConfig.updated_at.desc()))
    return result.scalar_one_or_none()
