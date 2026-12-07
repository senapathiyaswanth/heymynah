#!/usr/bin/env bash
# Start the HeyMynah engine (voice server) on this computer.
#
# By default it listens on 127.0.0.1 only, so nothing outside this computer
# can reach it.
#
#   --allow-origin URL   hosted copy of the web app (e.g. your Vercel URL) that may use this engine
#   --access-token TOKEN require this token on every request (use it when other devices can reach the engine)
#   --host ADDRESS       interface to listen on (default 127.0.0.1)
#   --no-docs            hide the interactive API docs at /docs
#
#   ./scripts/start-engine.sh --allow-origin https://heymynah.vercel.app
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
HOST=127.0.0.1
PORT=17493
DATA_DIR=""
ORIGINS=()

while [ $# -gt 0 ]; do
  case "$1" in
    --allow-origin) ORIGINS+=("${2%/}"); shift 2 ;;
    --access-token) export HEYMYNAH_ACCESS_TOKEN="$2"; shift 2 ;;
    --host) HOST="$2"; shift 2 ;;
    --port) PORT="$2"; shift 2 ;;
    --data-dir) DATA_DIR="$2"; shift 2 ;;
    --no-docs) export HEYMYNAH_API_DOCS=0; shift ;;
    -h|--help) sed -n '2,13p' "$0"; exit 0 ;;
    *) echo "Unknown option: $1" >&2; exit 2 ;;
  esac
done

if [ -x "$ROOT/backend/venv/bin/python" ]; then
  PYTHON="$ROOT/backend/venv/bin/python"
elif [ -x "$ROOT/backend/venv/Scripts/python.exe" ]; then
  PYTHON="$ROOT/backend/venv/Scripts/python.exe"
else
  echo "HeyMynah engine is not installed yet. Run 'just setup' (or see README > Getting started)." >&2
  exit 1
fi

if [ ${#ORIGINS[@]} -gt 0 ]; then
  joined="$(IFS=,; echo "${ORIGINS[*]}")"
  export HEYMYNAH_CORS_ORIGINS="${HEYMYNAH_CORS_ORIGINS:+$HEYMYNAH_CORS_ORIGINS,}$joined"
  echo "Allowing web app origin(s): $HEYMYNAH_CORS_ORIGINS"
fi
if [ -n "${HEYMYNAH_ACCESS_TOKEN:-}" ]; then
  echo "Access token required on every request."
elif [ "$HOST" != "127.0.0.1" ] && [ "$HOST" != "localhost" ]; then
  echo "Warning: listening on $HOST without --access-token. Anyone who can reach this port can use the engine." >&2
fi

ARGS=(-m backend.main --host "$HOST" --port "$PORT")
[ -n "$DATA_DIR" ] && ARGS+=(--data-dir "$DATA_DIR")

echo "Starting HeyMynah engine on http://$HOST:$PORT  (Ctrl+C to stop)"
cd "$ROOT"
exec "$PYTHON" "${ARGS[@]}"
