import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { createCharger, deleteCharger, listChargers } from "../../api/admin";
import type { ChargerSpec } from "../../types/admin";

const toNumber = (value: string) => (value === "" ? null : Number(value));

export const ChargerSpecPage = () => {
	const [chargers, setChargers] = useState<ChargerSpec[]>([]);
	const [form, setForm] = useState({
		charger_type: "",
		power_kw: "",
		unit_cost_lkr: "",
		civil_works_cost_lkr: "",
		panel_upgrade_cost_lkr: "",
		is_active: true,
	});

	const load = () => listChargers().then(setChargers);

	useEffect(() => {
		load();
	}, []);

	const submit = async () => {
		await createCharger({
			charger_type: form.charger_type || null,
			power_kw: toNumber(form.power_kw),
			unit_cost_lkr: toNumber(form.unit_cost_lkr),
			civil_works_cost_lkr: toNumber(form.civil_works_cost_lkr),
			panel_upgrade_cost_lkr: toNumber(form.panel_upgrade_cost_lkr),
			is_active: form.is_active,
		});
		setForm({
			charger_type: "",
			power_kw: "",
			unit_cost_lkr: "",
			civil_works_cost_lkr: "",
			panel_upgrade_cost_lkr: "",
			is_active: true,
		});
		await load();
	};

	return (
		<div className="space-y-6">
			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle>Charger specifications</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="grid gap-3 md:grid-cols-3">
						<Input
							placeholder="Charger type"
							value={form.charger_type}
							onChange={(event) => setForm({ ...form, charger_type: event.target.value })}
						/>
						<Input
							placeholder="Power (kW)"
							value={form.power_kw}
							onChange={(event) => setForm({ ...form, power_kw: event.target.value })}
						/>
						<Input
							placeholder="Unit cost (LKR)"
							value={form.unit_cost_lkr}
							onChange={(event) => setForm({ ...form, unit_cost_lkr: event.target.value })}
						/>
						<Input
							placeholder="Civil works (LKR)"
							value={form.civil_works_cost_lkr}
							onChange={(event) => setForm({ ...form, civil_works_cost_lkr: event.target.value })}
						/>
						<Input
							placeholder="Panel upgrade (LKR)"
							value={form.panel_upgrade_cost_lkr}
							onChange={(event) => setForm({ ...form, panel_upgrade_cost_lkr: event.target.value })}
						/>
						<Button onClick={submit}>Add charger</Button>
					</div>

					<div className="space-y-2">
						{chargers.map((charger) => (
							<div
								key={charger.id}
								className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2"
							>
								<div>
									<p className="text-sm font-semibold">{charger.charger_type || "-"}</p>
									<p className="text-xs text-muted-foreground">
										{charger.power_kw ?? "-"} kW · {charger.unit_cost_lkr ?? "-"} LKR
									</p>
								</div>
								<Button
									variant="outline"
									onClick={async () => {
										await deleteCharger(charger.id);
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
