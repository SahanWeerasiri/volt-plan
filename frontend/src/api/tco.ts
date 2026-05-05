import { mockApi } from "./mock";
import type { TcoResult } from "../types/tco";

export const calculateTco = (): Promise<TcoResult> => mockApi.calculateTco();
export {};
