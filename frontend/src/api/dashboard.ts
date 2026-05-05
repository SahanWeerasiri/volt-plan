import { mockApi } from "./mock";
import type { DashboardSnapshot, SavedSession } from "../types/common";

export const getDashboard = (): Promise<DashboardSnapshot> => mockApi.getDashboard();
export const listSessions = (): Promise<SavedSession[]> => mockApi.getSessions();
