import { apiRequest } from "./client";

export const requestDataExport = (): Promise<any> => apiRequest("/account/request-data-export", { method: "POST", body: { request_type: "export" } });
export const requestDataDeletion = (): Promise<any> => apiRequest("/account/request-data-deletion", { method: "POST", body: { request_type: "deletion" } });
export const getMyDataRequests = (): Promise<any[]> => apiRequest("/account/my-data-requests");
export const getMyDataAccessLog = (): Promise<any[]> => apiRequest("/account/data-access-log");
