import uuid

from sqlalchemy import Boolean, Column, Date, DateTime, Numeric, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base import Base


class EmissionFactor(Base):
    __tablename__ = "emission_factors"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    factor_type = Column(String(100), nullable=False)
    value = Column(Numeric(10, 6), nullable=False)
    unit = Column(String(50), nullable=True)
    source = Column(String(255), nullable=True)
    effective_from = Column(Date, nullable=False)
    is_current = Column(Boolean, nullable=False, server_default="true")
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
