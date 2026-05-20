# Asgardio Authentication Setup

## Frontend Dependencies to Install

Run the following command to install the required Asgardio authentication package:

```bash
npm install @asgardio/auth-react
```

### Additional Optional Packages (for enhanced security):

```bash
# For secure token storage
npm install js-cookie
npm install --save-dev @types/js-cookie

# For environment variable management
npm install dotenv
```

## Environment Variables

### Frontend (.env)

```env
VITE_ASGARDIO_CLIENT_ID=your_asgardio_client_id
VITE_ASGARDIO_BASE_URL=https://your-asgardio-instance.com
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

### Backend (.env)

```env
# Asgardio Configuration
ASGARDIO_CLIENT_ID=your_asgardio_client_id
ASGARDIO_BASE_URL=https://your-asgardio-instance.com
```

## Asgardio OAuth Flow

```
1. User clicks "Login/Sign Up"
   ↓
2. Frontend redirects to Asgardio login page
   ↓
3. User authenticates with Asgardio
   ↓
4. Asgardio redirects to frontend with token in URL
   ↓
5. Frontend captures token and calls /api/v1/auth/sync-user
   ↓
6. Backend verifies token, creates or updates the local profile from the Asgardio claims and syncs the role claim
   ↓
7. Frontend stores token securely and uses it for all API calls
```

## Asgardio Configuration Steps

1. Create OAuth 2.0 Client in Asgardio
2. Set Redirect URI to: `http://localhost:5173/callback` (development)
3. Configure allowed scopes: `openid`, `profile`, `email`
4. Note down `Client ID`
5. Set OIDC Discovery URL: `{ASGARDIO_BASE_URL}/.well-known/openid-configuration`
6. Default users to the `corporate_client` role in Asgardio unless an admin explicitly assigns another role there.

The frontend SDK uses the Asgardeo provider directly, so the app only needs `clientId` and `baseUrl` in code. The redirect URI is configured in the Asgardeo console, not passed as a runtime env var.

## Backend Endpoints

- **POST /api/v1/auth/sync-user** - Sync user from Asgardio token
- **POST /api/v1/auth/verify-token** - Verify token validity
- **POST /api/v1/auth/logout** - Logout (frontend should also clear session)

The backend trusts the role claim issued by Asgardio. No local signup or separate 2FA flow exists in Volt-Plan.

## Token Usage

All authenticated API calls should include the Asgardio token in the Authorization header:

```
Authorization: Bearer {asgardio_token}
```
