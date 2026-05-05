import uuid

from sqlalchemy import Column, DateTime, ForeignKey, String
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.sql import func

from app.db.base import Base


class ReferenceDataVersion(Base):
    __tablename__ = "reference_data_versions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    table_name = Column(String(100), nullable=False)
    record_id = Column(UUID(as_uuid=True), nullable=False)
    changed_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    previous_value = Column(JSONB, nullable=True)
    new_value = Column(JSONB, nullable=True)
    changed_at = Column(DateTime(timezone=True), server_default=func.now())
