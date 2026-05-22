import { useEffect, useState } from "react";
import { PageHeader } from "../components/layout/PageHeader";
import { Button } from "../components/ui/Button";
import { requestDataExport, requestDataDeletion, getMyDataRequests, getMyDataAccessLog } from "../api/account";

export default function AccountSettings() {
    const [requests, setRequests] = useState<any[]>([]);
    const [accessLog, setAccessLog] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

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
                <h3 className="text-lg font-medium">My requests</h3>
                <ul className="mt-2 space-y-2">
                    {requests.map(r => (
                        <li key={r.id} className="rounded-md border bg-background px-3 py-2 text-sm">{r.request_type} — {r.status} — requested: {r.requested_at}</li>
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
