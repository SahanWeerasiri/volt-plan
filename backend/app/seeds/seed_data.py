import uuid
from datetime import date

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.audit_log import AuditLog
from app.models.byd_vehicle import BydVehicle
from app.models.charger_spec import ChargerSpec
from app.models.emission_factor import EmissionFactor
from app.models.esg_adjustment_factors import EsgAdjustmentFactors
from app.models.financing_partner import FinancingPartner
from app.models.matchmaker_config import MatchmakerAdjustmentFactors
from app.models.reference_data_config import ReferenceDataConfig
from app.models.simulator_config import SimulatorAdjustmentFactors
from app.models.tariff_table import TariffTable
from app.models.user import User


async def seed_users(db: AsyncSession) -> dict[str, User]:
    result = await db.execute(select(User).where(User.email == "admin@portal.com"))
    admin = result.scalar_one_or_none()
    if admin:
        return {"admin": admin}

    admin = User(
        id=uuid.uuid4(),
        asgardio_user_id="seed-admin-portal",
        email="admin@portal.com",
        company_name="Portal Admin",
        sector="operations",
        contact_name="Admin",
        phone="94 11 555 0100",
        role="admin",
        is_verified=True,
    )

    db.add(admin)
    await db.flush()
    return {"admin": admin}


async def seed_reference_data(db: AsyncSession, admin: User | None) -> None:
    vehicles = [
        BydVehicle(
            model_name="BYD T3 Van",
            vehicle_type="van",
            vehicle_category="BEV",
            drivetrain_type="battery_electric",
            wltp_range_km=300,
            real_world_range_km=240,
            battery_capacity_kwh=44.9,
            payload_kg=780,
            passenger_capacity=2,
            cargo_volume_m3=3.5,
            base_consumption_kwh_km=0.18,
            purchase_price_lkr=19500000,
            annual_maintenance_lkr=450000,
            ideal_use_case="Urban last-mile delivery",
            charging_type="AC",
            max_charge_rate_kw=7.0,
            is_active=True,
        ),
        BydVehicle(
            model_name="BYD eTP3",
            vehicle_type="pickup",
            vehicle_category="BEV",
            drivetrain_type="battery_electric",
            wltp_range_km=280,
            real_world_range_km=224,
            battery_capacity_kwh=44.9,
            payload_kg=720,
            passenger_capacity=2,
            cargo_volume_m3=3.3,
            base_consumption_kwh_km=0.19,
            purchase_price_lkr=17500000,
            annual_maintenance_lkr=420000,
            ideal_use_case="Urban distribution",
            charging_type="AC",
            max_charge_rate_kw=7.0,
            is_active=True,
        ),
        BydVehicle(
            model_name="BYD Seal U DM-i",
            vehicle_type="suv",
            vehicle_category="PHEV",
            drivetrain_type="plug_in_hybrid",
            wltp_range_km=1100,
            real_world_range_km=880,
            battery_capacity_kwh=18.3,
            payload_kg=500,
            passenger_capacity=5,
            cargo_volume_m3=1.2,
            base_consumption_kwh_km=0.16,
            fuel_consumption_l_per_100km=4.8,
            electric_range_km=92,
            purchase_price_lkr=28900000,
            annual_maintenance_lkr=620000,
            ideal_use_case="Executive and mixed-duty fleet use",
            charging_type="AC/DC",
            max_charge_rate_kw=18.0,
            is_active=True,
        ),
        BydVehicle(
            model_name="BYD Song Pro Hybrid",
            vehicle_type="suv",
            vehicle_category="HEV",
            drivetrain_type="self_charging_hybrid",
            wltp_range_km=900,
            real_world_range_km=720,
            battery_capacity_kwh=1.8,
            payload_kg=480,
            passenger_capacity=5,
            cargo_volume_m3=1.1,
            base_consumption_kwh_km=0.08,
            fuel_consumption_l_per_100km=5.6,
            electric_range_km=8,
            purchase_price_lkr=27400000,
            annual_maintenance_lkr=590000,
            ideal_use_case="Hybrid transition fleets and long-distance managers",
            charging_type="Regenerative only",
            max_charge_rate_kw=0,
            is_active=True,
        ),
    ]

    tariffs = [
        TariffTable(
            tariff_category="industrial",
            base_rate_per_kwh=47.5,
            demand_charge_kva=1200,
            fuel_adj_surcharge=3.5,
            fixed_charge_month=2500,
            effective_from=date.today(),
            is_current=True,
            source_ref="PUCSL Apr 2026",
        )
    ]

    emissions = [
        EmissionFactor(
            factor_type="diesel_co2e",
            value=2.70,
            unit="kg_co2e_per_litre",
            source="IPCC",
            effective_from=date.today(),
            is_current=True,
        ),
        EmissionFactor(
            factor_type="grid_intensity",
            value=0.62,
            unit="kg_co2_per_kwh",
            source="SEA",
            effective_from=date.today(),
            is_current=True,
        ),
    ]

    financing = [
        FinancingPartner(
            partner_name="JKH Finance",
            annual_rate_pct=14.5,
            min_tenure_months=24,
            max_tenure_months=84,
            min_down_pct=20,
            processing_fee_pct=1.5,
            is_active=True,
        )
    ]

    chargers = [
        ChargerSpec(
            charger_type="AC_22kW",
            power_kw=22,
            unit_cost_lkr=950000,
            civil_works_cost_lkr=250000,
            panel_upgrade_cost_lkr=180000,
            is_active=True,
        ),
        ChargerSpec(
            charger_type="DC_60kW",
            power_kw=60,
            unit_cost_lkr=4200000,
            civil_works_cost_lkr=650000,
            panel_upgrade_cost_lkr=400000,
            is_active=True,
        ),
    ]

    ref_config = ReferenceDataConfig(
        diesel_price_lkr=380,
        usd_lkr_rate=325,
        vcm_price_usd_tonne=12,
        updated_by=admin.id if admin else None,
    )

    simulator_config = SimulatorAdjustmentFactors(
        payload_factor_pct=10.0,
        elevation_kwh_per_m=0.0027,
        ac_load_factor_day=1.1,
        ac_load_factor_night=1.05,
        urban_factor=1.05,
        highway_factor=1.0,
        passenger_factor_pct=0.5,
        regen_recovery_factor=0.65,
        min_safe_soc_buffer_pct=15.0,
        calibration_version=1,
        calibration_sample_trips=12,
        calibration_max_error_pct=10.0,
        calibration_notes="Initial pre-launch calibration seed; validate against controlled BYD test trips before external release.",
    )

    esg_config = EsgAdjustmentFactors(
        trees_equivalent_co2_kg=21.0,
        km_not_driven_co2_kg=0.21,
    )

    matchmaker_config = MatchmakerAdjustmentFactors(
        min_match_score=70.0,
    )

    db.add_all(vehicles + tariffs + emissions + financing + chargers + [ref_config, simulator_config, esg_config, matchmaker_config])


async def seed_audit(db: AsyncSession, admin: User | None) -> None:
    if not admin:
        return
    db.add(
        AuditLog(
            user_id=admin.id,
            action="seed_data",
            entity_type="system",
            entity_id=admin.id,
            metadata={"note": "Initial seed"},
        )
    )


async def run_seed(db: AsyncSession) -> None:
    users = await seed_users(db)
    admin = users.get("admin")
    await seed_reference_data(db, admin)
    await seed_audit(db, admin)
    await db.commit()
