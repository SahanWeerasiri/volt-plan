# Volt-Plan Gap Analysis (Docs vs Implementation)

This report compares the requirements in `docs/SRS.md` and `docs/IMPLEMENTATION_PLAN.md` against the current frontend and backend implementations. It highlights functional gaps, mismatches, and security shortcomings with file references.

## 1) Critical Functional Gaps (Backend)

- ~~**ESG PDF generation not implemented**: `app/services/pdf_service.py` is a stub (`render_esg_report` is `pass`). SRS FR‑C‑06/07/08 and Implementation Plan §12 require branded PDF generation and storage with data version stamps.~~
- ~~**Report storage & download is placeholder**: `app/api/v1/reports.py` returns a static `https://example.com/{s3_key}` and there is no `s3_service` integration (stubbed at `app/services/s3_service.py`). This breaks FR‑C‑08 and external interface requirements for S3 signed URLs.~~
- **Elevation API + caching not implemented**: `app/services/elevation_service.py` is stubbed. SRS FR‑B‑02 and NFR‑10 require API lookup and cached fallback.
- **Exchange rate API + caching not implemented**: `app/services/exchange_rate_service.py` is stubbed. SRS FR‑C‑05 and NFR‑10 require rate lookup and fallback.
- ~~**Admin CRUD is read-only**: `app/api/v1/admin.py` provides only list endpoints. SRS FR‑P‑04/NFR‑11 require full CRUD for vehicles, tariffs, emission factors, financing partners, chargers, reference config.~~
- **Lead routing to assigned rep missing**: `app/api/v1/matchmaker.py` creates leads but does not notify or route via webhook/email. SRS FR‑P‑06 requires handoff (email/webhook).
- ~~**Audit log writing missing**: `app/services/audit_service.py` is stubbed and no endpoints call it. SRS FR‑P‑03 requires audit trails for generated reports and version stamps.~~
- **Saved session output/data versioning incomplete**: although `saved_sessions` exists, there is no systematic version stamping of tariff/emission data used in outputs (SRS FR‑P‑03, Data Requirements 7.1/7.2).
- ~~**No reference-data version history writes**: `reference_data_versions` table exists but no code writes to it on admin updates (SRS 7.2).~~
- **Simulator depot planner endpoint returns 501**: `/simulator/depot-planner` is not implemented (SRS FR‑B‑06 to FR‑B‑10).
- ~~**ESG report creation doesn’t generate PDFs**: `app/api/v1/esg.py` inserts a `GeneratedReport` record but never renders PDF, stores it, or stamps data versions (FR‑C‑06–08).~~

## 2) Critical Functional Gaps (Frontend)

- ~~**Frontend uses mock API everywhere**: API modules (`frontend/src/api/*.ts`) call `mockApi` and `api/client.ts` is empty. No real REST integration with FastAPI. This blocks all production workflows.~~
- **Auth flow is mock-only**: `frontend/src/api/auth.ts` uses `mockApi`; verification does not consume token query param. This conflicts with FR‑P‑01 and expected email verification logic.
- ~~**Admin screens are placeholders**: Many admin pages (e.g., `frontend/src/pages/admin/UserManagementPage.tsx`) are empty stubs. CRUD operations required by FR‑P‑04/NFR‑11 are not available.~~
- **Reports download not wired**: `frontend/src/api/reports.ts` uses mock data; download button in `ReportsPage.tsx` has no handler. This conflicts with FR‑C‑08.
- **Session save/history not wired**: Store logic (`tcoStore`, `esgStore`, `matchmakerStore`) has no calls to backend session endpoints or history views, despite FR‑P‑02.
- **Role-based admin gating is incomplete**: `ProtectedRoute` only checks `user.role` from local state; there is no server‑side enforcement in frontend nor 2FA session claim handling (NFR‑07).

## 3) Security & Compliance Gaps

- **No 2FA for admin**: SRS NFR‑07 requires 2FA for admin panel. Backend has no 2FA flow or TOTP verification; frontend admin pages are stubbed.
- **Email verification is insecure**: `app/api/v1/auth.py` verifies email via `GET /verify-email?email=...` without a signed token. This allows arbitrary verification and violates FR‑P‑01.
- **Refresh token handling incomplete**: `create_refresh_token` exists but there is no refresh endpoint or rotation strategy. Frontend client has no token refresh logic.
- **No rate limiting / brute force protection**: No throttling for auth endpoints; no lockout or delay policies (not specified explicitly in SRS but expected for auth security).
- **RBAC only enforced for admin**: `require_admin` and `require_sales_rep_or_admin` exist, but many module endpoints only require `get_current_user`. Roles for sales rep vs client aren’t consistently enforced across modules (SRS 3.2).
- **CORS config may be unsafe by default**: `CORS_ORIGINS` defaults to an empty list, but no guard exists to prevent `*` being used in production. No environment-based hardening is shown.
- **Secrets handling not enforced**: `SECRET_KEY` and credentials are read from `.env`, but no validation for minimum length or absence in production.
- **No audit trail creation**: SRS FR‑P‑03 requires audit logs for reports and admin updates; `audit_service.py` is stubbed and unused.
- ~~**Report integrity & data versioning**: report generation lacks version stamps and signed URLs. This impacts compliance requirements (SRS FR‑C‑07, 7.2).~~

## 4) Requirements Mismatches / Partial Coverage

- **External integrations are stubbed**: elevation, exchange rate, email, S3 are unimplemented (SRS §6, NFR‑10).
- **PDF disclaimer + branding**: `app/templates/esg_report.html` exists but not rendered; disclaimer requirement (NFR‑16) is not enforced at runtime.
- **Cache layer missing**: Redis cache for elevation/exchange rate and response caching in Implementation Plan §1.1 is not implemented.
- **Data retention rules not enforced**: No scheduled cleanup, retention checks, or report lifecycle controls in backend (SRS 7.2).
- **Data updates in admin panel**: Requirement for last updated timestamps on UI (FR‑P‑05) exists in mock UI, but not tied to actual backend data freshness.

## 5) Calculation Logic Alignment Notes

- **TCO formulas mostly implemented**, but outputs currently omit full 5/10-year table shape required by FR‑A‑10 if frontend expects both horizons simultaneously.
- **Simulator energy adjustment factors** are implemented, but elevation API lookup and cached fallback (FR‑B‑02, NFR‑10) are not wired.
- **ESG conversion factors** are implemented but depend on reference data that lacks admin update flow and version stamps.

## 6) Recommended Next Actions (Prioritized)

1. Implement PDF generation, S3 upload, and signed URL download (`pdf_service.py`, `s3_service.py`, `reports.py`, `esg.py`).
2. Implement admin CRUD endpoints + frontend UI wiring for dynamic reference data.
3. Replace mock API with real REST client and integrate session save/history flows.
4. Implement secure email verification with signed tokens + refresh token endpoint.
5. Add elevation and exchange rate integrations with Redis caching + fallback.
6. Add audit logging and reference data version stamping for every admin update and report generation.
7. Add 2FA for admin roles (TOTP) and enforce it in backend + frontend.

---

If you want, I can convert this into a tracked action plan with specific tickets and acceptance criteria.