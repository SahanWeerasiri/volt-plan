import uuid

from sqlalchemy import Boolean, Column, DateTime, Integer, Numeric, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base import Base


class FinancingPartner(Base):
    __tablename__ = "financing_partners"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    partner_name = Column(String(255), nullable=False)
    annual_rate_pct = Column(Numeric(6, 4), nullable=False)
    min_tenure_months = Column(Integer, nullable=True)
    max_tenure_months = Column(Integer, nullable=True)
    min_down_pct = Column(Numeric(5, 2), nullable=True)
    processing_fee_pct = Column(Numeric(5, 2), nullable=True)
    is_active = Column(Boolean, nullable=False, server_default="true")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
