#!/usr/bin/env bash
# Serves the build with the production Caddyfile and checks what visitors receive. Needs Docker.
set -euo pipefail

url=http://localhost:8080
container=$(docker run --detach --publish 8080:8080 \
  --env SITE_ADDRESS=http://:8080 --env SITE_ROOT=/srv \
  --volume "$PWD/deploy/Caddyfile:/etc/caddy/Caddyfile:ro" \
  --volume "$PWD/dist/client:/srv:ro" \
  caddy:2.11-alpine)
trap 'docker logs "$container" | tail -5; docker rm --force "$container" >/dev/null' EXIT

curl --silent --retry 20 --retry-delay 1 --retry-all-errors --output /dev/null "$url"

# expect <path> <text that the response headers must contain>
expect() {
  if ! curl --silent --head --header 'Accept-Encoding: br' "$url$1" | grep --ignore-case --quiet --fixed-strings "$2"; then
    echo "FAILED: $1 does not send: $2"
    exit 1
  fi
  echo "ok: $1 sends $2"
}

asset=/assets/$(basename "$(ls dist/client/assets/*.js | head -1)")

expect / '200 OK'
expect / 'Content-Encoding: br'
expect / 'Cache-Control: no-cache'
expect / "frame-ancestors 'none'"
expect / 'X-Content-Type-Options: nosniff'
expect "$asset" 'immutable'
expect /missing '404 Not Found'
expect /assets/missing.js 'Cache-Control: no-store'

docker stats --no-stream --format 'Memory in use: {{.MemUsage}}' "$container"
