import { useEffect } from "react";
import { useTcoStore } from "../../store/tcoStore";
import { PageHeader } from "../../components/layout/PageHeader";
import { StepIndicator } from "../../components/forms/StepIndicator";
import { MetricCard } from "../../components/shared/MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { formatLKR, formatPercent } from "../../utils/formatters";
import { SaveSessionButton } from "../../components/shared/SaveSessionButton";
import { DataFreshnessBanner } from "../../components/shared/DataFreshnessBanner";

export const TCOPage = () => {
	const { results, runCalculation, loading } = useTcoStore();

	useEffect(() => {
		runCalculation();
	}, [runCalculation]);

	return (
		<div className="space-y-6">
			<PageHeader
				title="TCO Engine"
				description="Compare diesel vs EV ownership costs with break-even analysis."
				actions={
					<div className="flex gap-2">
						<SaveSessionButton />
						<Button>Generate Report</Button>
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
				currentStep={2}
			/>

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
