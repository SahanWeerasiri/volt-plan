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
	vehicle_category: str = "BEV",
	fuel_consumption_l100km: float | None = None,
	electric_range_km: float | None = None,
	diesel_factor: float | None = None,
) -> float:
	"""
	Calculate annual CO2e for vehicles classified as BEV, PHEV, or HEV.

	- BEV: emissions = electricity consumed * effective grid intensity
	- PHEV: mixed-mode. Default electric share is estimated from `electric_range_km` or 50% fallback.
	- HEV: fuel-only model; we apply a small regen efficiency adjustment if available.
	"""
	annual_energy_kwh = fleet_size * daily_km * kwh_km * working_days
	effective_grid = grid_intensity * (1 - solar_pct / 100.0)
	annual_km = fleet_size * daily_km * working_days

	if vehicle_category == "PHEV":
		# Estimate electric share per vehicle per day
		if electric_range_km and daily_km > 0:
			electric_share = min(1.0, float(electric_range_km) / float(daily_km))
		else:
			electric_share = 0.5

		electric_km = annual_km * electric_share
		fuel_km = max(0.0, annual_km - electric_km)

		ev_energy_kwh = electric_km * kwh_km
		ev_co2 = ev_energy_kwh * effective_grid

		if fuel_consumption_l100km is None or diesel_factor is None:
			# fallback: treat remaining km as zero emissions if data missing
			fuel_co2 = 0.0
		else:
			fuel_litres = fuel_km * (fuel_consumption_l100km / 100.0)
			fuel_co2 = fuel_litres * float(diesel_factor)

		return ev_co2 + fuel_co2

	if vehicle_category == "HEV":
		# HEV uses fuel only; allow a regen-adjustment (assume 95% of base consumption)
		regen_adjustment = 0.95
		if fuel_consumption_l100km is None or diesel_factor is None:
			return 0.0
		annual_fuel = annual_km * (fuel_consumption_l100km / 100.0) * regen_adjustment
		return annual_fuel * float(diesel_factor)

	# Default: BEV
	annual_energy_kwh = annual_km * kwh_km
	return annual_energy_kwh * effective_grid


def calc_co2_savings(diesel_co2: float, ev_co2: float) -> float:
	return max(diesel_co2 - ev_co2, 0.0)


def calc_trees_equivalent(co2_saved_kg: float, trees_factor: float = 21.0) -> float:
	return co2_saved_kg / trees_factor


def calc_km_not_driven(co2_saved_kg: float, km_factor: float = 0.21) -> float:
	return co2_saved_kg / km_factor


def calc_carbon_credit_value(co2_tonnes: float, vcm_usd: float, usd_lkr: float) -> float:
	return co2_tonnes * vcm_usd * usd_lkr
