import uuid

from sqlalchemy import Boolean, Column, Date, DateTime, Numeric, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base import Base


class TariffTable(Base):
    __tablename__ = "tariff_tables"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tariff_category = Column(String(100), nullable=False)
    base_rate_per_kwh = Column(Numeric(10, 4), nullable=False)
    demand_charge_kva = Column(Numeric(10, 4), nullable=True)
    fuel_adj_surcharge = Column(Numeric(10, 4), nullable=True)
    fixed_charge_month = Column(Numeric(10, 2), nullable=True)
    effective_from = Column(Date, nullable=False)
    is_current = Column(Boolean, nullable=False, server_default="true")
    source_ref = Column(String(255), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
