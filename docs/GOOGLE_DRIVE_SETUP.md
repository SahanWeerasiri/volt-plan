# Google Drive Setup

This guide explains how to generate the `GOOGLE_API_TOKEN` used by the backend to access Google Drive API.

## Overview

The repository includes a helper script that runs an OAuth Installed App flow and prints a JSON token you can paste into the backend environment. See: [backend/app/scripts/setup_google_api_token.py](backend/app/scripts/setup_google_api_token.py#L1-L200).

## Prerequisites

- A Google Cloud project with billing enabled (if required for your API usage).
- A Google account with access to the project.

APIs we use (enable these in the Google Cloud Console):

- Google Drive API

## Create OAuth credentials

1. Open the Google Cloud Console: https://console.cloud.google.com/
2. Select or create a project.
3. Go to **APIs & Services > Library**, and enable the APIs listed above.
4. Go to **APIs & Services > Credentials** and create an **OAuth 2.0 Client ID**.
   - Application type: **Desktop app** (recommended for the helper script).
5. Download the client secrets JSON file (commonly named `credentials.json`).

## Generate `GOOGLE_API_TOKEN`

From the repository root, run the helper script and pass the path to your `credentials.json` (or omit the flag to be prompted):

```bash
python backend/app/scripts/setup_google_api_token.py --credentials-file path/to/credentials.json
```

The script will open a local browser for you to authorize the app. It runs a local server on port `8081` during the flow.

When complete the script prints the `GOOGLE_API_TOKEN` JSON to stdout and instructs you to paste it into `backend/.env`.

Example output (shortened):

```text
=== GOOGLE_API_TOKEN ===
{"token": "ya29...", "refresh_token": "1//0...", "token_uri": "https://oauth2.googleapis.com/token", "client_id": "...", "client_secret": "...", "scopes": [...]} 

Paste this JSON into backend/.env as GOOGLE_API_TOKEN.
```

## Add token to environment

- Open `backend/.env` (or your environment management system) and add a line like:

```env
GOOGLE_API_TOKEN='{"token":"...","refresh_token":"...","token_uri":"...","client_id":"...","client_secret":"...","scopes":[...]}'
```

- Restart the backend service so the environment is reloaded.

## Notes & Troubleshooting

- If the local server port `8081` is in use, free the port or edit the script to use another port (see `run_local_server(port=8081)` in [backend/app/scripts/setup_google_api_token.py](backend/app/scripts/setup_google_api_token.py#L1-L200)).
- For a Desktop OAuth client, the redirect URI is handled automatically by Google.
- Keep the `GOOGLE_API_TOKEN` value secret — it contains credentials that allow API access.

## Reference

- Helper script: [backend/app/scripts/setup_google_api_token.py](backend/app/scripts/setup_google_api_token.py#L1-L200)
