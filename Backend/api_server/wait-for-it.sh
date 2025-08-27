#!/usr/bin/env bash
# wait-for-it.sh: wait for a host and port to be available before running a command
# Usage: ./wait-for-it.sh host port -- command args...

HOST="$1"
PORT="$2"
shift 2

TIMEOUT=60  # seconds to wait before failing

echo "⏳ Waiting for $HOST:$PORT to become available (timeout: ${TIMEOUT}s)..."

for ((i=1; i<=TIMEOUT; i++)); do
  if nc -z "$HOST" "$PORT" >/dev/null 2>&1; then
    echo "✅ $HOST:$PORT is available! Running command..."
    exec "$@"
    exit 0
  fi
  sleep 1
done

echo "❌ Timeout after ${TIMEOUT}s waiting for $HOST:$PORT"
exit 1
