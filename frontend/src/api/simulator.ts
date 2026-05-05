import { mockApi } from "./mock";
import type { SimulatorResult } from "../types/simulator";

export const simulateRoute = (): Promise<SimulatorResult> =>
	mockApi.simulateRoute();
