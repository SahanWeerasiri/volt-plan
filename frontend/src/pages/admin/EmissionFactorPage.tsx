import { useEffect, useState, type ReactNode } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/label";
import { createEmission, deleteEmission, listEmissions, updateEmission } from "../../api/admin";
import type { EmissionFactor } from "../../types/admin";

const initialForm = {
	factor_type: "",
	value: "",
	unit: "",
	source: "",
	effective_from: "",
	is_current: true,
	notes: "",
};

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

export const EmissionFactorPage = () => {
	const [factors, setFactors] = useState<EmissionFactor[]>([]);
	const [editingId, setEditingId] = useState<string | null>(null);
	const [form, setForm] = useState({ ...initialForm });

	const load = () => listEmissions().then(setFactors);

	useEffect(() => {
		load();
	}, []);

	const resetForm = () => {
		setEditingId(null);
		setForm({ ...initialForm });
	};

	const startEdit = (factor: EmissionFactor) => {
		setEditingId(factor.id);
		setForm({
			factor_type: factor.factor_type ?? "",
			value: String(factor.value ?? ""),
			unit: factor.unit ?? "",
			source: factor.source ?? "",
			effective_from: factor.effective_from ?? "",
			is_current: factor.is_current,
			notes: factor.notes ?? "",
		});
	};

	const submit = async () => {
		const payload = {
			factor_type: form.factor_type,
			value: Number(form.value),
			unit: form.unit || null,
			source: form.source || null,
			effective_from: form.effective_from,
			is_current: form.is_current,
			notes: form.notes || null,
		};

		if (editingId) {
			await updateEmission(editingId, payload);
		} else {
			await createEmission(payload);
		}
		resetForm();
		await load();
	};

	return (
		<div className="space-y-6">
			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle>Emission factors</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
						<Field label="Factor type" description="Name of the emission factor, such as grid, diesel, or petrol.">
							<Input placeholder="e.g. grid_emission" value={form.factor_type} onChange={(event) => setForm({ ...form, factor_type: event.target.value })} />
						</Field>
						<Field label="Value" description="Numeric factor value used by the calculation engine.">
							<Input placeholder="e.g. 0.42" value={form.value} onChange={(event) => setForm({ ...form, value: event.target.value })} />
						</Field>
						<Field label="Unit" description="Measurement unit that describes the factor value.">
							<Input placeholder="e.g. kg CO2/kWh" value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })} />
						</Field>
						<Field label="Source" description="Published source or document used to verify the factor.">
							<Input placeholder="e.g. IPCC 2026" value={form.source} onChange={(event) => setForm({ ...form, source: event.target.value })} />
						</Field>
						<Field label="Effective from" description="Date from which this factor should be treated as current.">
							<Input type="date" value={form.effective_from} onChange={(event) => setForm({ ...form, effective_from: event.target.value })} />
						</Field>
						<Field label="Notes" description="Optional context, assumptions, or calibration notes.">
							<Input placeholder="e.g. Updated after annual review" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
						</Field>
						<div className="flex items-center gap-2 md:col-span-3">
							<Button onClick={submit}>{editingId ? "Save factor" : "Add factor"}</Button>
							{editingId ? <Button variant="outline" onClick={resetForm}>Cancel</Button> : null}
						</div>
					</div>

					<div className="space-y-2">
						{factors.map((factor) => (
							<div key={factor.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2">
								<div>
									<p className="text-sm font-semibold">{factor.factor_type}</p>
									<p className="text-xs text-muted-foreground">{factor.value} {factor.unit || ""} · {factor.effective_from} · {factor.is_current ? "Current" : "Archived"}</p>
								</div>
								<div className="flex gap-2">
									<Button variant="outline" onClick={() => startEdit(factor)}>Edit</Button>
									<Button variant="outline" onClick={async () => { await deleteEmission(factor.id); await load(); }}>Delete</Button>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
};
