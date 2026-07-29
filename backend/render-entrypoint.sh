#!/usr/bin/env sh
set -e

php artisan config:clear
php artisan route:clear
php artisan view:clear

php artisan storage:link || true

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  php artisan migrate --force
fi

if [ "${RUN_SEEDERS:-false}" = "true" ]; then
  php artisan db:seed --class=RolesAndPermissionsSeeder --force
fi

php artisan config:cache
php artisan route:cache
php artisan view:cache

exec "$@"
