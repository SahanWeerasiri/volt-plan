from fastapi import APIRouter
from app.api.v1 import auth, tco, simulator, esg, matchmaker, reports, admin, reference, dashboard, account

router = APIRouter()
router.include_router(auth.router,        prefix="/auth",        tags=["Auth"])
router.include_router(tco.router,         prefix="/tco",         tags=["TCO Engine"])
router.include_router(simulator.router,   prefix="/simulator",   tags=["Simulator"])
router.include_router(esg.router,         prefix="/esg",         tags=["ESG Reporter"])
router.include_router(matchmaker.router,  prefix="/matchmaker",  tags=["Fleet Matchmaker"])
router.include_router(matchmaker.leads_router,                   tags=["Fleet Matchmaker"])
router.include_router(reports.router,     prefix="/reports",     tags=["Reports"])
router.include_router(reference.router,   prefix="/reference",   tags=["Reference Data"])
router.include_router(admin.router,       prefix="/admin",       tags=["Admin"])
router.include_router(dashboard.router,   prefix="/dashboard",   tags=["Dashboard"])
router.include_router(account.router,     prefix="",              tags=["Account"])
