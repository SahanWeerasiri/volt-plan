// getRecommendations, submitLead
export {};
import { mockApi } from "./mock";
import type { MatchmakerResult } from "../types/matchmaker";

export const matchVehicles = (): Promise<MatchmakerResult> =>
	mockApi.matchVehicles();
