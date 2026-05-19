def calc_diesel_emissions(
	fleet_size: int,
	daily_km: float,
	fuel_l100: float,
	working_days: int,
	factor: float,
) -> float:
	annual_fuel_litres = fleet_size * (daily_km / 100.0) * fuel_l100 * working_days
	return annual_fuel_litres * factor


def calc_ev_emissions(
	fleet_size: int,
	daily_km: float,
	kwh_km: float,
	working_days: int,
	grid_intensity: float,
	solar_pct: float,
) -> float:
	annual_energy_kwh = fleet_size * daily_km * kwh_km * working_days
	effective_grid = grid_intensity * (1 - solar_pct / 100.0)
	return annual_energy_kwh * effective_grid


def calc_co2_savings(diesel_co2: float, ev_co2: float) -> float:
	return max(diesel_co2 - ev_co2, 0.0)


def calc_trees_equivalent(co2_saved_kg: float, trees_factor: float = 21.0) -> float:
	return co2_saved_kg / trees_factor


def calc_km_not_driven(co2_saved_kg: float, km_factor: float = 0.21) -> float:
	return co2_saved_kg / km_factor


def calc_carbon_credit_value(co2_tonnes: float, vcm_usd: float, usd_lkr: float) -> float:
	return co2_tonnes * vcm_usd * usd_lkr
