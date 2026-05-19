from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.byd_vehicle import BydVehicle
from app.models.lead import Lead
from app.models.matchmaker_config import MatchmakerAdjustmentFactors
from app.models.user import User
from app.schemas.matchmaker import LeadCreate, MatchmakerRequest, MatchmakerResult, Recommendation
from app.services.matchmaker_service import build_priority_weights, generate_why_text, rank_vehicles
from app.services.email_service import send_lead_notification

router = APIRouter()
leads_router = APIRouter()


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
				why_fits=generate_why_text(vehicle, score, user_inputs),
			)
		)
	return MatchmakerResult(recommendations=recommendations)


async def _create_lead(
	payload: LeadCreate,
	db: AsyncSession = Depends(get_db),
	current_user=Depends(get_current_user),
):
	lead = Lead(
		user_id=current_user.id,
		vehicle_id=payload.vehicle_id,
		assigned_rep_id=current_user.assigned_rep_id,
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
