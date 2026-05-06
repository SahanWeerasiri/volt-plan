from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.generated_report import GeneratedReport
from app.schemas.common import ReportOut
from app.services.s3_service import get_presigned_url
from app.services.audit_service import log as log_audit

router = APIRouter()


@router.get("", response_model=list[ReportOut])
async def list_reports(db: AsyncSession = Depends(get_db), current_user=Depends(get_current_user)):
	result = await db.execute(
		select(GeneratedReport).where(GeneratedReport.user_id == current_user.id)
	)
	return result.scalars().all()


@router.get("/{report_id}/url")
async def get_report_url(
	report_id: str,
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
	if not report.s3_key:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not available")
	
	# Log report download
	await log_audit(
		db,
		str(current_user.id),
		action="report_download",
		entity_type="generated_report",
		entity_id=str(report.id),
		metadata={"report_type": report.report_type, "s3_key": report.s3_key},
	)
	await db.commit()
	
	download_url = get_presigned_url(report.s3_key)
	return {"download_url": download_url}
