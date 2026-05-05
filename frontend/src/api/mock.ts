import { addDays, formatISO } from "../utils/formatters";
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  User,
} from "../types/auth";
import type {
  DashboardSnapshot,
  ReportRecord,
  SavedSession,
} from "../types/common";
import type { TcoResult } from "../types/tco";
import type { SimulatorResult } from "../types/simulator";
import type { EsgResult } from "../types/esg";
import type { MatchmakerResult } from "../types/matchmaker";
import type {
  AuditLog,
  BYDVehicle,
  ChargerSpec,
  EmissionFactor,
  FinancingPartner,
  Lead,
  RefDataConfig,
  TariffTable,
} from "../types/admin";

const nowIso = () => formatISO(new Date());

let users: User[] = [
  {
    id: "user-admin",
    email: "admin@jkh.com",
    companyName: "JKH Volt-Plan",
    role: "admin",
    isVerified: true,
    contactName: "Admin",
    phone: "+94 11 555 0100",
    sector: "logistics",
    assignedRepId: null,
  },
  {
    id: "user-sales",
    email: "sales@jkh.com",
    companyName: "JKH Sales",
    role: "sales_rep",
    isVerified: true,
    contactName: "Sales Rep",
    phone: "+94 11 555 0101",
    sector: "fmcg",
    assignedRepId: null,
  },
  {
    id: "user-client",
    email: "client@acme.lk",
    companyName: "Acme Logistics",
    role: "corporate_client",
    isVerified: true,
    contactName: "Nimali Perera",
    phone: "+94 77 123 4567",
    sector: "logistics",
    assignedRepId: "user-sales",
  },
];

const sessions: SavedSession[] = [
  {
    id: "session-tco-01",
    module: "tco",
    sessionName: "Colombo Fleet TCO",
    createdAt: addDays(new Date(), -7),
    updatedAt: addDays(new Date(), -2),
    summary: "Break-even in 38 months, positive NPV.",
  },
  {
    id: "session-sim-02",
    module: "simulator",
    sessionName: "Galle Route Feasibility",
    createdAt: addDays(new Date(), -4),
    updatedAt: addDays(new Date(), -1),
    summary: "Feasible with 18% buffer.",
  },
  {
    id: "session-esg-03",
    module: "esg",
    sessionName: "ESG Impact Report",
    createdAt: addDays(new Date(), -12),
    updatedAt: addDays(new Date(), -10),
    summary: "1,240 tCO₂e saved annually.",
  },
];

const reports: ReportRecord[] = [
  {
    id: "report-esg-01",
    reportType: "esg",
    createdAt: addDays(new Date(), -10),
    downloadUrl: "#",
    clientName: "Acme Logistics",
  },
  {
    id: "report-tco-02",
    reportType: "tco_summary",
    createdAt: addDays(new Date(), -5),
    downloadUrl: "#",
    clientName: "Acme Logistics",
  },
];

const dashboard: DashboardSnapshot = {
  kpis: [
    { label: "Active Sessions", value: 6 },
    { label: "Reports Generated", value: 2 },
    { label: "Latest Data Refresh", value: "2 days ago" },
  ],
  sessions,
  reports,
};

const vehicles: BYDVehicle[] = [
  {
    id: "veh-01",
    modelName: "BYD T3 Van",
    vehicleType: "van",
    rangeKm: 260,
    payloadKg: 780,
    priceLkr: 19500000,
    isActive: true,
  },
  {
    id: "veh-02",
    modelName: "BYD eTP3",
    vehicleType: "pickup",
    rangeKm: 240,
    payloadKg: 720,
    priceLkr: 17500000,
    isActive: true,
  },
];

const tariffs: TariffTable[] = [
  {
    id: "tariff-01",
    category: "industrial",
    baseRate: 47.5,
    demandCharge: 1200,
    effectiveFrom: nowIso(),
    isCurrent: true,
  },
];

const emissions: EmissionFactor[] = [
  {
    id: "em-01",
    factorType: "diesel_co2e",
    value: 2.7,
    unit: "kg_co2e_per_litre",
    effectiveFrom: nowIso(),
    isCurrent: true,
  },
  {
    id: "em-02",
    factorType: "grid_intensity",
    value: 0.62,
    unit: "kg_co2_per_kwh",
    effectiveFrom: nowIso(),
    isCurrent: true,
  },
];

const financing: FinancingPartner[] = [
  {
    id: "fin-01",
    partnerName: "JKH Finance",
    annualRatePct: 14.5,
    minTenure: 24,
    maxTenure: 84,
    isActive: true,
  },
];

const chargers: ChargerSpec[] = [
  {
    id: "chg-01",
    chargerType: "AC 22kW",
    powerKw: 22,
    unitCostLkr: 950000,
    isActive: true,
  },
  {
    id: "chg-02",
    chargerType: "DC 60kW",
    powerKw: 60,
    unitCostLkr: 4200000,
    isActive: true,
  },
];

const refConfig: RefDataConfig = {
  dieselPriceLkr: 380,
  usdLkrRate: 325,
  vcmPriceUsd: 12,
  minMatchScore: 70,
  socBufferPct: 15,
  discountRatePct: 12,
};

const leads: Lead[] = [
  {
    id: "lead-01",
    clientName: "Acme Logistics",
    vehicleModel: "BYD T3 Van",
    status: "new",
    assignedRep: "Sales Rep",
  },
];

const auditLogs: AuditLog[] = [
  {
    id: "audit-01",
    action: "report_generated",
    entityType: "generated_reports",
    createdAt: nowIso(),
    userName: "Nimali Perera",
  },
];

export const mockApi = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const user = users.find(
      (item) => item.email.toLowerCase() === payload.email.toLowerCase()
    );
    if (!user) {
      throw new Error("User not found. Use client@acme.lk");
    }
    if (!payload.password) {
      throw new Error("Password required.");
    }
    return {
      accessToken: "mock-access-token",
      refreshToken: "mock-refresh-token",
      user,
      expiresAt: addDays(new Date(), 1).toISOString(),
    };
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const existing = users.some(
      (item) => item.email.toLowerCase() === payload.email.toLowerCase()
    );
    if (existing) {
      throw new Error("Email already registered.");
    }
    const newUser: User = {
      id: `user-${users.length + 1}`,
      email: payload.email,
      companyName: payload.companyName,
      role: "corporate_client",
      isVerified: false,
      contactName: payload.contactName,
      phone: payload.phone,
      sector: payload.sector,
      assignedRepId: "user-sales",
    };
    users = [...users, newUser];
    return {
      accessToken: "mock-access-token",
      refreshToken: "mock-refresh-token",
      user: newUser,
      expiresAt: addDays(new Date(), 1).toISOString(),
    };
  },

  async verifyEmail(): Promise<{ verified: boolean }> {
    return { verified: true };
  },

  async getDashboard(): Promise<DashboardSnapshot> {
    return dashboard;
  },

  async getReports(): Promise<ReportRecord[]> {
    return reports;
  },

  async getSessions(): Promise<SavedSession[]> {
    return sessions;
  },

  async calculateTco(): Promise<TcoResult> {
    return {
      breakEvenMonths: 38,
      npvLkr: 12500000,
      irrPct: 18.4,
      monthlySavingsLkr: 285000,
      yearly: [
        { year: 1, dieselTotal: 28200000, evTotal: 25500000, saving: 2700000 },
        { year: 2, dieselTotal: 30400000, evTotal: 27100000, saving: 3300000 },
        { year: 3, dieselTotal: 32800000, evTotal: 28900000, saving: 3900000 },
      ],
    };
  },

  async simulateRoute(): Promise<SimulatorResult> {
    return {
      verdict: "FEASIBLE",
      endSocPct: 22,
      startSocPct: 90,
      bufferPct: 15,
      energyBreakdown: [
        { label: "Base consumption", value: 86 },
        { label: "Payload adjustment", value: 8 },
        { label: "Elevation impact", value: 6 },
        { label: "AC load", value: 10 },
      ],
      depotPlan: {
        chargersNeeded: 6,
        capexLkr: 18500000,
        upgradeKva: 120,
        monthlyCostLkr: 980000,
        paybackMonths: 28,
      },
    };
  },

  async calculateEsg(): Promise<EsgResult> {
    return {
      dieselAnnualTco2: 1840,
      evAnnualTco2: 520,
      annualSavedTco2: 1320,
      treesEquivalent: 62857,
      kmNotDriven: 6285714,
      carbonCreditValueLkr: 4200000,
      reportUrl: "#",
    };
  },

  async matchVehicles(): Promise<MatchmakerResult> {
    return {
      recommendations: [
        {
          id: "byd-t3",
          modelName: "BYD T3 Van",
          matchScore: 92,
          rangeKm: 260,
          payloadKg: 780,
          priceLkr: 19500000,
          whyFits:
            "Range covers daily need with 20% buffer. Payload meets requirement. Within budget.",
        },
        {
          id: "byd-etp3",
          modelName: "BYD eTP3",
          matchScore: 86,
          rangeKm: 240,
          payloadKg: 720,
          priceLkr: 17500000,
          whyFits:
            "Strong payload match with reliable urban range and depot charging compatibility.",
        },
      ],
    };
  },

  async listVehicles(): Promise<BYDVehicle[]> {
    return vehicles;
  },

  async listTariffs(): Promise<TariffTable[]> {
    return tariffs;
  },

  async listEmissions(): Promise<EmissionFactor[]> {
    return emissions;
  },

  async listFinancing(): Promise<FinancingPartner[]> {
    return financing;
  },

  async listChargers(): Promise<ChargerSpec[]> {
    return chargers;
  },

  async getRefConfig(): Promise<RefDataConfig> {
    return refConfig;
  },

  async listLeads(): Promise<Lead[]> {
    return leads;
  },

  async listAuditLogs(): Promise<AuditLog[]> {
    return auditLogs;
  },
};
