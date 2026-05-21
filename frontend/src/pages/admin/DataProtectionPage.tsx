import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { listDataProcessingRegister, listDataRequests, processDataRequest } from "../../api/admin";
import type { DataProcessingRegister, DataSubjectRequest } from "../../api/admin";

export default function DataProtectionPage() {
    const [registers, setRegisters] = useState<DataProcessingRegister[]>([]);
    const [requests, setRequests] = useState<DataSubjectRequest[]>([]);

    const load = async () => {
        setRegisters(await listDataProcessingRegister());
        setRequests(await listDataRequests());
    };

    useEffect(() => { load(); }, []);

    const handleProcess = async (id: string) => {
        const res = await processDataRequest(id, "complete");
        // if export payload returned, download it
        // @ts-ignore
        if (res.export_payload) {
            const blob = new Blob([JSON.stringify(res.export_payload, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `voltplan_export_${id}.json`;
            a.click();
            URL.revokeObjectURL(url);
        }
        await load();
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
                    <CardTitle>Data Subject Requests</CardTitle>
                </CardHeader>
                <CardContent>
                    <ul>
                        {requests.map(q => (
                            <li key={q.id} className="mb-4">
                                <div className="flex justify-between">
                                    <div>
                                        <strong>{q.request_type}</strong> — <em>{q.status}</em>
                                        <div className="text-sm text-muted-foreground">requested: {q.requested_at}</div>
                                    </div>
                                    <div className="flex gap-2">
                                        {q.status === 'pending' && (
                                            <Button onClick={() => handleProcess(q.id)}>Process</Button>
                                        )}
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
}
