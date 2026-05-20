# Volt-Plan Setup & Operations Guide

This guide covers local installation, Asgardio setup, and day-to-day DB monitoring.

## 1) Prerequisites

- Docker + Docker Compose
- Node.js 18+
- Python 3.12+
- `pip` and `npm`

## 2) Environment Configuration

### Backend (`backend/.env`)

Required keys:

- `DATABASE_URL`
- `REDIS_URL`
- `SECRET_KEY`
- `ASGARDIO_CLIENT_ID`
- `ASGARDIO_BASE_URL`
- `CORS_ORIGINS`

Optional but recommended:

- `SENDGRID_API_KEY`
- `FROM_EMAIL`
- `GOOGLE_API_TOKEN`    # JSON credentials/token used by Google Drive integration (see setup script)
- `GOOGLE_DRIVE_FOLDER_ID`  # Optional: folder ID to upload generated reports into

`ASGARDIO_JWKS_URL` is auto-derived as:

`{ASGARDIO_BASE_URL}/oauth2/jwks`

### Frontend (`frontend/.env`)

- `VITE_ASGARDIO_CLIENT_ID`
- `VITE_ASGARDIO_BASE_URL`
- `VITE_API_BASE_URL` (example: `http://localhost:8000/api/v1`)
- `GOOGLE_MAPS_API_KEY` (required for simulator map-based location and distance detection)

### Google Maps API Key Setup (Route Simulator)

1. Open Google Cloud Console and create/select a project.
2. Enable billing for that project.
3. Enable these APIs:
   - Maps JavaScript API
   - Places API
   - Directions API
4. Go to APIs & Services > Credentials and create an API key.
5. Restrict the key:
   - Application restrictions: HTTP referrers
   - Add local referrer: `http://localhost:5173/*`
   - API restrictions: limit to the APIs listed above
6. Add to `frontend/.env`:

```env
GOOGLE_MAPS_API_KEY=your_api_key_here
```

7. Restart frontend dev server:

```zsh
cd frontend
npm run dev
```

## 3) Asgardio Setup

1. In Asgardio Console, create an **OIDC/Web App** for Volt-Plan frontend.
4. Use Asgardio as the signup and identity source for all users; the platform does not create local accounts.
5. Configure **Allowed Callback URLs**:
   - `http://localhost:5173/callback`
6. Configure **Allowed Logout URLs**:
   - `http://localhost:5173/`
7. Copy the app **Client ID** into:
   - `frontend/.env` as `VITE_ASGARDIO_CLIENT_ID`
   - `backend/.env` as `ASGARDIO_CLIENT_ID`
8. Set tenant base URL (example):
   - `https://api.asgardeo.io/t/<tenant>`
   - Add to both frontend/backend env files.
9. Manage MFA/2FA for admin users in Asgardio organization flows.

## 4) Install & Run

Use the root `Makefile` targets.

```zsh
make install
make up
```

Or run services directly:

```zsh
make backend-dev
make frontend-dev
```

## 5) DB Monitoring & Diagnostics

### Quick health checks

```zsh
make db-status
make db-size
make db-connections
```

### Logs and SQL shell

```zsh
make db-logs
make db-shell
```

Inside `psql`, useful checks:

```sql
\dt
SELECT now();
SELECT count(*) FROM users;
SELECT count(*) FROM generated_reports;
```

## 6) Common Validation Steps

```zsh
make lint-frontend
make build-frontend
make test-backend
```

## 7) Troubleshooting

- `401 Unauthorized` on API calls:
  - verify Asgardio client ID/base URL values in both env files
  - verify callback URL exactly matches frontend route
- `422 Unprocessable Entity`:
  - ensure frontend sends module payloads in backend schema shape
  - confirm `reference` endpoints return active vehicle/charger/financing records
- Missing reference data:
   - seed/create records from Admin UI before running module calculations
   - user accounts and roles come from Asgardio; ensure the Asgardio claim reflects the intended role
