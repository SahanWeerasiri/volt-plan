import { useEffect, useState } from "react";
import { PageHeader } from "../components/layout/PageHeader";
import { Button } from "../components/ui/Button";
import {
    requestDataExport,
    requestDataDeletion,
    getMyDataRequests,
    getMyDataAccessLog,
    confirmDataExportDownload,
    type DataSubjectRequest,
} from "../api/account";

export default function AccountSettings() {
    const [requests, setRequests] = useState<DataSubjectRequest[]>([]);
    const [accessLog, setAccessLog] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const approvedExports = requests.filter(
        (request) => request.request_type === "export" && Boolean(request.drive_download_url) && request.drive_deleted_at == null,
    );

    const load = async () => {
        const [dataRequests, dataAccessLog] = await Promise.all([getMyDataRequests(), getMyDataAccessLog()]);
        setRequests(dataRequests);
        setAccessLog(dataAccessLog);
    };

    useEffect(() => { load(); }, []);

    const handleExport = async () => {
        setLoading(true);
        try {
            await requestDataExport();
            await load();
        } finally { setLoading(false); }
    };

    const handleDeletion = async () => {
        setLoading(true);
        try {
            await requestDataDeletion();
            await load();
        } finally { setLoading(false); }
    };

    const handleDownload = async (requestId: string, url: string) => {
        window.open(url, "_blank", "noopener,noreferrer");
        await confirmDataExportDownload(requestId);
        await load();
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Account Settings"
                description="Manage your personal data requests under PDPA, including export and deletion requests."
            />
            <div className="space-y-2 rounded-lg border bg-card p-4 shadow-soft">
                <p className="text-sm text-muted-foreground">
                    Manage your personal data requests under PDPA.
                </p>
                <div className="flex gap-2">
                    <Button onClick={handleExport} disabled={loading}>Request data export</Button>
                    <Button variant="destructive" onClick={handleDeletion} disabled={loading}>Request data deletion</Button>
                </div>
            </div>

            <div className="rounded-lg border bg-card p-4 shadow-soft">
                <h3 className="text-lg font-medium">Approved export files</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    These are the export packages approved by an admin and ready for download until their link expires.
                </p>
                <ul className="mt-3 space-y-2">
                    {approvedExports.map((request) => (
                        <li key={request.id} className="rounded-md border bg-background px-3 py-2 text-sm space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <span className="font-medium">{request.drive_file_name || `Export ${request.id}`}</span>
                                    <div className="text-xs text-muted-foreground">
                                        ID: {request.id} · Status: {request.status} · Expires: {request.link_expires_at || "-"}
                                    </div>
                                </div>
                                {request.drive_download_url && (
                                    <Button size="sm" onClick={() => handleDownload(request.id, request.drive_download_url!)}>
                                        Download export
                                    </Button>
                                )}
                            </div>
                        </li>
                    ))}
                    {approvedExports.length === 0 && <li className="text-sm text-muted-foreground">No approved export files available.</li>}
                </ul>
            </div>

            <div className="rounded-lg border bg-card p-4 shadow-soft">
                <h3 className="text-lg font-medium">My requests</h3>
                <ul className="mt-2 space-y-2">
                    {requests.map(r => (
                        <li key={r.id} className="rounded-md border bg-background px-3 py-2 text-sm space-y-2">
                            <div>ID: {r.id} · {r.request_type} — {r.status} — requested: {r.requested_at}</div>
                            {r.request_type === "export" && r.drive_download_url && (
                                <div className="flex items-center gap-2">
                                    <Button size="sm" onClick={() => handleDownload(r.id, r.drive_download_url!)}>Download export</Button>
                                    <span className="text-xs text-muted-foreground">
                                        Link expires: {r.link_expires_at || "-"}
                                    </span>
                                </div>
                            )}
                        </li>
                    ))}
                    {requests.length === 0 && <li className="text-sm text-muted-foreground">No requests</li>}
                </ul>
            </div>

            <div className="rounded-lg border bg-card p-4 shadow-soft">
                <h3 className="text-lg font-medium">Data Access Log</h3>
                <p className="text-sm text-muted-foreground mt-1">
                    Shows when an admin accessed one of your saved sessions, why it was accessed, and which account performed the access.
                </p>
                <ul className="mt-3 space-y-2">
                    {accessLog.map((entry) => (
                        <li key={`${entry.session_id}-${entry.accessed_at}`} className="rounded-md border bg-background px-3 py-2 text-sm space-y-1">
                            <div><span className="font-medium">Admin:</span> {entry.admin_email || entry.admin_user_id}</div>
                            <div><span className="font-medium">Session:</span> {entry.session_name || entry.session_id} {entry.module ? `(${entry.module})` : ""}</div>
                            <div><span className="font-medium">Reason:</span> {entry.reason}</div>
                            <div><span className="font-medium">Accessed:</span> {entry.accessed_at}</div>
                        </li>
                    ))}
                    {accessLog.length === 0 && <li className="text-sm text-muted-foreground">No admin access records yet.</li>}
                </ul>
            </div>
        </div>
    );
}
