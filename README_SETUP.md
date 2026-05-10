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

- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `S3_BUCKET_NAME`
- `SENDGRID_API_KEY`
- `FROM_EMAIL`

`ASGARDIO_JWKS_URL` is auto-derived as:

`{ASGARDIO_BASE_URL}/oauth2/jwks`

### Frontend (`frontend/.env`)

- `VITE_ASGARDIO_CLIENT_ID`
- `VITE_ASGARDIO_BASE_URL`
- `VITE_API_BASE_URL` (example: `http://localhost:8000/api/v1`)

## 3) Asgardio Setup

1. In Asgardio Console, create an **OIDC/Web App** for Volt-Plan frontend.
2. Configure **Allowed Callback URLs**:
   - `http://localhost:5173/callback`
3. Configure **Allowed Logout URLs**:
   - `http://localhost:5173/`
4. Copy the app **Client ID** into:
   - `frontend/.env` as `VITE_ASGARDIO_CLIENT_ID`
   - `backend/.env` as `ASGARDIO_CLIENT_ID`
5. Set tenant base URL (example):
   - `https://api.asgardeo.io/t/<tenant>`
   - Add to both frontend/backend env files.
6. Enable MFA/2FA for admin users in Asgardio organization flows.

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
