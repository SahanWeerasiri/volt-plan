# JKH Volt-Plan B2B Suite — Implementation Plan

> **Document Type:** Technical Implementation Plan  
> **Based On:** SRS v1.0 (April 2026)  
> **Stack:** React + TypeScript (Frontend) · FastAPI + Python (Backend) · PostgreSQL (Database)  
> **Classification:** Internal / Confidential

---

## Table of Contents

1. [System Architecture](#1-system-architecture)
2. [Database Model](#2-database-model)
3. [Frontend Design](#3-frontend-design)
4. [Module A — TCO Engine: Calculation & Process Logic](#4-module-a--tco-engine)
5. [Module B — Operational Feasibility Simulator: Calculation & Process Logic](#5-module-b--operational-feasibility-simulator)
6. [Module C — ESG Reporter: Calculation & Process Logic](#6-module-c--esg-reporter)
7. [Module D — Fleet Matchmaker: Calculation & Process Logic](#7-module-d--fleet-matchmaker)
8. [Platform-Wide Features](#8-platform-wide-features)
9. [Non-Functional Requirements — Implementation Strategy](#9-non-functional-requirements--implementation-strategy)
10. [External Integrations](#10-external-integrations)
11. [Admin Panel](#11-admin-panel)
12. [PDF Report Generation](#12-pdf-report-generation)

---

## 1. System Architecture

### 1.1 High-Level Overview

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT LAYER                         │
│   React + TypeScript SPA (Vite)                        │
│   Tablet / Desktop Browser (768px+)                    │
└───────────────────┬─────────────────────────────────────┘
                    │ HTTPS / REST + JSON
┌───────────────────▼─────────────────────────────────────┐
│                    API LAYER                            │
│   FastAPI (Python 3.12)                                │
│   Uvicorn + Gunicorn workers                           │
│   Pydantic v2 request/response validation              │
└──────┬────────────┬────────────┬────────────┬───────────┘
       │            │            │            │
┌──────▼──┐  ┌──────▼──┐  ┌─────▼───┐  ┌────▼──────┐
│ Module  │  │ Module  │  │ Module  │  │ Module    │
│ A: TCO  │  │ B: Sim  │  │ C: ESG  │  │ D: Match  │
└──────┬──┘  └──────┬──┘  └─────┬───┘  └────┬──────┘
       └────────────┴────────────┴────────────┘
                    │
┌───────────────────▼─────────────────────────────────────┐
│                 SERVICE LAYER                           │
│   CalculationService · PDFService · LeadService        │
│   GoogleMapsRouteService · ExchangeRateService         │
│   AuditService       · CacheService (Redis)            │
└───────────────────┬─────────────────────────────────────┘
                    │
┌───────────────────▼─────────────────────────────────────┐
│                 DATA LAYER                              │
│   PostgreSQL 16 (primary DB)                           │
│   Redis (session cache, API response cache)            │
│   Google Drive (PDF storage)                           │
└───────────────────┬─────────────────────────────────────┘
                    │
┌───────────────────▼─────────────────────────────────────┐
│               EXTERNAL SERVICES                         │
│   Elevation API · ExchangeRate API · SMTP (email)      │
└─────────────────────────────────────────────────────────┘
```

### 1.2 Deployment Architecture

```
                        ┌──────────────┐
                        │  CloudFront  │  (CDN for React SPA; PDF downloads served from Google Drive or optional object store)
                        └──────┬───────┘
                               │
                   ┌───────────▼──────────┐
                   │   Application Load   │
                   │      Balancer        │
                   └──────┬───────┬───────┘
                          │       │
              ┌───────────▼─┐  ┌──▼───────────┐
              │  FastAPI    │  │  FastAPI     │  (Auto-scaling EC2 / ECS)
              │  Instance 1 │  │  Instance 2  │
              └───────────┬─┘  └──┬───────────┘
                          │       │
              ┌───────────▼───────▼───────────┐
              │     RDS PostgreSQL (Multi-AZ) │
              └───────────────────────────────┘
              ┌───────────────────────────────┐
              │     ElastiCache (Redis)       │
              └───────────────────────────────┘
              ┌───────────────────────────────┐
              │     S3 Bucket (PDF storage)   │
              └───────────────────────────────┘
```

### 1.3 Project Folder Structure

```
volt-plan/
├── frontend/                        # React + TypeScript SPA
│   ├── src/
│   │   ├── api/                     # Axios API client, typed request/response
│   │   ├── components/              # Shared UI components
│   │   │   ├── ui/                  # shadcn/ui base components
│   │   │   ├── charts/              # Recharts wrappers
│   │   │   └── forms/               # Reusable form field components
│   │   ├── modules/
│   │   │   ├── tco/                 # Module A screens + state
│   │   │   ├── simulator/           # Module B screens + state
│   │   │   ├── esg/                 # Module C screens + state
│   │   │   └── matchmaker/          # Module D screens + state
│   │   ├── pages/                   # Route-level page components
│   │   ├── store/                   # Zustand global state
│   │   ├── types/                   # Shared TypeScript types
│   │   └── utils/                   # Formatters, validators, constants
│   └── vite.config.ts
│
├── backend/                         # FastAPI Python application
│   ├── app/
│   │   ├── api/                     # Route handlers per module
│   │   │   ├── v1/
│   │   │   │   ├── tco.py
│   │   │   │   ├── simulator.py
│   │   │   │   ├── esg.py
│   │   │   │   ├── matchmaker.py
│   │   │   │   ├── auth.py
│   │   │   │   ├── admin.py
│   │   │   │   └── reports.py
│   │   ├── core/                    # Config, security, dependencies
│   │   ├── models/                  # SQLAlchemy ORM models
│   │   ├── schemas/                 # Pydantic request/response schemas
│   │   ├── services/                # Business logic and calculations
│   │   │   ├── tco_service.py
│   │   │   ├── simulator_service.py
│   │   │   ├── esg_service.py
│   │   │   ├── matchmaker_service.py
│   │   │   ├── pdf_service.py
│   │   │   ├── elevation_service.py
│   │   │   ├── exchange_rate_service.py
│   │   │   └── audit_service.py
│   │   ├── db/                      # DB session, migrations (Alembic)
│   │   └── utils/                   # Shared utilities
│   ├── alembic/                     # DB migration scripts
│   └── tests/                       # pytest unit + integration tests
│
├── infrastructure/                  # IaC (Terraform or CDK)
└── docker-compose.yml               # Local development environment
```

---

## 2. Database Model

### 2.1 Entity-Relationship Overview

```
users ──< saved_sessions >── session_inputs
  │
  └──< generated_reports
  
byd_vehicles ──< matchmaker_scores
tariff_tables
emission_factors
financing_partners ──< tco_calculations
charger_specs
reference_data_versions (audit table for all config changes)
audit_logs
```

### 2.2 Table Definitions

#### `users`
```sql
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asgardio_user_id UUID UNIQUE NOT NULL,       -- synced from Asgardio `sub`
    email           VARCHAR(255) UNIQUE NOT NULL,
    company_name    VARCHAR(255) NOT NULL,
    sector          VARCHAR(100),                -- logistics, tourism, fmcg, construction
    contact_name    VARCHAR(255),
    phone           VARCHAR(50),
    role            VARCHAR(50) NOT NULL,        -- corporate_client | sales_rep | admin
    is_verified     BOOLEAN DEFAULT TRUE,        -- handled by Asgardio
    assigned_rep_id UUID REFERENCES users(id),  -- for corporate clients
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);
```

#### `byd_vehicles`
```sql
CREATE TABLE byd_vehicles (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    model_name              VARCHAR(255) NOT NULL,
        vehicle_type            VARCHAR(100),        -- van | truck | bus | pickup
        vehicle_category        VARCHAR(10) DEFAULT 'BEV', -- BEV | PHEV | HEV
        drivetrain_type         VARCHAR(50),         -- series | parallel | mild | plug-in
    wltp_range_km           NUMERIC(8,2),        -- official WLTP range
    real_world_range_km     NUMERIC(8,2),        -- WLTP × 0.80 (Sri Lanka discount)
    battery_capacity_kwh    NUMERIC(8,2),
    payload_kg              NUMERIC(10,2),
    passenger_capacity      INTEGER,
    cargo_volume_m3         NUMERIC(8,2),
    base_consumption_kwh_km NUMERIC(8,4),        -- kWh per km at rated load
        -- For PHEV / HEV models
        fuel_consumption_l_per_100km NUMERIC(8,4),   -- optional, required for PHEV/HEV
        electric_range_km      NUMERIC(8,2),        -- for PHEV models: pure-electric range
    purchase_price_lkr      NUMERIC(15,2),
    annual_maintenance_lkr  NUMERIC(12,2),
    ideal_use_case          TEXT,
    charging_type           VARCHAR(50),         -- AC | DC | both
    max_charge_rate_kw      NUMERIC(8,2),
    is_active               BOOLEAN DEFAULT TRUE,
    created_at              TIMESTAMPTZ DEFAULT now(),
    updated_at              TIMESTAMPTZ DEFAULT now()
);
```

### 2.3 Migration & Implementation Tasks — Hybrid/Category Support

To implement regulatory contingency support for BYD vehicle categories the following tasks are required in the implementation work plan:

- **DB migration (Alembic):** Add `vehicle_category`, `drivetrain_type`, `fuel_consumption_l_per_100km`, and `electric_range_km` columns to `byd_vehicles`. Use `IF NOT EXISTS` semantics in the migration and populate sensible defaults for existing records (e.g., `vehicle_category = 'BEV'`).
- **ORM model update:** Update `backend/app/models/byd_vehicle.py` to include the new fields and Pydantic schemas in `backend/app/schemas/`.
- **Service changes:** Update `tco_service.py`, `esg_service.py`, and `matchmaker_service.py` to branch calculation logic by `vehicle_category`:
    - `BEV`: existing charging-only models.
    - `PHEV`: compute mixed-mode cost = (electric_km × charging_cost) + (fuel_km × fuel_cost); default split uses `electric_range_km` and user-configurable usage share.
    - `HEV`: compute fuel-based costs with regen recovery adjustment.
- **Admin UI:** Add `vehicle_category` and `drivetrain_type` columns to `/admin/vehicles` list view and provide bulk-activation / bulk-deactivation controls and quick-filters for `BEV | PHEV | HEV`.

### PDPA / Data Subject Requests

- **DB migration:** Add `data_processing_register` and `data_subject_requests` tables. Use `IF NOT EXISTS` semantics and ensure migrations are idempotent.
- **ORM model update:** Add `DataProcessingRegister` and `DataSubjectRequest` models in `backend/app/models/` and register them in `models.__init__`.
- **Admin API:** Add admin endpoints to CRUD `data_processing_register` entries and to list/process `data_subject_requests`.
- **Account API:** Add user endpoints to create `data_subject_requests` for `export` and `deletion`. Export requests should produce a downloadable JSON snapshot (user record, saved sessions, generated reports, leads) for the user's review and archival.
- **Admin UI:** Add a Data Protection section in the admin panel that allows adding/editing Data Processing Register entries and a queue view for pending Data Subject Requests with basic processing controls (complete/reject). Processing should be auditable and create a reference data version entry.
- **Account UI:** Add controls to the account settings page: "Request personal data export" and "Request personal data deletion" that call the new account APIs and display request status.
- **Operational:** Define an internal SLA for request handling (e.g., export requests processed within 14 calendar days; deletion requests processed within 30 calendar days) and document the admin review checklist.
- **Frontend:** Ensure Module A, Module C, and Module D display `vehicle_category` on all result cards and include textual explanations in tooltips.
- **Tests:** Add unit tests for mixed-mode TCO calculations and integration tests covering session snapshotting that includes the new fields in `data_versions`.
- **Release notes / training:** Update operational runbook and train JKH admin staff on how to deactivate models by category in case of import restrictions.


#### `tariff_tables`
```sql
CREATE TABLE tariff_tables (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tariff_category     VARCHAR(100) NOT NULL,   -- industrial | gp
    base_rate_per_kwh   NUMERIC(10,4) NOT NULL,  -- LKR
    demand_charge_kva   NUMERIC(10,4),           -- LKR per kVA
    fuel_adj_surcharge  NUMERIC(10,4),           -- LKR per kWh
    fixed_charge_month  NUMERIC(10,2),
    effective_from      DATE NOT NULL,
    is_current          BOOLEAN DEFAULT TRUE,
    source_ref          VARCHAR(255),            -- PUCSL gazette reference
    created_at          TIMESTAMPTZ DEFAULT now()
);
```

#### `emission_factors`
```sql
CREATE TABLE emission_factors (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    factor_type             VARCHAR(100) NOT NULL,  -- diesel_co2e | grid_intensity
    value                   NUMERIC(10,6) NOT NULL,
    unit                    VARCHAR(50),            -- kg_co2e_per_litre | kg_co2_per_kwh
    source                  VARCHAR(255),           -- IPCC | SEA | DEFRA
    effective_from          DATE NOT NULL,
    is_current              BOOLEAN DEFAULT TRUE,
    notes                   TEXT,
    created_at              TIMESTAMPTZ DEFAULT now()
);
```

#### `financing_partners`
```sql
CREATE TABLE financing_partners (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    partner_name        VARCHAR(255) NOT NULL,
    annual_rate_pct     NUMERIC(6,4) NOT NULL,   -- e.g. 14.50
    min_tenure_months   INTEGER,
    max_tenure_months   INTEGER,
    min_down_pct        NUMERIC(5,2),            -- minimum down payment %
    processing_fee_pct  NUMERIC(5,2),
    is_active           BOOLEAN DEFAULT TRUE,
    created_at          TIMESTAMPTZ DEFAULT now()
);
```

#### `charger_specs`
```sql
CREATE TABLE charger_specs (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    charger_type            VARCHAR(100),           -- AC_7kW | AC_22kW | DC_50kW | DC_120kW
    power_kw                NUMERIC(8,2),
    unit_cost_lkr           NUMERIC(12,2),
    civil_works_cost_lkr    NUMERIC(12,2),
    panel_upgrade_cost_lkr  NUMERIC(12,2),
    is_active               BOOLEAN DEFAULT TRUE,
    created_at              TIMESTAMPTZ DEFAULT now()
);
```

#### `reference_data_config`
```sql
-- Single-row config table for dynamic scalars updated by admin
CREATE TABLE reference_data_config (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    diesel_price_lkr        NUMERIC(10,4) NOT NULL,
    usd_lkr_rate            NUMERIC(10,4) NOT NULL,
    vcm_price_usd_tonne     NUMERIC(10,4) NOT NULL,  -- voluntary carbon market
    solar_discount_factor   NUMERIC(5,4) DEFAULT 0.0,
    updated_at              TIMESTAMPTZ DEFAULT now(),
    updated_by              UUID REFERENCES users(id)
);
```

#### `reference_data_versions` (audit / history)
```sql
CREATE TABLE reference_data_versions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name      VARCHAR(100) NOT NULL,
    record_id       UUID NOT NULL,
    changed_by      UUID REFERENCES users(id),
    previous_value  JSONB,
    new_value       JSONB,
    changed_at      TIMESTAMPTZ DEFAULT now()
);
```

#### `saved_sessions`
```sql
CREATE TABLE saved_sessions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
    session_name    VARCHAR(255),
    module          VARCHAR(50),            -- tco | simulator | esg | matchmaker
    input_snapshot  JSONB NOT NULL,         -- full copy of user inputs at save time
    output_snapshot JSONB,                  -- computed results at save time
    data_versions   JSONB,                  -- snapshot of tariff/emission versions used
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);
```

#### `generated_reports`
```sql
CREATE TABLE generated_reports (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID REFERENCES users(id),
    session_id      UUID REFERENCES saved_sessions(id),
    report_type     VARCHAR(50),            -- esg | tco_summary
    file_id         VARCHAR(512),           -- Google Drive file id or object-store key (logical name)
    input_snapshot  JSONB NOT NULL,
    data_versions   JSONB NOT NULL,
    generated_at    TIMESTAMPTZ DEFAULT now()
);
```

#### `audit_logs`
```sql
CREATE TABLE audit_logs (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID REFERENCES users(id),
    action      VARCHAR(100),               -- report_generated | session_saved | login | admin_update
    entity_type VARCHAR(100),
    entity_id   UUID,
    ip_address  INET,
    user_agent  TEXT,
    metadata    JSONB,
    created_at  TIMESTAMPTZ DEFAULT now()
);
```

#### `leads`
```sql
CREATE TABLE leads (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID REFERENCES users(id),
    vehicle_id      UUID REFERENCES byd_vehicles(id),
    assigned_rep_id UUID REFERENCES users(id),
    source_module   VARCHAR(50),            -- matchmaker
    status          VARCHAR(50) DEFAULT 'new',
    notes           TEXT,
    created_at      TIMESTAMPTZ DEFAULT now()
);
```

---

## 3. Frontend Design

### 3.1 Tech Stack

| Concern | Library / Tool |
|---|---|

## 13. Session Implementation Notes — May 2026 (Drive export, PDPA & UX changes)

This section summarises concrete implementation actions performed during the May 2026 development session, plus step-by-step guidance for QA, deployment and follow-up items.

### 13.1 What was implemented in code (summary)
- Added Google Drive upload helpers and delete helpers in `backend/app/services/google_drive_service.py` (blocking Drive client wrapped for thread use).
- Implemented `backend/app/services/data_export_queue_service.py` which: builds export payloads, processes pending uploads, and cleans up expired Drive links.
- Extended `DataSubjectRequest` model with export JSON and Drive metadata columns; created alembic migration script (short revision id) under `alembic/versions/`.
- Registered a FastAPI startup background task in `app/main.py` to poll the export queue and expired links periodically.
- Updated admin API (`app/api/v1/admin.py`) to queue export uploads upon approval and emit audit events.
- Added account API endpoints to create/list/confirm data export requests (`app/api/v1/account.py`) and updated frontend Account Settings to display approved exports.
- Frontend Admin Data Protection UI now shows separate Export and Deletion queues and includes per-action loading states. Audit list UI truncated to latest 10 plus total count.

### 13.2 Required runtime configuration & secrets
- `GOOGLE_API_TOKEN` (or service account JSON path) and `GOOGLE_DRIVE_FOLDER_ID` must be configured in runtime environment for Drive processing to run.
- `DATA_EXPORT_LINK_EXPIRY_HOURS` — set to `1` by default; can be raised for longer retention in staging/prod.
- `DATA_EXPORT_QUEUE_POLL_SECONDS` — worker poll interval; default set in `app/core/config.py`.

### 13.3 Testing checklist (pre-release)
1. Unit tests: cover queue service logic, DB field mapping, and audit event emission.
2. Integration test: simulate an export request end-to-end using a test Drive folder and validate `drive_file_id`, `drive_download_url`, `link_expires_at` are set and accessible.
3. Expiry test: create a short expiry (e.g., 5 minutes) and validate cleanup job deletes file and marks `drive_deleted_at` + emits `data_export_link_expired` audit event.
4. Failure handling: simulate Drive API error and validate the queue service retries and logs adequate metadata for manual re-run.
5. Frontend QA: Account Settings and Admin Data Protection UI display correct metadata, buttons show loading states, and confirm-download action updates `downloaded_at`.

### 13.4 Deployment / Rollout steps
1. Merge changes to `staging` branch; deploy backend + frontend to staging.
2. Configure staging Drive credentials and a dedicated test Drive folder.
3. Run integration and expiry tests from 13.3 in staging.
4. If all tests pass, schedule a production rollout during low-traffic window; ensure Drive credentials and folder are provisioned and secrets rotated as needed.
5. Monitor audit logs for `data_export_link_generated` and `data_export_link_expired` events for the first 72 hours post-release.

### 13.5 Rollback plan
- If Drive uploads fail at scale or cause unexpected costs/permission issues: disable the Drive queue worker by setting an environment flag (e.g., `ENABLE_DRIVE_QUEUE=false`) and revert the admin UI change that enqueues Drive uploads. Re-issue migration rollback if required (backup DB before rolling back schema changes).

### 13.6 Follow-up / backlog items
- Remove or deprecate backend saved-session deletion endpoint if product policy forbids deletion (frontend delete UI was removed during session).
- Add operational runbook for Drive credential rotation and troubleshooting.
- Add monitoring/alerting around failed queue attempts and storage costs for Drive uploads.
- Formalise SLA values for PDPA request handling and document them in the Admin Runbook.

These notes and tasks have been recorded in the project board for scheduling and QA prioritisation.

## 14. Deferred / Backlog Requirements (Module Map)

These backlog items mirror the SRS deferred list and capture module-level gaps that were analysed but intentionally deferred, require research, or need testing/calibration before implementation. Each item includes a recommended tag and a suggested owner or next action for planning.

- **2.1 — Buyer Power / Credibility (Free Tool Risk)** [deferred] — Owner: Product. Next: Define UI transparency requirements and PDF data-source display; schedule for v2 roadmap.
- **2.2 — Competitive Monitoring / First-Mover Window** [research] — Owner: Growth/Product. Next: Define competitive scan cadence and data sources; produce SOP for quarterly reviews.
- **3.2 — Monetisation / Revenue Model** [future] — Owner: Product/Commercial. Next: Evaluate freemium options and lead attribution mechanics; draft pricing & A/B pilot plan for Year 2.
- **4.1 — Post-Conversion Support (Fleet Performance Tracker)** [future] — Owner: Product. Next: Draft minimal schema to capture monthly actuals; prototype UI for saved sessions.
- **5.1 — Social Sharing / LinkedIn Cards** [future] — Owner: Marketing/Product. Next: Design share card template and audit privacy implications; track shares in audit logs.
- **5.2 — NTB Financing Integration** [research] — Owner: Partnerships. Next: Investigate NTB API / contact; add `is_featured` flag to `financing_partners` schema if integration proceeds.
- **6.1 — Internationalisation-Ready Architecture** [deferred] — Owner: Architecture. Next: Catalog code-level assumptions (currency, tariff logic) and estimate refactor cost if expansion needed.
- **11.2 — Innovator Pilot Strategy** [deferred] — Owner: Sales/Product. Next: Keep as optional; only schedule if pilot program is approved.
- **12.1 — SoC Calibration vs Mitigation** [testing] — Owner: Engineering/Product. Next: Plan controlled vehicle test campaign; capture calibration evidence and implement `calibration_version` in `byd_vehicles`.
- **13.1 — Benchmark Translation to Features** [research] — Owner: Product/Analytics. Next: Map benchmark learnings to concrete feature requests after test data collection.
- **14.1 — BYD Data Governance** [research] — Owner: Data Governance. Next: Define update policy, versioning strategy, and responsibility for vehicle spec updates.
- **14.2 — Reference Data Automation (PUCSL/CEB)** [future] — Owner: Engineering/Product. Next: Prototype scrapers or API connectors; add staleness-alert automation (45-day threshold already specified in SRS).
- **16.1 — Load Testing Spec** [testing] — Owner: QA/Engineering. Next: Define load scenarios for Module APIs and schedule pre-prod load tests.
- **16.2 — Uptime & Incident Response** [future] — Owner: SRE/Operations. Next: Implement monitoring dashboards and incident playbook to meet NFR uptime targets.
- **16.3 — Admin Panel Performance** [deferred] — Owner: Product/Engineering. Next: Re-evaluate if admin traffic increases; otherwise deprioritise.
- **17.1 — Enterprise PDF Storage** [research] — Owner: Infrastructure. Next: Compare Drive vs S3 vs internal secure storage; estimate migration path.
- **17.2 — Lead Routing Fairness** [deferred] — Owner: Sales Ops. Next: Monitor round-robin behaviour; consider fair-share routing only if imbalance observed.
- **17.4 — Audit Log Entity Consistency** [testing] — Owner: Engineering/QA. Next: Add regression tests ensuring `entity_id` populated for key audit events.

Action: Add these items to the project board with owners and acceptance criteria before the next roadmap planning meeting.
| Framework | React 18 + TypeScript |
| Build | Vite |
| Routing | React Router v6 |
| State | Zustand (global) + React Hook Form (forms) |
| UI Components | shadcn/ui (Radix UI primitives) |
| Charts | Recharts |
| Tables | TanStack Table v8 |
| HTTP Client | Axios (typed with generated OpenAPI types) |
| PDF Download | Direct S3 signed URL |
| Styling | Tailwind CSS |
| Validation | Zod (schema validation, shared with React Hook Form) |

### 3.2 Page / Route Map

```
/                           → Landing / Login
/register                   → Registration
/verify-email               → Email verification
/dashboard                  → User dashboard (saved sessions, reports)
/modules/tco                → Module A: TCO Engine
/modules/simulator          → Module B: Operational Feasibility Simulator
/modules/esg                → Module C: ESG Reporter
/modules/matchmaker         → Module D: Fleet Matchmaker
/reports                    → Report history + downloads
/admin                      → Admin panel (admin role only)
/admin/vehicles             → Vehicle DB management
/admin/tariffs              → Tariff table management
/admin/emissions            → Emission factor management
/admin/financing            → Financing partners
/admin/users                → User management
/admin/chargers             → Charger spec management
```

### 3.3 Layout System

```
AppShell
├── TopBar            (JKH logo, user menu, notifications)
├── SideNav           (Module links, active state)
│   ├── Dashboard
│   ├── TCO Engine
│   ├── Route Simulator
│   ├── ESG Reporter
│   └── Fleet Matchmaker
└── PageContent       (route outlet)
    └── ModulePage
        ├── StepIndicator     (multi-step forms)
        ├── InputPanel        (left / top)
        └── ResultsPanel      (right / bottom, appears after calculation)
```

### 3.4 Shared UI Patterns

**Multi-step form flow** — each module uses a stepper pattern:
- Step 1: Fleet / Route inputs
- Step 2: EV / scenario configuration
- Step 3: Results & charts
- Step 4 (ESG/TCO): Generate Report

**Results panel** — always shows:
- Key metric card(s) at the top (e.g. Break-even Month, Feasibility Verdict)
- Chart(s) below (Recharts)
- Data table with full year-by-year breakdown (TanStack Table)
- Action buttons: Save Session, Generate Report, Start New

**Tooltip system** — all technical terms (SoC, NPV, IRR, kWh, kVA) render an info icon that triggers a Radix UI `Tooltip` with a plain-language explanation. Tooltips are configured from a central `GLOSSARY` constant.

**Data freshness banner** — all module pages display a subtle banner showing the last-updated date for each dynamic reference data item (tariff, diesel price, emission factor, exchange rate) used on that screen.

### 3.5 State Management Strategy

```
Zustand Store
├── authStore       { user, token, role }
├── refDataStore    { tariffs, emissionFactors, dieselPrice, exchangeRate, vehicleDB }
│                   (fetched once on login, cached in memory)
├── tcoStore        { inputs, results, savedSessionId }
├── simulatorStore  { inputs, results }
├── esgStore        { inputs, results, reportUrl }
└── matchmakerStore { inputs, recommendations }
```

Reference data is fetched once after login and stored globally — modules read from the store rather than re-fetching. A stale-data check triggers a silent refresh if the data is older than 24 hours.

---

## 4. Module A — TCO Engine

### 4.1 Input Collection (FR-A-01 to FR-A-05)

**Diesel Fleet Inputs (Step 1)**

| Field | Type | Notes |
|---|---|---|
| Fleet size | Integer | Number of vehicles |
| Vehicle type | Select | Van / Truck / Bus / Pickup |
| Daily distance per vehicle | Numeric (km) | |
| Working days per month | Integer | Default: 26 |
| Fuel consumption | Numeric (L/100km) | |
| Diesel price | Auto-populated | From `reference_data_config`, editable override |
| Monthly maintenance per vehicle | Numeric (LKR) | |
| Insurance per vehicle per year | Numeric (LKR) | |
| Road tax per vehicle per year | Numeric (LKR) | |
| Driver salary per vehicle per month | Numeric (LKR) | |
| Tyre replacement annual cost | Numeric (LKR) | |
| Vehicle age | Integer (years) | |
| Residual loan balance | Numeric (LKR) | 0 if owned outright |

**EV Fleet Configuration (Step 2)**

| Field | Type | Notes |
|---|---|---|
| BYD model selection | Multi-select | From `byd_vehicles`, one per vehicle type |
| Down payment | Numeric (LKR) | |
| Loan tenure | Integer (months) | 12–84 |
| Financing partner | Select | From `financing_partners` |
| Charger type at depot | Select | From `charger_specs` |
| Diesel price annual escalation % | Numeric | Default: 8% |
| Electricity tariff annual escalation % | Numeric | Default: 5% |
| Projection period | Select | 5 or 10 years |

### 4.2 Calculation Logic

#### Step A: Monthly Diesel Cost

```
monthly_fuel_cost = fleet_size
                  × (daily_distance_km / 100)
                  × fuel_consumption_L100km
                  × working_days_month
                  × diesel_price_lkr

monthly_diesel_total = monthly_fuel_cost
                     + (fleet_size × monthly_maintenance)
                     + (fleet_size × insurance_annual / 12)
                     + (fleet_size × road_tax_annual / 12)
                     + (fleet_size × driver_salary_month)
                     + (fleet_size × tyre_annual / 12)
```

#### Step B: Monthly EV Charging Cost

```
-- Energy consumed per vehicle per month
energy_kwh_month = fleet_size
                 × (daily_distance_km × base_consumption_kwh_km)
                 × working_days_month

-- Apply PUCSL industrial tariff
charging_cost = (energy_kwh_month × base_rate_per_kwh)
              + (energy_kwh_month × fuel_adj_surcharge)
              + (peak_demand_kva × demand_charge_kva)   -- see Note 1
              + fixed_charge_month

-- Note 1: peak_demand_kva estimation
peak_demand_kva = (fleet_size × charger_power_kw) / 0.85  -- power factor = 0.85
```

#### Step C: Monthly EV Loan Repayment

Standard amortization formula using `numpy-financial.pmt()`:

```python
import numpy_financial as npf

monthly_rate = annual_rate_pct / 100 / 12
loan_amount  = (vehicle_price × fleet_size) - down_payment
               + (loan_amount × processing_fee_pct / 100)

monthly_repayment = -npf.pmt(
    rate   = monthly_rate,
    nper   = tenure_months,
    pv     = loan_amount
)
```

#### Step D: Monthly EV Total Cost

```
monthly_ev_total = charging_cost
                 + monthly_repayment
                 + (fleet_size × ev_maintenance_annual / 12)
                 + (fleet_size × insurance_annual / 12)    -- same as diesel
                 + (fleet_size × road_tax_annual / 12)     -- same as diesel
                 + (fleet_size × driver_salary_month)      -- same as diesel
```

#### Step E: Year-by-Year Projection with Escalation

For each year `y` in the projection period:

```
diesel_escalation_factor(y) = (1 + diesel_escalation_pct/100) ^ y
elec_escalation_factor(y)   = (1 + elec_escalation_pct/100)   ^ y

yearly_diesel_cost(y) = (annual_diesel_base) × diesel_escalation_factor(y)
yearly_ev_cost(y)     = (annual_ev_charging_base × elec_escalation_factor(y))
                       + (annual_loan_repayment)        -- fixed, does not escalate
                       + (annual_ev_maintenance_base × elec_escalation_factor(y))
                       + fixed_costs                    -- salary, insurance, tax
```

#### Step F: Break-Even Point

```
Compute cumulative_ev_premium(month) = cumulative sum of (monthly_ev_total - monthly_diesel_total)

Break-even month = first month where cumulative_ev_premium ≤ 0
                   (i.e., cumulative savings exceed upfront premium)
```

If loan period ends before break-even, recalculate post-loan EV monthly cost (no repayment) and continue until 120 months (10-year cap).

#### Step G: NPV and IRR

```python
# Cash flows = monthly diesel cost - monthly EV cost (positive = saving)
cash_flows = [diesel_month[t] - ev_month[t] for t in range(projection_months)]
cash_flows[0] -= down_payment   # initial outflow

npv = npf.npv(rate=discount_rate/12, values=cash_flows)
irr = npf.irr(values=cash_flows) * 12 * 100  # annualised IRR %
```

A default discount rate of 12% per annum is used unless the admin configures an alternative.

#### Step H: Sensitivity Analysis

Generate a compact scenario table for the TCO output using at least two stress cases:

- Diesel price +5% versus the base assumption
- Electricity tariff +10% versus the base assumption

For each scenario, recalculate the break-even month and NPV using the same projection horizon and financing assumptions as the base run. Render the results beside the main output cards and include the same scenario table in the PDF report under a "Data Sources Used & Sensitivity Analysis" section.

### 4.3 Output Display

- **Break-even badge** — month number, highlighted green/amber/red based on <36 / 36–60 / >60 months
- **NPV card** — value in LKR, positive = green
- **IRR card** — annual IRR %
- **Monthly cash flow delta chart** — Recharts AreaChart, x=month, y=cumulative saving/cost, break-even line annotated
- **Year-by-year TCO table** — columns: Year | Diesel Total | EV Total | Annual Saving | Cumulative Saving
- **Sensitivity analysis panel** — side-by-side stress cases for diesel +5% and tariff +10%, each showing revised break-even and NPV.

---

## 5. Module B — Operational Feasibility Simulator

### 5.1 Input Collection (FR-B-01)

**Route Simulation Inputs**

| Field | Type | Notes |
|---|---|---|
| Start point | Text | City / area name for elevation lookup |
| End point | Text | |
| Number of stops | Integer | |
| Stop duration | Numeric (minutes) | |
| Payload weight | Numeric (kg) | |
| Passenger count | Integer | |
| Departure time | Time | For AC load estimation |
| Trip frequency per day | Integer | |
| Selected BYD model | Select | |

**Depot Charger Planner Inputs**

| Field | Type | Notes |
|---|---|---|
| Fleet size | Integer | |
| Number of shifts | Integer | 1–3 |
| Fleet return window start/end | Time | e.g. 18:00–22:00 |
| Charging hours available | Numeric | |
| Target SoC at start of day | % | Default: 90% |
| Preferred charger type | Select | From `charger_specs` |

### 5.2 Route Simulation Calculation Logic

#### Step A: Fetch Route Data from Google Maps

```python
# GoogleMapsRouteService calls Google Maps Routes/Directions and Elevation APIs
# Returns: route_distance_km, elevation_gain_m, elevation_loss_m for the route

route_data = await google_maps_route_service.get_route_profile(
    start=start_point,
    end=end_point
)
```

Cache the result in Redis with key `route:{start}:{end}` for 30 days to minimize API calls.

#### Step B: Base Energy Consumption

```
base_energy_kwh = route_distance_km × vehicle.base_consumption_kwh_km
```

#### Step C: Adjustment Factors

```
-- Payload factor
payload_ratio = actual_payload_kg / vehicle.payload_kg
payload_factor = 1 + (0.10 × payload_ratio)   -- 10% increase at full payload

-- Elevation factor (net elevation gain increases consumption; loss recovers via regen)
regen_recovery_factor = 0.65   -- 65% regen efficiency
net_elevation_gain = max(elevation_gain_m - (elevation_loss_m × regen_recovery_factor), 0)
elevation_kwh = net_elevation_gain × 0.0027   -- ~2.7 Wh per metre per tonne
elevation_factor = 1 + (elevation_kwh / base_energy_kwh)

-- AC load factor (tropical climate assumption)
ac_load_factor = 1.10   -- flat 10% AC load penalty for daytime trips
                          -- 1.05 for night / early morning (departure_time < 06:00 or > 20:00)

-- Urban vs highway factor
-- If route identified as predominantly urban (low avg speed), +5%
urban_factor = 1.05  -- default for urban routes
highway_factor = 1.00

-- Passenger factor (buses/people movers only)
passenger_factor = 1 + (0.005 × passenger_count)  -- 0.5% per passenger
```

#### Step D: Adjusted Energy Consumption

```
adjusted_energy_kwh = base_energy_kwh
                    × payload_factor
                    × elevation_factor
                    × ac_load_factor
                    × urban_factor
                    × passenger_factor

-- Per round trip (if return journey included)
total_trip_energy = adjusted_energy_kwh × trip_frequency_per_day
```

#### Step E: SoC Calculation

```
-- Starting SoC: configurable (default 90%)
start_soc = 0.90
soc_consumed = total_trip_energy / vehicle.battery_capacity_kwh

end_soc = start_soc - soc_consumed

-- Minimum safe SoC buffer = 15% (configurable in admin panel)
min_soc_buffer = 0.15
```

#### Step F: Feasibility Verdict

```
if end_soc >= min_soc_buffer + 0.10:
    verdict = "FEASIBLE"
    explanation = "Vehicle comfortably completes the route with {soc}% remaining."

elif end_soc >= min_soc_buffer:
    verdict = "MARGINAL"
    explanation = "Vehicle can complete the route but remains close to the safety buffer.
                   Consider en-route charging or a lower payload."

else:
    verdict = "NOT FEASIBLE"
    deficit_km = (min_soc_buffer - end_soc) × battery_capacity_kwh / base_consumption_kwh_km
    explanation = "Route exceeds vehicle range by approximately {deficit_km} km under
                   these conditions. Consider a DC fast charger en-route or a higher-range model."
```

#### 5.2.1 Calibration Governance

The operational simulator shall be calibrated before launch using controlled BYD test trips. The stored adjustment factors are not treated as arbitrary tuning knobs; they are the result of a documented calibration pass.

- Collect a representative set of trips across urban, highway, mixed-load, and elevation-heavy conditions.
- Compare predicted versus observed energy use and SoC outcome.
- Record calibration version, number of validation trips, validation error, timestamp, and reviewer notes.
- Promote a new calibration only when the validation error remains within the approved threshold.
- Trigger recalibration when new evidence shows the error threshold has been exceeded.

The admin panel should present the calibration metadata alongside the adjustment factors so the current model state is auditable.

### 5.3 Depot Charger Planner Calculation Logic (FR-B-06 to FR-B-10)

#### Step A: Energy Required per Vehicle

```
energy_needed_per_vehicle = (target_soc - actual_return_soc) × battery_capacity_kwh
-- actual_return_soc comes from the route simulation result, or manually input
```

#### Step B: Charging Time per Vehicle

```
charge_time_hours = energy_needed_per_vehicle / charger_power_kw
```

#### Step C: Minimum Chargers Required

```
min_chargers = ceil(
    (fleet_size × charge_time_hours) / charging_hours_available
)
```

Round up to nearest integer. Add 1 spare charger as a redundancy recommendation.

#### Step D: Capital Cost

```
total_capex = min_chargers × (
    charger.unit_cost_lkr +
    charger.civil_works_cost_lkr +
    charger.panel_upgrade_cost_lkr
)
```

#### Step E: CEB Demand Upgrade

```
total_charger_kw = min_chargers × charger_power_kw
required_kva = total_charger_kw / 0.85   -- power factor
existing_kva = (user input — current sanctioned load)
upgrade_kva = max(required_kva - existing_kva, 0)
```

#### Step F: Monthly Electricity Cost & Payback

```
monthly_charging_energy = fleet_size × energy_needed_per_vehicle × working_days_month

monthly_electricity_cost = (monthly_charging_energy × effective_tariff_rate)
                         + (total_charger_kw / 0.85 × demand_charge_kva)
                         + fixed_charge_month

payback_months = total_capex / monthly_electricity_savings
-- where monthly_electricity_savings = diesel_equivalent_cost - monthly_electricity_cost
```

### 5.4 Output Display

- **Feasibility verdict card** — large coloured badge (green / amber / red) + explanation text
- **SoC gauge chart** — custom radial chart showing start SoC → end SoC → buffer threshold
- **Energy breakdown table** — shows base, payload adjustment, elevation, AC load, final kWh
- **Depot planner results card** — chargers needed, CAPEX, demand upgrade kVA, monthly cost, payback

---

## 6. Module C — ESG Reporter

### 6.1 Input Collection

| Field | Type | Notes |
|---|---|---|
| Fleet size | Integer | |
| Vehicle type | Select | |
| Daily distance per vehicle | Numeric (km) | |
| Working days per year | Integer | Default: 312 |
| Fuel consumption | Numeric (L/100km) | |
| BYD replacement model | Select | |
| Solar panel installed at depot? | Boolean | |
| Solar contribution % | Numeric | 0–100%, if solar = true |
| Client name | Text | For PDF report |
| Client logo | File upload | Optional, for PDF report |

### 6.2 Emission Calculation Logic (FR-C-01 to FR-C-05)

#### Step A: Current Diesel Fleet Emissions

```
annual_fuel_litres = fleet_size
                   × (daily_distance_km / 100)
                   × fuel_consumption_L100km
                   × working_days_year

annual_co2e_diesel = annual_fuel_litres × diesel_emission_factor
-- diesel_emission_factor = 2.70 kg CO₂e/litre (IPCC/DEFRA, from emission_factors table)
```

#### Step B: EV Fleet Emissions

```
annual_energy_kwh_ev = fleet_size
                     × daily_distance_km
                     × vehicle.base_consumption_kwh_km
                     × working_days_year

-- Adjust grid emission intensity for solar contribution
effective_grid_intensity = grid_intensity_kg_kwh × (1 - solar_contribution_pct / 100)
-- grid_intensity default: 0.62 kg CO₂/kWh (SEA, from emission_factors table)

annual_co2e_ev = annual_energy_kwh_ev × effective_grid_intensity
```

#### Step C: Net Savings

```
annual_co2e_saved = annual_co2e_diesel - annual_co2e_ev

lifetime_co2e_saved = annual_co2e_saved × vehicle_lifetime_years  -- default 8 years
```

#### Step D: Equivalent Metrics

```
-- Trees planted equivalent (1 tree absorbs ~21 kg CO₂/year)
trees_equivalent = annual_co2e_saved / 21

-- KM not driven in petrol car (average petrol car: 0.21 kg CO₂/km)
km_not_driven = annual_co2e_saved / 0.21
```

#### Step E: Voluntary Carbon Credit Value

```
-- VCM price from reference_data_config (USD per tonne CO₂e)
annual_co2e_tonnes = annual_co2e_saved / 1000

carbon_credit_value_usd = annual_co2e_tonnes × vcm_price_usd_tonne
carbon_credit_value_lkr = carbon_credit_value_usd × usd_lkr_rate
```

Note: The PDF report must include a disclaimer that formal carbon credit generation requires third-party certification and is indicative only.

### 6.3 Output Display

- **Emissions comparison bar chart** — Diesel CO₂e vs EV CO₂e (annual, Recharts BarChart)
- **Savings summary cards** — Annual CO₂e saved (tonnes), Trees equivalent, KM not driven
- **Carbon credit card** — indicative LKR value per year, with disclaimer tooltip
- **SDG alignment badges** — SDG 7 (Clean Energy), SDG 11 (Sustainable Cities), SDG 13 (Climate Action) rendered as icon badges
- **Generate PDF Report button** — triggers FR-C-06

---

## 7. Module D — Fleet Matchmaker

### 7.1 Input Collection (FR-D-01)

| Field | Type | Notes |
|---|---|---|
| Primary use case | Select | Last-mile delivery / Long-haul / Passenger / Mixed |
| Daily distance | Numeric (km) | |
| Max payload required | Numeric (kg) | |
| Passenger count | Integer | |
| Cargo volume required | Numeric (m³) | |
| Charging scenario | Select | Overnight depot only / En-route DC available / Both |
| Budget (vehicle price) | Numeric (LKR) | Per vehicle |
| Priority ranking | Drag-to-rank | Range / Payload / Cost / Charging speed |

### 7.2 Scoring Matrix Logic (FR-D-02 to FR-D-05)

#### Scoring Dimensions

Each BYD model is scored against 5 dimensions (0–100 each):

| Dimension | Scoring Method |
|---|---|
| Range Adequacy | `min(100, (vehicle_range / daily_distance × 1.2) × 100)` — scores 100 if range is 20%+ above daily need |
| Payload Match | `min(100, (vehicle_payload / required_payload) × 100)` — scores 100 at exact match or above |
| Budget Fit | `100 - max(0, (vehicle_price - budget) / budget × 100)` — penalised if over budget |
| Charging Compatibility | 100 if charging scenario matches; 50 if partial; 0 if incompatible |
| Use Case Alignment | Lookup table: use case × vehicle type → 0 / 50 / 100 |

#### Weighted Score

```python
priority_weights = {
    "range":    user_ranking.range_weight,      # 0.0–1.0, sum = 1.0
    "payload":  user_ranking.payload_weight,
    "cost":     user_ranking.cost_weight,
    "charging": user_ranking.charging_weight,
}

# Use case alignment is always weighted at 30% (non-negotiable baseline)
USE_CASE_WEIGHT = 0.30
VARIABLE_WEIGHT = 0.70   # distributed across user priorities

match_score = (
    USE_CASE_WEIGHT × use_case_score
    + VARIABLE_WEIGHT × (
        priority_weights["range"]    × range_score
      + priority_weights["payload"]  × payload_score
      + priority_weights["cost"]     × budget_score
      + priority_weights["charging"] × charging_score
    )
)
```

#### Threshold Filtering

```python
MIN_MATCH_SCORE = 70  # configurable in admin panel

recommendations = [
    vehicle for vehicle in scored_vehicles
    if vehicle.match_score >= MIN_MATCH_SCORE
]
recommendations.sort(key=lambda v: v.match_score, reverse=True)
```

#### "Why This Fits" Explanation Generation

For each recommended vehicle, generate a short explanation string based on its strongest scoring dimensions:

```python
# Example logic (deterministic, not AI-generated)
reasons = []
if range_score >= 90:
    reasons.append(f"Range of {vehicle.real_world_range_km} km comfortably covers your {daily_distance} km daily need.")
if payload_score >= 90:
    reasons.append(f"Payload capacity of {vehicle.payload_kg} kg matches your {required_payload} kg requirement.")
if budget_score >= 85:
    reasons.append(f"Purchase price is within your budget of LKR {budget:,.0f}.")
if use_case_score == 100:
    reasons.append(f"Specifically designed for {use_case} applications.")

explanation = " ".join(reasons)
```

### 7.3 Output Display

- **Ranked recommendation cards** — top 3 models, each card showing: model image, match score badge, key specs table, "Why this fits" text, Financing Summary, **Enquire with JKH** CTA button
- **Score breakdown mini-chart** — small Recharts RadarChart showing the 5 dimension scores
- **CTA triggers lead creation** — calls `POST /api/v1/leads` and routes to assigned JKH sales rep

---

## 8. Platform-Wide Features

### 8.1 Authentication & Registration (FR-P-01)

**Registration flow:**
1. User signs in through Asgardio SSO.
2. Backend verifies the Asgardio token and syncs the user profile into the local database.
3. Backend stores the Asgardio `sub` as `asgardio_user_id`, along with the role claim and profile details.
4. Users default to `corporate_client` unless Asgardio issues a different role.
5. The frontend stores the Asgardio token in session storage for API requests.

**Authentication and MFA:** handled by Asgardio. The platform does not implement a separate local login, email verification, or TOTP flow.

### 8.2 Session Management (FR-P-02)

- Each module has a **Save Session** button that calls `POST /api/v1/sessions`
- Saves full `input_snapshot` + `output_snapshot` + `data_versions` JSON to `saved_sessions` table
- Dashboard shows all saved sessions grouped by module with last-updated timestamp
- Sessions are user-scoped; sales reps can view assigned client sessions

### 8.3 Audit Trail (FR-P-03)

Every report generation event writes to `audit_logs` with:
- `user_id`, `action = "report_generated"`, `entity_id` = report UUID
- `input_snapshot`: full copy of inputs used
- `data_versions`: version IDs of tariff table, emission factor, diesel price used

This ensures any report can be reproduced or challenged by referencing the exact input + data version.

### 8.4 Lead Routing (FR-P-06)

When a user clicks **Enquire with JKH** in the Matchmaker:
1. `POST /api/v1/leads` creates a `leads` record
2. Backend first looks up `user.assigned_rep_id`
3. If the client already has a rep, the lead is routed there immediately
4. If the client has no assigned rep, the backend assigns the lead using round-robin rotation across active JKH sales representatives
5. Sends email notification to the assigned JKH sales rep (via SMTP / SendGrid)
6. Admin can reassign leads from the admin panel

---

## 9. Non-Functional Requirements — Implementation Strategy

### 9.1 Performance (NFR-01 to NFR-03)

| Requirement | Implementation |
|---|---|
| Module calculations < 3 seconds | All calculations are pure Python math (no DB calls in hot path). Reference data pre-loaded into app memory at startup from DB. Elevation API results cached in Redis. |
| PDF generation < 15 seconds | ReportLab (server-side) generates PDFs; upload to Google Drive is performed asynchronously after generation. Client polls for completion. |
| 100 concurrent sessions | FastAPI with multiple Uvicorn workers behind Gunicorn. Stateless API (JWT auth). Load balanced across 2+ instances. Redis handles shared cache. |

### 9.2 Security (NFR-04 to NFR-08)

| Requirement | Implementation |
|---|---|
| HTTPS/TLS 1.2+ | Enforced at edge/load-balancer level (CDN or reverse proxy). HSTS header set. |
| bcrypt password hashing | `passlib[bcrypt]` Python library, cost factor 12. |
| RBAC | FastAPI dependency `get_current_user` checks role on every protected endpoint. Three roles: `corporate_client`, `sales_rep`, `admin`. Role claims are synced from Asgardio. |
| Admin MFA | Managed by Asgardio. The platform only consumes the authenticated admin session and role claim. |
| Data isolation | All DB queries filter by `user_id`. ORM-level enforcement. No raw SQL with user-controlled input. |

### 9.3 Reliability & Availability (NFR-09 to NFR-10)

| Requirement | Implementation |
|---|---|
| 99.5% uptime business hours | Multi-AZ RDS. ECS auto-scaling for API. ALB health checks. CloudWatch alerts. |
| External API fallback | `GoogleMapsRouteService` and `ExchangeRateService` each maintain a `last_successful_value` in Redis. If API call fails/times out (5s timeout), fall back to cached value. Display yellow banner: "Using cached [data type] from [date]. Live data currently unavailable." |

### 9.4 Maintainability (NFR-11 to NFR-12)

All dynamic reference data is editable through the admin panel UI without code changes:
- Tariff tables: add new revision row, mark as current (`is_current = true`), previous row preserved for historical reproducibility
- Vehicle database: add new BYD model via form; activating a model (`is_active = true`) makes it immediately available to users
- Emission factors: versioned, never overwritten — new row per update
- Diesel price, VCM price, exchange rate: updated in `reference_data_config`, change logged to `reference_data_versions`

### 9.5 Usability (NFR-13 to NFR-15)

| Requirement | Implementation |
|---|---|
| 768px+ responsive | Tailwind CSS responsive breakpoints. Module layouts shift from side-by-side (desktop) to stacked (tablet). Tested at 768px, 1024px, 1440px. |
| LKR formatting | Global `formatLKR(value)` utility: `Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' })` |
| Jargon tooltips | Central `GLOSSARY` object in `src/utils/glossary.ts`. All technical terms (SoC, NPV, IRR, kWh, kVA, WLTP, etc.) render a `<TooltipIcon term="SoC" />` component that looks up the glossary. |

### 9.6 Compliance (NFR-16 to NFR-17)

| Requirement | Implementation |
|---|---|
| PDF disclaimer | Legal disclaimer text stored as a config constant, appended to every generated PDF footer. Admin-editable from admin panel (plain text field). |
| Data protection | No PII stored beyond user registration fields. Financial input data scoped strictly to the owning user account. Audit logs retained 3 years, PDFs retained 2 years, enforced by S3 lifecycle policies and DB cron job. |

---

## 10. External Integrations

### 10.1 Google Maps Platform

```python
class GoogleMapsRouteService:
    CACHE_TTL = 60 * 60 * 24 * 30  # 30 days

    async def get_route_profile(self, start: str, end: str) -> RouteProfile:
        cache_key = f"route:{start}:{end}"

        # Check Redis cache first
        cached = await redis.get(cache_key)
        if cached:
            return RouteProfile.parse_raw(cached)

        try:
            # Call Google Maps Routes/Directions + Elevation APIs
            result = await google_maps_client.get_route_profile(
                origin=start,
                destination=end,
                timeout=5.0,
            )
            route_data = RouteProfile(**result)
            await redis.set(cache_key, route_data.json(), ex=self.CACHE_TTL)
            return route_data

        except (HTTPError, TimeoutError):
            # Fall back to the most recent cached route profile or a flat-terrain assumption
            return RouteProfile(distance_km=0, gain_m=0, loss_m=0, is_cached=False, is_fallback=True)
```

### 10.2 Exchange Rate API

```python
class ExchangeRateService:
    CACHE_TTL = 60 * 60 * 24 * 7  # 7 days

    async def get_usd_lkr(self) -> Decimal:
        cache_key = "exchange_rate:usd_lkr"
        cached = await redis.get(cache_key)
        if cached:
            return Decimal(cached)

        try:
            result = await http_client.get(
                "https://api.exchangerate-api.com/v4/latest/USD",
                timeout=5.0
            )
            rate = Decimal(str(result.json()["rates"]["LKR"]))
            await redis.set(cache_key, str(rate), ex=self.CACHE_TTL)
            # Persist to reference_data_config as latest known value
            await db.execute("UPDATE reference_data_config SET usd_lkr_rate = $1", rate)
            return rate

        except Exception:
            # Fall back to DB value
            row = await db.fetchone("SELECT usd_lkr_rate FROM reference_data_config LIMIT 1")
            return row.usd_lkr_rate
```

---

## 11. Admin Panel

The admin panel is a separate set of protected routes (`/admin/*`) accessible only to users with `role = admin` from Asgardio, enforced both at the API level (RBAC middleware) and the frontend router level.

### 11.1 Admin Sections

| Section | Functionality |
|---|---|
| **Vehicle Database** | List, add, edit, deactivate BYD models. Form fields map directly to `byd_vehicles` table. |
| **Tariff Tables** | Add new PUCSL tariff revision. View tariff history. Mark a revision as current. |
| **Emission Factors** | Add new emission factor entry (diesel or grid). View version history. |
| **Financing Partners** | Add / edit financing partners and their rates. |
| **Charger Specifications** | Add / edit charger types and costs. |
| **Reference Config** | Edit diesel price, VCM price, exchange rate, minimum match score threshold, SoC buffer, discount rate. All changes logged to `reference_data_versions`. |
| **Lead Management** | View all leads, reassign to different sales reps, update status. |
| **Audit Logs** | Read-only table view of all audit log entries. Filterable by user, action, date range. |

### 11.1.1 Lead Assignment Rule

- New leads use the client's assigned rep when one exists
- If the client has no assigned rep, the backend selects the next sales rep in round-robin order from the database
- Admin can still reassign any lead after creation

### 11.2 Admin Access Control

- Admin routes require `role = admin` + valid Asgardio-authenticated session claim in JWT
- Every admin write action is logged to `audit_logs` with `action = "admin_update"`, `entity_type` = table name, `entity_id` = record ID, `previous_value` + `new_value` in JSONB

---

## 12. PDF Report Generation

### Tool Rationale

- **Asgardio (OIDC)**: Enterprise-ready identity provider simplifies SSO, RBAC and MFA without building an internal auth system.
- **Redis**: In-memory caching for external API results and session data to meet performance NFRs and reduce upstream load.
- **Alembic**: Database migration tool to manage schema evolution across environments with repeatable, versioned migrations.
- **Google Drive**: Chosen for initial deployments as a zero-infrastructure storage backend for generated PDFs — easy shareable links, minimal ops and low friction for POC/early users. Optional S3-compatible storage remains a valid alternative for mature deployments.
- **ReportLab**: Pure-Python PDF generation library that avoids system dependencies (Cairo/Pango). Reliable across Windows/macOS/Linux and CI environments.
- **asyncpg**: Async Postgres driver providing improved concurrency and compatibility with SQLAlchemy's asyncio engine.


### 12.1 Tech Stack

- **Backend:** ReportLab (Python) generates PDF bytes from template/text (no system GTK/Cairo dependencies)
- **Storage:** PDF bytes uploaded to Google Drive (or optional object store); `generated_reports.file_id` updated
- **Delivery:** Frontend receives a Google Drive download link (or optional presigned URL from object store)

### 12.2 ESG Report Structure

```
Page 1: Cover
    ├── JKH logo (top left) + Client logo (top right, if uploaded)
    ├── Report title: "Fleet Electrification ESG Impact Report"
    ├── Client name, sector, date generated
    └── Tagline

Page 2: Executive Summary
    ├── Fleet profile (size, vehicle type, daily km)
    └── Key headline numbers (annual CO₂e saved, trees equivalent)

Page 3: Emissions Comparison
    ├── Bar chart: Current Diesel vs BYD EV annual emissions
    └── Breakdown table with data source references

Page 4: Carbon Value & SDG Alignment
    ├── Indicative carbon credit value table
    ├── SDG badge grid (SDG 7, 11, 13)
    └── Disclaimer on VCM indicative nature

Page 5: Data Sources & Legal Disclaimer
    ├── Version stamps of all reference data used
    ├── Date of generation
    └── Full legal disclaimer text
```

### 12.3 Generation Flow

```
1. Frontend: user clicks "Generate PDF Report"
2. POST /api/v1/reports/esg  { session_id }
3. Backend:
   a. Fetch session inputs + computed outputs from saved_sessions
   b. Fetch current data versions (tariff, emission factor, exchange rate)
   c. Render Jinja2 HTML template with all data
    d. ReportLab: generate PDF bytes from Jinja2-rendered HTML or structured report content
    e. Upload PDF to Google Drive: file created under configured folder (store `file_id`)
    f. Insert row in `generated_reports` with `file_id`
    g. Write `audit_log` entry
    h. Return { report_id, download_url (Google Drive link) }
4. Frontend: opens download URL in new tab
5. Report appears in user's "My Reports" dashboard
```

---

*End of Implementation Plan*

> **Note:** All financial projections produced by the Volt-Plan platform are estimates based on user-supplied inputs and published reference data. They do not constitute financial, legal, or engineering advice. JKH and its affiliates accept no liability for decisions made on the basis of these projections.