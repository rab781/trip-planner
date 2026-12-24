# Deploy: Render (free) + Supabase (database)

The app runs as one Docker web service on Render. The database is a Supabase
Postgres project. Sessions and cache are stored in that database, so nothing
important lives on Render's temporary disk.

Free-tier limits change, so check both pricing pages before you start. On
Render's free plan the service sleeps after about 15 minutes without traffic, and
the first request afterwards can take about a minute.

## 1. Supabase

1. Create a project and note the database password.
2. Open **Connect** in the dashboard and copy the **Session pooler** string (port
   5432). It looks like
   `postgresql://postgres.<ref>:<password>@<host>:5432/postgres`. If the password
   has special characters, URL-encode them.

Use the session pooler, not the transaction pooler (port 6543). The transaction
pooler does not support prepared statements, and the workaround (PDO emulated
prepares) makes Postgres reject this app's boolean column, so seeding fails. The
direct connection also works if your host can reach it over IPv6.

## 2. Render

1. Push this repository to GitHub, then in Render choose **New > Blueprint** and
   select the repository. It reads [render.yaml](../render.yaml).
2. Fill in the variables marked as secrets:

   | Variable | Value |
   | --- | --- |
   | `APP_KEY` | Generate with `php artisan key:generate --show` |
   | `APP_URL` | The service URL, for example `https://trip-planner.onrender.com` (no trailing slash) |
   | `DB_URL` | The Supabase session pooler string |
   | `CHUTES_API_TOKEN` | Your Chutes AI token, or leave empty to disable the chatbot |

   `APP_URL` must match the real host: Sanctum uses it to decide which requests
   get session cookies, and Laravel uses it for generated links.
3. Deploy. On every start the container caches the config and routes, then runs
   `php artisan migrate --force`.

## 3. Seed the reference data (once)

The seeder fills cities, categories, zones, destinations, ticket variants and
transport rates. It is not safe to run twice. In production
(`APP_ENV=production`) it does **not** create the demo accounts, which all use
the password `password`. It creates one admin from two variables.

Render's free plan has no shell, so run the seeder from your own computer against
Supabase. Do not save these values in `.env`:

```powershell
$env:APP_ENV = "production"
$env:DB_CONNECTION = "pgsql"
$env:DB_URL = "<session pooler string>"
$env:DB_SSLMODE = "require"
$env:SEED_ADMIN_EMAIL = "<your admin email>"
$env:SEED_ADMIN_PASSWORD = "<a long password>"
php artisan migrate --force
php artisan db:seed --force
```

To seed the demo accounts and sample itineraries anyway (for a public demo), set
`SEED_DEMO_DATA=true`.

## 4. Things to know

- **Real client IP.** `TRUSTED_PROXIES=*` makes Laravel trust `X-Forwarded-*`
  headers from any peer, which the app needs behind Render's load balancer. A
  client could therefore fake its IP, which weakens the chatbot rate limit.
- **Uploads.** Files written to the container disk disappear on every deploy or
  sleep. The admin destination form currently does not save thumbnails to the
  database at all, so nothing depends on the disk today.
- **Logs** go to stderr and show up in Render's log viewer.
- **Free Supabase projects** may be paused after a period of inactivity. Check
  Supabase's current policy.
- **PHP version.** The image uses the latest `dunglas/frankenphp:1-php8.4`. Rebuild
  it after each PHP security release so it picks up the patched PHP (8.4.29 or
  newer).
