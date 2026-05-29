import { useState } from "react";
import { useMatchmakerStore } from "../../store/matchmakerStore";
import { PageHeader } from "../../components/layout/PageHeader";
import { StepIndicator } from "../../components/forms/StepIndicator";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { MetricCard } from "../../components/shared/MetricCard";
import { formatLKR, formatNumber } from "../../utils/formatters";
import { SaveSessionButton } from "../../components/shared/SaveSessionButton";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/Select";
import { createLead } from "../../api/matchmaker";

type MatchmakerFormState = {
	use_case: string;
	daily_distance_km: number;
	payload_kg: number;
	passenger_count: number;
	cargo_volume_m3: number;
	charging_scenario: string;
	budget_lkr: number;
	priority_1: string;
	priority_2: string;
	priority_3: string;
	priority_4: string;
};

const PRIORITY_OPTIONS = ["range", "payload", "cost", "charging"];

export const MatchmakerPage = () => {
	const { results, runMatch, loading, setInputs } = useMatchmakerStore();
	const [pendingLeadId, setPendingLeadId] = useState<string | null>(null);
	const [leadNotice, setLeadNotice] = useState<string | null>(null);
	const [form, setForm] = useState<MatchmakerFormState>({
		use_case: "mixed",
		daily_distance_km: 120,
		payload_kg: 1000,
		passenger_count: 0,
		cargo_volume_m3: 8,
		charging_scenario: "both",
		budget_lkr: 25000000,
		priority_1: "range",
		priority_2: "payload",
		priority_3: "cost",
		priority_4: "charging",
	});

	const updateNumber = (field: keyof MatchmakerFormState) => (value: string) => {
		setForm((current) => ({ ...current, [field]: Number(value) || 0 }));
	};

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const selected = [form.priority_1, form.priority_2, form.priority_3, form.priority_4];
		const uniqueRanked = Array.from(new Set(selected));
		const remaining = PRIORITY_OPTIONS.filter((value) => !uniqueRanked.includes(value));
		const priority_ranking = [...uniqueRanked, ...remaining].slice(0, 4);
		setInputs({
			use_case: form.use_case,
			daily_distance_km: form.daily_distance_km,
			payload_kg: form.payload_kg,
			passenger_count: form.passenger_count,
			cargo_volume_m3: form.cargo_volume_m3,
			charging_scenario: form.charging_scenario,
			budget_lkr: form.budget_lkr,
			priority_ranking,
		});
		await runMatch();
	};

	const handleSaveDraft = () => {
		window.sessionStorage.setItem(
			"matchmaker_draft",
			JSON.stringify({ form, results }),
		);
	};

	const handleEnquire = async (vehicleId: string, modelName: string) => {
		if (pendingLeadId) {
			return;
		}
		setPendingLeadId(vehicleId);
		setLeadNotice(null);
		try {
			await createLead({
				vehicle_id: vehicleId,
				source_module: "matchmaker",
				notes: JSON.stringify({ ...form, selected_vehicle: modelName }),
			});
			setLeadNotice(`Lead created for ${modelName}.`);
		} finally {
			setPendingLeadId(null);
		}
	};

	return (
		<div className="space-y-6">
			<PageHeader
				title="Fleet Matchmaker"
				description="Find the best BYD model fit and trigger sales enquiries."
				actions={
					<div className="flex gap-2">
						<SaveSessionButton onClick={handleSaveDraft} />
					</div>
				}
			/>

			<StepIndicator
				steps={["Requirements", "Priorities", "Results"]}
				currentStep={results ? 2 : 0}
			/>

			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle>Fleet requirements</CardTitle>
				</CardHeader>
				<CardContent>
					<form className="grid gap-4 md:grid-cols-3" onSubmit={handleSubmit}>
						<div className="space-y-2">
							<Label>Use case</Label>
							<Select value={form.use_case} onValueChange={(value) => setForm((current) => ({ ...current, use_case: value }))}>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="last-mile">Last-mile</SelectItem>
									<SelectItem value="long-haul">Long-haul</SelectItem>
									<SelectItem value="passenger">Passenger</SelectItem>
									<SelectItem value="mixed">Mixed</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-2">
							<Label>Daily distance (km)</Label>
							<Input type="number" value={form.daily_distance_km} onChange={(e) => updateNumber("daily_distance_km")(e.target.value)} />
						</div>
						<div className="space-y-2">
							<Label>Payload (kg)</Label>
							<Input type="number" value={form.payload_kg} onChange={(e) => updateNumber("payload_kg")(e.target.value)} />
						</div>
						<div className="space-y-2">
							<Label>Charging scenario</Label>
							<Select
								value={form.charging_scenario}
								onValueChange={(value) => setForm((current) => ({ ...current, charging_scenario: value }))}
							>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="depot">Overnight depot only</SelectItem>
									<SelectItem value="en-route">En-route only</SelectItem>
									<SelectItem value="both">Both</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-2">
							<Label>Budget (LKR)</Label>
							<Input type="number" value={form.budget_lkr} onChange={(e) => updateNumber("budget_lkr")(e.target.value)} />
						</div>
						<div className="space-y-2">
							<Label>1st priority</Label>
							<Select value={form.priority_1} onValueChange={(value) => setForm((current) => ({ ...current, priority_1: value }))}>
								<SelectTrigger><SelectValue /></SelectTrigger>
								<SelectContent>
									{PRIORITY_OPTIONS.map((option) => (
										<SelectItem key={option} value={option}>{option}</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-2">
							<Label>2nd priority</Label>
							<Select value={form.priority_2} onValueChange={(value) => setForm((current) => ({ ...current, priority_2: value }))}>
								<SelectTrigger><SelectValue /></SelectTrigger>
								<SelectContent>
									{PRIORITY_OPTIONS.map((option) => (
										<SelectItem key={option} value={option}>{option}</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-2">
							<Label>3rd priority</Label>
							<Select value={form.priority_3} onValueChange={(value) => setForm((current) => ({ ...current, priority_3: value }))}>
								<SelectTrigger><SelectValue /></SelectTrigger>
								<SelectContent>
									{PRIORITY_OPTIONS.map((option) => (
										<SelectItem key={option} value={option}>{option}</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-2">
							<Label>4th priority</Label>
							<Select value={form.priority_4} onValueChange={(value) => setForm((current) => ({ ...current, priority_4: value }))}>
								<SelectTrigger><SelectValue /></SelectTrigger>
								<SelectContent>
									{PRIORITY_OPTIONS.map((option) => (
										<SelectItem key={option} value={option}>{option}</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="md:col-span-3 flex justify-end">
							<Button type="submit" disabled={loading}>
								{loading ? "Scoring..." : "Find Matches"}
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>

			<div className="grid gap-4 lg:grid-cols-2">
				{results?.recommendations.map((vehicle) => (
					<Card key={vehicle.id} className="shadow-soft">
						<CardHeader className="flex flex-row items-center justify-between">
							<div>
								<CardTitle>{vehicle.modelName}</CardTitle>
								<p className="text-sm text-muted-foreground">Match score {vehicle.matchScore}%</p>
							</div>
							<Button variant="outline" size="sm">
								View details
							</Button>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="grid gap-3 md:grid-cols-3 items-stretch">
								<MetricCard label="Range" value={`${vehicle.rangeKm} km`} />
								<MetricCard label="Payload" value={`${vehicle.payloadKg} kg`} />
								<MetricCard label="Price" value={formatNumber(vehicle.priceLkr)} currencyTop="LKR" />
							</div>
							<p className="text-sm text-muted-foreground">{vehicle.whyFits}</p>
							<div className="flex justify-end">
								<Button
									type="button"
									variant="outline"
									disabled={pendingLeadId === vehicle.id}
									onClick={() => handleEnquire(vehicle.id, vehicle.modelName)}
								>
									{pendingLeadId === vehicle.id ? "Creating lead..." : "Enquire with JKH"}
								</Button>
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			{leadNotice ? <p className="text-sm text-muted-foreground">{leadNotice}</p> : null}

			{loading ? (
				<p className="text-sm text-muted-foreground">Scoring vehicles...</p>
			) : null}
		</div>
	);
};
// Module D root: StepIndicator
export { };
