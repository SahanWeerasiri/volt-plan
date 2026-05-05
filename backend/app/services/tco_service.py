# TCO calculation logic
# Functions:
#   calc_monthly_diesel_cost(inputs) -> Decimal
#   calc_monthly_ev_charging_cost(inputs, tariff) -> Decimal
#   calc_monthly_loan_repayment(vehicle_price, down_payment, tenure, annual_rate) -> Decimal
#   calc_yearly_projection(diesel_inputs, ev_inputs, years) -> list[YearRow]
#   calc_breakeven(monthly_deltas) -> int  # month number
#   calc_npv_irr(cash_flows, discount_rate) -> tuple[Decimal, Decimal]
from __future__ import annotations

import numpy_financial as npf


def calc_monthly_diesel_cost(
    fleet_size: int,
    daily_distance_km: float,
    working_days_month: int,
    fuel_consumption_l100km: float,
    diesel_price_lkr: float,
    monthly_maintenance_lkr: float,
    insurance_annual_lkr: float,
    road_tax_annual_lkr: float,
    driver_salary_month_lkr: float,
    tyre_annual_lkr: float,
) -> float:
    monthly_fuel_cost = (
        fleet_size
        * (daily_distance_km / 100.0)
        * fuel_consumption_l100km
        * working_days_month
        * diesel_price_lkr
    )
    monthly_total = (
        monthly_fuel_cost
        + (fleet_size * monthly_maintenance_lkr)
        + (fleet_size * insurance_annual_lkr / 12.0)
        + (fleet_size * road_tax_annual_lkr / 12.0)
        + (fleet_size * driver_salary_month_lkr)
        + (fleet_size * tyre_annual_lkr / 12.0)
    )
    return monthly_total


def calc_monthly_ev_charging_cost(
    fleet_size: int,
    daily_distance_km: float,
    working_days_month: int,
    base_consumption_kwh_km: float,
    base_rate_per_kwh: float,
    fuel_adj_surcharge: float,
    demand_charge_kva: float,
    fixed_charge_month: float,
    charger_power_kw: float,
) -> float:
    energy_kwh_month = (
        fleet_size
        * (daily_distance_km * base_consumption_kwh_km)
        * working_days_month
    )
    peak_demand_kva = (fleet_size * charger_power_kw) / 0.85
    return (
        (energy_kwh_month * base_rate_per_kwh)
        + (energy_kwh_month * fuel_adj_surcharge)
        + (peak_demand_kva * demand_charge_kva)
        + fixed_charge_month
    )


def calc_monthly_loan_repayment(loan_amount: float, annual_rate_pct: float, tenure_months: int) -> float:
    if tenure_months <= 0:
        return 0.0
    monthly_rate = (annual_rate_pct / 100.0) / 12.0
    return float(-npf.pmt(rate=monthly_rate, nper=tenure_months, pv=loan_amount))


def calc_break_even(monthly_savings: list[float]) -> int:
    cumulative = 0.0
    for idx, saving in enumerate(monthly_savings, start=1):
        cumulative += saving
        if cumulative >= 0:
            return idx
    return -1


def calc_npv_irr(cash_flows: list[float], discount_rate_pct: float) -> tuple[float, float]:
    if not cash_flows:
        return 0.0, 0.0
    monthly_rate = (discount_rate_pct / 100.0) / 12.0
    npv = float(npf.npv(rate=monthly_rate, values=cash_flows))
    irr = float(npf.irr(values=cash_flows))
    annual_irr = irr * 12.0 * 100.0 if irr == irr else 0.0
    return npv, annual_irr


def calc_yearly_projection(
    annual_diesel_base: float,
    annual_ev_charging_base: float,
    annual_ev_maintenance_base: float,
    annual_loan_repayment: float,
    fixed_costs: float,
    diesel_escalation_pct: float,
    elec_escalation_pct: float,
    years: int,
    loan_years: int,
) -> list[dict]:
    yearly = []
    for year in range(1, years + 1):
        diesel_factor = (1 + diesel_escalation_pct / 100.0) ** year
        elec_factor = (1 + elec_escalation_pct / 100.0) ** year
        yearly_diesel = annual_diesel_base * diesel_factor
        yearly_ev = (
            (annual_ev_charging_base * elec_factor)
            + (annual_ev_maintenance_base * elec_factor)
            + fixed_costs
        )
        if year <= loan_years:
            yearly_ev += annual_loan_repayment
        yearly.append(
            {
                "year": year,
                "diesel_total": yearly_diesel,
                "ev_total": yearly_ev,
                "saving": yearly_diesel - yearly_ev,
            }
        )
    return yearly
