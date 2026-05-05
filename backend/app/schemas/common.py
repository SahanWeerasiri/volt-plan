from datetime import datetime

from pydantic import BaseModel, ConfigDict


class SavedSessionOut(BaseModel):
	model_config = ConfigDict(from_attributes=True)

	id: str
	module: str | None = None
	session_name: str | None = None
	input_snapshot: dict
	output_snapshot: dict | None = None
	data_versions: dict | None = None
	created_at: datetime | None = None
	updated_at: datetime | None = None


class ReportOut(BaseModel):
	model_config = ConfigDict(from_attributes=True)

	id: str
	report_type: str | None = None
	s3_key: str | None = None
	generated_at: datetime | None = None
