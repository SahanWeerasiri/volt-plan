import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { getSimulatorConfig, updateSimulatorConfig } from "../../api/admin";
import type { SimulatorConfig } from "../../types/admin";

const initialForm = {
    payload_factor_pct: "",
    elevation_kwh_per_m: "",
    ac_load_factor_day: "",
    ac_load_factor_night: "",
    urban_factor: "",
    highway_factor: "",
    passenger_factor_pct: "",
    regen_recovery_factor: "",
    min_safe_soc_buffer_pct: "",
    ceb_demand_charge_lkr_per_kva: "",
    panel_upgrade_cost_lkr_per_kva: "",
    calibration_version: "",
    calibration_sample_trips: "",
    calibration_max_error_pct: "",
    calibration_notes: "",
};

export const SimulatorConfigPage = () => {
    const [config, setConfig] = useState<SimulatorConfig | null>(null);
    const [form, setForm] = useState({ ...initialForm });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const load = async () => {
        setLoading(true);
        const data = await getSimulatorConfig();
        setConfig(data);
        if (data) {
            setForm({
                payload_factor_pct: String(data.payload_factor_pct ?? ""),
                elevation_kwh_per_m: String(data.elevation_kwh_per_m ?? ""),
                ac_load_factor_day: String(data.ac_load_factor_day ?? ""),
                ac_load_factor_night: String(data.ac_load_factor_night ?? ""),
                urban_factor: String(data.urban_factor ?? ""),
                highway_factor: String(data.highway_factor ?? ""),
                passenger_factor_pct: String(data.passenger_factor_pct ?? ""),
                regen_recovery_factor: String(data.regen_recovery_factor ?? ""),
                min_safe_soc_buffer_pct: String(data.min_safe_soc_buffer_pct ?? ""),
                ceb_demand_charge_lkr_per_kva: String(data.ceb_demand_charge_lkr_per_kva ?? ""),
                panel_upgrade_cost_lkr_per_kva: String(data.panel_upgrade_cost_lkr_per_kva ?? ""),
                calibration_version: String(data.calibration_version ?? ""),
                calibration_sample_trips: String(data.calibration_sample_trips ?? ""),
                calibration_max_error_pct: String(data.calibration_max_error_pct ?? ""),
                calibration_notes: String(data.calibration_notes ?? ""),
            });
        }
        setLoading(false);
    };

    useEffect(() => {
        load();
    }, []);

    const submit = async () => {
        setSaving(true);
        const updated = await updateSimulatorConfig({
            payload_factor_pct: Number(form.payload_factor_pct),
            elevation_kwh_per_m: Number(form.elevation_kwh_per_m),
            ac_load_factor_day: Number(form.ac_load_factor_day),
            ac_load_factor_night: Number(form.ac_load_factor_night),
            urban_factor: Number(form.urban_factor),
            highway_factor: Number(form.highway_factor),
            passenger_factor_pct: Number(form.passenger_factor_pct),
            regen_recovery_factor: Number(form.regen_recovery_factor),
            min_safe_soc_buffer_pct: Number(form.min_safe_soc_buffer_pct),
            ceb_demand_charge_lkr_per_kva: form.ceb_demand_charge_lkr_per_kva ? Number(form.ceb_demand_charge_lkr_per_kva) : null,
            panel_upgrade_cost_lkr_per_kva: form.panel_upgrade_cost_lkr_per_kva ? Number(form.panel_upgrade_cost_lkr_per_kva) : null,
            calibration_version: form.calibration_version ? Number(form.calibration_version) : null,
            calibration_sample_trips: form.calibration_sample_trips ? Number(form.calibration_sample_trips) : null,
            calibration_max_error_pct: form.calibration_max_error_pct ? Number(form.calibration_max_error_pct) : null,
            calibration_notes: form.calibration_notes || null,
        });
        setConfig(updated);
        setSaving(false);
    };

    if (loading) {
        return <div className="text-center py-8 text-gray-500">Loading simulator configuration...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Info Card */}
            <Card className="border-blue-100 bg-blue-50">
                <CardHeader>
                    <CardTitle className="text-base">Simulator Calibration Record</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-gray-700 space-y-2">
                    <p>
                        These are the empirically calibrated energy consumption adjustment factors used by Module B (Operational Feasibility Simulator) to calculate route feasibility and range estimates.
                    </p>
                    <p className="font-semibold">Calibration should be completed against controlled BYD test trips before launch. Examples:</p>
                    <ul className="list-disc list-inside space-y-1">
                        <li>payload_factor_pct: 10 (10% increase per unit of payload relative to capacity)</li>
                        <li>elevation_kwh_per_m: 0.0027 (kWh consumed per meter of elevation gain)</li>
                        <li>ac_load_factor: 1.05–1.10 (multiplier for AC/heating load impact)</li>
                        <li>min_safe_soc_buffer_pct: 15 (minimum reserve % to prevent battery damage)</li>
                        <li>calibration_max_error_pct: 10 (maximum acceptable prediction error before recalibration)</li>
                    </ul>
                </CardContent>
            </Card>

            {/* Energy Consumption Factors Section */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Energy Consumption Adjustment Factors</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Payload Factor (%) <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="number"
                                step="0.01"
                                value={form.payload_factor_pct}
                                onChange={(e) => setForm({ ...form, payload_factor_pct: e.target.value })}
                                placeholder="10.00"
                                disabled={saving}
                            />
                            <p className="text-xs text-gray-500 mt-1">Percentage increase per unit payload (default: 10)</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Elevation Factor (kWh/m) <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="number"
                                step="0.0001"
                                value={form.elevation_kwh_per_m}
                                onChange={(e) => setForm({ ...form, elevation_kwh_per_m: e.target.value })}
                                placeholder="0.0027"
                                disabled={saving}
                            />
                            <p className="text-xs text-gray-500 mt-1">Energy per meter of elevation (default: 0.0027)</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                AC Load Factor (Day) <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="number"
                                step="0.001"
                                value={form.ac_load_factor_day}
                                onChange={(e) => setForm({ ...form, ac_load_factor_day: e.target.value })}
                                placeholder="1.100"
                                disabled={saving}
                            />
                            <p className="text-xs text-gray-500 mt-1">Multiplier for daytime AC load (default: 1.10)</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                AC Load Factor (Night) <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="number"
                                step="0.001"
                                value={form.ac_load_factor_night}
                                onChange={(e) => setForm({ ...form, ac_load_factor_night: e.target.value })}
                                placeholder="1.050"
                                disabled={saving}
                            />
                            <p className="text-xs text-gray-500 mt-1">Multiplier for nighttime AC load (default: 1.05)</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Urban Route Factor <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="number"
                                step="0.001"
                                value={form.urban_factor}
                                onChange={(e) => setForm({ ...form, urban_factor: e.target.value })}
                                placeholder="1.050"
                                disabled={saving}
                            />
                            <p className="text-xs text-gray-500 mt-1">Multiplier for urban routes (default: 1.05)</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Highway Route Factor <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="number"
                                step="0.001"
                                value={form.highway_factor}
                                onChange={(e) => setForm({ ...form, highway_factor: e.target.value })}
                                placeholder="1.000"
                                disabled={saving}
                            />
                            <p className="text-xs text-gray-500 mt-1">Multiplier for highway routes (default: 1.00)</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Passenger Factor (%) <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="number"
                                step="0.001"
                                value={form.passenger_factor_pct}
                                onChange={(e) => setForm({ ...form, passenger_factor_pct: e.target.value })}
                                placeholder="0.500"
                                disabled={saving}
                            />
                            <p className="text-xs text-gray-500 mt-1">Percentage increase per passenger (default: 0.5)</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Regen Recovery Factor <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="number"
                                step="0.001"
                                value={form.regen_recovery_factor}
                                onChange={(e) => setForm({ ...form, regen_recovery_factor: e.target.value })}
                                placeholder="0.650"
                                disabled={saving}
                            />
                            <p className="text-xs text-gray-500 mt-1">Recovery efficiency on downhill (default: 0.65)</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Calibration Metadata</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Calibration Version</label>
                        <Input
                            type="number"
                            step="1"
                            value={form.calibration_version}
                            onChange={(e) => setForm({ ...form, calibration_version: e.target.value })}
                            placeholder="1"
                            disabled={saving}
                        />
                        <p className="text-xs text-gray-500 mt-1">Increment this after each validated recalibration.</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Calibration Sample Trips</label>
                        <Input
                            type="number"
                            step="1"
                            value={form.calibration_sample_trips}
                            onChange={(e) => setForm({ ...form, calibration_sample_trips: e.target.value })}
                            placeholder="12"
                            disabled={saving}
                        />
                        <p className="text-xs text-gray-500 mt-1">Number of controlled trips used to validate the model.</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Max Prediction Error (%)</label>
                        <Input
                            type="number"
                            step="0.01"
                            value={form.calibration_max_error_pct}
                            onChange={(e) => setForm({ ...form, calibration_max_error_pct: e.target.value })}
                            placeholder="10.00"
                            disabled={saving}
                        />
                        <p className="text-xs text-gray-500 mt-1">If average error exceeds this, recalibrate before launch.</p>
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Calibration Notes</label>
                        <textarea
                            className="min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            value={form.calibration_notes}
                            onChange={(e) => setForm({ ...form, calibration_notes: e.target.value })}
                            placeholder="Summary of test trips, conditions, and approval notes"
                            disabled={saving}
                        />
                        <p className="text-xs text-gray-500 mt-1">Keep the pre-launch validation summary here for auditability.</p>
                    </div>
                </CardContent>
            </Card>

            {/* Safety & CEB Parameters Section */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Safety & Infrastructure Parameters</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Minimum Safe SoC Buffer (%) <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="number"
                                step="0.01"
                                value={form.min_safe_soc_buffer_pct}
                                onChange={(e) => setForm({ ...form, min_safe_soc_buffer_pct: e.target.value })}
                                placeholder="15.00"
                                disabled={saving}
                            />
                            <p className="text-xs text-gray-500 mt-1">Minimum reserve charge %; below this = MARGINAL/NOT FEASIBLE (default: 15)</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                CEB Demand Charge (LKR/kVA)
                            </label>
                            <Input
                                type="number"
                                step="0.01"
                                value={form.ceb_demand_charge_lkr_per_kva}
                                onChange={(e) => setForm({ ...form, ceb_demand_charge_lkr_per_kva: e.target.value })}
                                placeholder="Optional"
                                disabled={saving}
                            />
                            <p className="text-xs text-gray-500 mt-1">Ceylon Electricity Board demand rate (optional override)</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Panel Upgrade Cost (LKR/kVA)
                            </label>
                            <Input
                                type="number"
                                step="0.01"
                                value={form.panel_upgrade_cost_lkr_per_kva}
                                onChange={(e) => setForm({ ...form, panel_upgrade_cost_lkr_per_kva: e.target.value })}
                                placeholder="Optional"
                                disabled={saving}
                            />
                            <p className="text-xs text-gray-500 mt-1">Electrical panel upgrade cost per kVA required (optional override)</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Save Button */}
            <div className="flex justify-end">
                <Button
                    onClick={submit}
                    disabled={saving}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                    {saving ? "Saving..." : "Save Configuration"}
                </Button>
            </div>
        </div>
    );
};
