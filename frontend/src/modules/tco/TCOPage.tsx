import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTcoStore } from "../../store/tcoStore";
import { PageHeader } from "../../components/layout/PageHeader";
import { StepIndicator } from "../../components/forms/StepIndicator";
import { MetricCard } from "../../components/shared/MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/Select";
import { formatLKR, formatPercent } from "../../utils/formatters";
import { SaveSessionButton } from "../../components/shared/SaveSessionButton";
import { DataFreshnessBanner } from "../../components/shared/DataFreshnessBanner";
import { generateTcoReport, saveTcoSession, getTcoSession } from "../../api/tco";
import { downloadReport } from "../../api/reports";
import {
	listReferenceChargerSpecs,
	listReferenceFinancingPartners,
	listReferenceVehicles,
} from "../../api/reference";
import type { BYDVehicle, ChargerSpec, FinancingPartner } from "../../types/admin";

type TcoFormState = {
	fleet_size: number;
	daily_distance_km: number;
	working_days_month: number;
	fuel_consumption_l100km: number;
	monthly_maintenance_lkr: number;
	insurance_annual_lkr: number;
	road_tax_annual_lkr: number;
	driver_salary_month_lkr: number;
	tyre_annual_lkr: number;
	vehicle_id: string;
	down_payment_lkr: number;
	tenure_months: number;
	financing_partner_id: string;
	charger_spec_id: string;
};

export const TCOPage = () => {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const { results, runCalculation, loading, setInputs, setResults } = useTcoStore();
	const [vehicles, setVehicles] = useState<BYDVehicle[]>([]);
	const [partners, setPartners] = useState<FinancingPartner[]>([]);
	const [chargers, setChargers] = useState<ChargerSpec[]>([]);
	const [form, setForm] = useState<TcoFormState>({
		fleet_size: 10,
		daily_distance_km: 80,
		working_days_month: 26,
		fuel_consumption_l100km: 14,
		monthly_maintenance_lkr: 25000,
		insurance_annual_lkr: 180000,
		road_tax_annual_lkr: 60000,
		driver_salary_month_lkr: 85000,
		tyre_annual_lkr: 100000,
		vehicle_id: "",
		down_payment_lkr: 5000000,
		tenure_months: 60,
		financing_partner_id: "",
		charger_spec_id: "",
	});

	// Load reference data and session if provided
	useEffect(() => {
		void (async () => {
			const [vehicleRows, partnerRows, chargerRows] = await Promise.all([
				listReferenceVehicles().catch(() => []),
				listReferenceFinancingPartners().catch(() => []),
				listReferenceChargerSpecs().catch(() => []),
			]);
			setVehicles(vehicleRows);
			setPartners(partnerRows);
			setChargers(chargerRows);

			// Check if loading a saved session
			const sessionId = searchParams.get("session");
			if (sessionId) {
				try {
					const session = await getTcoSession(sessionId);
					const inputSnapshot = session.input_snapshot as TcoFormState;
					setForm(inputSnapshot);
					setInputs(inputSnapshot);
					setResults(session.output_snapshot as any);
				} catch (err) {
					console.error("Failed to load session:", err);
				}
			} else {
				// Set default selections only if not loading a session
				setForm((current) => ({
					...current,
					vehicle_id: current.vehicle_id || vehicleRows[0]?.id || "",
					financing_partner_id: current.financing_partner_id || partnerRows[0]?.id || "",
					charger_spec_id: current.charger_spec_id || chargerRows[0]?.id || "",
				}));
			}
		})();
	}, [searchParams, setInputs, setResults]);

	const updateNumber = (field: keyof TcoFormState) => (value: string) => {
		setForm((current) => ({ ...current, [field]: Number(value) || 0 }));
	};

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setInputs(form);
		await runCalculation();
	};

	const handleSaveSession = async () => {
		const inputSnapshot = { ...form };
		setInputs(inputSnapshot);
		await saveTcoSession("TCO analysis", inputSnapshot, results ?? {});
	};

	const handleGenerateReport = async () => {
		const inputSnapshot = { ...form };
		setInputs(inputSnapshot);
		const outputSnapshot = results ?? {};

		const report = await generateTcoReport({
			input_snapshot: inputSnapshot,
			output_snapshot: outputSnapshot,
		});
		await downloadReport(report.id);
		navigate("/reports");
	};

	return (
		<div className="space-y-6">
			<PageHeader
				title="TCO Engine"
				description="Compare diesel vs EV ownership costs with break-even analysis."
				actions={
					<div className="flex gap-2">
						<SaveSessionButton onClick={handleSaveSession} />
						<Button onClick={handleGenerateReport}>Generate Report</Button>
					</div>
				}
			/>

			<DataFreshnessBanner
				items={[
					{ label: "Tariff", value: "Updated 2 days ago" },
					{ label: "Diesel", value: "Updated 1 day ago" },
					{ label: "Rates", value: "Updated today" },
				]}
			/>

			<StepIndicator
				steps={["Fleet Inputs", "EV Config", "Results", "Report"]}
				currentStep={results ? 2 : 0}
			/>

			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle>Analysis inputs</CardTitle>
				</CardHeader>
				<CardContent>
					<form className="grid gap-4 md:grid-cols-3" onSubmit={handleSubmit}>
						<div className="space-y-2">
							<Label>Fleet size</Label>
							<Input type="number" value={form.fleet_size} onChange={(e) => updateNumber("fleet_size")(e.target.value)} />
						</div>
						<div className="space-y-2">
							<Label>Daily distance (km)</Label>
							<Input type="number" value={form.daily_distance_km} onChange={(e) => updateNumber("daily_distance_km")(e.target.value)} />
						</div>
						<div className="space-y-2">
							<Label>Fuel consumption (L/100km)</Label>
							<Input type="number" value={form.fuel_consumption_l100km} onChange={(e) => updateNumber("fuel_consumption_l100km")(e.target.value)} />
						</div>
						<div className="space-y-2">
							<Label>Monthly maintenance (LKR)</Label>
							<Input type="number" value={form.monthly_maintenance_lkr} onChange={(e) => updateNumber("monthly_maintenance_lkr")(e.target.value)} />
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
							<Label>Financing partner</Label>
							<Select
								value={form.financing_partner_id}
								onValueChange={(value) => setForm((current) => ({ ...current, financing_partner_id: value }))}
							>
								<SelectTrigger>
									<SelectValue placeholder="Select partner" />
								</SelectTrigger>
								<SelectContent>
									{partners.map((partner) => (
										<SelectItem key={partner.id} value={partner.id}>
											{partner.partner_name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-2">
							<Label>Charger type</Label>
							<Select
								value={form.charger_spec_id}
								onValueChange={(value) => setForm((current) => ({ ...current, charger_spec_id: value }))}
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
							<Label>Down payment (LKR)</Label>
							<Input type="number" value={form.down_payment_lkr} onChange={(e) => updateNumber("down_payment_lkr")(e.target.value)} />
						</div>
						<div className="space-y-2">
							<Label>Tenure (months)</Label>
							<Input type="number" value={form.tenure_months} onChange={(e) => updateNumber("tenure_months")(e.target.value)} />
						</div>
						<div className="md:col-span-3 flex items-center justify-between">
							<p className="text-xs text-muted-foreground">
								Diesel price and tariff settings are managed in Admin reference data.
							</p>
							<Button type="submit" disabled={loading}>
								{loading ? "Calculating..." : "Calculate TCO"}
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>

			<div className="grid gap-4 md:grid-cols-3">
				<MetricCard
					label="Break-even"
					value={`${results?.breakEvenMonths ?? "-"} months`}
					variant="success"
				/>
				<MetricCard
					label="NPV"
					value={results ? formatLKR(results.npvLkr) : "-"}
					variant="success"
				/>
				<MetricCard
					label="IRR"
					value={results ? formatPercent(results.irrPct) : "-"}
					variant="default"
				/>
			</div>

			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle>Year-by-year projection</CardTitle>
				</CardHeader>
				<CardContent className="space-y-3">
					{loading ? (
						<p className="text-sm text-muted-foreground">Calculating...</p>
					) : (
						results?.yearly.map((row) => (
							<div
								key={row.year}
								className="grid gap-2 rounded-lg border bg-background px-4 py-3 text-sm md:grid-cols-4"
							>
								<span className="font-semibold text-foreground">Year {row.year}</span>
								<span className="text-muted-foreground">Diesel {formatLKR(row.dieselTotal)}</span>
								<span className="text-muted-foreground">EV {formatLKR(row.evTotal)}</span>
								<span className="text-success">Saving {formatLKR(row.saving)}</span>
							</div>
						))
					)}
				</CardContent>
			</Card>
		</div>
	);
};
