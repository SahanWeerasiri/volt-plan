import { apiRequest } from "./client";
import type { SalesRepLead } from "../types/common";

export type SalesRepLeadUpdate = {
    status?: string;
    notes?: string;
};

export const listSalesRepLeads = (): Promise<SalesRepLead[]> =>
    apiRequest<Array<{
        id: string;
        vehicle_id?: string | null;
        vehicle_model_name?: string | null;
        client_user_id?: string | null;
        client_company_name?: string | null;
        client_contact_name?: string | null;
        client_email?: string | null;
        source_module?: string | null;
        status?: string | null;
        notes?: string | null;
        created_at?: string | null;
    }>>("/matchmaker/sales-rep/leads").then((leads) =>
        leads.map((lead) => ({
            id: lead.id,
            vehicleId: lead.vehicle_id,
            vehicleModelName: lead.vehicle_model_name,
            clientUserId: lead.client_user_id,
            clientCompanyName: lead.client_company_name,
            clientContactName: lead.client_contact_name,
            clientEmail: lead.client_email,
            sourceModule: lead.source_module,
            status: lead.status,
            notes: lead.notes,
            createdAt: lead.created_at,
        }))
    );

export const updateSalesRepLead = (leadId: string, payload: SalesRepLeadUpdate): Promise<SalesRepLead> =>
    apiRequest<{
        id: string;
        vehicle_id?: string | null;
        vehicle_model_name?: string | null;
        client_user_id?: string | null;
        client_company_name?: string | null;
        client_contact_name?: string | null;
        client_email?: string | null;
        source_module?: string | null;
        status?: string | null;
        notes?: string | null;
        created_at?: string | null;
    }>(`/matchmaker/sales-rep/leads/${leadId}`, {
        method: "PATCH",
        body: payload,
    }).then((lead) => ({
        id: lead.id,
        vehicleId: lead.vehicle_id,
        vehicleModelName: lead.vehicle_model_name,
        clientUserId: lead.client_user_id,
        clientCompanyName: lead.client_company_name,
        clientContactName: lead.client_contact_name,
        clientEmail: lead.client_email,
        sourceModule: lead.source_module,
        status: lead.status,
        notes: lead.notes,
        createdAt: lead.created_at,
    }));