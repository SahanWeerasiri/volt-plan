import uuid

from sqlalchemy import Column, DateTime, Numeric
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base import Base


class EsgAdjustmentFactors(Base):
	__tablename__ = "esg_adjustment_factors"

	id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
	# CO₂ equivalent metrics
	trees_equivalent_co2_kg = Column(Numeric(8, 2), nullable=False, server_default="21.00")
	km_not_driven_co2_kg = Column(Numeric(8, 4), nullable=False, server_default="0.21")
	updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
