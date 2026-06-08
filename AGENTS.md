# AGENTS.md — MPTMS (Multi-Platform Tourist Management System)

## Working directory

All development happens inside **`tourism-system/`**, not the repo root. The `admin/`, `tour_guide/`, and `tourist/` directories are empty placeholders for future frontend apps.

## Stack

PHP ^8.2, Laravel 12, SQLite (local dev) / MySQL 8.0 (production), Tailwind CSS 4, Vite 7, Axios, PHPUnit 11.5, Laravel Pint 1.24.

## Developer commands

All run from `tourism-system/`:

```bash
composer run dev        # Launches 4 services concurrently: server, queue worker, pail (logs), vite HMR
composer run test       # php artisan config:clear && php artisan test
composer run setup      # Full first-time setup (install, env, migrate, npm build)
./vendor/bin/pint       # Lint/format PHP (no composer script, run directly)
npm run build           # Production Vite build
npm run dev             # Vite dev server (HMR) — already included in `composer run dev`
```

## Key architecture

- **Single API backend** — all routes in `routes/api.php`, no separate admin/tourist/guide apps yet.
- **API auth**: Laravel Sanctum (token-based).
- **Role middleware**: `role:tourist`, `role:guide`, `role:admin` applied as route groups.
- **Some routes use inline closures** in `routes/api.php` instead of controllers (especially simple list endpoints).
- **Queue driver**: `database` — requires `php artisan queue:listen` running (handled by `composer run dev`).
- **Session driver**: `database` — `sessions` table must exist.

## Database

- **Local dev uses SQLite** (`database/database.sqlite`), **production targets MySQL 8.0**.
- `migrations/` are the source of truth for schema. `schema.sql` at repo root is a reference design doc only — it includes MySQL-specific triggers **not** replicated in migrations.
- **DatabaseSeeder is broken**: uses `'name'` column but users table has `full_name`. Fix before running seeder.

## Tests

- SQLite in-memory, `BCRYPT_ROUNDS=4` for speed. Only two placeholder tests exist.
- Run: `composer run test` (clears config cache first, then `php artisan test`).
- `QUEUE_CONNECTION=sync` in test env — no queue worker needed during tests.

## Third-party integrations (all require `.env` keys)

| Service | Purpose | Status |
|---|---|---|
| Cloudinary | Image upload/CDN | Implemented |
| PayMongo | PH payments (GCash, Card, PayMaya) | Implemented |
| Semaphore | PH SMS | Implemented |
| Firebase (FCM) | Push notifications | **Stub only** — `NotificationController::sendPushNotifications()` logs but doesn't actually call FCM |

## Conventions

- Controllers live in `app/Http/Controllers/Api/` (standard REST) and `app/Http/Controllers/Api/Admin/` (admin panel).
- Models use snake_case table names per Laravel defaults (e.g., `tourist_spots`, `tour_packages`).
- Booking references format: `BK-YYMMDD-XXXX`.
- QR tickets use 64-char hex tokens (`bin2hex(random_bytes(32))`).

## Missing infrastructure

- No CI/CD configured (no GitHub Actions, no Docker Compose outside of Sail).
- Sail is available as a dev dependency but not yet configured (`php artisan sail:install` not run).