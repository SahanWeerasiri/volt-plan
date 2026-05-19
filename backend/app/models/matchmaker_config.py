from datetime import datetime
from uuid import uuid4

from sqlalchemy import DECIMAL, DateTime, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class MatchmakerAdjustmentFactors(Base):
    __tablename__ = "matchmaker_adjustment_factors"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid4()))
    min_match_score: Mapped[float] = mapped_column(DECIMAL(5, 2), nullable=False, default=70.0)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)
