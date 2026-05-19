import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { getMatchmakerConfig, updateMatchmakerConfig } from "../../api/admin";
import type { MatchmakerConfig } from "../../types/admin";

const initialForm = {
    min_match_score: "",
};

export const MatchmakerConfigPage = () => {
    const [config, setConfig] = useState<MatchmakerConfig | null>(null);
    const [form, setForm] = useState({ ...initialForm });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const load = async () => {
        setLoading(true);
        const data = await getMatchmakerConfig();
        setConfig(data);
        if (data) {
            setForm({
                min_match_score: String(data.min_match_score ?? ""),
            });
        }
        setLoading(false);
    };

    useEffect(() => {
        load();
    }, []);

    const submit = async () => {
        setSaving(true);
        const updated = await updateMatchmakerConfig({
            min_match_score: Number(form.min_match_score),
        });
        setConfig(updated);
        setSaving(false);
    };

    if (loading) {
        return <div className="text-center py-8 text-gray-500">Loading matchmaker configuration...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Info Card */}
            <Card className="border-blue-100 bg-blue-50">
                <CardHeader>
                    <CardTitle className="text-base">Matchmaker Scoring Threshold</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-gray-700 space-y-2">
                    <p>
                        This is the minimum match score threshold used by Module D (Fleet Matchmaker) to filter vehicle recommendations.
                    </p>
                    <p className="font-semibold">Key metrics:</p>
                    <ul className="list-disc list-inside space-y-1">
                        <li><strong>Match Score Range:</strong> 0–100%</li>
                        <li><strong>Current Threshold:</strong> {form.min_match_score || "70"}% (vehicles scoring below this are not recommended)</li>
                        <li><strong>Scoring Factors:</strong> Range adequacy, payload match, budget fit, charging compatibility, use case alignment</li>
                    </ul>
                    <p className="text-xs mt-2">Vehicles with match scores below this threshold will not appear in user recommendations.</p>
                </CardContent>
            </Card>

            {/* Threshold Configuration Section */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Recommendation Threshold</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Minimum Match Score (%) <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="number"
                                min="0"
                                max="100"
                                step="1"
                                value={form.min_match_score}
                                onChange={(e) => setForm({ ...form, min_match_score: e.target.value })}
                                placeholder="70"
                                disabled={saving}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Vehicles with match scores below {form.min_match_score || "70"}% will be filtered out from recommendations.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <p className="text-sm font-medium text-gray-700">Recommendation Guidelines</p>
                            <ul className="text-xs text-gray-600 space-y-1">
                                <li>• 95–100%: Excellent fit</li>
                                <li>• 85–94%: Very good fit</li>
                                <li>• 70–84%: Good fit (default minimum)</li>
                                <li>• Below 70%: Poor fit (recommended: filter out)</li>
                            </ul>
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
