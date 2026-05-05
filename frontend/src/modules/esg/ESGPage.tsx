import { useEffect } from "react";
import { useEsgStore } from "../../store/esgStore";
import { PageHeader } from "../../components/layout/PageHeader";
import { StepIndicator } from "../../components/forms/StepIndicator";
import { MetricCard } from "../../components/shared/MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { formatLKR, formatNumber } from "../../utils/formatters";
import { SDGBadges } from "../../components/shared/SDGBadges";
import { SaveSessionButton } from "../../components/shared/SaveSessionButton";

export const ESGPage = () => {
	const { results, runCalculation, loading } = useEsgStore();

	useEffect(() => {
		runCalculation();
	}, [runCalculation]);

	return (
		<div className="space-y-6">
			<PageHeader
				title="ESG Reporter"
				description="Quantify emissions savings and SDG alignment."
				actions={
					<div className="flex gap-2">
						<SaveSessionButton />
						<Button>Generate PDF</Button>
					</div>
				}
			/>

			<StepIndicator steps={["Fleet Inputs", "EV Model", "Results", "Report"]} currentStep={2} />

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
