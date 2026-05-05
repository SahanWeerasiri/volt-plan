// Module B root: tab switcher — Route Simulation | Depot Planner
export {};
import { useEffect } from "react";
import { useSimulatorStore } from "../../store/simulatorStore";
import { PageHeader } from "../../components/layout/PageHeader";
import { StepIndicator } from "../../components/forms/StepIndicator";
import { VerdictBadge } from "../../components/shared/VerdictBadge";
import { MetricCard } from "../../components/shared/MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { formatLKR } from "../../utils/formatters";
import { SaveSessionButton } from "../../components/shared/SaveSessionButton";

export const SimulatorPage = () => {
	const { results, runSimulation, loading } = useSimulatorStore();

	useEffect(() => {
		runSimulation();
	}, [runSimulation]);

	return (
		<div className="space-y-6">
			<PageHeader
				title="Operational Feasibility"
				description="Simulate routes and ensure safe state-of-charge buffers."
				actions={
					<div className="flex gap-2">
						<SaveSessionButton />
						<Button>Generate Report</Button>
					</div>
				}
			/>

			<StepIndicator steps={["Route", "Depot Planner", "Results"]} currentStep={2} />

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
