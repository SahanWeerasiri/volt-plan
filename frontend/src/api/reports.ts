// listReports, getDownloadUrl
export {};
import { mockApi } from "./mock";
import type { ReportRecord } from "../types/common";

export const listReports = (): Promise<ReportRecord[]> => mockApi.getReports();
