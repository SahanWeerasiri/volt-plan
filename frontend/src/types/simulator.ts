// RouteInput, DepotPlannerInput, FeasibilityVerdict, DepotPlannerResult
export type EnergyBreakdownRow = {
	label: string;
	value: number;
};

export type DepotPlan = {
	chargersNeeded: number;
	capexLkr: number;
	upgradeKva: number;
	monthlyCostLkr: number;
	paybackMonths: number;
};

export type SimulatorResult = {
	verdict: "FEASIBLE" | "MARGINAL" | "NOT FEASIBLE";
	startSocPct: number;
	endSocPct: number;
	bufferPct: number;
	energyBreakdown: EnergyBreakdownRow[];
	depotPlan: DepotPlan;
};
