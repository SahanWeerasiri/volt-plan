// calculateEmissions, generateReport
import { mockApi } from "./mock";
import type { EsgResult } from "../types/esg";

export const calculateEsg = (): Promise<EsgResult> => mockApi.calculateEsg();
