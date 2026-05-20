import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "../components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/label";
import { listSalesRepLeads, updateSalesRepLead } from "../api/salesRep";
import type { SalesRepLead } from "../types/common";

const statusOptions = ["new", "contacted", "qualified", "proposal_sent", "won", "lost"];

export const SalesRepLeadsPage = () => {
    const [leads, setLeads] = useState<SalesRepLead[]>([]);
    const [savingId, setSavingId] = useState<string | null>(null);
    const [notesById, setNotesById] = useState<Record<string, string>>({});
    const [statusById, setStatusById] = useState<Record<string, string>>({});

    const load = async () => {
        const data = await listSalesRepLeads();
        setLeads(data);
        setNotesById(Object.fromEntries(data.map((lead) => [lead.id, lead.notes ?? ""])));
        setStatusById(Object.fromEntries(data.map((lead) => [lead.id, lead.status ?? "new"])));
    };

    useEffect(() => {
        load();
    }, []);

    const grouped = useMemo(() => {
        const byStatus = new Map<string, SalesRepLead[]>();
        for (const lead of leads) {
            const key = lead.status || "new";
            const bucket = byStatus.get(key) || [];
            bucket.push(lead);
            byStatus.set(key, bucket);
        }
        return byStatus;
    }, [leads]);

    const saveLead = async (leadId: string) => {
        setSavingId(leadId);
        const updated = await updateSalesRepLead(leadId, {
            status: statusById[leadId],
            notes: notesById[leadId],
        });
        setLeads((current) => current.map((lead) => (lead.id === leadId ? updated : lead)));
        setSavingId(null);
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="My Leads"
                description="View leads assigned to you and update their status during follow-up."
            />

            <div className="grid gap-4 lg:grid-cols-2">
                {Array.from(grouped.entries()).map(([status, items]) => (
                    <Card key={status} className="shadow-soft">
                        <CardHeader>
                            <CardTitle className="flex items-center justify-between gap-2 text-base">
                                <span>{status}</span>
                                <Badge variant="secondary">{items.length}</Badge>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {items.map((lead) => (
                                <div key={lead.id} className="space-y-3 rounded-lg border bg-background p-4">
                                    <div className="space-y-1">
                                        <p className="text-sm font-semibold text-foreground">{lead.clientCompanyName || "Unknown client"}</p>
                                        <p className="text-xs text-muted-foreground">{lead.vehicleModelName || "Unknown vehicle"} · {lead.sourceModule || "matchmaker"}</p>
                                        <p className="text-xs text-muted-foreground">{lead.clientContactName || "N/A"} · {lead.clientEmail || "N/A"}</p>
                                        {lead.notes ? (() => {
                                            try {
                                                const parsed = JSON.parse(lead.notes);
                                                if (parsed && typeof parsed === "object") {
                                                    return (
                                                        <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                                                            {parsed.selected_vehicle ? <div>Selected: {parsed.selected_vehicle}</div> : null}
                                                            {parsed.use_case ? <div>Use case: {String(parsed.use_case)}</div> : null}
                                                            {parsed.daily_distance_km ? <div>Daily km: {String(parsed.daily_distance_km)}</div> : null}
                                                            {parsed.payload_kg ? <div>Payload (kg): {String(parsed.payload_kg)}</div> : null}
                                                            {parsed.charging_scenario ? <div>Charging: {String(parsed.charging_scenario)}</div> : null}
                                                            {parsed.budget_lkr ? <div>Budget: {String(parsed.budget_lkr)}</div> : null}
                                                        </div>
                                                    );
                                                }
                                            } catch (e) {
                                                // Not JSON - ignore
                                            }
                                            return null;
                                        })() : null}
                                    </div>
                                    <div className="grid gap-3">
                                        <div className="space-y-1.5">
                                            <Label>Status</Label>
                                            <select
                                                className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                                value={statusById[lead.id] || "new"}
                                                onChange={(event) => setStatusById({ ...statusById, [lead.id]: event.target.value })}
                                            >
                                                {statusOptions.map((option) => (
                                                    <option key={option} value={option}>{option}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Notes</Label>
                                            <Input
                                                value={notesById[lead.id] || ""}
                                                onChange={(event) => setNotesById({ ...notesById, [lead.id]: event.target.value })}
                                                placeholder="Follow-up notes"
                                            />
                                        </div>
                                    </div>
                                    <Button onClick={() => saveLead(lead.id)} disabled={savingId === lead.id}>
                                        {savingId === lead.id ? "Saving..." : "Save lead"}
                                    </Button>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};