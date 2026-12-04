#!/usr/bin/env bash
set -euo pipefail

port="${SEO_PORT:-3100}"
export SEO_BASE_URL="http://127.0.0.1:$port"
log_dir="test-results/seo"
mkdir -p "$log_dir"

if curl --silent --max-time 1 --output /dev/null "$SEO_BASE_URL/"; then
  echo "Port $port is already serving HTTP. Set SEO_PORT to a free port." >&2
  exit 1
fi

node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port "$port" > "$log_dir/server.log" 2>&1 &
server_pid=$!
cleanup() {
  kill "$server_pid" 2>/dev/null || true
  wait "$server_pid" 2>/dev/null || true
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

for attempt in {1..30}; do
  if curl --fail --silent --max-time 1 --output /dev/null "$SEO_BASE_URL/"; then
    node --test tests/seo/canonicals.test.mjs 2>&1 | tee "$log_dir/canonicals.log"
    exit 0
  fi
  if ! kill -0 "$server_pid" 2>/dev/null; then
    break
  fi
  sleep 1
done

cat "$log_dir/server.log" >&2
echo "The production server did not become ready. Run npm run build first." >&2
exit 1
