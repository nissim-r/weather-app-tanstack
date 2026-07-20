#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if curl -sf http://127.0.0.1:8080 >/dev/null 2>&1; then
  echo "Dev server already running on :8080"
  exit 0
fi

echo "Starting npm run dev on 0.0.0.0:8080..."
npm run dev
