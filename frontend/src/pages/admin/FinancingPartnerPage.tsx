import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { createFinancing, deleteFinancing, listFinancing, updateFinancing } from "../../api/admin";
import type { FinancingPartner } from "../../types/admin";

const toNumber = (value: string) => (value === "" ? null : Number(value));

const initialForm = {
	partner_name: "",
	annual_rate_pct: "",
	min_tenure_months: "",
	max_tenure_months: "",
	min_down_pct: "",
	processing_fee_pct: "",
	is_active: true,
};

export const FinancingPartnerPage = () => {
	const [partners, setPartners] = useState<FinancingPartner[]>([]);
	const [editingId, setEditingId] = useState<string | null>(null);
	const [form, setForm] = useState({ ...initialForm });

	const load = () => listFinancing().then(setPartners);

	useEffect(() => {
		load();
	}, []);

	const resetForm = () => {
		setEditingId(null);
		setForm({ ...initialForm });
	};

	const startEdit = (partner: FinancingPartner) => {
		setEditingId(partner.id);
		setForm({
			partner_name: partner.partner_name ?? "",
			annual_rate_pct: String(partner.annual_rate_pct ?? ""),
			min_tenure_months: String(partner.min_tenure_months ?? ""),
			max_tenure_months: String(partner.max_tenure_months ?? ""),
			min_down_pct: String(partner.min_down_pct ?? ""),
			processing_fee_pct: String(partner.processing_fee_pct ?? ""),
			is_active: partner.is_active,
		});
	};

	const submit = async () => {
		const payload = {
			partner_name: form.partner_name,
			annual_rate_pct: Number(form.annual_rate_pct),
			min_tenure_months: toNumber(form.min_tenure_months),
			max_tenure_months: toNumber(form.max_tenure_months),
			min_down_pct: toNumber(form.min_down_pct),
			processing_fee_pct: toNumber(form.processing_fee_pct),
			is_active: form.is_active,
		};

		if (editingId) {
			await updateFinancing(editingId, payload);
		} else {
			await createFinancing(payload);
		}
		resetForm();
		await load();
	};

	return (
		<div className="space-y-6">
			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle>Financing partners</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="grid gap-3 md:grid-cols-3">
						<Input placeholder="Partner name" value={form.partner_name} onChange={(event) => setForm({ ...form, partner_name: event.target.value })} />
						<Input placeholder="Annual rate %" value={form.annual_rate_pct} onChange={(event) => setForm({ ...form, annual_rate_pct: event.target.value })} />
						<Input placeholder="Min tenure (months)" value={form.min_tenure_months} onChange={(event) => setForm({ ...form, min_tenure_months: event.target.value })} />
						<Input placeholder="Max tenure (months)" value={form.max_tenure_months} onChange={(event) => setForm({ ...form, max_tenure_months: event.target.value })} />
						<Input placeholder="Min down %" value={form.min_down_pct} onChange={(event) => setForm({ ...form, min_down_pct: event.target.value })} />
						<Input placeholder="Processing fee %" value={form.processing_fee_pct} onChange={(event) => setForm({ ...form, processing_fee_pct: event.target.value })} />
						<div className="flex items-center gap-2 md:col-span-3">
							<Button onClick={submit}>{editingId ? "Save partner" : "Add partner"}</Button>
							{editingId ? <Button variant="outline" onClick={resetForm}>Cancel</Button> : null}
						</div>
					</div>

					<div className="space-y-2">
						{partners.map((partner) => (
							<div key={partner.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2">
								<div>
									<p className="text-sm font-semibold">{partner.partner_name}</p>
									<p className="text-xs text-muted-foreground">{partner.annual_rate_pct}% · {partner.min_tenure_months ?? "-"}–{partner.max_tenure_months ?? "-"} months · {partner.is_active ? "Active" : "Inactive"}</p>
								</div>
								<div className="flex gap-2">
									<Button variant="outline" onClick={() => startEdit(partner)}>Edit</Button>
									<Button variant="outline" onClick={async () => { await deleteFinancing(partner.id); await load(); }}>Delete</Button>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
};
