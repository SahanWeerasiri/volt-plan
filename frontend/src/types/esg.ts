// ESGInput, EmissionsResult, CarbonCreditEstimate, ESGReport
export {};
export type EsgResult = {
	dieselAnnualTco2: number;
	evAnnualTco2: number;
	annualSavedTco2: number;
	treesEquivalent: number;
	kmNotDriven: number;
	carbonCreditValueLkr: number;
	reportUrl: string;
};
