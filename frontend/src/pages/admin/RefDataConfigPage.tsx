import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { getRefConfig, updateRefConfig } from "../../api/admin";
import type { RefDataConfig } from "../../types/admin";

const initialForm = {
	diesel_price_lkr: "",
	usd_lkr_rate: "",
	vcm_price_usd_tonne: "",
	solar_discount_factor: "",
};

export const RefDataConfigPage = () => {
	const [config, setConfig] = useState<RefDataConfig | null>(null);
	const [form, setForm] = useState({ ...initialForm });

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
			solar_discount_factor: form.solar_discount_factor ? Number(form.solar_discount_factor) : null,
		});
		setConfig(updated);
	};

	return (
		<div className="space-y-6">
			{/* Info Card */}
			<Card className="border-blue-100 bg-blue-50">
				<CardHeader>
					<CardTitle className="text-base">What is this?</CardTitle>
				</CardHeader>
				<CardContent className="text-sm text-gray-700">
					<p>
						These are platform-wide calculation constants used by all modules (TCO calculator, ESG evaluator, Matchmaker). Update these values when market rates change or calculation policies are revised. All fields are required.
					</p>
				</CardContent>
			</Card>

			{/* Market Rates Section */}
			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle className="text-base">Market Rates</CardTitle>
				</CardHeader>
				<CardContent className="space-y-6">
					<div>
						<label className="block text-sm font-medium text-gray-900 mb-1">
							Diesel Price (LKR per litre)
						</label>
						<p className="text-xs text-gray-500 mb-2">
							Current baseline diesel cost. Used to calculate TCO baseline for petrol/diesel vehicles. Update weekly from market data.
						</p>
						<Input
							placeholder="e.g., 350.50"
							value={form.diesel_price_lkr}
							onChange={(event) => setForm({ ...form, diesel_price_lkr: event.target.value })}
						/>
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-900 mb-1">
							USD / LKR Exchange Rate
						</label>
						<p className="text-xs text-gray-500 mb-2">
							Current exchange rate for currency conversion. Used to convert foreign financing rates and carbon credit valuations. Update from Central Bank daily.
						</p>
						<Input
							placeholder="e.g., 330.50"
							value={form.usd_lkr_rate}
							onChange={(event) => setForm({ ...form, usd_lkr_rate: event.target.value })}
						/>
					</div>
				</CardContent>
			</Card>

			{/* Calculation Factors Section */}
			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle className="text-base">Calculation Factors</CardTitle>
				</CardHeader>
				<CardContent className="space-y-6">
					<div>
						<label className="block text-sm font-medium text-gray-900 mb-1">
							VCM Price (USD per tonne of CO₂)
						</label>
						<p className="text-xs text-gray-500 mb-2">
							Verified Carbon Markets price. Used in ESG module to value carbon offsets and calculate environmental benefits of EV adoption.
						</p>
						<Input
							placeholder="e.g., 15.75"
							value={form.vcm_price_usd_tonne}
							onChange={(event) => setForm({ ...form, vcm_price_usd_tonne: event.target.value })}
						/>
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-900 mb-1">
							Solar Discount Factor
						</label>
						<p className="text-xs text-gray-500 mb-2">
							Cost reduction factor when user indicates solar panel contribution (0.0–1.0). Example: 0.3 reduces electricity cost by 30% if user inputs 100% solar. Applied in Simulator and TCO modules.
						</p>
						<Input
							placeholder="e.g., 0.3"
							value={form.solar_discount_factor}
							onChange={(event) => setForm({ ...form, solar_discount_factor: event.target.value })}
						/>
					</div>
				</CardContent>
			</Card>

			{/* Action */}
			<Card className="shadow-soft">
				<CardContent className="pt-6 space-y-3">
					<Button onClick={submit} className="w-full md:w-auto">
						Save changes
					</Button>
					{config?.updated_at ? (
						<p className="text-xs text-muted-foreground">
							Last updated: {new Date(config.updated_at).toLocaleString()}
						</p>
					) : null}
				</CardContent>
			</Card>
		</div>
	);
};
