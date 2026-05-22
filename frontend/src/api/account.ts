import { apiRequest } from "./client";

export type DataSubjectRequest = {
    id: string;
    user_id: string;
    request_type: string;
    status: string;
    requested_at?: string | null;
    processed_at?: string | null;
    processed_by?: string | null;
    notes?: string | null;
    drive_queue_status?: string | null;
    drive_file_name?: string | null;
    drive_file_id?: string | null;
    drive_download_url?: string | null;
    drive_uploaded_at?: string | null;
    link_expires_at?: string | null;
    downloaded_at?: string | null;
    drive_deleted_at?: string | null;
};

export const requestDataExport = (): Promise<DataSubjectRequest> => apiRequest("/account/request-data-export", { method: "POST", body: { request_type: "export" } });
export const requestDataDeletion = (): Promise<DataSubjectRequest> => apiRequest("/account/request-data-deletion", { method: "POST", body: { request_type: "deletion" } });
export const getMyDataRequests = (): Promise<DataSubjectRequest[]> => apiRequest("/account/my-data-requests");
export const getMyDataAccessLog = (): Promise<any[]> => apiRequest("/account/data-access-log");
export const confirmDataExportDownload = (requestId: string): Promise<DataSubjectRequest> =>
    apiRequest(`/account/data-export-requests/${requestId}/confirm-download`, { method: "POST" });
