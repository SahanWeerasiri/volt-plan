from __future__ import annotations

import argparse
import json
from pathlib import Path

from google_auth_oauthlib.flow import InstalledAppFlow

GOOGLE_API_SCOPES = [
    "https://www.googleapis.com/auth/drive",
    "https://www.googleapis.com/auth/script.projects",
    "https://www.googleapis.com/auth/script.external_request",
    "https://www.googleapis.com/auth/script.deployments.readonly",
    "https://www.googleapis.com/auth/drive.scripts",
    "https://www.googleapis.com/auth/spreadsheets",
]


def build_token_json(credentials_file: Path) -> str:
    flow = InstalledAppFlow.from_client_secrets_file(str(credentials_file), GOOGLE_API_SCOPES)
    creds = flow.run_local_server(port=8081)

    token_data = {
        "token": creds.token,
        "refresh_token": creds.refresh_token,
        "token_uri": creds.token_uri,
        "client_id": creds.client_id,
        "client_secret": creds.client_secret,
        "scopes": list(creds.scopes) if creds.scopes else GOOGLE_API_SCOPES,
    }
    return json.dumps(token_data)


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate GOOGLE_API_TOKEN JSON from Google OAuth client secrets.")
    parser.add_argument(
        "--credentials-file",
        help="Path to Google OAuth client secrets JSON file",
        required=False,
    )
    args = parser.parse_args()

    credentials_file = args.credentials_file or input("Path to credentials.json: ").strip()
    path = Path(credentials_file)
    if not path.is_file():
        print(f"credentials.json not found: {path}")
        return 1

    token_json = build_token_json(path)
    print("\n=== GOOGLE_API_TOKEN ===")
    print(token_json)
    print("\nPaste this JSON into backend/.env as GOOGLE_API_TOKEN.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
