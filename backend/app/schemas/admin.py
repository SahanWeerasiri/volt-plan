from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class BydVehicleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    model_name: str
    vehicle_type: str | None = None
    vehicle_category: str | None = None
    drivetrain_type: str | None = None
    real_world_range_km: float | None = None
    payload_kg: float | None = None
    purchase_price_lkr: float | None = None
    is_active: bool


class BydVehicleCreate(BaseModel):
    model_name: str
    vehicle_type: str | None = None
    vehicle_category: str | None = "BEV"
    drivetrain_type: str | None = None
    wltp_range_km: float | None = None
    real_world_range_km: float | None = None
    battery_capacity_kwh: float | None = None
    payload_kg: float | None = None
    fuel_consumption_l_per_100km: float | None = None
    electric_range_km: float | None = None
    passenger_capacity: int | None = None
    cargo_volume_m3: float | None = None
    base_consumption_kwh_km: float | None = None
    purchase_price_lkr: float | None = None
    annual_maintenance_lkr: float | None = None
    ideal_use_case: str | None = None
    charging_type: str | None = None
    max_charge_rate_kw: float | None = None
    is_active: bool = True


class BydVehicleUpdate(BaseModel):
    model_name: str | None = None
    vehicle_type: str | None = None
    vehicle_category: str | None = None
    drivetrain_type: str | None = None
    wltp_range_km: float | None = None
    real_world_range_km: float | None = None
    battery_capacity_kwh: float | None = None
    payload_kg: float | None = None
    fuel_consumption_l_per_100km: float | None = None
    electric_range_km: float | None = None
    passenger_capacity: int | None = None
    cargo_volume_m3: float | None = None
    base_consumption_kwh_km: float | None = None
    purchase_price_lkr: float | None = None
    annual_maintenance_lkr: float | None = None
    ideal_use_case: str | None = None
    charging_type: str | None = None
    max_charge_rate_kw: float | None = None
    is_active: bool | None = None


class TariffTableOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    tariff_category: str
    base_rate_per_kwh: float
    demand_charge_kva: float | None = None
    fuel_adj_surcharge: float | None = None
    fixed_charge_month: float | None = None
    effective_from: date
    is_current: bool
    source_ref: str | None = None


class TariffTableCreate(BaseModel):
    tariff_category: str
    base_rate_per_kwh: float
    demand_charge_kva: float | None = None
    fuel_adj_surcharge: float | None = None
    fixed_charge_month: float | None = None
    effective_from: date
    is_current: bool = True
    source_ref: str | None = None


class TariffTableUpdate(BaseModel):
    tariff_category: str | None = None
    base_rate_per_kwh: float | None = None
    demand_charge_kva: float | None = None
    fuel_adj_surcharge: float | None = None
    fixed_charge_month: float | None = None
    effective_from: date | None = None
    is_current: bool | None = None
    source_ref: str | None = None


class EmissionFactorOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    factor_type: str
    value: float
    unit: str | None = None
    source: str | None = None
    effective_from: date
    is_current: bool


class EmissionFactorCreate(BaseModel):
    factor_type: str
    value: float
    unit: str | None = None
    source: str | None = None
    effective_from: date
    is_current: bool = True
    notes: str | None = None


class EmissionFactorUpdate(BaseModel):
    factor_type: str | None = None
    value: float | None = None
    unit: str | None = None
    source: str | None = None
    effective_from: date | None = None
    is_current: bool | None = None
    notes: str | None = None


class FinancingPartnerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    partner_name: str
    annual_rate_pct: float
    min_tenure_months: int | None = None
    max_tenure_months: int | None = None
    min_down_pct: float | None = None
    processing_fee_pct: float | None = None
    is_active: bool


class FinancingPartnerCreate(BaseModel):
    partner_name: str
    annual_rate_pct: float
    min_tenure_months: int | None = None
    max_tenure_months: int | None = None
    min_down_pct: float | None = None
    processing_fee_pct: float | None = None
    is_active: bool = True


class FinancingPartnerUpdate(BaseModel):
    partner_name: str | None = None
    annual_rate_pct: float | None = None
    min_tenure_months: int | None = None
    max_tenure_months: int | None = None
    min_down_pct: float | None = None
    processing_fee_pct: float | None = None
    is_active: bool | None = None


class ChargerSpecOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    charger_type: str | None = None
    power_kw: float | None = None
    unit_cost_lkr: float | None = None
    civil_works_cost_lkr: float | None = None
    panel_upgrade_cost_lkr: float | None = None
    is_active: bool


class ChargerSpecCreate(BaseModel):
    charger_type: str | None = None
    power_kw: float | None = None
    unit_cost_lkr: float | None = None
    civil_works_cost_lkr: float | None = None
    panel_upgrade_cost_lkr: float | None = None
    is_active: bool = True


class ChargerSpecUpdate(BaseModel):
    charger_type: str | None = None
    power_kw: float | None = None
    unit_cost_lkr: float | None = None
    civil_works_cost_lkr: float | None = None
    panel_upgrade_cost_lkr: float | None = None
    is_active: bool | None = None


class ReferenceDataConfigOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    diesel_price_lkr: float
    usd_lkr_rate: float
    vcm_price_usd_tonne: float
    updated_at: datetime | None = None
    updated_by: UUID | None = None


class ReferenceDataConfigUpdate(BaseModel):
    diesel_price_lkr: float | None = None
    usd_lkr_rate: float | None = None
    vcm_price_usd_tonne: float | None = None


class SimulatorAdjustmentFactorsOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    payload_factor_pct: float
    elevation_kwh_per_m: float
    ac_load_factor_day: float
    ac_load_factor_night: float
    urban_factor: float
    highway_factor: float
    passenger_factor_pct: float
    regen_recovery_factor: float
    min_safe_soc_buffer_pct: float
    ceb_demand_charge_lkr_per_kva: float | None = None
    panel_upgrade_cost_lkr_per_kva: float | None = None
    calibration_version: int | None = None
    calibration_sample_trips: int | None = None
    calibration_max_error_pct: float | None = None
    calibration_validated_at: datetime | None = None
    calibration_notes: str | None = None
    updated_at: datetime | None = None


class SimulatorAdjustmentFactorsUpdate(BaseModel):
    payload_factor_pct: float | None = None
    elevation_kwh_per_m: float | None = None
    ac_load_factor_day: float | None = None
    ac_load_factor_night: float | None = None
    urban_factor: float | None = None
    highway_factor: float | None = None
    passenger_factor_pct: float | None = None
    regen_recovery_factor: float | None = None
    min_safe_soc_buffer_pct: float | None = None
    ceb_demand_charge_lkr_per_kva: float | None = None
    panel_upgrade_cost_lkr_per_kva: float | None = None
    calibration_version: int | None = None
    calibration_sample_trips: int | None = None
    calibration_max_error_pct: float | None = None
    calibration_validated_at: datetime | None = None
    calibration_notes: str | None = None


class EsgAdjustmentFactorsOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    trees_equivalent_co2_kg: float
    km_not_driven_co2_kg: float
    updated_at: datetime | None = None


class EsgAdjustmentFactorsUpdate(BaseModel):
    trees_equivalent_co2_kg: float | None = None
    km_not_driven_co2_kg: float | None = None


class MatchmakerAdjustmentFactorsOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    min_match_score: float
    updated_at: datetime | None = None


class MatchmakerAdjustmentFactorsUpdate(BaseModel):
    min_match_score: float | None = None


class LeadOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID | None = None
    vehicle_id: UUID | None = None
    assigned_rep_id: UUID | None = None
    source_module: str | None = None
    status: str | None = None
    notes: str | None = None
    created_at: datetime | None = None


class LeadReassignRequest(BaseModel):
    assigned_rep_id: UUID | None


class AuditLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID | None = None
    action: str | None = None
    entity_type: str | None = None
    entity_id: UUID | None = None
    metadata_json: dict | None = None
    created_at: datetime | None = None


class SessionAccessRequest(BaseModel):
    reason: str


class ReferenceSyncFindingOut(BaseModel):
    key: str
    label: str
    action: str
    status: str
    summary: str
    details: dict | None = None
    observed_at: datetime | None = None


class DataProcessingRegisterOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    data_category: str
    legal_basis: str
    retention_days: int | None = None
    processors: str | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None


class DataProcessingRegisterCreate(BaseModel):
    data_category: str
    legal_basis: str
    retention_days: int | None = None
    processors: str | None = None


class DataProcessingRegisterUpdate(BaseModel):
    data_category: str | None = None
    legal_basis: str | None = None
    retention_days: int | None = None
    processors: str | None = None


class DataSubjectRequestOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    request_type: str
    status: str
    requested_at: datetime | None = None
    processed_at: datetime | None = None
    processed_by: UUID | None = None
    notes: str | None = None
    export_payload: dict | None = None
    drive_queue_status: str | None = None
    drive_file_name: str | None = None
    drive_file_id: str | None = None
    drive_download_url: str | None = None
    drive_uploaded_at: datetime | None = None
    link_expires_at: datetime | None = None
    downloaded_at: datetime | None = None
    drive_deleted_at: datetime | None = None


class DataSubjectRequestCreate(BaseModel):
    request_type: str  # export | deletion

