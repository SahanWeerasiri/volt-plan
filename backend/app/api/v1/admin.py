from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.encoders import jsonable_encoder
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.sql import func

from app.core.dependencies import require_admin
from app.db.session import get_db
from app.models.audit_log import AuditLog
from app.models.byd_vehicle import BydVehicle
from app.models.charger_spec import ChargerSpec
from app.models.emission_factor import EmissionFactor
from app.models.esg_adjustment_factors import EsgAdjustmentFactors
from app.models.financing_partner import FinancingPartner
from app.models.lead import Lead
from app.models.matchmaker_config import MatchmakerAdjustmentFactors
from app.models.reference_data_config import ReferenceDataConfig
from app.models.session_access_log import SessionAccessLog
from app.models.simulator_config import SimulatorAdjustmentFactors
from app.models.reference_data_version import ReferenceDataVersion
from app.models.tariff_table import TariffTable
from app.models.user import User
from app.schemas.admin import (
    AuditLogOut,
    BydVehicleOut,
    BydVehicleCreate,
    BydVehicleUpdate,
    ChargerSpecOut,
    ChargerSpecCreate,
    ChargerSpecUpdate,
    EmissionFactorOut,
    EmissionFactorCreate,
    EmissionFactorUpdate,
    EsgAdjustmentFactorsOut,
    EsgAdjustmentFactorsUpdate,
    FinancingPartnerOut,
    FinancingPartnerCreate,
    FinancingPartnerUpdate,
    LeadOut,
    LeadReassignRequest,
    MatchmakerAdjustmentFactorsOut,
    MatchmakerAdjustmentFactorsUpdate,
    ReferenceDataConfigOut,
    ReferenceDataConfigUpdate,
    SimulatorAdjustmentFactorsOut,
    SimulatorAdjustmentFactorsUpdate,
    TariffTableOut,
    TariffTableCreate,
    TariffTableUpdate,
    DataProcessingRegisterOut,
    DataProcessingRegisterCreate,
    DataProcessingRegisterUpdate,
    DataSubjectRequestOut,
    DataSubjectRequestCreate,
    SessionAccessRequest,
    ReferenceSyncFindingOut,
)
from app.services.audit_service import log as log_audit
from app.models.saved_session import SavedSession
from app.schemas.common import SavedSessionOut
from app.schemas.common import DashboardSessionOut

router = APIRouter(dependencies=[Depends(require_admin)])


def _model_to_dict(model: Any) -> dict:
    raw_values = {key: value for key, value in model.__dict__.items() if not key.startswith("_")}
    return jsonable_encoder(raw_values)



def _record_version(
    db: AsyncSession,
    table_name: str,
    record_id: Any,
    previous_value: dict | None,
    new_value: dict | None,
    changed_by: str | None,
) -> None:
    version = ReferenceDataVersion(
        table_name=table_name,
        record_id=record_id,
        changed_by=changed_by,
        previous_value=previous_value,
        new_value=new_value,
    )
    db.add(version)


@router.get("/vehicles", response_model=list[BydVehicleOut])
async def list_vehicles(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(BydVehicle))
    return result.scalars().all()


@router.post("/vehicles", response_model=BydVehicleOut)
async def create_vehicle(payload: BydVehicleCreate, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    vehicle = BydVehicle(**payload.model_dump())
    db.add(vehicle)
    await db.flush()
    _record_version(db, "byd_vehicles", vehicle.id, None, _model_to_dict(vehicle), str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_create",
        entity_type="byd_vehicle",
        entity_id=str(vehicle.id),
        metadata={"model_name": vehicle.model_name},
    )
    await db.commit()
    await db.refresh(vehicle)
    return vehicle


@router.put("/vehicles/{vehicle_id}", response_model=BydVehicleOut)
async def update_vehicle(vehicle_id: str, payload: BydVehicleUpdate, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    result = await db.execute(select(BydVehicle).where(BydVehicle.id == vehicle_id))
    vehicle = result.scalar_one_or_none()
    if not vehicle:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")
    previous = _model_to_dict(vehicle)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(vehicle, key, value)
    await db.flush()
    _record_version(db, "byd_vehicles", vehicle.id, previous, _model_to_dict(vehicle), str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_update",
        entity_type="byd_vehicle",
        entity_id=str(vehicle.id),
        metadata={"model_name": vehicle.model_name},
    )
    await db.commit()
    await db.refresh(vehicle)
    return vehicle


@router.delete("/vehicles/{vehicle_id}")
async def delete_vehicle(vehicle_id: str, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    result = await db.execute(select(BydVehicle).where(BydVehicle.id == vehicle_id))
    vehicle = result.scalar_one_or_none()
    if not vehicle:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")
    previous = _model_to_dict(vehicle)
    _record_version(db, "byd_vehicles", vehicle.id, previous, None, str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_delete",
        entity_type="byd_vehicle",
        entity_id=str(vehicle.id),
        metadata={"model_name": vehicle.model_name},
    )
    await db.delete(vehicle)
    await db.commit()
    return {"status": "deleted"}


@router.get("/tariffs", response_model=list[TariffTableOut])
async def list_tariffs(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TariffTable))
    return result.scalars().all()


@router.get("/data-processing-register", response_model=list[DataProcessingRegisterOut])
async def list_data_processing_register(db: AsyncSession = Depends(get_db)):
    from app.models.data_processing_register import DataProcessingRegister

    result = await db.execute(select(DataProcessingRegister))
    return result.scalars().all()


@router.post("/data-processing-register", response_model=DataProcessingRegisterOut)
async def create_data_processing_register(payload: DataProcessingRegisterCreate, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    from app.models.data_processing_register import DataProcessingRegister

    rec = DataProcessingRegister(**payload.model_dump())
    db.add(rec)
    await db.flush()
    _record_version(db, "data_processing_register", rec.id, None, _model_to_dict(rec), str(current_user.id))
    await db.commit()
    await db.refresh(rec)
    return rec


@router.put("/data-processing-register/{rec_id}", response_model=DataProcessingRegisterOut)
async def update_data_processing_register(rec_id: str, payload: DataProcessingRegisterUpdate, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    from app.models.data_processing_register import DataProcessingRegister

    result = await db.execute(select(DataProcessingRegister).where(DataProcessingRegister.id == rec_id))
    rec = result.scalar_one_or_none()
    if not rec:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Record not found")
    previous = _model_to_dict(rec)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(rec, key, value)
    await db.flush()
    _record_version(db, "data_processing_register", rec.id, previous, _model_to_dict(rec), str(current_user.id))
    await db.commit()
    await db.refresh(rec)
    return rec


@router.get("/data-requests", response_model=list[DataSubjectRequestOut])
async def list_data_requests(db: AsyncSession = Depends(get_db)):
    from app.models.data_subject_request import DataSubjectRequest

    result = await db.execute(select(DataSubjectRequest).order_by(DataSubjectRequest.requested_at.desc()))
    return result.scalars().all()


@router.post("/data-requests/{request_id}/process", response_model=DataSubjectRequestOut)
async def process_data_request(request_id: str, action: str, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    from app.models.data_subject_request import DataSubjectRequest
    from app.models.user import User

    result = await db.execute(select(DataSubjectRequest).where(DataSubjectRequest.id == request_id))
    req = result.scalar_one_or_none()
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")
    if action not in ("complete", "reject"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid action")
    export_payload = None
    if action == "complete":
        # process the request
        if req.request_type == "export":
            # generate export payload: user, saved_sessions, generated_reports, leads
            user_result = await db.execute(select(User).where(User.id == req.user_id))
            user = user_result.scalar_one_or_none()

            from app.models.saved_session import SavedSession
            from app.models.generated_report import GeneratedReport
            from app.models.lead import Lead

            sessions_res = await db.execute(select(SavedSession).where(SavedSession.user_id == req.user_id))
            sessions = sessions_res.scalars().all()

            reports_res = await db.execute(select(GeneratedReport).where(GeneratedReport.user_id == req.user_id))
            reports = reports_res.scalars().all()

            leads_res = await db.execute(select(Lead).where(Lead.user_id == req.user_id))
            leads = leads_res.scalars().all()

            export_payload = {
                "user": _model_to_dict(user) if user else None,
                "saved_sessions": [ _model_to_dict(s) for s in sessions ],
                "generated_reports": [ _model_to_dict(r) for r in reports ],
                "leads": [ _model_to_dict(l) for l in leads ],
            }
        # mark processed
        req.status = "completed"
        req.processed_at = func.now()
        req.processed_by = current_user.id
    else:
        req.status = "rejected"
        req.processed_at = func.now()
        req.processed_by = current_user.id
    await db.flush()
    await db.commit()
    await db.refresh(req)
    # attach export payload transiently if generated
    if export_payload is not None:
        setattr(req, "export_payload", export_payload)
    return req


@router.post("/tariffs", response_model=TariffTableOut)
async def create_tariff(payload: TariffTableCreate, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    tariff = TariffTable(**payload.model_dump())
    db.add(tariff)
    await db.flush()
    _record_version(db, "tariff_tables", tariff.id, None, _model_to_dict(tariff), str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_create",
        entity_type="tariff_table",
        entity_id=str(tariff.id),
        metadata={"tariff_category": tariff.tariff_category},
    )
    await db.commit()
    await db.refresh(tariff)
    return tariff


@router.put("/tariffs/{tariff_id}", response_model=TariffTableOut)
async def update_tariff(tariff_id: str, payload: TariffTableUpdate, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    result = await db.execute(select(TariffTable).where(TariffTable.id == tariff_id))
    tariff = result.scalar_one_or_none()
    if not tariff:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tariff not found")
    previous = _model_to_dict(tariff)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(tariff, key, value)
    await db.flush()
    _record_version(db, "tariff_tables", tariff.id, previous, _model_to_dict(tariff), str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_update",
        entity_type="tariff_table",
        entity_id=str(tariff.id),
        metadata={"tariff_category": tariff.tariff_category},
    )
    await db.commit()
    await db.refresh(tariff)
    return tariff


@router.delete("/tariffs/{tariff_id}")
async def delete_tariff(tariff_id: str, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    result = await db.execute(select(TariffTable).where(TariffTable.id == tariff_id))
    tariff = result.scalar_one_or_none()
    if not tariff:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tariff not found")
    previous = _model_to_dict(tariff)
    _record_version(db, "tariff_tables", tariff.id, previous, None, str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_delete",
        entity_type="tariff_table",
        entity_id=str(tariff.id),
        metadata={"tariff_category": tariff.tariff_category},
    )
    await db.delete(tariff)
    await db.commit()
    return {"status": "deleted"}


@router.get("/emission-factors", response_model=list[EmissionFactorOut])
async def list_emission_factors(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(EmissionFactor))
    return result.scalars().all()


@router.post("/emission-factors", response_model=EmissionFactorOut)
async def create_emission_factor(payload: EmissionFactorCreate, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    factor = EmissionFactor(**payload.model_dump())
    db.add(factor)
    await db.flush()
    _record_version(db, "emission_factors", factor.id, None, _model_to_dict(factor), str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_create",
        entity_type="emission_factor",
        entity_id=str(factor.id),
        metadata={"factor_type": factor.factor_type},
    )
    await db.commit()
    await db.refresh(factor)
    return factor


@router.put("/emission-factors/{factor_id}", response_model=EmissionFactorOut)
async def update_emission_factor(factor_id: str, payload: EmissionFactorUpdate, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    result = await db.execute(select(EmissionFactor).where(EmissionFactor.id == factor_id))
    factor = result.scalar_one_or_none()
    if not factor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emission factor not found")
    previous = _model_to_dict(factor)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(factor, key, value)
    await db.flush()
    _record_version(db, "emission_factors", factor.id, previous, _model_to_dict(factor), str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_update",
        entity_type="emission_factor",
        entity_id=str(factor.id),
        metadata={"factor_type": factor.factor_type},
    )
    await db.commit()
    await db.refresh(factor)
    return factor


@router.delete("/emission-factors/{factor_id}")
async def delete_emission_factor(factor_id: str, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    result = await db.execute(select(EmissionFactor).where(EmissionFactor.id == factor_id))
    factor = result.scalar_one_or_none()
    if not factor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emission factor not found")
    previous = _model_to_dict(factor)
    _record_version(db, "emission_factors", factor.id, previous, None, str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_delete",
        entity_type="emission_factor",
        entity_id=str(factor.id),
        metadata={"factor_type": factor.factor_type},
    )
    await db.delete(factor)
    await db.commit()
    return {"status": "deleted"}


@router.get("/financing-partners", response_model=list[FinancingPartnerOut])
async def list_financing(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(FinancingPartner))
    return result.scalars().all()


@router.post("/financing-partners", response_model=FinancingPartnerOut)
async def create_financing(payload: FinancingPartnerCreate, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    partner = FinancingPartner(**payload.model_dump())
    db.add(partner)
    await db.flush()
    _record_version(db, "financing_partners", partner.id, None, _model_to_dict(partner), str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_create",
        entity_type="financing_partner",
        entity_id=str(partner.id),
        metadata={"partner_name": partner.partner_name},
    )
    await db.commit()
    await db.refresh(partner)
    return partner


@router.put("/financing-partners/{partner_id}", response_model=FinancingPartnerOut)
async def update_financing(partner_id: str, payload: FinancingPartnerUpdate, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    result = await db.execute(select(FinancingPartner).where(FinancingPartner.id == partner_id))
    partner = result.scalar_one_or_none()
    if not partner:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Financing partner not found")
    previous = _model_to_dict(partner)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(partner, key, value)
    await db.flush()
    _record_version(db, "financing_partners", partner.id, previous, _model_to_dict(partner), str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_update",
        entity_type="financing_partner",
        entity_id=str(partner.id),
        metadata={"partner_name": partner.partner_name},
    )
    await db.commit()
    await db.refresh(partner)
    return partner


@router.delete("/financing-partners/{partner_id}")
async def delete_financing(partner_id: str, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    result = await db.execute(select(FinancingPartner).where(FinancingPartner.id == partner_id))
    partner = result.scalar_one_or_none()
    if not partner:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Financing partner not found")
    previous = _model_to_dict(partner)
    _record_version(db, "financing_partners", partner.id, previous, None, str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_delete",
        entity_type="financing_partner",
        entity_id=str(partner.id),
        metadata={"partner_name": partner.partner_name},
    )
    await db.delete(partner)
    await db.commit()
    return {"status": "deleted"}


@router.get("/charger-specs", response_model=list[ChargerSpecOut])
async def list_chargers(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(ChargerSpec))
    return result.scalars().all()


@router.post("/charger-specs", response_model=ChargerSpecOut)
async def create_charger(payload: ChargerSpecCreate, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    charger = ChargerSpec(**payload.model_dump())
    db.add(charger)
    await db.flush()
    _record_version(db, "charger_specs", charger.id, None, _model_to_dict(charger), str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_create",
        entity_type="charger_spec",
        entity_id=str(charger.id),
        metadata={"charger_type": charger.charger_type},
    )
    await db.commit()
    await db.refresh(charger)
    return charger


@router.put("/charger-specs/{charger_id}", response_model=ChargerSpecOut)
async def update_charger(charger_id: str, payload: ChargerSpecUpdate, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    result = await db.execute(select(ChargerSpec).where(ChargerSpec.id == charger_id))
    charger = result.scalar_one_or_none()
    if not charger:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Charger spec not found")
    previous = _model_to_dict(charger)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(charger, key, value)
    await db.flush()
    _record_version(db, "charger_specs", charger.id, previous, _model_to_dict(charger), str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_update",
        entity_type="charger_spec",
        entity_id=str(charger.id),
        metadata={"charger_type": charger.charger_type},
    )
    await db.commit()
    await db.refresh(charger)
    return charger


@router.delete("/charger-specs/{charger_id}")
async def delete_charger(charger_id: str, db: AsyncSession = Depends(get_db), current_user=Depends(require_admin)):
    result = await db.execute(select(ChargerSpec).where(ChargerSpec.id == charger_id))
    charger = result.scalar_one_or_none()
    if not charger:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Charger spec not found")
    previous = _model_to_dict(charger)
    _record_version(db, "charger_specs", charger.id, previous, None, str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_delete",
        entity_type="charger_spec",
        entity_id=str(charger.id),
        metadata={"charger_type": charger.charger_type},
    )
    await db.delete(charger)
    await db.commit()
    return {"status": "deleted"}


@router.get("/ref-config", response_model=ReferenceDataConfigOut | None)
async def get_ref_config(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(ReferenceDataConfig))
    return result.scalar_one_or_none()


@router.put("/ref-config", response_model=ReferenceDataConfigOut)
async def update_ref_config(
    payload: ReferenceDataConfigUpdate,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    result = await db.execute(select(ReferenceDataConfig))
    config = result.scalar_one_or_none()
    if not config:
        config = ReferenceDataConfig(
            diesel_price_lkr=payload.diesel_price_lkr or 0,
            usd_lkr_rate=payload.usd_lkr_rate or 0,
            vcm_price_usd_tonne=payload.vcm_price_usd_tonne or 0,
            solar_discount_factor=payload.solar_discount_factor or 0,
            updated_by=current_user.id,
        )
        db.add(config)
        await db.flush()
        _record_version(db, "reference_data_config", config.id, None, _model_to_dict(config), str(current_user.id))
        await log_audit(
            db,
            str(current_user.id),
            action="admin_create",
            entity_type="reference_data_config",
            entity_id=str(config.id),
        )
        await db.commit()
        await db.refresh(config)
        return config

    previous = _model_to_dict(config)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(config, key, value)
    config.updated_by = current_user.id
    await db.flush()
    _record_version(db, "reference_data_config", config.id, previous, _model_to_dict(config), str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_update",
        entity_type="reference_data_config",
        entity_id=str(config.id),
    )
    await db.commit()
    await db.refresh(config)
    return config


@router.get("/simulator-config", response_model=SimulatorAdjustmentFactorsOut | None)
async def get_simulator_config(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(SimulatorAdjustmentFactors))
    return result.scalar_one_or_none()


@router.put("/simulator-config", response_model=SimulatorAdjustmentFactorsOut)
async def update_simulator_config(
    payload: SimulatorAdjustmentFactorsUpdate,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    result = await db.execute(select(SimulatorAdjustmentFactors))
    config = result.scalar_one_or_none()
    if not config:
        config = SimulatorAdjustmentFactors(
            payload_factor_pct=payload.payload_factor_pct or 10.0,
            elevation_kwh_per_m=payload.elevation_kwh_per_m or 0.0027,
            ac_load_factor_day=payload.ac_load_factor_day or 1.10,
            ac_load_factor_night=payload.ac_load_factor_night or 1.05,
            urban_factor=payload.urban_factor or 1.05,
            highway_factor=payload.highway_factor or 1.00,
            passenger_factor_pct=payload.passenger_factor_pct or 0.5,
            regen_recovery_factor=payload.regen_recovery_factor or 0.65,
            min_safe_soc_buffer_pct=payload.min_safe_soc_buffer_pct or 15.0,
            ceb_demand_charge_lkr_per_kva=payload.ceb_demand_charge_lkr_per_kva,
            panel_upgrade_cost_lkr_per_kva=payload.panel_upgrade_cost_lkr_per_kva,
            calibration_version=payload.calibration_version,
            calibration_sample_trips=payload.calibration_sample_trips,
            calibration_max_error_pct=payload.calibration_max_error_pct,
            calibration_validated_at=payload.calibration_validated_at,
            calibration_notes=payload.calibration_notes,
        )
        db.add(config)
        await db.flush()
        _record_version(db, "simulator_adjustment_factors", config.id, None, _model_to_dict(config), str(current_user.id))
        await log_audit(
            db,
            str(current_user.id),
            action="admin_create",
            entity_type="simulator_adjustment_factors",
            entity_id=str(config.id),
        )
        await db.commit()
        await db.refresh(config)
        return config

    previous = _model_to_dict(config)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(config, key, value)
    await db.flush()
    _record_version(db, "simulator_adjustment_factors", config.id, previous, _model_to_dict(config), str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_update",
        entity_type="simulator_adjustment_factors",
        entity_id=str(config.id),
    )
    await db.commit()
    await db.refresh(config)
    return config


@router.get("/esg-config", response_model=EsgAdjustmentFactorsOut | None)
async def get_esg_config(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(EsgAdjustmentFactors))
    return result.scalar_one_or_none()


@router.put("/esg-config", response_model=EsgAdjustmentFactorsOut)
async def update_esg_config(
    payload: EsgAdjustmentFactorsUpdate,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    result = await db.execute(select(EsgAdjustmentFactors))
    config = result.scalar_one_or_none()
    if not config:
        config = EsgAdjustmentFactors(
            trees_equivalent_co2_kg=payload.trees_equivalent_co2_kg or 21.0,
            km_not_driven_co2_kg=payload.km_not_driven_co2_kg or 0.21,
        )
        db.add(config)
        await db.flush()
        _record_version(db, "esg_adjustment_factors", config.id, None, _model_to_dict(config), str(current_user.id))
        await log_audit(
            db,
            str(current_user.id),
            action="admin_create",
            entity_type="esg_adjustment_factors",
            entity_id=str(config.id),
        )
        await db.commit()
        await db.refresh(config)
        return config

    previous = _model_to_dict(config)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(config, key, value)
    await db.flush()
    _record_version(db, "esg_adjustment_factors", config.id, previous, _model_to_dict(config), str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_update",
        entity_type="esg_adjustment_factors",
        entity_id=str(config.id),
    )
    await db.commit()
    await db.refresh(config)
    return config


@router.get("/matchmaker-config", response_model=MatchmakerAdjustmentFactorsOut | None)
async def get_matchmaker_config(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(MatchmakerAdjustmentFactors))
    return result.scalar_one_or_none()


@router.put("/matchmaker-config", response_model=MatchmakerAdjustmentFactorsOut)
async def update_matchmaker_config(
    payload: MatchmakerAdjustmentFactorsUpdate,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    result = await db.execute(select(MatchmakerAdjustmentFactors))
    config = result.scalar_one_or_none()
    if not config:
        config = MatchmakerAdjustmentFactors(
            min_match_score=payload.min_match_score or 70.0,
        )
        db.add(config)
        await db.flush()
        _record_version(db, "matchmaker_adjustment_factors", config.id, None, _model_to_dict(config), str(current_user.id))
        await log_audit(
            db,
            str(current_user.id),
            action="admin_create",
            entity_type="matchmaker_adjustment_factors",
            entity_id=str(config.id),
        )
        await db.commit()
        await db.refresh(config)
        return config

    previous = _model_to_dict(config)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(config, key, value)
    await db.flush()
    _record_version(db, "matchmaker_adjustment_factors", config.id, previous, _model_to_dict(config), str(current_user.id))
    await log_audit(
        db,
        str(current_user.id),
        action="admin_update",
        entity_type="matchmaker_adjustment_factors",
        entity_id=str(config.id),
    )
    await db.commit()
    await db.refresh(config)
    return config


@router.get("/users", response_model=list[dict])
async def list_users(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User))
    return [
        {
            "id": str(user.id),
            "email": user.email,
            "role": user.role,
            "company_name": user.company_name,
            "assigned_rep_id": str(user.assigned_rep_id) if user.assigned_rep_id else None,
        }
        for user in result.scalars().all()
    ]


@router.get("/leads", response_model=list[LeadOut])
async def list_leads(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Lead))
    return result.scalars().all()


@router.patch("/leads/{lead_id}/assign-rep", response_model=LeadOut)
async def reassign_lead(
    lead_id: str,
    payload: LeadReassignRequest,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    result = await db.execute(select(Lead).where(Lead.id == lead_id))
    lead = result.scalar_one_or_none()
    if not lead:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lead not found")

    previous_assigned_rep_id = str(lead.assigned_rep_id) if lead.assigned_rep_id else None

    if payload.assigned_rep_id is not None:
        rep_result = await db.execute(
            select(User).where(User.id == payload.assigned_rep_id, User.role == "sales_rep")
        )
        rep = rep_result.scalar_one_or_none()
        if not rep:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Sales rep not found")
        lead.assigned_rep_id = rep.id
    else:
        lead.assigned_rep_id = None

    await db.flush()

    await log_audit(
        db,
        str(current_user.id),
        action="admin_update",
        entity_type="lead",
        entity_id=str(lead.id),
        metadata={
            "previous_assigned_rep_id": previous_assigned_rep_id,
            "new_assigned_rep_id": str(lead.assigned_rep_id) if lead.assigned_rep_id else None,
        },
    )

    await db.commit()
    await db.refresh(lead)
    return lead


@router.get("/audit-logs", response_model=list[AuditLogOut])
async def list_audit_logs(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AuditLog))
    return result.scalars().all()


@router.get("/sessions", response_model=list[DashboardSessionOut])
async def list_sessions(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(
            SavedSession,
            User.id,
            User.email,
            User.company_name,
            User.role,
        ).join(User, SavedSession.user_id == User.id).order_by(SavedSession.updated_at.desc())
    )
    rows = result.all()
    return [
        DashboardSessionOut(
            id=session.id,
            module=session.module,
            session_name=session.session_name,
            input_snapshot=session.input_snapshot,
            output_snapshot=session.output_snapshot,
            data_versions=session.data_versions,
            created_at=session.created_at,
            updated_at=session.updated_at,
            owner_user_id=user_id,
            owner_email=email,
            owner_company_name=company_name,
            owner_role=role,
            is_assigned_client_session=False,
        )
        for session, user_id, email, company_name, role in rows
    ]


def _build_reference_sync_finding(log: AuditLog) -> ReferenceSyncFindingOut:
    metadata = log.metadata_json or {}

    if log.action == "auto_reference_sync":
        exchange_rate = metadata.get("exchange_rate") or {}
        diesel_price = metadata.get("diesel_price") or {}
        grid_emission = metadata.get("grid_emission") or {}
        vcm_price = metadata.get("vcm_price") or {}
        summary_parts = []
        if exchange_rate.get("usd_to_lkr") is not None:
            summary_parts.append(f"USD/LKR at {exchange_rate['usd_to_lkr']}")
        if diesel_price.get("diesel_price_lkr_per_litre_estimated") is not None:
            summary_parts.append(
                f"Diesel estimated at {diesel_price['diesel_price_lkr_per_litre_estimated']} LKR/litre"
            )
        if grid_emission.get("carbon_intensity_elec_kg_co2_per_kwh") is not None:
            summary_parts.append(
                f"Grid intensity {grid_emission['carbon_intensity_elec_kg_co2_per_kwh']} kg CO2/kWh"
            )
        if not summary_parts:
            summary_parts.append("Reference sync completed")
        return ReferenceSyncFindingOut(
            key="auto_reference_sync",
            label="Reference data sync",
            action=log.action,
            status="ok",
            summary="; ".join(summary_parts),
            details={
                "payload_version": metadata.get("payload_version"),
                "updated_fields": metadata.get("updated_fields"),
                "exchange_rate": exchange_rate,
                "diesel_price": diesel_price,
                "pucsl_tariff": metadata.get("pucsl_tariff") or {},
                "grid_emission": grid_emission,
                "vcm_price": vcm_price,
                "staleness_alert": metadata.get("staleness_alert") or {},
                "fetched_at": metadata.get("fetched_at"),
            },
            observed_at=log.created_at,
        )

    if log.action == "tariff_change_detection":
        publications = metadata.get("publications_preview") or []
        return ReferenceSyncFindingOut(
            key="tariff_change_detection",
            label="PUCSL tariff change detection",
            action=log.action,
            status="review",
            summary=f"{metadata.get('relevant_publications_found', 0)} tariff-related publications found; manual confirmation still required.",
            details={
                "publications_preview": publications,
                "note": metadata.get("note"),
                "tariff_admin_panel_reminder": metadata.get("tariff_admin_panel_reminder"),
                "fetched_at": metadata.get("fetched_at"),
            },
            observed_at=log.created_at,
        )

    if log.action == "reference_sync_staleness_alert":
        pucsl_tariff = metadata.get("pucsl_tariff") or {}
        return ReferenceSyncFindingOut(
            key="reference_sync_staleness_alert",
            label="Reference data staleness alert",
            action=log.action,
            status="warning",
            summary=str(metadata.get("alert") or "Reference data requires review."),
            details={
                "sources_requiring_admin_review": metadata.get("sources_requiring_admin_review"),
                "threshold_days": metadata.get("threshold_days"),
                "pucsl_tariff": pucsl_tariff,
                "fetched_at": metadata.get("fetched_at"),
            },
            observed_at=log.created_at,
        )

    return ReferenceSyncFindingOut(
        key=log.action or "unknown",
        label=log.entity_type or "Automation event",
        action=log.action or "unknown",
        status="info",
        summary=metadata.get("note") or "Automation event recorded.",
        details=metadata,
        observed_at=log.created_at,
    )


@router.get("/reference-sync-findings", response_model=ReferenceSyncFindingOut | None)
async def list_reference_sync_findings(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(AuditLog)
        .where(
            AuditLog.action.in_(
                ["auto_reference_sync", "tariff_change_detection", "reference_sync_staleness_alert"]
            )
        )
        .order_by(AuditLog.created_at.desc())
        .limit(1)
    )
    latest = result.scalar_one_or_none()
    return _build_reference_sync_finding(latest) if latest else None


@router.post("/sessions/{session_id}/access", response_model=SavedSessionOut)
async def get_client_session(
    session_id: str,
    payload: SessionAccessRequest,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    import uuid

    result = await db.execute(
        select(SavedSession, User).join(User, User.id == SavedSession.user_id).where(SavedSession.id == uuid.UUID(session_id))
    )
    row = result.first()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")

    session, owner = row
    if not payload.reason.strip():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Reason is required")

    await log_audit(
        db,
        str(current_user.id),
        action="admin_session_access",
        entity_type="saved_session",
        entity_id=str(session.id),
        metadata={
            "target_user_id": str(owner.id) if owner else None,
            "target_user_email": owner.email if owner else None,
            "reason": payload.reason.strip(),
            "session_name": session.session_name,
            "module": session.module,
        },
    )
    db.add(
        SessionAccessLog(
            admin_user_id=current_user.id,
            client_user_id=owner.id,
            session_id=session.id,
            session_name=session.session_name,
            module=session.module,
            reason=payload.reason.strip(),
        )
    )
    await db.commit()
    return session
