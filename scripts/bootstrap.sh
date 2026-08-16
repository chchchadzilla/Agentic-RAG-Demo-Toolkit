#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"

command -v uv >/dev/null 2>&1 || {
  echo "[bootstrap] Missing 'uv'. Install it first: https://github.com/astral-sh/uv" >&2
  exit 1
}
command -v npm >/dev/null 2>&1 || {
  echo "[bootstrap] Missing 'npm'. Install Node.js LTS first: https://nodejs.org/" >&2
  exit 1
}

pushd "$BACKEND_DIR" >/dev/null
echo "[bootstrap] Installing backend dependencies with uv sync..."
uv sync
if [[ -f .env.example && ! -f .env ]]; then
  echo "[bootstrap] Creating backend/.env from template..."
  cp .env.example .env
fi
popd >/dev/null

pushd "$FRONTEND_DIR" >/dev/null
echo "[bootstrap] Installing frontend dependencies with npm install..."
npm install
if [[ -f .env.example && ! -f .env.local ]]; then
  echo "[bootstrap] Creating frontend/.env.local from template..."
  cp .env.example .env.local
fi
popd >/dev/null

cat <<'EOF'
[bootstrap] Done!
Next steps:
  1. Populate backend/.env and frontend/.env.local with your real keys.
  2. Start the stack with either:
       make dev
     or
       docker compose -f infrastructure/docker-compose.yml up --build
EOF
