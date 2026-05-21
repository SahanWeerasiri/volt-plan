import uuid

from sqlalchemy import Boolean, Column, DateTime, Integer, Numeric, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base import Base


class BydVehicle(Base):
    __tablename__ = "byd_vehicles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    model_name = Column(String(255), nullable=False)
    vehicle_type = Column(String(100), nullable=True)
    vehicle_category = Column(String(10), nullable=False, server_default="BEV")
    drivetrain_type = Column(String(50), nullable=True)
    wltp_range_km = Column(Numeric(8, 2), nullable=True)
    real_world_range_km = Column(Numeric(8, 2), nullable=True)
    battery_capacity_kwh = Column(Numeric(8, 2), nullable=True)
    payload_kg = Column(Numeric(10, 2), nullable=True)
    passenger_capacity = Column(Integer, nullable=True)
    cargo_volume_m3 = Column(Numeric(8, 2), nullable=True)
    base_consumption_kwh_km = Column(Numeric(8, 4), nullable=True)
    # For PHEV / HEV models
    fuel_consumption_l_per_100km = Column(Numeric(8, 4), nullable=True)
    electric_range_km = Column(Numeric(8, 2), nullable=True)
    purchase_price_lkr = Column(Numeric(15, 2), nullable=True)
    annual_maintenance_lkr = Column(Numeric(12, 2), nullable=True)
    ideal_use_case = Column(Text, nullable=True)
    charging_type = Column(String(50), nullable=True)
    max_charge_rate_kw = Column(Numeric(8, 2), nullable=True)
    is_active = Column(Boolean, nullable=False, server_default="true")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
