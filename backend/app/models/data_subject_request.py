import uuid

from sqlalchemy import JSON, Boolean, Column, String, DateTime, ForeignKey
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
    export_payload = Column(JSON, nullable=True)
    drive_queue_status = Column(String(30), nullable=False, default="none")
    drive_file_name = Column(String(255), nullable=True)
    drive_file_id = Column(String(255), nullable=True)
    drive_download_url = Column(String(2048), nullable=True)
    drive_uploaded_at = Column(DateTime(timezone=True), nullable=True)
    link_expires_at = Column(DateTime(timezone=True), nullable=True)
    downloaded_at = Column(DateTime(timezone=True), nullable=True)
    drive_deleted_at = Column(DateTime(timezone=True), nullable=True)
    cleanup_attempted = Column(Boolean, nullable=False, default=False)
