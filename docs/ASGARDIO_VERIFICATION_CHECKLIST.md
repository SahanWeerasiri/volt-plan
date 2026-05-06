# Asgardio Authentication Implementation Verification Checklist

## Pre-Implementation Checklist

### Asgardio Setup
- [ ] Asgardio instance is running and accessible
- [ ] OAuth 2.0 Client created with:
  - [ ] Client ID: `volt-plan-client` (or your choice)
  - [ ] Client Secret: Generated and saved securely
  - [ ] Redirect URI: `http://localhost:5173/callback`
  - [ ] Scope: openid, profile, email
- [ ] OIDC Discovery endpoint is accessible: `{BASE_URL}/.well-known/openid-configuration`
- [ ] JWKS endpoint is accessible: `{BASE_URL}/.well-known/jwks.json`

## Backend Implementation Verification

### Config & Environment
- [ ] `app/core/config.py` updated with Asgardio settings
- [ ] `.env` file contains all required Asgardio variables:
  ```
  ASGARDIO_CLIENT_ID=...
  ASGARDIO_BASE_URL=https://...
  ```
- [ ] Settings object auto-constructs `ASGARDIO_JWKS_URL`

### Models
- [ ] User model has `asgardio_user_id` field (unique, indexed)
- [ ] User model has `last_login` datetime field
- [ ] `password_hash` field removed (or set to nullable)
- [ ] `is_verified` default is `true`

### Security Module
- [ ] `verify_asgardio_token()` function exists
- [ ] `get_asgardio_jwks()` function with caching exists
- [ ] Token expiration validation implemented
- [ ] Audience (client ID) validation implemented

### Dependencies
- [ ] `get_current_user()` uses `verify_asgardio_token()`
- [ ] `get_current_user()` looks up user by `asgardio_user_id`
- [ ] Returns 401 on invalid/missing token
- [ ] Returns 401 if user not found in DB

### Auth Endpoints
- [ ] `POST /auth/sync-user` endpoint exists
  - [ ] Accepts `token`, `company_name`, `sector`, `contact_name`, `phone`
  - [ ] Verifies Asgardio token
  - [ ] Creates new user if doesn't exist
  - [ ] Updates `last_login` if exists
  - [ ] Returns user data + token
- [ ] `POST /auth/verify-token` endpoint exists
  - [ ] Accepts token in request body
  - [ ] Returns token validity and claims
- [ ] `POST /auth/logout` endpoint exists
  - [ ] Requires authentication
  - [ ] Returns confirmation message

### Auth Schemas
- [ ] `SyncUserRequest` schema created
- [ ] `AuthResponse` schema created
- [ ] `VerifyTokenResponse` schema created
- [ ] `LogoutResponse` schema created
- [ ] `UserOut` schema uses snake_case field names

### Database
- [ ] Migration file `001_asgardio_auth.py` exists
- [ ] Migration adds `asgardio_user_id` field
- [ ] Migration adds `last_login` field
- [ ] Migration can run successfully: `alembic upgrade head`
- [ ] Migration can rollback: `alembic downgrade -1`

### Dependencies Installed
- [ ] `httpx` installed (for JWKS fetching)
- [ ] `python-jose` installed (for JWT)
- [ ] `redis` installed (for caching)

## Frontend Implementation Verification

### Environment
- [ ] `src/vite-env.d.ts` created with Asgardio env types
- [ ] `.env` file contains:
  ```
  VITE_ASGARDIO_CLIENT_ID=...
  VITE_ASGARDIO_BASE_URL=https://...
  VITE_API_BASE_URL=http://localhost:8000/api/v1
  ```

### Auth Store
- [ ] `src/store/authStore.ts` updated
- [ ] Removed `login()` and `register()` methods
- [ ] Removed `verify()` method
- [ ] Added `setAccessToken()` method
- [ ] Added `setLoading()` method
- [ ] Added `setError()` method
- [ ] `logout()` clears sessionStorage and localStorage
- [ ] State includes: `user`, `accessToken`, `loading`, `error`

### API Client
- [ ] `src/api/client.ts` updated
- [ ] `getAsgardioToken()` checks sessionStorage first
- [ ] All requests include `Authorization: Bearer {token}` header
- [ ] 401 responses redirect to home page
- [ ] Token cleared from storage on 401

### Auth API
- [ ] `src/api/auth.ts` updated
- [ ] `syncUser()` function calls POST /auth/sync-user
- [ ] `verifyToken()` function calls POST /auth/verify-token
- [ ] `logout()` function calls POST /auth/logout
- [ ] Removed old `login()` and `register()` functions
- [ ] Removed old `verifyEmail()` function

### Auth Types
- [ ] `src/types/auth.ts` updated
- [ ] Uses snake_case field names: `company_name`, `contact_name`, `is_verified`, `assigned_rep_id`
- [ ] Removed `LoginPayload` type
- [ ] Removed `RegisterPayload` type

### Pages
- [ ] `src/pages/LandingPage.tsx` updated
  - [ ] Shows Asgardio OAuth buttons
  - [ ] `handleAsgardioLogin()` redirects to Asgardio
  - [ ] `handleAsgardioSignup()` redirects to Asgardio
  - [ ] Buttons disabled while loading
  - [ ] Error messages displayed
- [ ] `src/pages/CallbackPage.tsx` created
  - [ ] Extracts token from URL
  - [ ] Stores token in sessionStorage
  - [ ] Calls `/api/v1/auth/sync-user`
  - [ ] Redirects to /dashboard on success
  - [ ] Redirects to / on error after delay
  - [ ] Shows loading spinner

### Components
- [ ] `src/components/shared/ProtectedRoute.tsx` updated
  - [ ] Checks for user in store
  - [ ] Checks for token in sessionStorage or store
  - [ ] Validates role if requiredRole specified
  - [ ] Redirects to / if not authenticated
- [ ] `src/components/layout/TopBar.tsx` updated
  - [ ] `handleLogout()` calls backend logout
  - [ ] Clears sessionStorage
  - [ ] Redirects to Asgardio logout
  - [ ] Uses snake_case field names (`contact_name`)

### Router
- [ ] `src/App.tsx` updated
  - [ ] Removed `/register` route
  - [ ] Added `/callback` route with `CallbackPage`
  - [ ] Protected routes check for token

## Integration Testing

### Login Flow
- [ ] Start backend: `python -m uvicorn app.main:app --reload`
- [ ] Start frontend: `npm run dev`
- [ ] Navigate to http://localhost:5173
- [ ] Click "Sign In with Asgardio"
- [ ] Redirected to Asgardio login page
- [ ] Can enter credentials
- [ ] After authentication, redirected to http://localhost:5173/callback
- [ ] Callback page shows loading spinner
- [ ] Successfully synced, redirected to /dashboard
- [ ] User data displays correctly in TopBar
- [ ] sessionStorage contains `asgardio_token`

### API Calls
- [ ] Navigate to protected route (e.g., TCO module)
- [ ] Check DevTools Network tab
- [ ] All requests have `Authorization: Bearer ...` header
- [ ] Requests return data successfully (200 status)

### Logout Flow
- [ ] Click user menu in TopBar
- [ ] Click "Sign out"
- [ ] Backend logout endpoint called successfully
- [ ] Redirected to Asgardio logout
- [ ] Eventually returned to home page
- [ ] sessionStorage token cleared
- [ ] User can login again

### Error Handling
- [ ] Invalid token: 401 redirects to home
- [ ] Missing token: ProtectedRoute redirects to home
- [ ] Network error during sync-user: error message shown
- [ ] Expired token: 401 response triggers redirect

## Security Verification

### Token Storage
- [ ] Token is in sessionStorage (not localStorage)
- [ ] Token is not in URL after callback
- [ ] Token is not in any cookies without HttpOnly flag

### CORS
- [ ] Frontend can access backend API
- [ ] Specific CORS origins configured (not `*`)
- [ ] Preflight requests (OPTIONS) work correctly

### HTTPS
- [ ] Backend configured for HTTPS (prod)
- [ ] Frontend configured for HTTPS (prod)
- [ ] Asgardio configured for HTTPS

### Token Validation
- [ ] Backend validates token expiration
- [ ] Backend validates token audience (client ID)
- [ ] Backend rejects invalid signatures (if JWKS verification enabled)

## Performance Checks

- [ ] JWKS cache working (not fetching on every request)
- [ ] Token validation is fast (< 100ms)
- [ ] Login redirect is instant
- [ ] Callback page loads quickly

## Documentation

- [ ] `ASGARDIO_SETUP.md` exists and is accurate
- [ ] `ASGARDIO_IMPLEMENTATION.md` exists and complete
- [ ] `ASGARDIO_QUICK_REFERENCE.md` exists
- [ ] README updated with Asgardio instructions
- [ ] All inline comments updated/added

## Deployment Readiness

### Backend
- [ ] All environment variables documented
- [ ] Database migration tested
- [ ] CORS origins configured correctly
- [ ] Secret key is secure (> 32 chars)
- [ ] HTTPS configured in production

### Frontend
- [ ] All environment variables documented
- [ ] Build process tested: `npm run build`
- [ ] No console errors in production build
- [ ] Environment variables cannot be logged

### Asgardio
- [ ] Client has correct redirect URIs
- [ ] Client has correct CORS origins
- [ ] Client secret is stored securely
- [ ] Realm is correctly configured

## Rollback Plan (if needed)

- [ ] Can downgrade database migration
- [ ] Can revert to old auth endpoints
- [ ] Old clients/auth methods documented for transition
- [ ] User communication plan for auth change

## Sign-Off

- [ ] All checklist items verified
- [ ] No outstanding bugs
- [ ] Security review completed
- [ ] Performance acceptable
- [ ] Documentation complete
- [ ] Ready for deployment

**Date Completed:** ___________
**Verified By:** ___________
**Notes:** ___________
