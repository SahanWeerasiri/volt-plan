import uuid

from sqlalchemy import Column, String, Integer, DateTime
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import UUID as PGUUID

from app.db.base import Base


class DataProcessingRegister(Base):
    __tablename__ = "data_processing_register"

    id = Column(PGUUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    data_category = Column(String(200), nullable=False)  # e.g., contact details, company profile
    legal_basis = Column(String(200), nullable=False)  # e.g., consent | legitimate_interest
    retention_days = Column(Integer, nullable=True)
    processors = Column(String(1000), nullable=True)  # comma-separated list of third-party processors
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
