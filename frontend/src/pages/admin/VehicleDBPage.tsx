import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { listVehicles, createVehicle, deleteVehicle } from "../../api/admin";
import type { BYDVehicle } from "../../types/admin";

const toNumber = (value: string) => (value === "" ? null : Number(value));

export const VehicleDBPage = () => {
	const [vehicles, setVehicles] = useState<BYDVehicle[]>([]);
	const [form, setForm] = useState({
		model_name: "",
		vehicle_type: "",
		real_world_range_km: "",
		payload_kg: "",
		purchase_price_lkr: "",
		is_active: true,
	});

	const load = () => listVehicles().then(setVehicles);

	useEffect(() => {
		load();
	}, []);

	const submit = async () => {
		await createVehicle({
			model_name: form.model_name,
			vehicle_type: form.vehicle_type || null,
			real_world_range_km: toNumber(form.real_world_range_km),
			payload_kg: toNumber(form.payload_kg),
			purchase_price_lkr: toNumber(form.purchase_price_lkr),
			is_active: form.is_active,
		});
		setForm({
			model_name: "",
			vehicle_type: "",
			real_world_range_km: "",
			payload_kg: "",
			purchase_price_lkr: "",
			is_active: true,
		});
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
						<Input
							placeholder="Model name"
							value={form.model_name}
							onChange={(event) => setForm({ ...form, model_name: event.target.value })}
						/>
						<Input
							placeholder="Vehicle type"
							value={form.vehicle_type}
							onChange={(event) => setForm({ ...form, vehicle_type: event.target.value })}
						/>
						<Input
							placeholder="Real-world range (km)"
							value={form.real_world_range_km}
							onChange={(event) => setForm({ ...form, real_world_range_km: event.target.value })}
						/>
						<Input
							placeholder="Payload (kg)"
							value={form.payload_kg}
							onChange={(event) => setForm({ ...form, payload_kg: event.target.value })}
						/>
						<Input
							placeholder="Purchase price (LKR)"
							value={form.purchase_price_lkr}
							onChange={(event) => setForm({ ...form, purchase_price_lkr: event.target.value })}
						/>
						<Button onClick={submit}>Add vehicle</Button>
					</div>

					<div className="space-y-2">
						{vehicles.map((vehicle) => (
							<div
								key={vehicle.id}
								className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2"
							>
								<div>
									<p className="text-sm font-semibold">{vehicle.model_name}</p>
									<p className="text-xs text-muted-foreground">
										{vehicle.vehicle_type || "-"} · {vehicle.real_world_range_km ?? "-"} km
									</p>
								</div>
								<Button
									variant="outline"
									onClick={async () => {
										await deleteVehicle(vehicle.id);
										await load();
									}}
								>
									Delete
								</Button>
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
};
