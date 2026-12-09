# Volt-Plan

**Volt-Plan** is a B2B decision-support web platform built for John Keells Holdings (JKH — John Keells CG Auto) to help corporate clients and sales teams evaluate the financial, operational, and environmental viability of transitioning commercial diesel fleets to BYD electric vehicles (`BEV`, `PHEV`, `HEV`).

---

## Key Features & Modules

- **Module A — TCO Engine (`/modules/tco`)**
  Compares multi-year Total Cost of Ownership between existing diesel fleets and BYD EV fleets, calculating break-even months, Net Present Value (NPV), Internal Rate of Return (IRR), monthly savings, financing options, and charger capex.
- **Module B — Operational Feasibility Simulator (`/modules/simulator`)**
  Simulates route-level State-of-Charge (SoC) feasibility using route distance, payload, passenger count, trip frequency, and elevation data (with Google Maps Platform integration), and determines depot charger and kVA upgrade requirements.
- **Module C — ESG Reporter (`/modules/esg`)**
  Quantifies $\text{CO}_2$ emission reductions and generates branded PDF sustainability reports (via ReportLab) with optional Google Drive storage and download links.
- **Module D — Fleet Matchmaker (`/modules/matchmaker`)**
  Recommends best-fit BYD vehicle models from a fleet's operational profile and routes client inquiries to sales representatives (`/sales-rep/leads`).
- **Admin Console & Reference Data (`/admin/*`)**
  Manage BYD vehicles (including toggling availability by `vehicle_category`), CEB/utility tariff tables, emission factors, financing partners, charger specifications, module calibration/adjustment factors, reference data sync, audit logs, and user data subject requests.
- **Authentication & Data Protection**
  OIDC authentication via Asgardeo (JWKS JWT verification on the backend), role-based access (`client`, `sales_rep`, `admin`), data access audit logs, and queued user data export/deletion workflows (`/account/settings`).

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Radix UI, Zustand, Recharts, TanStack Table, React Hook Form + Zod, `@asgardeo/auth-react` |
| **Backend** | Python 3.12, FastAPI, SQLAlchemy (async) + `asyncpg`, Alembic, Pydantic Settings, ReportLab, Google Drive API, SendGrid |
| **Data & Cache** | PostgreSQL 16, Redis 7 |
| **Tooling** | Docker, Docker Compose, GNU Make, ESLint, Pytest, Ruff |

---

## Project Structure

```text
volt-plan/
├── backend/
│   ├── alembic/                # Alembic config & database migrations
│   ├── app/
│   │   ├── api/v1/             # FastAPI routers (auth, tco, simulator, esg, matchmaker, reports, reference, admin, dashboard, account)
│   │   ├── core/               # Settings, security (Asgardeo JWKS), dependencies
│   │   ├── db/                 # Async SQLAlchemy engine & base
│   │   ├── models/             # ORM models
│   │   ├── schemas/            # Pydantic schemas
│   │   ├── scripts/            # DB utilities, Google Drive token helper, reference data fetcher
│   │   ├── seeds/              # Initial database seed scripts
│   │   ├── services/           # Business logic, PDF generation, Drive/Email/Elevation/FX services
│   │   ├── templates/          # Report/email templates
│   │   └── main.py             # FastAPI application entrypoint & background loops
│   ├── Dockerfile
│   ├── pyproject.toml
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/                # Typed API client & endpoint wrappers
│   │   ├── components/         # Shared UI & layout components
│   │   ├── modules/            # Core modules (tco, simulator, esg, matchmaker)
│   │   ├── pages/              # Dashboard, reports, profile, settings, sales-rep, and admin pages
│   │   └── App.tsx             # Route definitions & role-protected routes
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.ts
├── docs/                       # Detailed setup, architecture, SRS, and admin guides
├── docker-compose.yml          # Frontend, backend, PostgreSQL, and Redis services
├── Makefile                    # Common install, dev, DB, migration, lint, and test commands
└── setup-drive.sh              # Interactive Google Drive OAuth token setup helper
```

---

## Prerequisites

- **Docker** & **Docker Compose**
- **Node.js 18+** and `npm`
- **Python 3.12+** and `pip`
- An **Asgardeo** OIDC Single Page Application (SPA) configured for authentication (see [docs/ASGARDIO_SETUP.md](docs/ASGARDIO_SETUP.md))

---

## Environment Configuration

### Backend (`backend/.env`)

Create `backend/.env` with the required configuration (see `backend/app/core/config.py` and [docs/README_SETUP.md](docs/README_SETUP.md)):

```env
DATABASE_URL=postgresql+asyncpg://voltplan:voltplan@db:5432/voltplan
REDIS_URL=redis://redis:6379/0
SECRET_KEY=your_secret_key
ASGARDIO_CLIENT_ID=your_asgardeo_client_id
ASGARDIO_BASE_URL=https://api.asgardeo.io/t/<your-tenant>
CORS_ORIGINS=["http://localhost:5173"]
FRONTEND_APP_URL=http://localhost:5173

# Optional integrations
SENDGRID_API_KEY=
FROM_EMAIL=
GOOGLE_API_TOKEN=
GOOGLE_DRIVE_FOLDER_ID=
ELEVATION_API_URL=
EXCHANGE_RATE_API_URL=
EXCHANGE_RATE_API_KEY=
```

> `ASGARDIO_JWKS_URL` is automatically derived as `{ASGARDIO_BASE_URL}/oauth2/jwks` if not explicitly set.

### Frontend (`frontend/.env`)

Create `frontend/.env`:

```env
VITE_ASGARDIO_CLIENT_ID=your_asgardeo_client_id
VITE_ASGARDIO_BASE_URL=https://api.asgardeo.io/t/<your-tenant>
VITE_API_BASE_URL=http://localhost:8000/api/v1
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

> Note: `frontend/vite.config.ts` exposes both `VITE_` and `GOOGLE_MAPS_` environment prefixes. `GOOGLE_MAPS_API_KEY` requires the Maps JavaScript API, Places API, and Directions API enabled in Google Cloud Console for the Route Simulator.

---

## Getting Started

### 1. Run with Docker Compose (Recommended)

Start all services (`frontend`, `backend`, `db`, `redis`):

```bash
make up
```

This builds the containers, runs `alembic upgrade head` in the backend container, and exposes:

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:8000`
- **OpenAPI / Swagger Docs:** `http://localhost:8000/docs`
- **Health Check:** `http://localhost:8000/health`

Seed the database with initial reference data:

```bash
make seed
```

Stop or tail logs when needed:

```bash
make logs
make down
```

### 2. Run Services Locally (Without Docker for App Code)

Install dependencies:

```bash
make install
```

Ensure PostgreSQL and Redis are running (for example via `docker compose up -d db redis` with `DATABASE_URL` and `REDIS_URL` pointing to `localhost`), then start the dev servers:

```bash
make backend-dev
make frontend-dev
```

---

## Common Commands (`Makefile`)

Run `make help` to see all available targets:

| Command | Description |
| --- | --- |
| `make install` | Install both backend (`pip`) and frontend (`npm`) dependencies |
| `make up` / `make down` / `make restart` | Start, stop, or rebuild & restart the Docker Compose stack |
| `make backend-dev` / `make frontend-dev` | Run FastAPI (`uvicorn --reload`) or Vite dev server locally |
| `make migrate` | Apply pending Alembic migrations inside the backend container |
| `make migrate-make MSG="..."` | Generate a new Alembic autogenerated revision |
| `make migrate-downgrade` / `make migrate-status` | Roll back one migration or inspect current migration state |
| `make seed` | Seed initial reference data (`app.seeds.run_seed`) |
| `make db-clear` | Truncate all application tables (excluding `alembic_version`) |
| `make db-status` / `make db-shell` / `make db-logs` | Inspect PostgreSQL readiness, open `psql`, or tail DB logs |
| `make drive-setup` | Interactive helper (`./setup-drive.sh`) to generate `GOOGLE_API_TOKEN` |
| `make test-backend` | Run backend tests (`pytest`) |
| `make lint-frontend` | Run ESLint on `frontend/src` |
| `make build-frontend` | Type-check (`tsc`) and build the frontend bundle (`vite build`) |

---

## Additional Documentation

Detailed guides and specifications are available in `docs/`:

- [Setup & Operations Guide](docs/README_SETUP.md)
- [Software Requirements Specification (SRS)](docs/SRS.md)
- [Admin Panel Configuration Guide](docs/ADMIN_GUIDE.md)
- [Asgardeo Authentication Setup](docs/ASGARDIO_SETUP.md)
- [Google Drive Setup](docs/GOOGLE_DRIVE_SETUP.md)
- [Redis Setup Guide](docs/REDIS_SETUP.md)
- [Alembic Migrations Setup](docs/ALEMBIC_SETUP.md)
- [Testing & Deployment Guide](docs/TESTING_GUIDE.md)
