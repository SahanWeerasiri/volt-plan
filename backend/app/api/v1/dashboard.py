from fastapi import APIRouter, Depends
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.saved_session import SavedSession
from app.models.user import User
from app.schemas.common import DashboardSessionOut

router = APIRouter()


@router.get("/sessions", response_model=list[DashboardSessionOut])
async def list_dashboard_sessions(
	db: AsyncSession = Depends(get_db),
	current_user: User = Depends(get_current_user),
):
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
		query = query.where(
			SavedSession.user_id == current_user.id
		).order_by(SavedSession.updated_at.desc())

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