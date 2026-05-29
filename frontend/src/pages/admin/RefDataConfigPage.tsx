import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { getRefConfig, listReferenceSyncFindings, updateRefConfig } from "../../api/admin";
import type { RefDataConfig } from "../../types/admin";
import type { ReferenceSyncFinding } from "../../types/admin";

const initialForm = {
	diesel_price_lkr: "",
	usd_lkr_rate: "",
	vcm_price_usd_tonne: "",
	solar_discount_factor: "",
};

export const RefDataConfigPage = () => {
	const [config, setConfig] = useState<RefDataConfig | null>(null);
	const [finding, setFinding] = useState<ReferenceSyncFinding | null>(null);
	const [form, setForm] = useState({ ...initialForm });

	const load = async () => {
		const [data, syncFinding] = await Promise.all([getRefConfig(), listReferenceSyncFindings()]);
		setConfig(data);
		setFinding(syncFinding);
		if (data) {
			setForm({
				diesel_price_lkr: String(data.diesel_price_lkr ?? ""),
				usd_lkr_rate: String(data.usd_lkr_rate ?? ""),
				vcm_price_usd_tonne: String(data.vcm_price_usd_tonne ?? ""),
// @ts-expect-error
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
// @ts-expect-error
			solar_discount_factor: form.solar_discount_factor ? Number(form.solar_discount_factor) : null,
		});
		setConfig(updated);
	};

	return (
		<div className="space-y-6">
			<Card className="shadow-soft border-amber-200 bg-amber-50/80">
				<CardHeader>
					<CardTitle className="text-base">Latest Automation Finding</CardTitle>
				</CardHeader>
				<CardContent className="space-y-3 text-sm text-gray-700">
					<p>
						This panel shows the newest audit-backed result from the backend reference-data sync job. Tariff values are change-detection only; tariff rows remain admin-controlled revision data.
					</p>
					{finding ? (
						<div className="rounded-md border bg-white px-3 py-2 shadow-sm space-y-1">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<p className="font-semibold text-gray-900">{finding.label}</p>
								<p className="text-xs uppercase tracking-wide text-gray-500">{finding.status}</p>
							</div>
							<p>{finding.summary}</p>
							{finding.details ? (
								<div className="space-y-2 rounded border bg-gray-50 p-2 text-xs text-gray-600">
									{(finding.details as any).exchange_rate ? (
										<p>
											Exchange rate: USD/LKR {String((finding.details as any).exchange_rate.usd_to_lkr ?? "n/a")} {(finding.details as any).exchange_rate.provider_updated_at ? `updated ${String((finding.details as any).exchange_rate.provider_updated_at)}` : ""}
										</p>
									) : null}
									{(finding.details as any).diesel_price ? (
										<p>
											Diesel estimate: {String((finding.details as any).diesel_price.diesel_price_lkr_per_litre_estimated ?? "n/a")} LKR/litre from Brent {String((finding.details as any).diesel_price.brent_crude_usd_per_barrel ?? "n/a")} USD/bbl
										</p>
									) : null}
									{(finding.details as any).pucsl_tariff ? (
										<div className="space-y-1">
											<p className="font-semibold text-gray-700">PUCSL tariff snapshot</p>
											{(finding.details as any).pucsl_tariff.parse_method ? <p>Parse method: {String((finding.details as any).pucsl_tariff.parse_method)}</p> : null}
											{(finding.details as any).pucsl_tariff.revision_page_scraped ? <p>Revision page: {String((finding.details as any).pucsl_tariff.revision_page_scraped)}</p> : null}
											<p>{String((finding.details as any).pucsl_tariff.relevant_publications_found ?? 0)} related publications captured in the latest audit.</p>
											{(finding.details as any).pucsl_tariff.tariff_admin_panel_reminder ? <p>{String((finding.details as any).pucsl_tariff.tariff_admin_panel_reminder)}</p> : null}
										</div>
									) : null}
									{(finding.details as any).grid_emission ? (
										<p>
											Grid intensity: {String((finding.details as any).grid_emission.carbon_intensity_elec_kg_co2_per_kwh ?? "n/a")} kg CO2/kWh in {String((finding.details as any).grid_emission.latest_year ?? "n/a")}
										</p>
									) : null}
									{(finding.details as any).vcm_price ? (
										<p>
											VCM: {String((finding.details as any).vcm_price.status ?? "n/a")} - {String((finding.details as any).vcm_price.admin_action_required ?? "manual update required")}
										</p>
									) : null}
									{(finding.details as any).staleness_alert ? (
										<p>Review queue: {JSON.stringify((finding.details as any).staleness_alert.sources_requiring_admin_review ?? [])}</p>
									) : null}
									{(finding.details as any).pucsl_tariff?.tariff_categories ? (
										<div className="space-y-2">
											<p className="font-semibold text-gray-700">PUCSL tariff categories</p>
											{Object.entries((finding.details as any).pucsl_tariff.tariff_categories as Record<string, any>).map(([code, category]) => (
												<div key={code} className="rounded border bg-white p-2">
													<p className="font-semibold text-gray-800">{code} - {String(category.name ?? "")}</p>
													<p>{String(category.applicable_to ?? "")}</p>
													<p>{String(category.volt_plan_usage ?? "")}</p>
													<p>
														Fixed {String(category.fixed_charge_lkr_per_month ?? "n/a")} | Energy {String(category.energy_charge_lkr_per_kwh ?? "n/a")} | Demand {String(category.demand_charge_lkr_per_kva_month ?? "n/a")} | FAS {String(category.fuel_adjustment_surcharge_pct ?? "n/a")}%
													</p>
												</div>
											))}
										</div>
									) : null}
								</div>
							) : null}
							{finding.observed_at ? (
								<p className="text-xs text-gray-500">Observed: {new Date(finding.observed_at).toLocaleString()}</p>
							) : null}
						</div>
					) : (
						<p className="text-sm text-gray-500">No automation findings yet.</p>
					)}
				</CardContent>
			</Card>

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
