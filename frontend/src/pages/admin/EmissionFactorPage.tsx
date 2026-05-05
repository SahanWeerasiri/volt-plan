import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { createEmission, deleteEmission, listEmissions } from "../../api/admin";
import type { EmissionFactor } from "../../types/admin";

export const EmissionFactorPage = () => {
	const [factors, setFactors] = useState<EmissionFactor[]>([]);
	const [form, setForm] = useState({
		factor_type: "",
		value: "",
		unit: "",
		source: "",
		effective_from: "",
		is_current: true,
	});

	const load = () => listEmissions().then(setFactors);

	useEffect(() => {
		load();
	}, []);

	const submit = async () => {
		await createEmission({
			factor_type: form.factor_type,
			value: Number(form.value),
			unit: form.unit || null,
			source: form.source || null,
			effective_from: form.effective_from,
			is_current: form.is_current,
		});
		setForm({
			factor_type: "",
			value: "",
			unit: "",
			source: "",
			effective_from: "",
			is_current: true,
		});
		await load();
	};

	return (
		<div className="space-y-6">
			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle>Emission factors</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="grid gap-3 md:grid-cols-3">
						<Input
							placeholder="Factor type"
							value={form.factor_type}
							onChange={(event) => setForm({ ...form, factor_type: event.target.value })}
						/>
						<Input
							placeholder="Value"
							value={form.value}
							onChange={(event) => setForm({ ...form, value: event.target.value })}
						/>
						<Input
							placeholder="Unit"
							value={form.unit}
							onChange={(event) => setForm({ ...form, unit: event.target.value })}
						/>
						<Input
							placeholder="Source"
							value={form.source}
							onChange={(event) => setForm({ ...form, source: event.target.value })}
						/>
						<Input
							type="date"
							value={form.effective_from}
							onChange={(event) => setForm({ ...form, effective_from: event.target.value })}
						/>
						<Button onClick={submit}>Add factor</Button>
					</div>

					<div className="space-y-2">
						{factors.map((factor) => (
							<div
								key={factor.id}
								className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2"
							>
								<div>
									<p className="text-sm font-semibold">{factor.factor_type}</p>
									<p className="text-xs text-muted-foreground">
										{factor.value} {factor.unit || ""} · {factor.effective_from}
									</p>
								</div>
								<Button
									variant="outline"
									onClick={async () => {
										await deleteEmission(factor.id);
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
