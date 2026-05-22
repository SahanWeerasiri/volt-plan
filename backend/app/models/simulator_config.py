import uuid

from sqlalchemy import Column, DateTime, Integer, Numeric, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base import Base


class SimulatorAdjustmentFactors(Base):
    __tablename__ = "simulator_adjustment_factors"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    payload_factor_pct = Column(Numeric(5, 2), nullable=False, server_default="10.00")
    elevation_kwh_per_m = Column(Numeric(8, 6), nullable=False, server_default="0.0027")
    ac_load_factor_day = Column(Numeric(5, 3), nullable=False, server_default="1.100")
    ac_load_factor_night = Column(Numeric(5, 3), nullable=False, server_default="1.050")
    urban_factor = Column(Numeric(5, 3), nullable=False, server_default="1.050")
    highway_factor = Column(Numeric(5, 3), nullable=False, server_default="1.000")
    passenger_factor_pct = Column(Numeric(5, 3), nullable=False, server_default="0.500")
    regen_recovery_factor = Column(Numeric(5, 3), nullable=False, server_default="0.650")
    min_safe_soc_buffer_pct = Column(Numeric(5, 2), nullable=False, server_default="15.00")
    ceb_demand_charge_lkr_per_kva = Column(Numeric(10, 2), nullable=True)
    panel_upgrade_cost_lkr_per_kva = Column(Numeric(12, 2), nullable=True)
    calibration_version = Column(Integer, nullable=True)
    calibration_sample_trips = Column(Integer, nullable=True)
    calibration_max_error_pct = Column(Numeric(5, 2), nullable=True)
    calibration_validated_at = Column(DateTime(timezone=True), nullable=True)
    calibration_notes = Column(String(2000), nullable=True)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
