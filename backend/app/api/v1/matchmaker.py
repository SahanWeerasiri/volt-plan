from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, require_sales_rep_or_admin
from app.db.session import get_db
from app.models.byd_vehicle import BydVehicle
from app.models.lead import Lead
from app.models.matchmaker_config import MatchmakerAdjustmentFactors
from app.models.user import User
from app.schemas.matchmaker import (
	LeadCreate,
	MatchmakerRequest,
	MatchmakerResult,
	Recommendation,
	SalesRepLeadOut,
	SalesRepLeadUpdate,
)
from app.services.matchmaker_service import build_priority_weights, generate_why_text, rank_vehicles
from app.services.email_service import send_lead_notification

router = APIRouter()
leads_router = APIRouter()


async def _resolve_sales_rep_for_lead(db: AsyncSession, current_user: User) -> User | None:
	"""Resolve the sales rep for a new lead.

	Priority:
	1. Use the rep already assigned to the client, if one exists.
	2. Otherwise, rotate to the next sales rep based on the last assigned lead.
	"""
	if current_user.assigned_rep_id:
		rep_result = await db.execute(
			select(User).where(
				User.id == current_user.assigned_rep_id,
				User.role == "sales_rep",
			)
		)
		rep = rep_result.scalar_one_or_none()
		if rep:
			return rep

	sales_rep_result = await db.execute(
		select(User)
		.where(User.role == "sales_rep")
		.order_by(User.created_at.asc(), User.id.asc())
	)
	sales_reps = sales_rep_result.scalars().all()
	if not sales_reps:
		return None

	last_assigned_result = await db.execute(
		select(Lead.assigned_rep_id)
		.where(Lead.assigned_rep_id.is_not(None))
		.order_by(Lead.created_at.desc(), Lead.id.desc())
		.limit(1)
	)
	last_assigned_rep_id = last_assigned_result.scalar_one_or_none()
	if not last_assigned_rep_id:
		return sales_reps[0]

	for index, rep in enumerate(sales_reps):
		if rep.id == last_assigned_rep_id:
			return sales_reps[(index + 1) % len(sales_reps)]

	return sales_reps[0]


@router.post("/recommend", response_model=MatchmakerResult)
async def recommend(payload: MatchmakerRequest, db: AsyncSession = Depends(get_db)):
	result = await db.execute(select(BydVehicle).where(BydVehicle.is_active.is_(True)))
	vehicles = result.scalars().all()
	
	# Fetch admin-configured min_match_score, use request value if provided, else use DB default
	config_result = await db.execute(select(MatchmakerAdjustmentFactors))
	config = config_result.scalar_one_or_none()
	min_threshold = payload.min_match_score if payload.min_match_score != 70 else (float(config.min_match_score) if config else 70.0)
	
	priority_weights = build_priority_weights(payload.priority_ranking)
	user_inputs = payload.model_dump()
	scores = rank_vehicles(vehicles, user_inputs, priority_weights, min_threshold)
	recommendations = []
	for score in scores[:3]:
		vehicle = next(v for v in vehicles if str(v.id) == score.vehicle_id)
		recommendations.append(
			Recommendation(
				id=score.vehicle_id,
				model_name=score.model_name,
				match_score=int(score.match_score),
				range_km=float(vehicle.real_world_range_km or 0),
				payload_kg=float(vehicle.payload_kg or 0),
				price_lkr=float(vehicle.purchase_price_lkr or 0),
				vehicle_category=vehicle.vehicle_category,
				why_fits=generate_why_text(vehicle, score, user_inputs),
			)
		)
	return MatchmakerResult(recommendations=recommendations)


async def _create_lead(
	payload: LeadCreate,
	db: AsyncSession = Depends(get_db),
	current_user=Depends(get_current_user),
):
	assigned_rep = await _resolve_sales_rep_for_lead(db, current_user)
	lead = Lead(
		user_id=current_user.id,
		vehicle_id=payload.vehicle_id,
		assigned_rep_id=assigned_rep.id if assigned_rep else current_user.assigned_rep_id,
		source_module=payload.source_module,
		status="new",
		notes=payload.notes,
	)
	db.add(lead)
	await db.commit()
	await db.refresh(lead)
	
	# Route to assigned sales rep if present
	if lead.assigned_rep_id:
		try:
			rep_result = await db.execute(select(User).where(User.id == lead.assigned_rep_id))
			rep = rep_result.scalar_one_or_none()
			if rep:
				# Send notification email to the assigned rep
				vehicle_result = await db.execute(select(BydVehicle).where(BydVehicle.id == payload.vehicle_id))
				vehicle = vehicle_result.scalar_one_or_none()
				await send_lead_notification(rep, current_user, vehicle, lead)
		except Exception as e:
			# Log but don't fail the lead creation if email fails
			import logging
			logger = logging.getLogger(__name__)
			logger.error(f"Failed to send lead notification: {e}")
	
	return {"id": str(lead.id), "status": lead.status}


@router.post("/leads")
async def create_matchmaker_lead(
	payload: LeadCreate,
	db: AsyncSession = Depends(get_db),
	current_user=Depends(get_current_user),
):
	return await _create_lead(payload=payload, db=db, current_user=current_user)


@leads_router.post("/leads")
async def create_lead(
	payload: LeadCreate,
	db: AsyncSession = Depends(get_db),
	current_user=Depends(get_current_user),
):
	return await _create_lead(payload=payload, db=db, current_user=current_user)


@router.get("/sales-rep/leads", response_model=list[SalesRepLeadOut])
async def list_sales_rep_leads(
	db: AsyncSession = Depends(get_db),
	current_user=Depends(require_sales_rep_or_admin),
):
	query = (
		select(Lead, BydVehicle.model_name, User.id, User.company_name, User.contact_name, User.email)
		.join(User, Lead.user_id == User.id)
		.outerjoin(BydVehicle, Lead.vehicle_id == BydVehicle.id)
	)

	if current_user.role == "admin":
		query = query.order_by(Lead.created_at.desc())
	else:
		query = query.where(Lead.assigned_rep_id == current_user.id).order_by(Lead.created_at.desc())

	result = await db.execute(query)
	rows = result.all()
	return [
		SalesRepLeadOut(
			id=lead.id,
			vehicle_id=lead.vehicle_id,
			vehicle_model_name=vehicle_model_name,
			client_user_id=client_user_id,
			client_company_name=client_company_name,
			client_contact_name=client_contact_name,
			client_email=client_email,
			source_module=lead.source_module,
			status=lead.status,
			notes=lead.notes,
			created_at=lead.created_at.isoformat() if lead.created_at else None,
		)
		for lead, vehicle_model_name, client_user_id, client_company_name, client_contact_name, client_email in rows
	]


@router.patch("/sales-rep/leads/{lead_id}", response_model=SalesRepLeadOut)
async def update_sales_rep_lead(
	lead_id: str,
	payload: SalesRepLeadUpdate,
	db: AsyncSession = Depends(get_db),
	current_user=Depends(require_sales_rep_or_admin),
):
	result = await db.execute(select(Lead).where(Lead.id == lead_id))
	lead = result.scalar_one_or_none()
	if not lead:
		raise HTTPException(status_code=404, detail="Lead not found")

	if current_user.role != "admin" and lead.assigned_rep_id != current_user.id:
		raise HTTPException(status_code=403, detail="Lead not assigned to you")

	if payload.status is not None:
		lead.status = payload.status
	if payload.notes is not None:
		lead.notes = payload.notes

	await db.commit()
	await db.refresh(lead)

	vehicle_result = await db.execute(select(BydVehicle.model_name).where(BydVehicle.id == lead.vehicle_id))
	vehicle_model_name = vehicle_result.scalar_one_or_none()
	client_result = await db.execute(select(User).where(User.id == lead.user_id))
	client = client_result.scalar_one_or_none()

	return SalesRepLeadOut(
		id=lead.id,
		vehicle_id=lead.vehicle_id,
		vehicle_model_name=vehicle_model_name,
		client_user_id=lead.user_id,
		client_company_name=client.company_name if client else None,
		client_contact_name=client.contact_name if client else None,
		client_email=client.email if client else None,
		source_module=lead.source_module,
		status=lead.status,
		notes=lead.notes,
		created_at=lead.created_at.isoformat() if lead.created_at else None,
	)
