from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class SavedSessionOut(BaseModel):
	model_config = ConfigDict(from_attributes=True)

	id: UUID
	module: str | None = None
	session_name: str | None = None
	input_snapshot: dict
	output_snapshot: dict | None = None
	data_versions: dict | None = None
	created_at: datetime | None = None
	updated_at: datetime | None = None


class ReportOut(BaseModel):
	model_config = ConfigDict(from_attributes=True)

	id: UUID
	report_type: str | None = None
	file_id: str | None = None
	generated_at: datetime | None = None
