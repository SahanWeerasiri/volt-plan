import uuid

from sqlalchemy import Boolean, Column, DateTime, Numeric, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base import Base


class ChargerSpec(Base):
    __tablename__ = "charger_specs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    charger_type = Column(String(100), nullable=True)
    power_kw = Column(Numeric(8, 2), nullable=True)
    unit_cost_lkr = Column(Numeric(12, 2), nullable=True)
    civil_works_cost_lkr = Column(Numeric(12, 2), nullable=True)
    panel_upgrade_cost_lkr = Column(Numeric(12, 2), nullable=True)
    is_active = Column(Boolean, nullable=False, server_default="true")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
