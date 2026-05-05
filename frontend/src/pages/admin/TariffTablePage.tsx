import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { createTariff, deleteTariff, listTariffs } from "../../api/admin";
import type { TariffTable } from "../../types/admin";

const toNumber = (value: string) => (value === "" ? null : Number(value));

export const TariffTablePage = () => {
	const [tariffs, setTariffs] = useState<TariffTable[]>([]);
	const [form, setForm] = useState({
		tariff_category: "",
		base_rate_per_kwh: "",
		demand_charge_kva: "",
		fuel_adj_surcharge: "",
		fixed_charge_month: "",
		effective_from: "",
		is_current: true,
	});

	const load = () => listTariffs().then(setTariffs);

	useEffect(() => {
		load();
	}, []);

	const submit = async () => {
		await createTariff({
			tariff_category: form.tariff_category,
			base_rate_per_kwh: Number(form.base_rate_per_kwh),
			demand_charge_kva: toNumber(form.demand_charge_kva),
			fuel_adj_surcharge: toNumber(form.fuel_adj_surcharge),
			fixed_charge_month: toNumber(form.fixed_charge_month),
			effective_from: form.effective_from,
			is_current: form.is_current,
		});
		setForm({
			tariff_category: "",
			base_rate_per_kwh: "",
			demand_charge_kva: "",
			fuel_adj_surcharge: "",
			fixed_charge_month: "",
			effective_from: "",
			is_current: true,
		});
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
						<Input
							placeholder="Category"
							value={form.tariff_category}
							onChange={(event) => setForm({ ...form, tariff_category: event.target.value })}
						/>
						<Input
							placeholder="Base rate per kWh"
							value={form.base_rate_per_kwh}
							onChange={(event) => setForm({ ...form, base_rate_per_kwh: event.target.value })}
						/>
						<Input
							placeholder="Demand charge per kVA"
							value={form.demand_charge_kva}
							onChange={(event) => setForm({ ...form, demand_charge_kva: event.target.value })}
						/>
						<Input
							placeholder="Fuel adj surcharge"
							value={form.fuel_adj_surcharge}
							onChange={(event) => setForm({ ...form, fuel_adj_surcharge: event.target.value })}
						/>
						<Input
							placeholder="Fixed charge"
							value={form.fixed_charge_month}
							onChange={(event) => setForm({ ...form, fixed_charge_month: event.target.value })}
						/>
						<Input
							type="date"
							value={form.effective_from}
							onChange={(event) => setForm({ ...form, effective_from: event.target.value })}
						/>
						<Button onClick={submit}>Add tariff</Button>
					</div>

					<div className="space-y-2">
						{tariffs.map((tariff) => (
							<div
								key={tariff.id}
								className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2"
							>
								<div>
									<p className="text-sm font-semibold">{tariff.tariff_category}</p>
									<p className="text-xs text-muted-foreground">
										{tariff.base_rate_per_kwh} LKR/kWh · {tariff.effective_from}
									</p>
								</div>
								<Button
									variant="outline"
									onClick={async () => {
										await deleteTariff(tariff.id);
										await load();
									}}
								>
									Delete
								</Button>
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
};
