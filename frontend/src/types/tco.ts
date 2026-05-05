// DieselFleetInput, EVFleetConfig, TCOResult, YearlyProjectionRow
export type TcoYearRow = {
	year: number;
	dieselTotal: number;
	evTotal: number;
	saving: number;
};

export type TcoResult = {
	breakEvenMonths: number;
	npvLkr: number;
	irrPct: number;
	monthlySavingsLkr: number;
	yearly: TcoYearRow[];
};
