from __future__ import annotations

from math import ceil


def calc_adjusted_energy(
	route_distance_km: float,
	base_consumption_kwh_km: float,
	payload_kg: float,
	payload_capacity_kg: float,
	elevation_gain_m: float,
	elevation_loss_m: float,
	departure_hour: int,
	passenger_count: int,
	is_urban: bool = True,
	payload_factor_pct: float = 10.0,
	elevation_kwh_per_m: float = 0.0027,
	ac_load_factor_day: float = 1.10,
	ac_load_factor_night: float = 1.05,
	urban_factor: float = 1.05,
	highway_factor: float = 1.00,
	passenger_factor_pct: float = 0.5,
	regen_recovery_factor: float = 0.65,
) -> float:
	# This calculation should be calibrated against controlled BYD fleet trips before external release.
	base_energy_kwh = route_distance_km * base_consumption_kwh_km
	if base_energy_kwh <= 0:
		return 0.0

	payload_ratio = (payload_kg / payload_capacity_kg) if payload_capacity_kg else 0.0
	payload_factor = 1 + ((payload_factor_pct / 100.0) * payload_ratio)

	net_elevation_gain = max(elevation_gain_m - (elevation_loss_m * regen_recovery_factor), 0)
	elevation_kwh = net_elevation_gain * elevation_kwh_per_m
	elevation_factor = 1 + (elevation_kwh / base_energy_kwh) if base_energy_kwh > 0 else 1.0

	ac_load_factor = ac_load_factor_night if (departure_hour < 6 or departure_hour > 20) else ac_load_factor_day
	selected_urban_factor = urban_factor if is_urban else highway_factor
	passenger_factor = 1 + ((passenger_factor_pct / 100.0) * passenger_count)

	return (
		base_energy_kwh
		* payload_factor
		* elevation_factor
		* ac_load_factor
		* selected_urban_factor
		* passenger_factor
	)


def calc_end_soc(start_soc_pct: float, energy_kwh: float, battery_capacity_kwh: float) -> float:
	if battery_capacity_kwh <= 0:
		return 0.0
	soc_consumed = energy_kwh / battery_capacity_kwh
	return start_soc_pct / 100.0 - soc_consumed


def get_feasibility_verdict(end_soc: float, min_buffer: float, base_consumption_kwh_km: float, battery_kwh: float) -> tuple[str, str]:
	min_buffer_decimal = min_buffer / 100.0
	if end_soc >= min_buffer_decimal + 0.10:
		return "FEASIBLE", f"Vehicle comfortably completes the route with {end_soc * 100:.1f}% remaining."
	if end_soc >= min_buffer_decimal:
		return (
			"MARGINAL",
			"Vehicle can complete the route but remains close to the safety buffer.",
		)
	deficit_km = ((min_buffer_decimal - end_soc) * battery_kwh) / base_consumption_kwh_km if base_consumption_kwh_km else 0
	return (
		"NOT FEASIBLE",
		f"Route exceeds vehicle range by approximately {deficit_km:.1f} km under these conditions.",
	)


def calc_min_chargers(fleet_size: int, charge_time_hours: float, available_hours: float) -> int:
	if available_hours <= 0:
		return 0
	return int(ceil((fleet_size * charge_time_hours) / available_hours))


def calc_depot_capex(unit_cost: float, civil_cost: float, num_chargers: int) -> float:
	return num_chargers * (unit_cost + civil_cost)


def calc_demand_upgrade_kva(total_kw: float, existing_kva: float) -> float:
	required_kva = total_kw / 0.85 if total_kw else 0.0
	return max(required_kva - existing_kva, 0.0)


def calc_monthly_demand_cost(total_kw: float, ceb_demand_charge_lkr_per_kva: float) -> float:
	if not ceb_demand_charge_lkr_per_kva or total_kw <= 0:
		return 0.0
	required_kva = total_kw / 0.85
	return required_kva * ceb_demand_charge_lkr_per_kva


def calc_panel_upgrade_cost(upgrade_kva: float, panel_cost_lkr_per_kva: float) -> float:
	if not panel_cost_lkr_per_kva or upgrade_kva <= 0:
		return 0.0
	return upgrade_kva * panel_cost_lkr_per_kva
