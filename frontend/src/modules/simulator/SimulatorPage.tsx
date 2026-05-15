// Module B root: tab switcher — Route Simulation | Depot Planner
export {};
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSimulatorStore } from "../../store/simulatorStore";
import { PageHeader } from "../../components/layout/PageHeader";
import { StepIndicator } from "../../components/forms/StepIndicator";
import { VerdictBadge } from "../../components/shared/VerdictBadge";
import { MetricCard } from "../../components/shared/MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/Select";
import { formatLKR } from "../../utils/formatters";
import { SaveSessionButton } from "../../components/shared/SaveSessionButton";
import { listReferenceChargerSpecs, listReferenceVehicles } from "../../api/reference";
import type { BYDVehicle, ChargerSpec } from "../../types/admin";
import { generateSimulatorReport, saveSimulatorSession, getSimulatorSession } from "../../api/simulator";
import { downloadReport } from "../../api/reports";

type GoogleWindow = Window & { google?: any };

const GOOGLE_MAPS_SCRIPT_ID = "volt-plan-google-maps-script";
let googleMapsScriptPromise: Promise<void> | null = null;

const loadGoogleMapsScript = (apiKey: string): Promise<void> => {
	const googleWindow = window as GoogleWindow;
	if (googleWindow.google?.maps?.places) {
		return Promise.resolve();
	}

	if (googleMapsScriptPromise) {
		return googleMapsScriptPromise;
	}

	googleMapsScriptPromise = new Promise<void>((resolve, reject) => {
		const existingScript = document.getElementById(GOOGLE_MAPS_SCRIPT_ID) as HTMLScriptElement | null;
		if (existingScript) {
			existingScript.addEventListener("load", () => resolve(), { once: true });
			existingScript.addEventListener("error", () => reject(new Error("Google Maps script failed to load.")), { once: true });
			return;
		}

		const script = document.createElement("script");
		script.id = GOOGLE_MAPS_SCRIPT_ID;
		script.async = true;
		script.defer = true;
		script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places`;
		script.onload = () => resolve();
		script.onerror = () => reject(new Error("Google Maps script failed to load."));
		document.head.appendChild(script);
	});

	return googleMapsScriptPromise;
};

const toRadians = (value: number): number => (value * Math.PI) / 180;

const calculateHaversineDistanceKm = (
	startPoint: { lat: number; lng: number },
	endPoint: { lat: number; lng: number },
): number => {
	const earthRadiusKm = 6371;
	const latDiff = toRadians(endPoint.lat - startPoint.lat);
	const lngDiff = toRadians(endPoint.lng - startPoint.lng);
	const startLat = toRadians(startPoint.lat);
	const endLat = toRadians(endPoint.lat);

	const a =
		Math.sin(latDiff / 2) * Math.sin(latDiff / 2) +
		Math.cos(startLat) * Math.cos(endLat) * Math.sin(lngDiff / 2) * Math.sin(lngDiff / 2);
	const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
	return earthRadiusKm * c;
};

type SimulatorFormState = {
	start_point: string;
	end_point: string;
	route_distance_km: number;
	payload_kg: number;
	passenger_count: number;
	departure_time: string;
	trip_frequency_per_day: number;
	elevation_gain_m: number;
	elevation_loss_m: number;
	vehicle_id: string;
	fleet_size: number;
	target_soc_pct: number;
	preferred_charger_id: string;
	charging_hours_available: number;
	existing_kva: number;
	actual_return_soc_pct: number;
	working_days_month: number;
	diesel_equivalent_cost_lkr: number;
	return_window_start: string;
	return_window_end: string;
};

export const SimulatorPage = () => {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const { results, runSimulation, loading, setInputs, setResults } = useSimulatorStore();
	const mapsApiKey = import.meta.env.GOOGLE_MAPS_API_KEY?.trim() ?? "";
	const startInputRef = useRef<HTMLInputElement | null>(null);
	const endInputRef = useRef<HTMLInputElement | null>(null);
	const mapContainerRef = useRef<HTMLDivElement | null>(null);
	const mapRef = useRef<any>(null);
	const routeRendererRef = useRef<any>(null);
	const clickMarkersRef = useRef<any[]>([]);
	const [vehicles, setVehicles] = useState<BYDVehicle[]>([]);
	const [chargers, setChargers] = useState<ChargerSpec[]>([]);
	const [mapsReady, setMapsReady] = useState(false);
	const [mapsError, setMapsError] = useState("");
	const [routeLookupLoading, setRouteLookupLoading] = useState(false);
	const [selectedPointsCount, setSelectedPointsCount] = useState(0);
	const [form, setForm] = useState<SimulatorFormState>({
		start_point: "Colombo",
		end_point: "Kandy",
		route_distance_km: 120,
		payload_kg: 1000,
		passenger_count: 0,
		departure_time: "08:00",
		trip_frequency_per_day: 1,
		elevation_gain_m: 100,
		elevation_loss_m: 80,
		vehicle_id: "",
		fleet_size: 10,
		target_soc_pct: 90,
		preferred_charger_id: "",
		charging_hours_available: 8,
		existing_kva: 100,
		actual_return_soc_pct: 30,
		working_days_month: 26,
		diesel_equivalent_cost_lkr: 500000,
		return_window_start: "18:00",
		return_window_end: "22:00",
	});

	// Load reference data and session if provided
	useEffect(() => {
		void (async () => {
			const [vehicleRows, chargerRows] = await Promise.all([
				listReferenceVehicles().catch(() => []),
				listReferenceChargerSpecs().catch(() => []),
			]);
			setVehicles(vehicleRows);
			setChargers(chargerRows);

			// Check if loading a saved session
			const sessionId = searchParams.get("session");
			if (sessionId) {
				try {
					const session = await getSimulatorSession(sessionId);
					const inputSnapshot = session.input_snapshot as SimulatorFormState;
					setForm(inputSnapshot);
					setInputs(inputSnapshot);
					setResults(session.output_snapshot as any);
				} catch (err) {
					console.error("Failed to load session:", err);
				}
			} else {
				// Set default selections only if not loading a session
				setForm((current) => ({
					...current,
					vehicle_id: current.vehicle_id || vehicleRows[0]?.id || "",
					preferred_charger_id: current.preferred_charger_id || chargerRows[0]?.id || "",
				}));
			}
		})();
	}, [searchParams, setInputs, setResults]);

	useEffect(() => {
		if (!mapsApiKey) {
			setMapsError("Map route detection is disabled. Add GOOGLE_MAPS_API_KEY in frontend/.env and restart the frontend.");
			return;
		}

		let canceled = false;
		void loadGoogleMapsScript(mapsApiKey)
			.then(() => {
				if (canceled) {
					return;
				}
				setMapsReady(true);
				setMapsError("");
			})
			.catch((error: unknown) => {
				if (canceled) {
					return;
				}
				console.error(error);
				setMapsReady(false);
				setMapsError("Google Maps could not be loaded. Verify GOOGLE_MAPS_API_KEY and enabled APIs.");
			});

		return () => {
			canceled = true;
		};
	}, [mapsApiKey]);

	useEffect(() => {
		if (!mapsReady) {
			return;
		}

		const googleWindow = window as GoogleWindow;
		if (!googleWindow.google?.maps?.places) {
			return;
		}

		const listeners: Array<{ remove: () => void }> = [];

		if (startInputRef.current) {
			const startAutocomplete = new googleWindow.google.maps.places.Autocomplete(startInputRef.current, {
				fields: ["formatted_address", "name"],
			});
			listeners.push(startAutocomplete.addListener("place_changed", () => {
				const place = startAutocomplete.getPlace();
				const startName = place?.formatted_address || place?.name;
				if (startName) {
					setForm((current) => ({ ...current, start_point: startName }));
				}
			}));
		}

		if (endInputRef.current) {
			const endAutocomplete = new googleWindow.google.maps.places.Autocomplete(endInputRef.current, {
				fields: ["formatted_address", "name"],
			});
			listeners.push(endAutocomplete.addListener("place_changed", () => {
				const place = endAutocomplete.getPlace();
				const endName = place?.formatted_address || place?.name;
				if (endName) {
					setForm((current) => ({ ...current, end_point: endName }));
				}
			}));
		}

		return () => {
			listeners.forEach((listener) => listener.remove());
		};
	}, [mapsReady]);

	useEffect(() => {
		if (!mapsReady || !mapContainerRef.current || mapRef.current) {
			return;
		}

		const googleWindow = window as GoogleWindow;
		if (!googleWindow.google?.maps) {
			return;
		}

		const map = new googleWindow.google.maps.Map(mapContainerRef.current, {
			center: { lat: 7.8731, lng: 80.7718 },
			zoom: 8,
			mapTypeControl: false,
			streetViewControl: false,
			fullscreenControl: true,
		});

		mapRef.current = map;
		routeRendererRef.current = new googleWindow.google.maps.DirectionsRenderer({
			suppressMarkers: true,
			preserveViewport: false,
		});
		routeRendererRef.current.setMap(map);

		const clearSelections = () => {
			clickMarkersRef.current.forEach((marker) => marker.setMap(null));
			clickMarkersRef.current = [];
			routeRendererRef.current?.setDirections({ routes: [] });
			setSelectedPointsCount(0);
		};

		map.addListener("click", (event: any) => {
			if (!event.latLng) {
				return;
			}

			setSelectedPointsCount((currentCount) => {
				if (currentCount >= 2) {
					clearSelections();
				}

				const nextCount = currentCount >= 2 ? 1 : currentCount + 1;
				const marker = new googleWindow.google.maps.Marker({
					map,
					position: event.latLng,
					label: nextCount === 1 ? "A" : "B",
				});
				clickMarkersRef.current.push(marker);

				if (nextCount === 2 && clickMarkersRef.current.length >= 2) {
					const pointA = clickMarkersRef.current[0].getPosition();
					const pointB = clickMarkersRef.current[1].getPosition();
					if (pointA && pointB) {
						void handleResolveRouteFromPoints(
							{ lat: pointA.lat(), lng: pointA.lng() },
							{ lat: pointB.lat(), lng: pointB.lng() },
						);
					}
				}

				return nextCount;
			});
		});
	}, [mapsReady]);

	const updateNumber = (field: keyof SimulatorFormState) => (value: string) => {
		setForm((current) => ({ ...current, [field]: Number(value) || 0 }));
	};

	const clearMapSelections = () => {
		clickMarkersRef.current.forEach((marker) => marker.setMap(null));
		clickMarkersRef.current = [];
		routeRendererRef.current?.setDirections({ routes: [] });
		setSelectedPointsCount(0);
	};

	const handleResolveRouteFromPoints = async (
		startPoint: { lat: number; lng: number },
		endPoint: { lat: number; lng: number },
	) => {
		const googleWindow = window as GoogleWindow;
		if (!googleWindow.google?.maps) {
			setMapsError("Google Maps is not ready yet. Check the API key and try again.");
			return;
		}

		setRouteLookupLoading(true);
		setMapsError("");

		try {
			setForm((current) => ({
				...current,
				start_point: `${startPoint.lat.toFixed(5)}, ${startPoint.lng.toFixed(5)}`,
				end_point: `${endPoint.lat.toFixed(5)}, ${endPoint.lng.toFixed(5)}`,
				route_distance_km: Number(calculateHaversineDistanceKm(startPoint, endPoint).toFixed(1)),
			}));

			const directionsService = new googleWindow.google.maps.DirectionsService();
			const response = await new Promise<any>((resolve, reject) => {
				directionsService.route(
					{
						origin: startPoint,
						destination: endPoint,
						travelMode: googleWindow.google.maps.TravelMode.DRIVING,
					},
					(result: any, status: string) => {
						if (status === "OK" && result) {
							resolve(result);
							return;
						}
							reject({ status });
					},
				);
			});

			const primaryLeg = response?.routes?.[0]?.legs?.[0];
			const distanceMeters = primaryLeg?.distance?.value;
			if (typeof distanceMeters !== "number") {
				throw new Error("Distance was not returned for this route.");
			}

			routeRendererRef.current?.setDirections(response);
			setForm((current) => ({
				...current,
				start_point: primaryLeg?.start_address || current.start_point,
				end_point: primaryLeg?.end_address || current.end_point,
				route_distance_km: Number((distanceMeters / 1000).toFixed(1)),
			}));
		} catch (error: any) {
			console.error(error);
			const status = typeof error?.status === "string" ? error.status : "UNKNOWN_ERROR";
			if (status === "REQUEST_DENIED") {
				setMapsError("Directions request denied. Enable Directions API and allow http://localhost:5173/* in API key restrictions.");
				return;
			}
			if (status === "ZERO_RESULTS") {
				setMapsError("No drivable route found between selected points. Straight-line distance has been filled.");
				return;
			}
			setMapsError(`Route drawing failed (${status}). Straight-line distance has been filled.`);
		} finally {
			setRouteLookupLoading(false);
		}
	};

	const handleResolveRoute = async () => {
		const start = form.start_point.trim();
		const end = form.end_point.trim();
		if (!start || !end) {
			setMapsError("Enter both start and end points before resolving the route.");
			return;
		}

		const googleWindow = window as GoogleWindow;
		if (!googleWindow.google?.maps) {
			setMapsError("Google Maps is not ready yet. Check the API key and try again.");
			return;
		}

		setRouteLookupLoading(true);
		setMapsError("");

		try {
			const directionsService = new googleWindow.google.maps.DirectionsService();
			const response = await new Promise<any>((resolve, reject) => {
				directionsService.route(
					{
						origin: start,
						destination: end,
						travelMode: googleWindow.google.maps.TravelMode.DRIVING,
					},
					(result: any, status: string) => {
						if (status === "OK" && result) {
							resolve(result);
							return;
						}
						reject(new Error(`Failed to resolve route: ${status}`));
					},
				);
			});

			const primaryLeg = response?.routes?.[0]?.legs?.[0];
			const distanceMeters = primaryLeg?.distance?.value;
			if (typeof distanceMeters !== "number") {
				throw new Error("Distance was not returned for this route.");
			}

			setForm((current) => ({
				...current,
				start_point: primaryLeg?.start_address || current.start_point,
				end_point: primaryLeg?.end_address || current.end_point,
				route_distance_km: Number((distanceMeters / 1000).toFixed(1)),
			}));
		} catch (error) {
			console.error(error);
			setMapsError("Unable to resolve route. Refine the locations and try again.");
		} finally {
			setRouteLookupLoading(false);
		}
	};

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setInputs(form);
		await runSimulation();
	};

	const handleSaveSession = async () => {
		const inputSnapshot = { ...form };
		setInputs(inputSnapshot);
		await saveSimulatorSession("Simulator analysis", inputSnapshot, results ?? {});
	};

	const handleGenerateReport = async () => {
		const inputSnapshot = { ...form };
		setInputs(inputSnapshot);
		const outputSnapshot = results ?? {};

		const report = await generateSimulatorReport({
			input_snapshot: inputSnapshot,
			output_snapshot: outputSnapshot,
		});
		await downloadReport(report.id);
		navigate("/reports");
	};

	return (
		<div className="space-y-6">
			<PageHeader
				title="Operational Feasibility"
				description="Simulate routes and ensure safe state-of-charge buffers."
				actions={
					<div className="flex gap-2">
						<SaveSessionButton onClick={handleSaveSession} />
						<Button onClick={handleGenerateReport}>Generate Report</Button>
					</div>
				}
			/>

			<StepIndicator
				steps={["Route", "Depot Planner", "Results"]}
				currentStep={results ? 2 : 0}
			/>

			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle>Route & depot inputs</CardTitle>
				</CardHeader>
				<CardContent>
					<form className="grid gap-4 md:grid-cols-3" onSubmit={handleSubmit}>
						<div className="space-y-2">
							<Label>Start point</Label>
							<Input
								ref={startInputRef}
								value={form.start_point}
								onChange={(e) => setForm((current) => ({ ...current, start_point: e.target.value }))}
							/>
						</div>
						<div className="space-y-2">
							<Label>End point</Label>
							<Input
								ref={endInputRef}
								value={form.end_point}
								onChange={(e) => setForm((current) => ({ ...current, end_point: e.target.value }))}
							/>
						</div>
						<div className="space-y-2">
							<Label>Distance (km)</Label>
							<Input type="number" value={form.route_distance_km} onChange={(e) => updateNumber("route_distance_km")(e.target.value)} />
						</div>
						<div className="space-y-2 md:col-span-3">
							<Label>Route picker map</Label>
							{mapsReady ? (
								<div ref={mapContainerRef} className="h-80 w-full rounded-md border border-input" />
							) : (
								<div className="flex h-80 w-full items-center justify-center rounded-md border border-dashed border-input px-4 text-sm text-muted-foreground">
									Map is unavailable. Add GOOGLE_MAPS_API_KEY and restart frontend.
								</div>
							)}
							<div className="flex flex-wrap items-center gap-2">
								<Button type="button" variant="outline" onClick={clearMapSelections} disabled={!mapsReady || routeLookupLoading || selectedPointsCount === 0}>
									Clear selected points
								</Button>
								<span className="text-xs text-muted-foreground">Click any 2 points on the map to auto-fill start, end, and distance.</span>
							</div>
						</div>
						<div className="space-y-2 md:col-span-3">
							<Button type="button" variant="secondary" onClick={handleResolveRoute} disabled={!mapsReady || routeLookupLoading}>
								{routeLookupLoading ? "Detecting route..." : "Detect from typed start and end"}
							</Button>
							<p className="text-xs text-muted-foreground">
								{mapsError || "You can click two points on the map or use typed locations for route detection."}
							</p>
						</div>
						<div className="space-y-2">
							<Label>Vehicle model</Label>
							<Select value={form.vehicle_id} onValueChange={(value) => setForm((current) => ({ ...current, vehicle_id: value }))}>
								<SelectTrigger>
									<SelectValue placeholder="Select vehicle" />
								</SelectTrigger>
								<SelectContent>
									{vehicles.map((vehicle) => (
										<SelectItem key={vehicle.id} value={vehicle.id}>
											{vehicle.model_name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-2">
							<Label>Charger type</Label>
							<Select
								value={form.preferred_charger_id}
								onValueChange={(value) => setForm((current) => ({ ...current, preferred_charger_id: value }))}
							>
								<SelectTrigger>
									<SelectValue placeholder="Select charger" />
								</SelectTrigger>
								<SelectContent>
									{chargers.map((charger) => (
										<SelectItem key={charger.id} value={charger.id}>
											{charger.charger_type || "Charger"}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-2">
							<Label>Fleet size</Label>
							<Input type="number" value={form.fleet_size} onChange={(e) => updateNumber("fleet_size")(e.target.value)} />
						</div>
						<div className="space-y-2">
							<Label>Target SoC (%)</Label>
							<Input type="number" value={form.target_soc_pct} onChange={(e) => updateNumber("target_soc_pct")(e.target.value)} />
						</div>
						<div className="space-y-2">
							<Label>Charging hours</Label>
							<Input type="number" value={form.charging_hours_available} onChange={(e) => updateNumber("charging_hours_available")(e.target.value)} />
						</div>
						<div className="space-y-2">
							<Label>Diesel equivalent cost (LKR)</Label>
							<Input type="number" value={form.diesel_equivalent_cost_lkr} onChange={(e) => updateNumber("diesel_equivalent_cost_lkr")(e.target.value)} />
						</div>
						<div className="md:col-span-3 flex justify-end">
							<Button type="submit" disabled={loading}>
								{loading ? "Simulating..." : "Run Simulation"}
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>

			<Card className="shadow-soft">
				<CardHeader className="flex flex-row items-center justify-between">
					<CardTitle>Feasibility verdict</CardTitle>
					{results ? <VerdictBadge verdict={results.verdict} /> : null}
				</CardHeader>
				<CardContent className="grid gap-4 md:grid-cols-3">
					<MetricCard label="Start SoC" value={`${results?.startSocPct ?? "-"}%`} />
					<MetricCard label="End SoC" value={`${results?.endSocPct ?? "-"}%`} />
					<MetricCard label="Buffer" value={`${results?.bufferPct ?? "-"}%`} />
				</CardContent>
			</Card>

			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle>Depot planner</CardTitle>
				</CardHeader>
				<CardContent className="grid gap-4 md:grid-cols-4">
					<MetricCard
						label="Chargers needed"
						value={String(results?.depotPlan.chargersNeeded ?? "-")}
					/>
					<MetricCard
						label="CAPEX"
						value={results ? formatLKR(results.depotPlan.capexLkr) : "-"}
					/>
					<MetricCard
						label="Upgrade (kVA)"
						value={String(results?.depotPlan.upgradeKva ?? "-")}
					/>
					<MetricCard
						label="Payback"
						value={`${results?.depotPlan.paybackMonths ?? "-"} months`}
					/>
				</CardContent>
				{loading ? (
					<p className="px-6 pb-6 text-sm text-muted-foreground">Simulating route...</p>
				) : null}
			</Card>
		</div>
	);
};
