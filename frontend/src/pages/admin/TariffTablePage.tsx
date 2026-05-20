import { useEffect, useState, type ReactNode } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/label";
import { createTariff, deleteTariff, listTariffs, updateTariff } from "../../api/admin";
import type { TariffTable } from "../../types/admin";

const toNumber = (value: string) => (value === "" ? null : Number(value));

type FieldProps = {
	label: string;
	description: string;
	children: ReactNode;
};

const Field = ({ label, description, children }: FieldProps) => (
	<div className="space-y-1.5">
		<Label className="text-sm font-medium text-foreground">{label}</Label>
		{children}
		<p className="text-xs text-muted-foreground">{description}</p>
	</div>
);

const initialForm = {
	tariff_category: "",
	base_rate_per_kwh: "",
	demand_charge_kva: "",
	fuel_adj_surcharge: "",
	fixed_charge_month: "",
	effective_from: "",
	is_current: true,
	source_ref: "",
};

export const TariffTablePage = () => {
	const [tariffs, setTariffs] = useState<TariffTable[]>([]);
	const [editingId, setEditingId] = useState<string | null>(null);
	const [form, setForm] = useState({ ...initialForm });

	const load = () => listTariffs().then(setTariffs);

	useEffect(() => {
		load();
	}, []);

	const resetForm = () => {
		setEditingId(null);
		setForm({ ...initialForm });
	};

	const startEdit = (tariff: TariffTable) => {
		setEditingId(tariff.id);
		setForm({
			tariff_category: tariff.tariff_category ?? "",
			base_rate_per_kwh: String(tariff.base_rate_per_kwh ?? ""),
			demand_charge_kva: String(tariff.demand_charge_kva ?? ""),
			fuel_adj_surcharge: String(tariff.fuel_adj_surcharge ?? ""),
			fixed_charge_month: String(tariff.fixed_charge_month ?? ""),
			effective_from: tariff.effective_from ?? "",
			is_current: tariff.is_current,
			source_ref: tariff.source_ref ?? "",
		});
	};

	const submit = async () => {
		const payload = {
			tariff_category: form.tariff_category,
			base_rate_per_kwh: Number(form.base_rate_per_kwh),
			demand_charge_kva: toNumber(form.demand_charge_kva),
			fuel_adj_surcharge: toNumber(form.fuel_adj_surcharge),
			fixed_charge_month: toNumber(form.fixed_charge_month),
			effective_from: form.effective_from,
			is_current: form.is_current,
			source_ref: form.source_ref || null,
		};

		if (editingId) {
			await updateTariff(editingId, payload);
		} else {
			await createTariff(payload);
		}
		resetForm();
		await load();
	};

	return (
		<div className="space-y-6">
			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle>Tariff tables</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
						<Field label="Category" description="Tariff grouping used to separate customer or site price plans.">
							<Input placeholder="e.g. Commercial" value={form.tariff_category} onChange={(event) => setForm({ ...form, tariff_category: event.target.value })} />
						</Field>
						<Field label="Base rate per kWh" description="Primary electricity charge used in all tariff calculations.">
							<Input placeholder="e.g. 52.00" value={form.base_rate_per_kwh} onChange={(event) => setForm({ ...form, base_rate_per_kwh: event.target.value })} />
						</Field>
						<Field label="Demand charge per kVA" description="Additional charge applied for peak demand capacity.">
							<Input placeholder="e.g. 800" value={form.demand_charge_kva} onChange={(event) => setForm({ ...form, demand_charge_kva: event.target.value })} />
						</Field>
						<Field label="Fuel adj surcharge" description="Optional fuel adjustment amount used when tariff escalation applies.">
							<Input placeholder="e.g. 2.50" value={form.fuel_adj_surcharge} onChange={(event) => setForm({ ...form, fuel_adj_surcharge: event.target.value })} />
						</Field>
						<Field label="Fixed charge" description="Monthly fixed charge applied regardless of electricity usage.">
							<Input placeholder="e.g. 1200" value={form.fixed_charge_month} onChange={(event) => setForm({ ...form, fixed_charge_month: event.target.value })} />
						</Field>
						<Field label="Effective from" description="Start date from which this tariff should be treated as active.">
							<Input type="date" value={form.effective_from} onChange={(event) => setForm({ ...form, effective_from: event.target.value })} />
						</Field>
						<Field label="Source ref" description="Reference note or document ID for the tariff source.">
							<Input placeholder="e.g. CEB notice 2026-01" value={form.source_ref} onChange={(event) => setForm({ ...form, source_ref: event.target.value })} />
						</Field>
						<div className="flex items-center gap-2 md:col-span-3">
							<Button onClick={submit}>{editingId ? "Save tariff" : "Add tariff"}</Button>
							{editingId ? <Button variant="outline" onClick={resetForm}>Cancel</Button> : null}
						</div>
					</div>

					<div className="space-y-2">
						{tariffs.map((tariff) => (
							<div key={tariff.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2">
								<div>
									<p className="text-sm font-semibold">{tariff.tariff_category}</p>
									<p className="text-xs text-muted-foreground">
										{tariff.base_rate_per_kwh} LKR/kWh · {tariff.effective_from} · {tariff.is_current ? "Current" : "Archived"}
									</p>
								</div>
								<div className="flex gap-2">
									<Button variant="outline" onClick={() => startEdit(tariff)}>Edit</Button>
									<Button variant="outline" onClick={async () => { await deleteTariff(tariff.id); await load(); }}>Delete</Button>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
};
