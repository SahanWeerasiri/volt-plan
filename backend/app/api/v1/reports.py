from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload
from uuid import UUID

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.generated_report import GeneratedReport
from app.models.user import User
from app.schemas.common import ReportOut
from app.services.google_drive_service import get_file_download_url
from app.services.audit_service import log as log_audit

router = APIRouter()


@router.get("", response_model=list[ReportOut])
async def list_reports(db: AsyncSession = Depends(get_db), current_user=Depends(get_current_user)):
	result = await db.execute(
		select(GeneratedReport)
		.where(GeneratedReport.user_id == current_user.id)
		.order_by(GeneratedReport.generated_at.desc())
	)
	reports = result.scalars().all()
	
	print(f"\n=== DEBUG: list_reports called ===")
	print(f"Found {len(reports)} reports for user {current_user.id}")
	
	# Manually map to include clientName using model_validate for proper serialization
	mapped_reports = []
	for report in reports:
		data = {
			"id": report.id,
			"report_type": report.report_type,
			"client_name": current_user.company_name,
			"generated_at": report.generated_at,
			"file_id": report.file_id,
		}
		report_out = ReportOut.model_validate(data)
		mapped_reports.append(report_out)
	
	return mapped_reports


@router.get("/{report_id}/url")
async def get_report_url(
	report_id: UUID,
	db: AsyncSession = Depends(get_db),
	current_user=Depends(get_current_user),
):
	result = await db.execute(
		select(GeneratedReport).where(
			GeneratedReport.id == report_id,
			GeneratedReport.user_id == current_user.id,
		)
	)
	report = result.scalar_one_or_none()
	if not report:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found")
	if not report.file_id:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not available")
	
	# Log report download
	await log_audit(
		db,
		str(current_user.id),
		action="report_download",
		entity_type="generated_report",
		entity_id=str(report.id),
		metadata={"report_type": report.report_type, "file_id": report.file_id},
	)
	await db.commit()
	
	try:
		download_url = get_file_download_url(report.file_id)
	except RuntimeError as exc:
		raise HTTPException(
			status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
			detail=str(exc),
		) from exc
	return {"download_url": download_url}
