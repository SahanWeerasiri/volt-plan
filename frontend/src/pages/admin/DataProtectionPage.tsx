import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { listDataProcessingRegister, listDataRequests, processDataRequest } from "../../api/admin";
import type { DataProcessingRegister, DataSubjectRequest } from "../../api/admin";

export default function DataProtectionPage() {
    const [registers, setRegisters] = useState<DataProcessingRegister[]>([]);
    const [requests, setRequests] = useState<DataSubjectRequest[]>([]);
    const [processingRequestId, setProcessingRequestId] = useState<string | null>(null);

    const exportQueue = requests.filter((request) => request.request_type === "export");
    const deletionQueue = requests.filter((request) => request.request_type === "deletion");

    const load = async () => {
        setRegisters(await listDataProcessingRegister());
        setRequests(await listDataRequests());
    };

    useEffect(() => { load(); }, []);

    const handleProcess = async (id: string) => {
        setProcessingRequestId(id);
        try {
            await processDataRequest(id, "complete");
            await load();
        } finally {
            setProcessingRequestId(null);
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Data Processing Register</CardTitle>
                </CardHeader>
                <CardContent>
                    <ul>
                        {registers.map(r => (
                            <li key={r.id} className="mb-2">
                                <strong>{r.data_category}</strong> — {r.legal_basis} — retention: {r.retention_days ?? 'n/a'} days
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Export Queue</CardTitle>
                </CardHeader>
                <CardContent>
                    <ul>
                        {exportQueue.map(q => (
                            <li key={q.id} className="mb-4">
                                <div className="flex justify-between">
                                    <div>
                                        <strong>{q.request_type}</strong> — <em>{q.status}</em>
                                        <div className="text-sm text-muted-foreground">ID: {q.id} · requested: {q.requested_at}</div>
                                        {q.drive_download_url && (
                                            <div className="text-sm text-muted-foreground">
                                                Drive link available · Expires: {q.link_expires_at || "-"}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex gap-2">
                                        {q.status === 'pending' && (
                                            <Button onClick={() => handleProcess(q.id)} disabled={processingRequestId === q.id}>
                                                {processingRequestId === q.id ? "Processing..." : "Process"}
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </li>
                        ))}
                        {exportQueue.length === 0 && <li className="text-sm text-muted-foreground">No export requests.</li>}
                    </ul>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Deletion Queue</CardTitle>
                </CardHeader>
                <CardContent>
                    <ul>
                        {deletionQueue.map(q => (
                            <li key={q.id} className="mb-4">
                                <div className="flex justify-between">
                                    <div>
                                        <strong>{q.request_type}</strong> — <em>{q.status}</em>
                                        <div className="text-sm text-muted-foreground">ID: {q.id} · requested: {q.requested_at}</div>
                                    </div>
                                    <div className="flex gap-2">
                                        {q.status === 'pending' && (
                                            <Button onClick={() => handleProcess(q.id)} disabled={processingRequestId === q.id}>
                                                {processingRequestId === q.id ? "Processing..." : "Process"}
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </li>
                        ))}
                        {deletionQueue.length === 0 && <li className="text-sm text-muted-foreground">No deletion requests.</li>}
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
}
