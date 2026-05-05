import { useEffect } from "react";
import { useMatchmakerStore } from "../../store/matchmakerStore";
import { PageHeader } from "../../components/layout/PageHeader";
import { StepIndicator } from "../../components/forms/StepIndicator";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { MetricCard } from "../../components/shared/MetricCard";
import { formatLKR } from "../../utils/formatters";
import { SaveSessionButton } from "../../components/shared/SaveSessionButton";

export const MatchmakerPage = () => {
	const { results, runMatch, loading } = useMatchmakerStore();

	useEffect(() => {
		runMatch();
	}, [runMatch]);

	return (
		<div className="space-y-6">
			<PageHeader
				title="Fleet Matchmaker"
				description="Find the best BYD model fit and trigger sales enquiries."
				actions={
					<div className="flex gap-2">
						<SaveSessionButton />
						<Button>Enquire with JKH</Button>
					</div>
				}
			/>

			<StepIndicator steps={["Requirements", "Priorities", "Results"]} currentStep={2} />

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
							<div className="grid gap-3 md:grid-cols-3">
								<MetricCard label="Range" value={`${vehicle.rangeKm} km`} />
								<MetricCard label="Payload" value={`${vehicle.payloadKg} kg`} />
								<MetricCard label="Price" value={formatLKR(vehicle.priceLkr)} />
							</div>
							<p className="text-sm text-muted-foreground">{vehicle.whyFits}</p>
						</CardContent>
					</Card>
				))}
			</div>

			{loading ? (
				<p className="text-sm text-muted-foreground">Scoring vehicles...</p>
			) : null}
		</div>
	);
};
// Module D root: StepIndicator
export {};
