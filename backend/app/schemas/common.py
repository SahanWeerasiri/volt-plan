from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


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


class DashboardSessionOut(SavedSessionOut):
	owner_user_id: UUID | None = None
	owner_email: str | None = None
	owner_company_name: str | None = None
	owner_role: str | None = None
	is_assigned_client_session: bool = False


class ReportOut(BaseModel):
	model_config = ConfigDict(from_attributes=True, populate_by_name=True)

	id: UUID
	reportType: str | None = Field(None, alias="report_type")
	clientName: str | None = Field(None, alias="client_name")
	createdAt: datetime | None = Field(None, alias="generated_at")
	fileId: str | None = Field(None, alias="file_id")
