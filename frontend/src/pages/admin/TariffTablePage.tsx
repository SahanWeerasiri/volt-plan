import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { createTariff, deleteTariff, listTariffs, updateTariff } from "../../api/admin";
import type { TariffTable } from "../../types/admin";

const toNumber = (value: string) => (value === "" ? null : Number(value));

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
					<div className="grid gap-3 md:grid-cols-3">
						<Input placeholder="Category" value={form.tariff_category} onChange={(event) => setForm({ ...form, tariff_category: event.target.value })} />
						<Input placeholder="Base rate per kWh" value={form.base_rate_per_kwh} onChange={(event) => setForm({ ...form, base_rate_per_kwh: event.target.value })} />
						<Input placeholder="Demand charge per kVA" value={form.demand_charge_kva} onChange={(event) => setForm({ ...form, demand_charge_kva: event.target.value })} />
						<Input placeholder="Fuel adj surcharge" value={form.fuel_adj_surcharge} onChange={(event) => setForm({ ...form, fuel_adj_surcharge: event.target.value })} />
						<Input placeholder="Fixed charge" value={form.fixed_charge_month} onChange={(event) => setForm({ ...form, fixed_charge_month: event.target.value })} />
						<Input type="date" value={form.effective_from} onChange={(event) => setForm({ ...form, effective_from: event.target.value })} />
						<Input placeholder="Source ref" value={form.source_ref} onChange={(event) => setForm({ ...form, source_ref: event.target.value })} />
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
