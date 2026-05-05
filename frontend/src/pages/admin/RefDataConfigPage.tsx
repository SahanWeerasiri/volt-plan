import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { getRefConfig, updateRefConfig } from "../../api/admin";
import type { RefDataConfig } from "../../types/admin";

export const RefDataConfigPage = () => {
	const [config, setConfig] = useState<RefDataConfig | null>(null);
	const [form, setForm] = useState({
		diesel_price_lkr: "",
		usd_lkr_rate: "",
		vcm_price_usd_tonne: "",
		solar_discount_factor: "",
	});

	const load = async () => {
		const data = await getRefConfig();
		setConfig(data);
		if (data) {
			setForm({
				diesel_price_lkr: String(data.diesel_price_lkr ?? ""),
				usd_lkr_rate: String(data.usd_lkr_rate ?? ""),
				vcm_price_usd_tonne: String(data.vcm_price_usd_tonne ?? ""),
				solar_discount_factor: String(data.solar_discount_factor ?? ""),
			});
		}
	};

	useEffect(() => {
		load();
	}, []);

	const submit = async () => {
		const updated = await updateRefConfig({
			diesel_price_lkr: Number(form.diesel_price_lkr),
			usd_lkr_rate: Number(form.usd_lkr_rate),
			vcm_price_usd_tonne: Number(form.vcm_price_usd_tonne),
			solar_discount_factor: form.solar_discount_factor
				? Number(form.solar_discount_factor)
				: null,
		});
		setConfig(updated);
	};

	return (
		<div className="space-y-6">
			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle>Reference data configuration</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="grid gap-3 md:grid-cols-2">
						<Input
							placeholder="Diesel price (LKR)"
							value={form.diesel_price_lkr}
							onChange={(event) => setForm({ ...form, diesel_price_lkr: event.target.value })}
						/>
						<Input
							placeholder="USD/LKR rate"
							value={form.usd_lkr_rate}
							onChange={(event) => setForm({ ...form, usd_lkr_rate: event.target.value })}
						/>
						<Input
							placeholder="VCM price (USD/tonne)"
							value={form.vcm_price_usd_tonne}
							onChange={(event) => setForm({ ...form, vcm_price_usd_tonne: event.target.value })}
						/>
						<Input
							placeholder="Solar discount factor"
							value={form.solar_discount_factor}
							onChange={(event) => setForm({ ...form, solar_discount_factor: event.target.value })}
						/>
						<Button onClick={submit}>Save changes</Button>
					</div>
					{config?.updated_at && (
						<p className="text-xs text-muted-foreground">
							Last updated: {config.updated_at}
						</p>
					)}
				</CardContent>
			</Card>
		</div>
	);
};
