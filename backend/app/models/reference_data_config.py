import uuid

from sqlalchemy import Column, DateTime, ForeignKey, Numeric
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base import Base


class ReferenceDataConfig(Base):
    __tablename__ = "reference_data_config"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    diesel_price_lkr = Column(Numeric(10, 4), nullable=False)
    usd_lkr_rate = Column(Numeric(10, 4), nullable=False)
    vcm_price_usd_tonne = Column(Numeric(10, 4), nullable=False)
    solar_discount_factor = Column(Numeric(5, 4), nullable=True, server_default="0")
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    updated_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
