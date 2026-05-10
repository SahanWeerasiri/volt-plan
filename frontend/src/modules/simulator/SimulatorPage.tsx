// Module B root: tab switcher — Route Simulation | Depot Planner
export {};
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSimulatorStore } from "../../store/simulatorStore";
import { PageHeader } from "../../components/layout/PageHeader";
import { StepIndicator } from "../../components/forms/StepIndicator";
import { VerdictBadge } from "../../components/shared/VerdictBadge";
import { MetricCard } from "../../components/shared/MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/Select";
import { formatLKR } from "../../utils/formatters";
import { SaveSessionButton } from "../../components/shared/SaveSessionButton";
import { listReferenceChargerSpecs, listReferenceVehicles } from "../../api/reference";
import type { BYDVehicle, ChargerSpec } from "../../types/admin";
import { generateSimulatorReport, saveSimulatorSession } from "../../api/simulator";
import { downloadReport } from "../../api/reports";

type SimulatorFormState = {
	start_point: string;
	end_point: string;
	route_distance_km: number;
	payload_kg: number;
	passenger_count: number;
	departure_time: string;
	trip_frequency_per_day: number;
	elevation_gain_m: number;
	elevation_loss_m: number;
	vehicle_id: string;
	fleet_size: number;
	target_soc_pct: number;
	preferred_charger_id: string;
	charging_hours_available: number;
	existing_kva: number;
	actual_return_soc_pct: number;
	working_days_month: number;
	diesel_equivalent_cost_lkr: number;
	return_window_start: string;
	return_window_end: string;
};

export const SimulatorPage = () => {
	const navigate = useNavigate();
	const { results, runSimulation, loading, setInputs } = useSimulatorStore();
	const [vehicles, setVehicles] = useState<BYDVehicle[]>([]);
	const [chargers, setChargers] = useState<ChargerSpec[]>([]);
	const [form, setForm] = useState<SimulatorFormState>({
		start_point: "Colombo",
		end_point: "Kandy",
		route_distance_km: 120,
		payload_kg: 1000,
		passenger_count: 0,
		departure_time: "08:00",
		trip_frequency_per_day: 1,
		elevation_gain_m: 100,
		elevation_loss_m: 80,
		vehicle_id: "",
		fleet_size: 10,
		target_soc_pct: 90,
		preferred_charger_id: "",
		charging_hours_available: 8,
		existing_kva: 100,
		actual_return_soc_pct: 30,
		working_days_month: 26,
		diesel_equivalent_cost_lkr: 500000,
		return_window_start: "18:00",
		return_window_end: "22:00",
	});

	useEffect(() => {
		void (async () => {
			const [vehicleRows, chargerRows] = await Promise.all([
				listReferenceVehicles().catch(() => []),
				listReferenceChargerSpecs().catch(() => []),
			]);
			setVehicles(vehicleRows);
			setChargers(chargerRows);
			setForm((current) => ({
				...current,
				vehicle_id: current.vehicle_id || vehicleRows[0]?.id || "",
				preferred_charger_id: current.preferred_charger_id || chargerRows[0]?.id || "",
			}));
		})();
	}, []);

	const updateNumber = (field: keyof SimulatorFormState) => (value: string) => {
		setForm((current) => ({ ...current, [field]: Number(value) || 0 }));
	};

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setInputs(form);
		await runSimulation();
	};

	const handleSaveSession = async () => {
		const inputSnapshot = { ...form };
		setInputs(inputSnapshot);
		await saveSimulatorSession("Simulator analysis", inputSnapshot, results ?? {});
	};

	const handleGenerateReport = async () => {
		const inputSnapshot = { ...form };
		setInputs(inputSnapshot);
		const outputSnapshot = results ?? {};

		const report = await generateSimulatorReport({
			input_snapshot: inputSnapshot,
			output_snapshot: outputSnapshot,
		});
		await downloadReport(report.id);
		navigate("/reports");
	};

	return (
		<div className="space-y-6">
			<PageHeader
				title="Operational Feasibility"
				description="Simulate routes and ensure safe state-of-charge buffers."
				actions={
					<div className="flex gap-2">
						<SaveSessionButton onClick={handleSaveSession} />
						<Button onClick={handleGenerateReport}>Generate Report</Button>
					</div>
				}
			/>

			<StepIndicator
				steps={["Route", "Depot Planner", "Results"]}
				currentStep={results ? 2 : 0}
			/>

			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle>Route & depot inputs</CardTitle>
				</CardHeader>
				<CardContent>
					<form className="grid gap-4 md:grid-cols-3" onSubmit={handleSubmit}>
						<div className="space-y-2">
							<Label>Start point</Label>
							<Input value={form.start_point} onChange={(e) => setForm((current) => ({ ...current, start_point: e.target.value }))} />
						</div>
						<div className="space-y-2">
							<Label>End point</Label>
							<Input value={form.end_point} onChange={(e) => setForm((current) => ({ ...current, end_point: e.target.value }))} />
						</div>
						<div className="space-y-2">
							<Label>Distance (km)</Label>
							<Input type="number" value={form.route_distance_km} onChange={(e) => updateNumber("route_distance_km")(e.target.value)} />
						</div>
						<div className="space-y-2">
							<Label>Vehicle model</Label>
							<Select value={form.vehicle_id} onValueChange={(value) => setForm((current) => ({ ...current, vehicle_id: value }))}>
								<SelectTrigger>
									<SelectValue placeholder="Select vehicle" />
								</SelectTrigger>
								<SelectContent>
									{vehicles.map((vehicle) => (
										<SelectItem key={vehicle.id} value={vehicle.id}>
											{vehicle.model_name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-2">
							<Label>Charger type</Label>
							<Select
								value={form.preferred_charger_id}
								onValueChange={(value) => setForm((current) => ({ ...current, preferred_charger_id: value }))}
							>
								<SelectTrigger>
									<SelectValue placeholder="Select charger" />
								</SelectTrigger>
								<SelectContent>
									{chargers.map((charger) => (
										<SelectItem key={charger.id} value={charger.id}>
											{charger.charger_type || "Charger"}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-2">
							<Label>Fleet size</Label>
							<Input type="number" value={form.fleet_size} onChange={(e) => updateNumber("fleet_size")(e.target.value)} />
						</div>
						<div className="space-y-2">
							<Label>Target SoC (%)</Label>
							<Input type="number" value={form.target_soc_pct} onChange={(e) => updateNumber("target_soc_pct")(e.target.value)} />
						</div>
						<div className="space-y-2">
							<Label>Charging hours</Label>
							<Input type="number" value={form.charging_hours_available} onChange={(e) => updateNumber("charging_hours_available")(e.target.value)} />
						</div>
						<div className="space-y-2">
							<Label>Diesel equivalent cost (LKR)</Label>
							<Input type="number" value={form.diesel_equivalent_cost_lkr} onChange={(e) => updateNumber("diesel_equivalent_cost_lkr")(e.target.value)} />
						</div>
						<div className="md:col-span-3 flex justify-end">
							<Button type="submit" disabled={loading}>
								{loading ? "Simulating..." : "Run Simulation"}
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>

			<Card className="shadow-soft">
				<CardHeader className="flex flex-row items-center justify-between">
					<CardTitle>Feasibility verdict</CardTitle>
					{results ? <VerdictBadge verdict={results.verdict} /> : null}
				</CardHeader>
				<CardContent className="grid gap-4 md:grid-cols-3">
					<MetricCard label="Start SoC" value={`${results?.startSocPct ?? "-"}%`} />
					<MetricCard label="End SoC" value={`${results?.endSocPct ?? "-"}%`} />
					<MetricCard label="Buffer" value={`${results?.bufferPct ?? "-"}%`} />
				</CardContent>
			</Card>

			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle>Depot planner</CardTitle>
				</CardHeader>
				<CardContent className="grid gap-4 md:grid-cols-4">
					<MetricCard
						label="Chargers needed"
						value={String(results?.depotPlan.chargersNeeded ?? "-")}
					/>
					<MetricCard
						label="CAPEX"
						value={results ? formatLKR(results.depotPlan.capexLkr) : "-"}
					/>
					<MetricCard
						label="Upgrade (kVA)"
						value={String(results?.depotPlan.upgradeKva ?? "-")}
					/>
					<MetricCard
						label="Payback"
						value={`${results?.depotPlan.paybackMonths ?? "-"} months`}
					/>
				</CardContent>
				{loading ? (
					<p className="px-6 pb-6 text-sm text-muted-foreground">Simulating route...</p>
				) : null}
			</Card>
		</div>
	);
};
