#!/bin/sh
set -e

# Caddy listens on the port the platform gives us (Render uses PORT, default 10000).
# A bare ":port" address also turns off Caddy's automatic HTTPS, which the
# platform's load balancer already provides.
export SERVER_NAME=":${PORT:-10000}"

# Build the framework caches from the real environment variables.
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan event:cache

# Run pending migrations on every start. Set RUN_MIGRATIONS=false to skip them.
if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
    php artisan migrate --force
fi

exec frankenphp run --config /etc/frankenphp/Caddyfile --adapter caddyfile
