#!/bin/bash
# Setup Google Drive credentials interactively

set -e

BACKEND_DIR="$(cd "$(dirname "$0")/backend" && pwd)"
SCRIPT_PATH="$BACKEND_DIR/app/scripts/setup_google_api_token.py"

echo "Google Drive Setup Helper"
echo "========================="
echo ""
echo "Steps:"
echo "1. Go to https://console.cloud.google.com"
echo "2. Create a new project (or use existing)"
echo "3. Enable the Google Drive API"
echo "4. Create OAuth 2.0 credentials (Desktop application)"
echo "5. Download the credentials JSON file"
echo ""

read -p "Enter path to credentials.json: " creds_file

if [ ! -f "$creds_file" ]; then
    echo "❌ File not found: $creds_file"
    exit 1
fi

echo ""
echo "Generating GOOGLE_API_TOKEN..."
echo ""

cd "$BACKEND_DIR"
token_output=$(python3 -m app.scripts.setup_google_api_token --credentials-file "$creds_file" 2>&1 | tail -20)

echo "$token_output"
echo ""
echo "=================="
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Copy the JSON token above (starting with {)"
echo "2. Open backend/.env"
echo "3. Replace or add: GOOGLE_API_TOKEN=<paste the JSON here>"
echo "4. Restart the backend:"
echo "   make restart"
echo ""
