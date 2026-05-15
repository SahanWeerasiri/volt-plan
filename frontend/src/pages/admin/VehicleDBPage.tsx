import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../../components/ui/Select";
import { createVehicle, deleteVehicle, listVehicles, updateVehicle } from "../../api/admin";
import type { BYDVehicle } from "../../types/admin";

const toNumber = (value: string) => (value === "" ? null : Number(value));
const toInt = (value: string) => (value === "" ? null : Number.parseInt(value, 10));

const initialForm = {
	model_name: "",
	vehicle_type: "",
	wltp_range_km: "",
	real_world_range_km: "",
	battery_capacity_kwh: "",
	payload_kg: "",
	passenger_capacity: "",
	cargo_volume_m3: "",
	base_consumption_kwh_km: "",
	purchase_price_lkr: "",
	annual_maintenance_lkr: "",
	ideal_use_case: "",
	charging_type: "",
	max_charge_rate_kw: "",
	is_active: true,
};

export const VehicleDBPage = () => {
	const [vehicles, setVehicles] = useState<BYDVehicle[]>([]);
	const [editingId, setEditingId] = useState<string | null>(null);
	const [form, setForm] = useState({ ...initialForm });

	const load = () => listVehicles().then(setVehicles);

	useEffect(() => {
		load();
	}, []);

	const resetForm = () => {
		setEditingId(null);
		setForm({ ...initialForm });
	};

	const startEdit = (vehicle: BYDVehicle) => {
		setEditingId(vehicle.id);
		setForm({
			model_name: vehicle.model_name ?? "",
			vehicle_type: vehicle.vehicle_type ?? "",
			wltp_range_km: String(vehicle.wltp_range_km ?? ""),
			real_world_range_km: String(vehicle.real_world_range_km ?? ""),
			battery_capacity_kwh: String(vehicle.battery_capacity_kwh ?? ""),
			payload_kg: String(vehicle.payload_kg ?? ""),
			passenger_capacity: String(vehicle.passenger_capacity ?? ""),
			cargo_volume_m3: String(vehicle.cargo_volume_m3 ?? ""),
			base_consumption_kwh_km: String(vehicle.base_consumption_kwh_km ?? ""),
			purchase_price_lkr: String(vehicle.purchase_price_lkr ?? ""),
			annual_maintenance_lkr: String(vehicle.annual_maintenance_lkr ?? ""),
			ideal_use_case: vehicle.ideal_use_case ?? "",
			charging_type: vehicle.charging_type ?? "",
			max_charge_rate_kw: String(vehicle.max_charge_rate_kw ?? ""),
			is_active: vehicle.is_active,
		});
	};

	const submit = async () => {
		const payload = {
			model_name: form.model_name,
			vehicle_type: form.vehicle_type || null,
			wltp_range_km: toNumber(form.wltp_range_km),
			real_world_range_km: toNumber(form.real_world_range_km),
			battery_capacity_kwh: toNumber(form.battery_capacity_kwh),
			payload_kg: toNumber(form.payload_kg),
			passenger_capacity: toInt(form.passenger_capacity),
			cargo_volume_m3: toNumber(form.cargo_volume_m3),
			base_consumption_kwh_km: toNumber(form.base_consumption_kwh_km),
			purchase_price_lkr: toNumber(form.purchase_price_lkr),
			annual_maintenance_lkr: toNumber(form.annual_maintenance_lkr),
			ideal_use_case: form.ideal_use_case || null,
			charging_type: form.charging_type || null,
			max_charge_rate_kw: toNumber(form.max_charge_rate_kw),
			is_active: form.is_active,
		};

		if (editingId) {
			await updateVehicle(editingId, payload);
		} else {
			await createVehicle(payload);
		}
		resetForm();
		await load();
	};

	return (
		<div className="space-y-6">
			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle>Vehicle database</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="grid gap-3 md:grid-cols-3">
						<Input placeholder="Model name" value={form.model_name} onChange={(event) => setForm({ ...form, model_name: event.target.value })} />
						<Input placeholder="Vehicle type" value={form.vehicle_type} onChange={(event) => setForm({ ...form, vehicle_type: event.target.value })} />
						<Input placeholder="WLTP range (km)" value={form.wltp_range_km} onChange={(event) => setForm({ ...form, wltp_range_km: event.target.value })} />
						<Input placeholder="Real-world range (km)" value={form.real_world_range_km} onChange={(event) => setForm({ ...form, real_world_range_km: event.target.value })} />
						<Input placeholder="Battery capacity (kWh)" value={form.battery_capacity_kwh} onChange={(event) => setForm({ ...form, battery_capacity_kwh: event.target.value })} />
						<Input placeholder="Payload (kg)" value={form.payload_kg} onChange={(event) => setForm({ ...form, payload_kg: event.target.value })} />
						<Input placeholder="Passenger capacity" value={form.passenger_capacity} onChange={(event) => setForm({ ...form, passenger_capacity: event.target.value })} />
						<Input placeholder="Cargo volume (m3)" value={form.cargo_volume_m3} onChange={(event) => setForm({ ...form, cargo_volume_m3: event.target.value })} />
						<Input placeholder="Base consumption (kWh/km)" value={form.base_consumption_kwh_km} onChange={(event) => setForm({ ...form, base_consumption_kwh_km: event.target.value })} />
						<Input placeholder="Purchase price (LKR)" value={form.purchase_price_lkr} onChange={(event) => setForm({ ...form, purchase_price_lkr: event.target.value })} />
						<Input placeholder="Annual maintenance (LKR)" value={form.annual_maintenance_lkr} onChange={(event) => setForm({ ...form, annual_maintenance_lkr: event.target.value })} />
						<Input placeholder="Ideal use case" value={form.ideal_use_case} onChange={(event) => setForm({ ...form, ideal_use_case: event.target.value })} />
						<Input placeholder="Charging type" value={form.charging_type} onChange={(event) => setForm({ ...form, charging_type: event.target.value })} />
						<Input placeholder="Max charge rate (kW)" value={form.max_charge_rate_kw} onChange={(event) => setForm({ ...form, max_charge_rate_kw: event.target.value })} />
						<Select value={form.is_active ? "true" : "false"} onValueChange={(value) => setForm({ ...form, is_active: value === "true" })}>
							<SelectTrigger>
								<SelectValue placeholder="Active state" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="true">Active</SelectItem>
								<SelectItem value="false">Inactive</SelectItem>
							</SelectContent>
						</Select>
						<div className="flex items-center gap-2 md:col-span-3">
							<Button onClick={submit}>{editingId ? "Save vehicle" : "Add vehicle"}</Button>
							{editingId ? (
								<Button variant="outline" onClick={resetForm}>Cancel</Button>
							) : null}
						</div>
					</div>

					<div className="space-y-2">
						{vehicles.map((vehicle) => (
							<div key={vehicle.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2">
								<div>
									<p className="text-sm font-semibold">{vehicle.model_name}</p>
									<p className="text-xs text-muted-foreground">
										{vehicle.vehicle_type || "-"} · {vehicle.real_world_range_km ?? "-"} km · {vehicle.is_active ? "Active" : "Inactive"}
									</p>
								</div>
								<div className="flex gap-2">
									<Button variant="outline" onClick={() => startEdit(vehicle)}>Edit</Button>
									<Button variant="outline" onClick={async () => { await deleteVehicle(vehicle.id); await load(); }}>Delete</Button>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
};
