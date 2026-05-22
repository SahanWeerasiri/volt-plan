from datetime import datetime, timedelta, timezone
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.generated_report import GeneratedReport
from app.models.lead import Lead
from app.models.saved_session import SavedSession
from app.models.user import User
from app.schemas.common import DashboardKpiOut, DashboardSessionOut, DashboardSnapshotOut, ReportOut
from app.services.audit_service import log as log_audit

router = APIRouter()


def _progress_pct(actual: float, target: float) -> float:
	if target <= 0:
		return 0.0
	return round((actual / target) * 100, 1)


def _status_for_progress(progress_pct: float) -> str:
	if progress_pct >= 100:
		return "on_track"
	if progress_pct >= 50:
		return "watch"
	return "review"


def _display_value(actual: float, unit: str | None) -> str:
	if unit == "%":
		return f"{actual:.1f}%"
	if actual.is_integer():
		return f"{int(actual):,}"
	return f"{actual:,.1f}"


async def _fetch_dashboard_sessions(db: AsyncSession, current_user: User) -> list[DashboardSessionOut]:
	query = (
		select(
			SavedSession,
			User.id,
			User.email,
			User.company_name,
			User.role,
		)
		.join(User, SavedSession.user_id == User.id)
	)

	if current_user.role == "admin":
		query = query.order_by(SavedSession.updated_at.desc())
	elif current_user.role == "sales_rep":
		query = query.where(
			or_(
				SavedSession.user_id == current_user.id,
				User.assigned_rep_id == current_user.id,
			)
		).order_by(SavedSession.updated_at.desc())
	else:
		query = query.where(SavedSession.user_id == current_user.id).order_by(SavedSession.updated_at.desc())

	result = await db.execute(query)
	rows = result.all()
	return [
		DashboardSessionOut(
			id=session.id,
			module=session.module,
			session_name=session.session_name,
			input_snapshot=session.input_snapshot,
			output_snapshot=session.output_snapshot,
			data_versions=session.data_versions,
			created_at=session.created_at,
			updated_at=session.updated_at,
			owner_user_id=user_id,
			owner_email=email,
			owner_company_name=company_name,
			owner_role=role,
			is_assigned_client_session=(current_user.role == "sales_rep" and user_id != current_user.id),
		)
		for session, user_id, email, company_name, role in rows
	]


async def _fetch_dashboard_reports(db: AsyncSession, current_user: User) -> list[ReportOut]:
	result = await db.execute(
		select(GeneratedReport)
		.where(GeneratedReport.user_id == current_user.id)
		.order_by(GeneratedReport.generated_at.desc())
	)
	reports = result.scalars().all()
	return [
		ReportOut.model_validate(
			{
				"id": report.id,
				"report_type": report.report_type,
				"client_name": current_user.company_name,
				"generated_at": report.generated_at,
				"file_id": report.file_id,
			}
		)
		for report in reports
	]


async def _build_kpis(db: AsyncSession) -> tuple[list[DashboardKpiOut], bool, str | None]:
	corporate_accounts = float(
		(await db.scalar(select(func.count()).select_from(User).where(User.role == "corporate_client"))) or 0
	)
	tco_sessions = float(
		(await db.scalar(select(func.count()).select_from(SavedSession).where(SavedSession.module == "tco"))) or 0
	)
	esg_reports = float(
		(await db.scalar(select(func.count()).select_from(GeneratedReport).where(GeneratedReport.report_type == "esg"))) or 0
	)
	matchmaker_leads = float(
		(await db.scalar(select(func.count()).select_from(Lead).where(Lead.source_module == "matchmaker"))) or 0
	)
	won_leads = float(
		(await db.scalar(select(func.count()).select_from(Lead).where(Lead.status == "won"))) or 0
	)
	matchmaker_won_leads = float(
		(
			await db.scalar(
				select(func.count()).select_from(Lead).where(Lead.source_module == "matchmaker", Lead.status == "won")
			)
		)
		or 0
	)

	window_start = datetime.now(timezone.utc) - timedelta(days=90)
	active_users_result = await db.execute(
		select(SavedSession.user_id, func.count(SavedSession.id))
		.where(SavedSession.created_at >= window_start)
		.group_by(SavedSession.user_id)
	)
	active_rows = active_users_result.all()
	active_user_count = len(active_rows)
	returning_user_count = sum(1 for _, session_count in active_rows if session_count and session_count > 1)
	returning_user_rate = round((returning_user_count / active_user_count) * 100, 1) if active_user_count else 0.0
	lead_conversion_rate = round((won_leads / matchmaker_leads) * 100, 1) if matchmaker_leads else 0.0

	raw_kpis = [
		("registered_corporate_accounts", "Registered corporate accounts", 150.0, corporate_accounts, None),
		("module_a_sessions_completed", "Module A sessions completed", 300.0, tco_sessions, None),
		("esg_reports_generated", "ESG reports generated", 100.0, esg_reports, None),
		("matchmaker_leads_created", "Matchmaker leads created", 75.0, matchmaker_leads, None),
		("lead_to_sale_conversion_rate", "Lead-to-sale conversion rate", 20.0, lead_conversion_rate, "%"),
		("fleet_vehicles_attributed", "Fleet vehicles attributed to Volt-Plan leads", 500.0, matchmaker_won_leads, None),
		("returning_user_rate", "Returning user rate", 40.0, returning_user_rate, "%"),
	]
	kpis = []
	for key, label, target, actual, unit in raw_kpis:
		progress_pct = _progress_pct(actual, target)
		kpis.append(
			DashboardKpiOut(
				key=key,
				label=label,
				target=target,
				actual=actual,
				unit=unit,
				display_value=_display_value(actual, unit),
				progress_pct=progress_pct,
				status=_status_for_progress(progress_pct),
				needs_review=progress_pct < 50,
			)
		)

	needs_strategic_review = any(kpi.needs_review for kpi in kpis)
	review_summary = (
		"One or more Year 1 KPIs are below 50% of target. Trigger a strategic review to check UX, outreach, or data quality."
		if needs_strategic_review
		else None
	)
	return kpis, needs_strategic_review, review_summary


async def _build_som_capacity(db: AsyncSession) -> dict[str, float | int | bool | str]:
	sales_rep_count = int(
		(await db.scalar(select(func.count()).select_from(User).where(User.role == "sales_rep"))) or 0
	)
	accounts_per_rep = 15.0
	# ML-USAGE: simple capacity equation for now; replace with a data-driven forecast once enough pipeline history exists.
	som_ceiling_accounts = float(sales_rep_count) * accounts_per_rep
	return {
		"sales_rep_count": sales_rep_count,
		"accounts_per_rep": accounts_per_rep,
		"som_ceiling_accounts": som_ceiling_accounts,
		"hiring_signal": som_ceiling_accounts < 100,
		"note": "Bottom-up SOM ceiling based on current fleet rep capacity.",
	}


@router.get("/sessions", response_model=list[DashboardSessionOut])
async def list_dashboard_sessions(
	db: AsyncSession = Depends(get_db),
	current_user: User = Depends(get_current_user),
):
	return await _fetch_dashboard_sessions(db, current_user)


@router.get("/overview", response_model=DashboardSnapshotOut)
async def get_dashboard_overview(
	db: AsyncSession = Depends(get_db),
	current_user: User = Depends(get_current_user),
):
	sessions = await _fetch_dashboard_sessions(db, current_user)
	reports = await _fetch_dashboard_reports(db, current_user)
	kpis, needs_strategic_review, review_summary = await _build_kpis(db)
	som_capacity = await _build_som_capacity(db)
	return DashboardSnapshotOut(
		kpis=kpis,
		sessions=sessions,
		reports=reports,
		som_capacity=som_capacity,
		needs_strategic_review=needs_strategic_review,
		review_summary=review_summary,
	)


@router.delete("/sessions/{session_id}")
async def delete_dashboard_session(
	session_id: str,
	db: AsyncSession = Depends(get_db),
	current_user: User = Depends(get_current_user),
):
	try:
		session_uuid = uuid.UUID(session_id)
	except ValueError as exc:
		raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid session id") from exc

	result = await db.execute(
		select(SavedSession).where(SavedSession.id == session_uuid)
	)
	session = result.scalar_one_or_none()
	if not session:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")

	if current_user.role != "admin" and session.user_id != current_user.id:
		raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed to delete this session")

	await log_audit(
		db,
		str(current_user.id),
		action="session_deleted",
		entity_type="saved_session",
		entity_id=str(session.id),
		metadata={
			"module": session.module,
			"owner_user_id": str(session.user_id) if session.user_id else None,
		},
	)
	await db.delete(session)
	await db.commit()
	return {"status": "deleted"}