import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { getEsgConfig, updateEsgConfig } from "../../api/admin";
import type { EsgConfig } from "../../types/admin";

const initialForm = {
    trees_equivalent_co2_kg: "",
    km_not_driven_co2_kg: "",
};

export const EsgConfigPage = () => {
    const [config, setConfig] = useState<EsgConfig | null>(null);
    const [form, setForm] = useState({ ...initialForm });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const load = async () => {
        setLoading(true);
        const data = await getEsgConfig();
        setConfig(data);
        if (data) {
            setForm({
                trees_equivalent_co2_kg: String(data.trees_equivalent_co2_kg ?? ""),
                km_not_driven_co2_kg: String(data.km_not_driven_co2_kg ?? ""),
            });
        }
        setLoading(false);
    };

    useEffect(() => {
        load();
    }, []);

    const submit = async () => {
        setSaving(true);
        const updated = await updateEsgConfig({
            trees_equivalent_co2_kg: Number(form.trees_equivalent_co2_kg),
            km_not_driven_co2_kg: Number(form.km_not_driven_co2_kg),
        });
        setConfig(updated);
        setSaving(false);
    };

    if (loading) {
        return <div className="text-center py-8 text-gray-500">Loading ESG configuration...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Info Card */}
            <Card className="border-green-100 bg-green-50">
                <CardHeader>
                    <CardTitle className="text-base">ESG Adjustment Factors</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-gray-700 space-y-2">
                    <p>
                        These are the equivalent metric factors used by Module C (ESG Reporter) to translate CO₂ savings into tangible environmental impact metrics that users can relate to.
                    </p>
                    <p className="font-semibold">Key metrics:</p>
                    <ul className="list-disc list-inside space-y-1">
                        <li><strong>Trees Equivalent:</strong> 1 tree absorbs approximately {form.trees_equivalent_co2_kg || "21"} kg of CO₂ per year</li>
                        <li><strong>km Not Driven:</strong> An average petrol car emits approximately {form.km_not_driven_co2_kg || "0.21"} kg of CO₂ per km</li>
                    </ul>
                    <p className="text-xs mt-2">These values determine how many trees are equivalent to savings, and how many kilometers' worth of emissions are avoided.</p>
                </CardContent>
            </Card>

            {/* Adjustment Factors Section */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Equivalent Metric Factors</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                CO₂ per Tree (kg/year) <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="number"
                                step="0.01"
                                value={form.trees_equivalent_co2_kg}
                                onChange={(e) => setForm({ ...form, trees_equivalent_co2_kg: e.target.value })}
                                placeholder="21.00"
                                disabled={saving}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Average CO₂ absorbed by one tree per year (kg). Used to calculate: "CO₂ Savings ÷ {form.trees_equivalent_co2_kg || "21"} kg = Trees Equivalent"
                            </p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                CO₂ per km (kg) <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="number"
                                step="0.0001"
                                value={form.km_not_driven_co2_kg}
                                onChange={(e) => setForm({ ...form, km_not_driven_co2_kg: e.target.value })}
                                placeholder="0.2100"
                                disabled={saving}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Average CO₂ emissions per km for petrol vehicle (kg). Used to calculate: "CO₂ Savings ÷ {form.km_not_driven_co2_kg || "0.21"} kg = km Not Driven"
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Save Button */}
            <div className="flex justify-end">
                <Button
                    onClick={submit}
                    disabled={saving}
                    className="bg-green-600 hover:bg-green-700 text-white"
                >
                    {saving ? "Saving..." : "Save Configuration"}
                </Button>
            </div>
        </div>
    );
};
