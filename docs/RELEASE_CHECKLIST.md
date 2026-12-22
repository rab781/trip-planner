# Release Checklist

Work through this list in order before every deploy. Every command was run on Windows PowerShell with PHP 8.4.28 (NTS) and Composer 2.11.3, where `php` is not on `PATH`. Use the full PHP path shown below, or add PHP to `PATH` and use `php` directly.

```powershell
$PHP = "C:\Users\MSI\AppData\Local\Microsoft\WinGet\Packages\PHP.PHP.NTS.8.4_Microsoft.Winget.Source_8wekyb3d8bbwe\php.exe"
$COMPOSER = "C:\Users\MSI\tools\composer\composer.phar"
```

On Linux or macOS, replace `& $PHP` with `php` and `& $PHP $COMPOSER` with `composer`.

## 1. Versions (security)

- [ ] PHP is 8.4.29 or newer (the 17 December 2026 security release; 8.4.28 does not have those fixes). The locked packages do not install on 8.3.

  ```powershell
  & $PHP -v
  ```

  Expected: `PHP 8.4.29 (cli)` or a newer patch release.

- [ ] Laravel framework is 12.74.0 or newer.

  ```powershell
  & $PHP artisan --version
  ```

  Expected: `Laravel Framework 12.75.0` or newer. The same version is pinned in `composer.lock`.

- [ ] No open advisories.

  ```powershell
  & $PHP $COMPOSER audit
  ```

  Expected: `No security vulnerability advisories found`. **Status at the time of writing: 7 advisories are open** (phpunit/phpunit, psy/psysh via laravel/tinker, and symfony/yaml). Resolve them or record an accepted-risk note in the release PR before deploying.

## 2. Environment (`.env` on the server)

- [ ] `APP_ENV=production`
- [ ] `APP_DEBUG=false`. Stack traces must never reach users.
- [ ] `APP_URL` starts with `https://`.
- [ ] `CHUTES_API_TOKEN` is set to the live token. Without it the chatbot returns 503 with a message, and it cannot generate itineraries with AI.
- [ ] `APP_KEY` is set (`php artisan key:generate` has been run once on this server).
- [ ] `.env` is not committed. Only `.env.example` is tracked.

## 3. Code and tests

- [ ] Branch is up to date and the release PR has been reviewed.
- [ ] Test suite passes.

  ```powershell
  & $PHP artisan test
  ```

  Expected: `Tests: N passed` with 0 failed. The count at the end of this roadmap is 91 passed.

- [ ] Frontend builds.

  ```powershell
  pnpm run build
  ```

  Expected: `✓ built in ...` with no errors. Run it with `pnpm`, not `npm`.

## 4. Database

- [ ] Back up the SQLite file (`database/database.sqlite`) or the production database.
- [ ] Apply migrations.

  ```powershell
  & $PHP artisan migrate --force
  ```

  Expected: every migration shows `DONE`.

## 5. Caches

Run these after `.env` and the code are final. They must complete without errors.

- [ ] Cache configuration and routes.

  ```powershell
  & $PHP artisan config:cache
  & $PHP artisan route:cache
  ```

  Expected: `Configuration cached successfully` and `Routes cached successfully`.

- [ ] Clear the caches again when `.env` or routes change, because a stale cache hides the change.

  ```powershell
  & $PHP artisan config:clear
  & $PHP artisan route:clear
  ```

  Note: `composer test` runs `config:clear` before the tests, so the test run is not affected by a config cache.

## 6. After deploy

- [ ] `GET /up` returns 200.
- [ ] Log in as a regular user and open `/itineraries`.
- [ ] Log in as an admin and open `/admin/dashboard` and `/admin/reports`.
- [ ] Send one chatbot message. Expected: an answer, or a readable 503 message if the Chutes token is missing or the service is down. No error page.
- [ ] Check `storage/logs/laravel.log` for new errors in the first 15 minutes.

## Setup commands (new machine or fresh clone)

Commands marked **re-run** were executed on the development machine while preparing this checklist. The others come from the README and the roadmap's Phase 0 and were not re-run here.

| Purpose | Command | Status |
|---------|---------|--------|
| Install PHP dependencies | `& $PHP $COMPOSER install` | Re-run (`install --dry-run`: nothing to install) |
| Create environment file | `Copy-Item .env.example .env` (Windows) or `cp .env.example .env` | Not re-run |
| Generate app key | `& $PHP artisan key:generate` | Not re-run (key already set) |
| Install frontend dependencies | `pnpm install` | Re-run with `--frozen-lockfile` |
| Create SQLite file | `New-Item -ItemType File database\database.sqlite` (Windows) or `touch database/database.sqlite` | Not re-run (file exists) |
| Migrate | `& $PHP artisan migrate --force` | Re-run (all migrations DONE) |
| Run tests | `& $PHP artisan test` | Re-run |
| Build frontend | `pnpm run build` | Re-run |
| Check dependency advisories | `& $PHP $COMPOSER audit` | Re-run (7 advisories open) |
| Cache config and routes | `& $PHP artisan config:cache` and `& $PHP artisan route:cache` | Re-run (both succeeded, then cleared) |

Notes:

- `pnpm install` may print `Ignored build scripts: esbuild`. The build still succeeds; run `pnpm approve-builds` only if esbuild's postinstall step is actually needed.
- `composer setup` and `composer dev` use `pnpm` (see `composer.json`). Both require `pnpm` on `PATH`.
