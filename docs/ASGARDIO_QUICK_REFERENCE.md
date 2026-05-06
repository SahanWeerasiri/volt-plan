# Asgardio Authentication - Quick Reference

## What Changed

### Backend
- ✅ Config: Added Asgardio OAuth settings
- ✅ User Model: `asgardio_user_id` (PK from Asgardio), removed `password_hash`
- ✅ Security: Token verification & JWKS caching
- ✅ Dependencies: Asgardio token validation in `get_current_user()`
- ✅ Auth Endpoints: 
  - `POST /auth/sync-user` - Create/update user from Asgardio token
  - `POST /auth/verify-token` - Check token validity
  - `POST /auth/logout` - Logout handler
- ✅ Migration: Database schema updates

### Frontend
- ✅ Environment: Asgardio config in `.env`
- ✅ Auth Store: Removed password-based login, added token management
- ✅ API Client: Automatic token injection in all requests
- ✅ Landing Page: Asgardio OAuth buttons (login/signup)
- ✅ Callback Page: Handles OAuth redirect & token sync
- ✅ Protected Routes: Check for Asgardio token
- ✅ TopBar: Logout with Asgardio session clear
- ✅ Auth Types: Updated to snake_case (matches backend)

## Installation

### 1. Backend Dependencies (Already in requirements.txt)
```
httpx          # For JWKS fetching
python-jose    # For JWT handling
redis          # For JWKS caching
```

### 2. Frontend Dependencies
```bash
npm install @asgardio/auth-react
npm install js-cookie @types/js-cookie  # (Optional, for cookie-based tokens)
```

## Configuration

### Backend Environment Variables
```env
ASGARDIO_CLIENT_ID=your-client-id
ASGARDIO_BASE_URL=https://your-asgardio-instance.com
```

### Frontend Environment Variables
```env
VITE_ASGARDIO_CLIENT_ID=your-client-id
VITE_ASGARDIO_BASE_URL=https://your-asgardio-instance.com
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

## Database Migration

```bash
cd backend
alembic upgrade head
```

This will:
- Add `asgardio_user_id` column to users
- Add `last_login` timestamp tracking
- Remove `password_hash` column
- Update `is_verified` default to `true`

## Authentication Flow

```
User clicks "Sign In"
         ↓
    Redirects to Asgardio OAuth
         ↓
    Asgardio handles login/signup
         ↓
    Redirects to /callback with token
         ↓
    Frontend extracts token
         ↓
    Stores in sessionStorage
         ↓
    Calls POST /auth/sync-user
         ↓
    Backend creates/updates user
         ↓
    Returns user data
         ↓
    Frontend redirects to /dashboard
         ↓
    All API calls include token header
```

## API Request Format

All authenticated requests now include:
```
Authorization: Bearer {asgardio_token}
```

Example:
```bash
curl -H "Authorization: Bearer eyJhbGciOiJSUzI1NiIs..." \
     http://localhost:8000/api/v1/dashboard
```

## Token Lifecycle

- **Issued**: By Asgardio during OAuth
- **Stored**: In browser sessionStorage (cleared on tab close)
- **Sent**: In Authorization header on all requests
- **Validated**: Backend checks expiration & signature
- **Expired**: 401 response, frontend redirects to login
- **Cleared**: On logout or session end

## User Data Sync

### First Login (New User)
```
Asgardio provides: email, sub (user_id)
Frontend sends: company_name, sector, contact_name, phone
Backend creates: User record with asgardio_user_id
```

### Subsequent Logins (Existing User)
```
Backend updates: last_login timestamp
Frontend gets: Updated user data
```

## Logout Flow

1. User clicks "Sign out" in TopBar
2. Frontend calls `POST /auth/logout`
3. Backend processes logout (optional: add to blacklist)
4. Frontend clears sessionStorage
5. Frontend redirects to Asgardio logout URL
6. Asgardio clears its session
7. Redirects back to home page

## Security Features

- ✅ Tokens in sessionStorage (not localStorage)
- ✅ CORS restricted to known domains
- ✅ Token expiration validation
- ✅ NONCE for replay protection
- ✅ HTTPS required in production
- ✅ Asgardio handles password security

## Testing Checklist

- [ ] Backend starts without errors
- [ ] Database migration runs successfully
- [ ] Frontend starts without errors
- [ ] Can click "Sign In with Asgardio"
- [ ] Redirects to Asgardio login page
- [ ] Can create account or login
- [ ] Callback redirects to /callback page
- [ ] Loads spinner, then redirects to /dashboard
- [ ] User data displays correctly
- [ ] Can make API calls to protected routes
- [ ] Token is sent in Authorization header
- [ ] Can click logout
- [ ] Redirects to Asgardio logout
- [ ] Can login again
- [ ] Old password-based login removed

## File Changes Summary

### Backend
- `app/core/config.py` - Asgardio settings
- `app/core/security.py` - Token verification
- `app/core/dependencies.py` - Asgardio user lookup
- `app/models/user.py` - Schema changes
- `app/schemas/auth.py` - New endpoints schemas
- `app/api/v1/auth.py` - New endpoints
- `alembic/versions/001_asgardio_auth.py` - Migration

### Frontend
- `src/vite-env.d.ts` - TypeScript env types
- `src/store/authStore.ts` - Asgardio auth flow
- `src/api/client.ts` - Token injection
- `src/api/auth.ts` - Asgardio endpoints
- `src/types/auth.ts` - Updated types
- `src/pages/LandingPage.tsx` - OAuth buttons
- `src/pages/CallbackPage.tsx` - Redirect handler
- `src/components/shared/ProtectedRoute.tsx` - Token check
- `src/components/layout/TopBar.tsx` - Logout handler
- `src/App.tsx` - Callback route

### Documentation
- `ASGARDIO_SETUP.md` - Setup guide
- `ASGARDIO_IMPLEMENTATION.md` - Detailed implementation

## Troubleshooting

### Frontend won't redirect to Asgardio
→ Check `VITE_ASGARDIO_CLIENT_ID` and `VITE_ASGARDIO_BASE_URL`

### Token verification fails
→ Check backend `ASGARDIO_CLIENT_ID` matches frontend client ID

### User not created after sync
→ Check network tab for sync-user response, verify required fields sent

### 401 on API calls
→ Check Authorization header is being sent
→ Verify token in sessionStorage

### CORS errors
→ Update backend `CORS_ORIGINS` to include frontend URL

## Next Steps

1. Update Asgardio instance with OAuth client credentials
2. Set environment variables in `.env` files
3. Run database migrations
4. Install frontend dependencies
5. Test the complete flow locally
6. Deploy to staging/production with HTTPS

## Support

For Asgardio-specific issues:
- Check Asgardio documentation: https://asgardio.io/docs/
- JWKS URL should be accessible: `{BASE_URL}/.well-known/openid-configuration`
- Token format: RS256 signed JWT

For application issues:
- Check backend logs for token validation errors
- Check browser DevTools for network requests
- Verify environment variables are loaded correctly
