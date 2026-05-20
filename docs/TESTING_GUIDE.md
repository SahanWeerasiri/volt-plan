# Volt-Plan Testing & Deployment Guide

## System Status: ✅ READY FOR TESTING

All major features have been implemented and integrated. This guide provides step-by-step instructions to validate the complete system.

---

## Prerequisites

### Environment Setup
```bash
# Backend Python environment
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Frontend dependencies (if not already installed)
cd ../frontend
npm install
```

### Asgardeo Configuration
1. Create an Asgardeo organization account (if not already done)
2. Register a Single Page Application (SPA) with:
   - **Name**: Volt-Plan
   - **Allowed Origins**: `http://localhost:5173`
   - **Redirect URI**: `http://localhost:5173/`
   - **Post Logout Redirect URI**: `http://localhost:5173/`
3. Copy the **Client ID** from application settings
4. Update `.env` file in frontend root with:
   ```
   VITE_ASGARDEO_CLIENT_ID=your_client_id
   VITE_ASGARDEO_BASE_URL=https://api.asgardeo.io/t/your_org_name
   ```

---

## Starting the System

### Option 1: Docker Compose (Recommended)
```bash
cd /Users/sahanwe/Desktop/volt/volt-plan
docker compose up --build
```

**Services started:**
- PostgreSQL 16 on `localhost:5432`
- Redis 7.4 on `localhost:6379`
- FastAPI backend on `localhost:8000`
- Seed user auto-created: `admin@portal.com`

### Option 2: Local Development
**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Expected:**
- Backend: "Application startup complete" in logs
- Frontend: Vite dev server running on `http://localhost:5173`

---

## Component Status Checklist

### ✅ Backend (All Completed)
- [x] Asgardeo JWT token verification with JWKS caching
- [x] Auto-schema creation on startup
- [x] TCO calculation endpoint (`/api/v1/tco/calculate`)
- [x] TCO session persistence (`/api/v1/tco/sessions`)
- [x] Simulator route planning (`/api/v1/simulator/route`)
- [x] Simulator depot planner (`/api/v1/simulator/depot-planner`)
- [x] Simulator session persistence (`/api/v1/simulator/sessions`)
- [x] ESG carbon calculations (`/api/v1/esg/calculate`)
- [x] ESG report generation (`/api/v1/esg/generate-report`)
- [x] ESG session persistence (`/api/v1/esg/sessions`)
- [x] Vehicle matching (`/api/v1/matchmaker/recommend`)
- [x] Lead creation & routing (`/api/v1/matchmaker/leads`)
- [x] Report listing (`/api/v1/reports`)
- [x] Report URL generation (`/api/v1/reports/{id}/url`)
- [x] Elevation service (Open-Elevation API + fallback)
- [x] Exchange rate service (exchangerate-api.com + 7-day cache)
- [x] User sync endpoint (`/api/v1/auth/sync-user`)
- [x] Audit logging on sensitive operations
- [x] Email notifications (stub ready for SendGrid)

### ✅ Frontend (All Completed)
- [x] Asgardeo OAuth2 login/logout
- [x] Session token storage & refresh
- [x] Dashboard with session & report aggregation
- [x] TCO calculation module with save/load
- [x] Simulator module with save/load
- [x] ESG module with save/load
- [x] Matchmaker module for vehicle recommendations
- [x] Reports page with download functionality
- [x] Admin panel (configuration management & audit logs)
- [x] All mock APIs replaced with real backend calls

---

## End-to-End Test Workflows

### Workflow 1: Login & Dashboard
**Objective:** Verify authentication and dashboard aggregation

1. Open `http://localhost:5173` in browser
2. Click **"Sign In"** button
3. Complete Asgardeo OAuth flow
4. Verify redirect to Dashboard with empty lists ("No sessions yet")
5. Verify three metric cards show: `Total Sessions: 0`, `Total Reports: 0`, `Status: Ready`

**Expected Result:** ✅ Dashboard loads with empty state, user authenticated

---

### Workflow 2: TCO Calculation & Session Save
**Objective:** Test calculation engine and session persistence

1. From Dashboard, click **"Start new analysis"** → TCO module
2. Fill in form:
   - **Vehicle**: Select any vehicle from dropdown
   - **Distance**: 1000 km
   - **Annual Distance**: 50000 km
   - **Fuel Cost**: 200 LKR
   - **Charger Available**: Yes
3. Click **"Calculate"**
4. Verify calculation results display (TCO, payback period, emissions savings)
5. Click **"Save Session"**
6. Enter session name: "Test TCO 1"
7. Click **"Save"**
8. Verify success notification

**Expected Result:** ✅ Calculation executes, session persists to backend

---

### Workflow 3: Dashboard Aggregation
**Objective:** Verify sessions appear in dashboard

1. Navigate back to **Dashboard**
2. Verify "Recent sessions" card shows your saved TCO session
3. Verify metric card shows `Total Sessions: 1`
4. Click on the session row to view details

**Expected Result:** ✅ Session appears in dashboard within 2 seconds

---

### Workflow 4: Simulator Workflow
**Objective:** Test route planning endpoint

1. From Dashboard, start new analysis → **Simulator**
2. Enter parameters:
   - **Vehicles**: Select vehicle
   - **Distance**: 500 km
   - **Charger Count**: 2
3. Click **"Analyze Route"**
4. Verify route feasibility verdict appears
5. Save session as "Test Route 1"
6. Navigate back to Dashboard
7. Verify session appears in dashboard

**Expected Result:** ✅ Route analysis executes, session saves and aggregates

---

### Workflow 5: ESG Module
**Objective:** Test carbon emissions calculations

1. From Dashboard, start new analysis → **ESG**
2. Select vehicle and enter distance
3. Click **"Calculate Emissions"**
4. Verify carbon savings display
5. Click **"Generate Report"**
6. Verify PDF generation (ReportLab-based; failures should be logged and retried)
7. Save session as "Test ESG 1"

**Expected Result:** ✅ ESG calculations execute, report generation attempted

---

### Workflow 6: Reports Page
**Objective:** Test report listing and downloads

1. Navigate to **Reports** page
2. Verify all generated reports from previous workflows appear in list
3. For any report, click **"Download"**
4. Verify browser download starts (Google Drive download link or fallback)
5. Check backend logs for audit trail entry

**Expected Result:** ✅ Reports list aggregates across modules, download URLs work

---

### Workflow 7: Matchmaker
**Objective:** Test vehicle recommendation engine

1. Navigate to **Matchmaker** module
2. Enter priority weights (Cost: 40%, Efficiency: 30%, Emissions: 30%)
3. Click **"Recommend Vehicles"**
4. Verify vehicle rankings appear sorted by priority
5. Select a vehicle and click **"Create Lead"**
6. Assign to sales rep if the lead workflow requires it
7. Verify lead created notification

**Expected Result:** ✅ Vehicles rank correctly, lead routes to rep

---

## Validation Checklist

### Backend Validation

```bash
# Terminal 1: Check backend is running
curl http://localhost:8000/health
# Expected: {"status":"ok"}

# Terminal 1: Verify API docs
# Open http://localhost:8000/docs in browser
# Expected: Swagger UI with all endpoints listed

# Terminal 2: Check database
docker compose exec db psql -U voltplan -d voltplan -c "SELECT count(*) FROM users;"
# Expected: synced users are listed

# Terminal 2: Check startup logs
docker compose logs backend | grep "Application startup complete"
# Expected: Startup message appears without errors
```

### Frontend Validation

```bash
# Open browser console (F12)
# Check for errors (should be empty)
# Verify network tab shows requests to /api/v1/* endpoints

# Check sessionStorage
# In console: console.log(sessionStorage)
# Expected: Contains Asgardio access token
```

### Network Integration

```bash
# Verify backend accessible from frontend
curl http://localhost:8000/api/v1/tco/sessions \
  -H "Authorization: Bearer YOUR_ASGARDEO_TOKEN"
# Expected: [] (empty array for new user)

# Verify elevation API fallback
# Trigger a simulator calculation
# Check logs for "open-elevation" - should see fallback if API fails
```

---

## Troubleshooting

### Issue: "Cannot reach backend from frontend"
**Solution:**
```bash
# Verify backend is running
docker compose ps

# Check CORS settings in backend/app/core/config.py
# Ensure CORS_ORIGINS includes http://localhost:5173

# Verify API URL in frontend/src/api/client.ts
# Should be: http://localhost:8000/api/v1
```

### Issue: "No sessions appear in dashboard"
**Solution:**
```bash
# Check if sessions endpoint returns data
curl http://localhost:8000/api/v1/tco/sessions \
  -H "Authorization: Bearer YOUR_TOKEN"

# If empty, create a session via TCO module first

# Check browser sessionStorage for token
console.log(sessionStorage.getItem('asgardeo_access_token'))
```

### Issue: "Dashboard shows 'No sessions yet' after save"
**Solution:**
```bash
# Verify save was successful
# Check browser Network tab for POST /api/v1/tco/sessions
# Should return 200 with session ID

# If 401: Token is expired, logout and login again
# If 500: Check backend logs for database errors
docker compose logs backend | tail -50
```

### Issue: "PDF generation fails"
**Solution:**
```bash
# PDF generation failures are logged and often indicate template or upload issues
# Check backend logs for `pdf_service` and `google_drive_service` errors
# For transient upload issues, retry logic should handle retries; for template errors, check Jinja rendering output
# To test mock PDF: Modify the request to include mock flag (test-only)
```

### Issue: "Elevation service returns 0 elevation"
**Solution:**
```bash
# This is normal - open-elevation.com has rate limits on free tier
# Fallback to flat terrain (0 m) is expected
# Check backend logs:
docker compose logs backend | grep "elevation"
```

---

## Performance Expectations

| Operation | Expected Time |
|-----------|----------------|
| Login flow | 2-3 seconds |
| TCO calculation | 1-2 seconds |
| Dashboard load | 1-2 seconds (3 parallel requests) |
| Report generation | 3-5 seconds (ReportLab + Google Drive upload) |
| Session save | <1 second |
| Session list (dashboard) | <500ms per module |

---

## Next Steps for Production

### Phase 1: External Service Integration
- [ ] Configure SendGrid API key for email notifications
- [ ] (Optional) Setup object storage for report storage (S3) — default flow uses Google Drive
- [ ] Deploy Redis for distributed caching

### Phase 2: Security Hardening
- [ ] Enable HTTPS for frontend & backend
- [ ] Implement rate limiting on calculation endpoints
- [ ] Setup WAF rules for API protection
- [ ] Enable database encryption at rest

### Phase 3: Monitoring
- [ ] Setup application logging (Sentry or similar)
- [ ] Configure performance monitoring (New Relic or similar)
- [ ] Setup alert thresholds for API latency

### Phase 4: Deployment
- [ ] Containerize frontend (Node.js + Nginx)
- [ ] Deploy to Kubernetes or managed container service
- [ ] Setup CI/CD pipeline (GitHub Actions)
- [ ] Configure domain & SSL certificates

---

## Support & Debugging

### Enable Verbose Logging
**Backend:**
```bash
# Set in backend/app/core/config.py
LOG_LEVEL = "DEBUG"
```

**Frontend:**
```bash
# In frontend/src/api/client.ts, add logging:
console.log('API Request:', method, url, payload)
console.log('API Response:', response)
```

### Generate Test Data
```bash
# Run seed data script (already executed on startup)
cd backend
python -m app.seeds.run_seed

# Verify in database
docker compose exec db psql -U voltplan -d voltplan -c "SELECT COUNT(*) FROM \"user\";"
```

### View Real-time Logs
```bash
# Backend
docker compose logs -f backend

# Database
docker compose logs -f db

# All services
docker compose logs -f
```

---

## Test Data Available

- **Admin User**: `admin@portal.com` (created via Asgardeo)
- **Sample Vehicles**: 20+ vehicles with BYD models, pricing, and specs
- **Charger Specs**: 5+ charger types with power ratings and costs
- **Tariffs**: Multiple electricity tariff tables by region
- **Emission Factors**: CO2 equivalents by vehicle type and energy source

---

## Success Criteria

You have successfully validated Volt-Plan when:

✅ Login → Dashboard → Create Session → Save Session → View in Dashboard → Download Report **all work without errors**

✅ All 6 modules (TCO, Simulator, ESG, Matchmaker, Reports, Admin) **load without 404 or network errors**

✅ Backend logs show **zero SQL errors, zero JWT verification failures, zero CORS blocks**

✅ Frontend console shows **zero JavaScript errors or network 5xx responses**

**Status: Ready for UAT ✅**
