import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useEsgStore } from "../../store/esgStore";
import { PageHeader } from "../../components/layout/PageHeader";
import { StepIndicator } from "../../components/forms/StepIndicator";
import { MetricCard } from "../../components/shared/MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/Select";
import { formatLKR, formatNumber } from "../../utils/formatters";
import { SDGBadges } from "../../components/shared/SDGBadges";
import { SaveSessionButton } from "../../components/shared/SaveSessionButton";
import { listReferenceVehicles } from "../../api/reference";
import type { BYDVehicle } from "../../types/admin";
import { generateEsgReport, saveEsgSession, getEsgSession } from "../../api/esg";
import { downloadReport } from "../../api/reports";

type EsgFormState = {
	fleet_size: number;
	daily_distance_km: number;
	working_days_year: number;
	fuel_consumption_l100km: number;
	vehicle_id: string;
	solar_contribution_pct: number;
};

export const ESGPage = () => {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const { results, runCalculation, loading, setInputs, setResults } = useEsgStore();
	const [vehicles, setVehicles] = useState<BYDVehicle[]>([]);
	const [form, setForm] = useState<EsgFormState>({
		fleet_size: 10,
		daily_distance_km: 80,
		working_days_year: 312,
		fuel_consumption_l100km: 14,
		vehicle_id: "",
		solar_contribution_pct: 0,
	});

	// Load reference data and session if provided
	useEffect(() => {
		void (async () => {
			const vehicleRows = await listReferenceVehicles().catch(() => []);
			setVehicles(vehicleRows);

			// Check if loading a saved session
			const sessionId = searchParams.get("session");
			if (sessionId) {
				try {
					const session = await getEsgSession(sessionId);
					const inputSnapshot = session.input_snapshot as EsgFormState;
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
				}));
			}
		})();
	}, [searchParams, setInputs, setResults]);

	const updateNumber = (field: keyof EsgFormState) => (value: string) => {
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
		await saveEsgSession("ESG analysis", inputSnapshot, results ?? {});
	};

	const handleGeneratePdf = async () => {
		const inputSnapshot = { ...form };
		setInputs(inputSnapshot);
		const outputSnapshot = results ?? {};
		const report = await generateEsgReport({
			input_snapshot: inputSnapshot,
			output_snapshot: outputSnapshot,
		}).catch(async (error: Error) => {
			try {
				const parsed = JSON.parse(error.message) as { detail?: string };
				if (parsed.detail) {
					throw new Error(parsed.detail);
				}
			} catch {
				// fall through to rethrow
			}
			throw error;
		});
		if (!report) {
			return;
		}
		await downloadReport(report.id);
		navigate("/reports");
	};

	return (
		<div className="space-y-6">
			<PageHeader
				title="ESG Reporter"
				description="Quantify emissions savings and SDG alignment."
				actions={
					<div className="flex gap-2">
						<SaveSessionButton onClick={handleSaveSession} />
						<Button onClick={handleGeneratePdf}>Generate PDF</Button>
					</div>
				}
			/>

			<StepIndicator
				steps={["Fleet Inputs", "EV Model", "Results", "Report"]}
				currentStep={results ? 2 : 0}
			/>

			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle>Emissions inputs</CardTitle>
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
							<Label>Working days per year</Label>
							<Input type="number" value={form.working_days_year} onChange={(e) => updateNumber("working_days_year")(e.target.value)} />
						</div>
						<div className="space-y-2">
							<Label>Fuel consumption (L/100km)</Label>
							<Input type="number" value={form.fuel_consumption_l100km} onChange={(e) => updateNumber("fuel_consumption_l100km")(e.target.value)} />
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
							<Label>Solar contribution (%)</Label>
							<Input type="number" value={form.solar_contribution_pct} onChange={(e) => updateNumber("solar_contribution_pct")(e.target.value)} />
						</div>
						<div className="md:col-span-3 flex justify-end">
							<Button type="submit" disabled={loading}>
								{loading ? "Calculating..." : "Calculate ESG"}
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>

			<div className="grid gap-4 md:grid-cols-4">
				<MetricCard
					label="Annual CO₂e saved"
					value={results ? `${formatNumber(results.annualSavedTco2)} t` : "-"}
					variant="success"
				/>
				<MetricCard
					label="Trees equivalent"
					value={results ? formatNumber(results.treesEquivalent) : "-"}
				/>
				<MetricCard
					label="KM not driven"
					value={results ? formatNumber(results.kmNotDriven) : "-"}
				/>
				<MetricCard
					label="Carbon value"
					value={results ? formatLKR(results.carbonCreditValueLkr) : "-"}
				/>
			</div>

			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle>SDG alignment</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<SDGBadges />
					<p className="text-sm text-muted-foreground">
						Indicative carbon credit values require third-party certification.
					</p>
					{loading ? (
						<p className="text-sm text-muted-foreground">Calculating emissions...</p>
					) : null}
				</CardContent>
			</Card>
		</div>
	);
};
