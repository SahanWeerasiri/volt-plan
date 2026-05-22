import { useEffect, useState, type ReactNode } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/label";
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

type FieldProps = {
	label: string;
	description: string;
	children: ReactNode;
};

const Field = ({ label, description, children }: FieldProps) => (
	<div className="space-y-1.5">
		<Label className="text-sm font-medium text-foreground">{label}</Label>
		{children}
		<p className="text-xs text-muted-foreground">{description}</p>
	</div>
);

const initialForm = {
	model_name: "",
	vehicle_type: "",
	vehicle_category: "BEV",
	drivetrain_type: "",
	fuel_consumption_l_per_100km: "",
	electric_range_km: "",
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
	const [bulkCategory, setBulkCategory] = useState("BEV");
	const [statusMessage, setStatusMessage] = useState<string | null>(null);

	const load = () => listVehicles().then(setVehicles);

	useEffect(() => {
		load();
	}, []);

	const resetForm = () => {
		setEditingId(null);
		setForm({ ...initialForm });
	};

	const bulkUpdateCategory = async (isActive: boolean) => {
		const category = bulkCategory.trim().toUpperCase();
		if (!["BEV", "PHEV", "HEV"].includes(category)) {
			setStatusMessage("Choose BEV, PHEV, or HEV before applying a bulk action.");
			return;
		}

		const targets = vehicles.filter((vehicle) => (vehicle.vehicle_category ?? "").toUpperCase() === category);
		if (targets.length === 0) {
			setStatusMessage(`No vehicles found for ${category}.`);
			return;
		}

		setStatusMessage(null);
		await Promise.all(targets.map((vehicle) => updateVehicle(vehicle.id, { is_active: isActive })));
		await load();
		setStatusMessage(`${category} vehicles are now ${isActive ? "active" : "inactive"}.`);
	};

	const startEdit = (vehicle: BYDVehicle) => {
		setEditingId(vehicle.id);
		setForm({
			model_name: vehicle.model_name ?? "",
			vehicle_type: vehicle.vehicle_type ?? "",
			vehicle_category: vehicle.vehicle_category ?? "BEV",
			drivetrain_type: vehicle.drivetrain_type ?? "",
			fuel_consumption_l_per_100km: String(vehicle.fuel_consumption_l_per_100km ?? ""),
			electric_range_km: String(vehicle.electric_range_km ?? ""),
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
			vehicle_category: form.vehicle_category || "BEV",
			drivetrain_type: form.drivetrain_type || null,
			fuel_consumption_l_per_100km: toNumber(form.fuel_consumption_l_per_100km),
			electric_range_km: toNumber(form.electric_range_km),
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
					<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
						<Field label="Vehicle category" description="BEV, PHEV or HEV classification for regulatory and calculation logic.">
							<Select value={form.vehicle_category} onValueChange={(v) => setForm({ ...form, vehicle_category: v })}>
								<SelectTrigger>
									<SelectValue placeholder="Category" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="BEV">BEV</SelectItem>
									<SelectItem value="PHEV">PHEV</SelectItem>
									<SelectItem value="HEV">HEV</SelectItem>
								</SelectContent>
							</Select>
						</Field>
						<Field label="Drivetrain type" description="Descriptive drivetrain tag (series, parallel, mild, plug-in)">
							<Input placeholder="e.g. plug-in" value={form.drivetrain_type} onChange={(e) => setForm({ ...form, drivetrain_type: e.target.value })} />
						</Field>
						<Field label="Fuel consumption (L/100km)" description="Required for PHEV/HEV models for fuel-based calculations.">
							<Input placeholder="e.g. 6.5" value={form.fuel_consumption_l_per_100km} onChange={(e) => setForm({ ...form, fuel_consumption_l_per_100km: e.target.value })} />
						</Field>
						<Field label="Electric range (km)" description="Pure-electric range for PHEV models used to estimate electric share.">
							<Input placeholder="e.g. 40" value={form.electric_range_km} onChange={(e) => setForm({ ...form, electric_range_km: e.target.value })} />
						</Field>
						<Field label="Model name" description="Display name used across TCO, Matchmaker, and admin listings.">
							<Input placeholder="e.g. BYD T3" value={form.model_name} onChange={(event) => setForm({ ...form, model_name: event.target.value })} />
						</Field>
						<Field label="Vehicle type" description="Body or segment classification used for filtering and comparisons.">
							<Input placeholder="e.g. Van" value={form.vehicle_type} onChange={(event) => setForm({ ...form, vehicle_type: event.target.value })} />
						</Field>
						<Field label="WLTP range (km)" description="Official range used as the baseline distance estimate.">
							<Input placeholder="e.g. 280" value={form.wltp_range_km} onChange={(event) => setForm({ ...form, wltp_range_km: event.target.value })} />
						</Field>
						<Field label="Real-world range (km)" description="Adjusted range used by simulations and recommendation logic.">
							<Input placeholder="e.g. 240" value={form.real_world_range_km} onChange={(event) => setForm({ ...form, real_world_range_km: event.target.value })} />
						</Field>
						<Field label="Battery capacity (kWh)" description="Battery size used to estimate charging and operational fit.">
							<Input placeholder="e.g. 44" value={form.battery_capacity_kwh} onChange={(event) => setForm({ ...form, battery_capacity_kwh: event.target.value })} />
						</Field>
						<Field label="Payload (kg)" description="Maximum load the vehicle can carry for cargo use cases.">
							<Input placeholder="e.g. 700" value={form.payload_kg} onChange={(event) => setForm({ ...form, payload_kg: event.target.value })} />
						</Field>
						<Field label="Passenger capacity" description="Number of passengers the vehicle can transport.">
							<Input placeholder="e.g. 2" value={form.passenger_capacity} onChange={(event) => setForm({ ...form, passenger_capacity: event.target.value })} />
						</Field>
						<Field label="Cargo volume (m3)" description="Storage volume available for goods or equipment.">
							<Input placeholder="e.g. 4.5" value={form.cargo_volume_m3} onChange={(event) => setForm({ ...form, cargo_volume_m3: event.target.value })} />
						</Field>
						<Field label="Base consumption (kWh/km)" description="Energy use baseline for TCO and simulator calculations.">
							<Input placeholder="e.g. 0.18" value={form.base_consumption_kwh_km} onChange={(event) => setForm({ ...form, base_consumption_kwh_km: event.target.value })} />
						</Field>
						<Field label="Purchase price (LKR)" description="Upfront vehicle cost used in ownership and financing views.">
							<Input placeholder="e.g. 9800000" value={form.purchase_price_lkr} onChange={(event) => setForm({ ...form, purchase_price_lkr: event.target.value })} />
						</Field>
						<Field label="Annual maintenance (LKR)" description="Expected yearly service cost used in total cost calculations.">
							<Input placeholder="e.g. 85000" value={form.annual_maintenance_lkr} onChange={(event) => setForm({ ...form, annual_maintenance_lkr: event.target.value })} />
						</Field>
						<Field label="Ideal use case" description="Short note describing the vehicle's best-fit operating scenario.">
							<Input placeholder="e.g. Urban delivery" value={form.ideal_use_case} onChange={(event) => setForm({ ...form, ideal_use_case: event.target.value })} />
						</Field>
						<Field label="Charging type" description="Compatible charging approach such as AC, DC, or mixed use.">
							<Input placeholder="e.g. DC fast charging" value={form.charging_type} onChange={(event) => setForm({ ...form, charging_type: event.target.value })} />
						</Field>
						<Field label="Max charge rate (kW)" description="Maximum supported charging rate used for charger matching.">
							<Input placeholder="e.g. 60" value={form.max_charge_rate_kw} onChange={(event) => setForm({ ...form, max_charge_rate_kw: event.target.value })} />
						</Field>
						<Field label="Active state" description="Controls whether the vehicle appears in user-facing workflows.">
							<Select value={form.is_active ? "true" : "false"} onValueChange={(value) => setForm({ ...form, is_active: value === "true" })}>
								<SelectTrigger>
									<SelectValue placeholder="Active state" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="true">Active</SelectItem>
									<SelectItem value="false">Inactive</SelectItem>
								</SelectContent>
							</Select>
						</Field>
						<div className="flex items-center gap-2 md:col-span-3">
							<Button onClick={submit}>{editingId ? "Save vehicle" : "Add vehicle"}</Button>
							{editingId ? (
								<Button variant="outline" onClick={resetForm}>Cancel</Button>
							) : null}
						</div>
					</div>

					<div className="space-y-2">
						{statusMessage ? <p className="text-sm text-muted-foreground">{statusMessage}</p> : null}
						<div className="flex items-center justify-between gap-4">
							<div className="flex items-center gap-2">
								<label className="text-sm">Category:</label>
								<Select value={bulkCategory} onValueChange={setBulkCategory}>
									<SelectTrigger>
										<SelectValue placeholder="Choose a category" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="BEV">BEV</SelectItem>
										<SelectItem value="PHEV">PHEV</SelectItem>
										<SelectItem value="HEV">HEV</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div className="flex gap-2">
								<Button variant="destructive" onClick={() => bulkUpdateCategory(false)}>Deactivate category</Button>
								<Button variant="secondary" onClick={() => bulkUpdateCategory(true)}>Activate category</Button>
							</div>
						</div>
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
