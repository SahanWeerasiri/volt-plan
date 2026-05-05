// MatchmakerInput, PriorityRanking, VehicleRecommendation, ScoreBreakdown
export {};
export type VehicleRecommendation = {
	id: string;
	modelName: string;
	matchScore: number;
	rangeKm: number;
	payloadKg: number;
	priceLkr: number;
	whyFits: string;
};

export type MatchmakerResult = {
	recommendations: VehicleRecommendation[];
};
