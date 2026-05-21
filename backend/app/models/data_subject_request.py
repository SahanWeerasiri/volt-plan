import uuid

from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import UUID as PGUUID

from app.db.base import Base


class DataSubjectRequest(Base):
    __tablename__ = "data_subject_requests"

    id = Column(PGUUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(PGUUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    request_type = Column(String(20), nullable=False)  # export | deletion
    status = Column(String(20), nullable=False, default="pending")
    requested_at = Column(DateTime(timezone=True), server_default=func.now())
    processed_at = Column(DateTime(timezone=True), nullable=True)
    processed_by = Column(PGUUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    notes = Column(String(2000), nullable=True)
