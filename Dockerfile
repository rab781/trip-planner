# syntax=docker/dockerfile:1

# ---- 1. PHP dependencies -------------------------------------------------------
FROM dunglas/frankenphp:1-php8.4 AS vendor
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
RUN install-php-extensions pdo_pgsql intl zip
WORKDIR /app
ENV COMPOSER_ALLOW_SUPERUSER=1
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction
COPY . .
RUN composer dump-autoload --no-dev --optimize --no-scripts

# ---- 2. Frontend assets --------------------------------------------------------
FROM node:22-slim AS assets
RUN npm install -g pnpm@12
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY vite.config.js tailwind.config.js postcss.config.js jsconfig.json ./
COPY resources ./resources
COPY public ./public
RUN pnpm run build

# ---- 3. Runtime ----------------------------------------------------------------
FROM dunglas/frankenphp:1-php8.4
RUN install-php-extensions pdo_pgsql intl zip opcache
WORKDIR /app
COPY --from=vendor /app /app
COPY --from=assets /app/public/build /app/public/build
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh

RUN mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && chmod +x /usr/local/bin/entrypoint.sh \
    && php artisan package:discover --ansi

# The base image gives the frankenphp binary a file capability (bind to ports
# below 1024). Hosts that drop capabilities, such as Render, then refuse to run
# it ("exec: frankenphp: Operation not permitted"). We listen on a high port, so
# the capability is not needed.
RUN setcap -r /usr/local/bin/frankenphp

# Render sets PORT; the entrypoint turns it into the Caddy listen address.
ENV APP_ENV=production \
    APP_DEBUG=false
EXPOSE 10000
ENTRYPOINT ["entrypoint.sh"]
