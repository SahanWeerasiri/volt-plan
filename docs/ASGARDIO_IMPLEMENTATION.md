# Asgardio Authentication Implementation Guide

## Overview

This document details the complete Asgardio-based authentication implementation for Volt-Plan. The system follows OAuth 2.0/OIDC standards with secure token handling and automatic user sync.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React)                         │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ 1. User clicks "Sign In"                             │  │
│  │ 2. Redirects to Asgardio OAuth flow                  │  │
│  │ 3. User authenticates with Asgardio                  │  │
│  │ 4. Asgardio redirects to /callback with token        │  │
│  │ 5. CallbackPage captures token                       │  │
│  │ 6. Stores token in sessionStorage (secure)           │  │
│  │ 7. Calls /api/v1/auth/sync-user with token           │  │
│  │ 8. Updates auth store and redirects to /dashboard    │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ POST /api/v1/auth/sync-user
                            │ + Asgardio token
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend (FastAPI)                         │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ 1. Receive token in sync-user endpoint               │  │
│  │ 2. Verify token signature (via JWKS)                 │  │
│  │ 3. Extract claims: sub, email, etc.                  │  │
│  │ 4. Check if user exists in DB                        │  │
│  │ 5. If NEW: create user record                        │  │
│  │ 6. If EXISTS: update last_login timestamp            │  │
│  │ 7. Return user data to frontend                      │  │
│  │ 8. All subsequent requests use token in headers      │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                ┌───────────┴───────────┐
                │                       │
                ▼                       ▼
        ┌──────────────┐       ┌──────────────┐
        │ Asgardio     │       │ PostgreSQL   │
        │ (Auth)       │       │ (User DB)    │
        └──────────────┘       └──────────────┘
```

## Backend Changes

### 1. Configuration (`app/core/config.py`)

Added Asgardio-specific environment variables:
- `ASGARDIO_CLIENT_ID` - OAuth 2.0 client ID
- `ASGARDIO_BASE_URL` - Asgardio instance URL
- `ASGARDIO_JWKS_URL` - Auto-constructed from BASE_URL

### 2. User Model (`app/models/user.py`)

**Changed:**
- Removed `password_hash` field (Asgardio handles passwords)
- Added `asgardio_user_id` field (unique identifier from Asgardio's `sub` claim)
- Changed `is_verified` default to `true` (Asgardio handles email verification)
- Added `last_login` timestamp field

### 3. Security Module (`app/core/security.py`)

**New Functions:**
- `verify_asgardio_token()` - Verify token expiration and claims
- `get_asgardio_jwks()` - Fetch and cache Asgardio's public keys
- `decode_asgardio_token()` - Decode JWT without verification

**Token Validation Flow:**
1. Receive token from frontend
2. Decode without verification (get claims)
3. Check token expiration
4. Verify audience (client ID)
5. Validate signature using JWKS (optional for basic validation)

### 4. Dependencies (`app/core/dependencies.py`)

**Updated:**
- `get_current_user()` now verifies Asgardio tokens
- Looks up user by `asgardio_user_id` instead of JWT `sub`
- Returns 401 if token invalid or user not in DB

### 5. Auth Endpoints (`app/api/v1/auth.py`)

**POST /auth/sync-user**
```python
Request:
{
    "token": "eyJhbGciOiJSUzI1NiIs...",
    "company_name": "ACME Corp",  # Required for new users
    "sector": "Logistics",         # Optional
    "contact_name": "John Doe",    # Optional
    "phone": "+1234567890"         # Optional
}

Response:
{
    "access_token": "eyJhbGciOiJSUzI1NiIs...",
    "user": {
        "id": "uuid",
        "email": "user@company.com",
        "company_name": "ACME Corp",
        "role": "corporate_client",
        "is_verified": true,
        "created_at": "2026-05-06T10:00:00Z",
        "updated_at": "2026-05-06T10:00:00Z"
    },
    "message": "User synced successfully"
}
```

**POST /auth/verify-token**
```python
Request:
{
    "token": "eyJhbGciOiJSUzI1NiIs..."
}

Response:
{
    "valid": true,
    "user_id": "sub_claim_value",
    "email": "user@company.com",
    "role": "role_from_token",
    "aud": "client_id",
    "exp": 1234567890
}
```

**POST /auth/logout**
```python
Response:
{
    "message": "Logged out successfully"
}
```

### 6. Database Migration

**File:** `alembic/versions/001_asgardio_auth.py`

Migrates user schema:
- Adds `asgardio_user_id` (unique, indexed)
- Adds `last_login` timestamp
- Removes `password_hash` (if present)
- Updates `is_verified` default to true

## Frontend Changes

### 1. Environment Types (`src/vite-env.d.ts`)

Added TypeScript definitions for Vite environment variables:
- `VITE_ASGARDIO_CLIENT_ID`
- `VITE_ASGARDIO_BASE_URL`
- `VITE_API_BASE_URL`

### 2. Auth Store (`src/store/authStore.ts`)

**Updated to Asgardio flow:**
- Removed `login()` and `register()` methods (delegated to Asgardio)
- Removed `verify()` method
- Added `setAccessToken()`, `setLoading()`, `setError()` setters
- `logout()` clears sessionStorage and localStorage
- Token stored in sessionStorage (more secure than localStorage)

### 3. API Client (`src/api/client.ts`)

**Token retrieval:**
```typescript
function getAsgardioToken(): string | null {
    // 1. Check sessionStorage (most secure)
    let token = sessionStorage.getItem("asgardio_token");
    if (token) return token;
    
    // 2. Fall back to auth store
    return useAuthStore.getState().accessToken;
}
```

**Request headers:**
```
Authorization: Bearer {asgardio_token}
```

**401 Handling:**
- Clears token on 401 (Unauthorized)
- Redirects to home page
- Forces re-authentication

### 4. Auth API (`src/api/auth.ts`)

**New endpoints:**
- `syncUser(payload)` - POST /auth/sync-user
- `verifyToken(token)` - POST /auth/verify-token
- `logout()` - POST /auth/logout

### 5. Auth Types (`src/types/auth.ts`)

Updated to match backend snake_case naming:
- `company_name` (was `companyName`)
- `contact_name` (was `contactName`)
- `is_verified` (was `isVerified`)
- `assigned_rep_id` (was `assignedRepId`)

### 6. Landing Page (`src/pages/LandingPage.tsx`)

**Asgardio OAuth flow:**
```typescript
handleAsgardioLogin() {
    const params = new URLSearchParams({
        client_id: CLIENT_ID,
        redirect_uri: REDIRECT_URI,
        response_type: "id_token",
        scope: "openid profile email",
        nonce: generateNonce(),
    });
    
    window.location.href = `${BASE_URL}/realms/${REALM}/protocol/openid-connect/auth?${params}`;
}
```

Buttons:
- "Sign In with Asgardio" - Existing users
- "Create Account" - New users (same flow)

### 7. Callback Page (`src/pages/CallbackPage.tsx`)

**Handles OAuth redirect:**
1. Extract token from URL (`?access_token=...` or `?id_token=...`)
2. Clean URL (remove token query param)
3. Store token in sessionStorage
4. Call `/api/v1/auth/sync-user`
5. On success: redirect to `/dashboard`
6. On error: redirect to `/` after delay

### 8. Protected Route (`src/components/shared/ProtectedRoute.tsx`)

Checks for:
- User exists in store
- Token exists in sessionStorage or store
- If requiredRole specified, user's role matches

### 9. TopBar (`src/components/layout/TopBar.tsx`)

**Logout flow:**
1. Call backend `/auth/logout`
2. Clear sessionStorage and localStorage
3. Redirect to Asgardio logout
4. Asgardio redirects back to home page

## Environment Setup

### Backend `.env`

```env
# Database
DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/volt_plan
REDIS_URL=redis://localhost:6379/0

# JWT & Security
SECRET_KEY=your-super-secret-key-min-32-chars

# Asgardio OAuth
ASGARDIO_CLIENT_ID=volt-plan-client
ASGARDIO_BASE_URL=https://asgardio.example.com

# CORS
CORS_ORIGINS=["http://localhost:5173", "http://localhost:3000"]

# Other services (S3, etc.)
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
...
```

### Frontend `.env`

```env
VITE_ASGARDIO_CLIENT_ID=volt-plan-client
VITE_ASGARDIO_BASE_URL=https://asgardio.example.com
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

## Asgardio Setup Steps

### 1. Create OAuth 2.0 Client

In Asgardio Admin Console:
1. Go to Clients
2. Create New Client: `volt-plan-client`
3. Select: OpenID Connect

### 2. Configure Client Settings

**Access Tab:**
- Client ID: `volt-plan-client`
- Client Secret: (auto-generated, save this)
- Redirect URIs: `http://localhost:5173/callback`
- Valid Redirect URIs: `http://localhost:5173/callback`
- Web Origins: `http://localhost:5173`

**Capability Config:**
- Client authentication: ON (Confidential)
- Authorization code flow: ON

### 3. Configure Scopes

**Client Scopes:**
- openid (essential)
- profile
- email

### 4. Get Discovery URL

`{ASGARDIO_BASE_URL}/.well-known/openid-configuration`

This provides:
- Token endpoint
- Authorization endpoint
- JWKS endpoint

## Security Considerations

### 1. Token Storage

✅ **sessionStorage** - Used for Asgardio tokens (cleared on tab close)
❌ **localStorage** - Vulnerable to XSS
❌ **Cookie** - Requires HttpOnly flag (frontend can't use in JavaScript)

### 2. CORS Configuration

```python
CORS_ORIGINS=["http://localhost:5173"]  # Specify exact domains, never "*"
```

### 3. Token Expiration

- Asgardio tokens: typically 5-15 minutes
- Backend verifies `exp` claim before accepting
- On 401: user is redirected to login

### 4. NONCE (Prevents Replay Attacks)

```typescript
nonce: generateNonce()  // 32-char random string
```

Included in OAuth request, validated by Asgardio

### 5. HTTPS in Production

Both Asgardio and frontend URLs must use HTTPS for secure token transmission

## Testing the Flow

### 1. Start Backend

```bash
cd backend
python -m uvicorn app.main:app --reload --port 8000
```

### 2. Start Frontend

```bash
cd frontend
npm install  # Add @asgardio/auth-react if not already installed
npm run dev  # Typically runs on http://localhost:5173
```

### 3. Test Login

1. Go to http://localhost:5173
2. Click "Sign In with Asgardio"
3. You'll be redirected to Asgardio login
4. After authentication, callback to /callback
5. Frontend syncs with backend
6. Redirects to /dashboard

### 4. Test API Calls

All requests to protected endpoints automatically include:
```
Authorization: Bearer {asgardio_token}
```

### 5. Test Logout

1. Click user menu → "Sign out"
2. Backend logout called
3. Redirected to Asgardio logout
4. Returns to home page

## Common Issues

### Issue: "Invalid token audience"
**Solution:** Verify `ASGARDIO_CLIENT_ID` matches token's `aud` claim

### Issue: Token expired on first sync
**Solution:** Ensure backend and Asgardio clocks are synchronized (NTP)

### Issue: User not found after sync
**Solution:** Check that `sync-user` endpoint successfully created DB record

### Issue: CORS errors
**Solution:** Verify `CORS_ORIGINS` includes frontend URL

### Issue: "Invalid client" from Asgardio
**Solution:** Check `ASGARDIO_CLIENT_ID` and `ASGARDIO_BASE_URL` in backend config

## Migration from Old Auth

For existing users with `password_hash`:

1. Run migration script to add `asgardio_user_id` field
2. Create communication asking users to sign up via Asgardio
3. New signup creates new user record with `asgardio_user_id`
4. Optionally: Allow email-based user linking after verification

## Next Steps

1. Install `@asgardio/auth-react` in frontend
2. Update `.env` files with Asgardio credentials
3. Run database migration
4. Test login/logout flow
5. Test all protected endpoints with token auth
6. Deploy to staging with HTTPS enabled

## References

- [Asgardio Documentation](https://asgardio.io/docs/)
- [OAuth 2.0 Authorization Code Flow](https://tools.ietf.org/html/rfc6749#section-1.3.1)
- [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html)
- [JWT (JSON Web Tokens)](https://jwt.io/)
