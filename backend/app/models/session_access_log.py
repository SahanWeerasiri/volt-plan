import uuid

from sqlalchemy import Column, DateTime, ForeignKey, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base import Base


class SessionAccessLog(Base):
    __tablename__ = "session_access_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    admin_user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    client_user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    session_id = Column(UUID(as_uuid=True), ForeignKey("saved_sessions.id"), nullable=False)
    session_name = Column(String(255), nullable=True)
    module = Column(String(50), nullable=True)
    reason = Column(String(1000), nullable=False)
    accessed_at = Column(DateTime(timezone=True), server_default=func.now())