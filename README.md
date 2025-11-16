# Website Analytics Backend

## Overview
Simple scalable backend for collecting website/mobile analytics events. Built with Node.js, Express, PostgreSQL, and Redis (for rate-limiting). API keys follow format: `<keyId>.<secret>`.

## Quick local run (dev)
1. Copy `.env.example` to `.env` and adjust if necessary.
2. Run `docker-compose up` (starts app, postgres, redis). App uses nodemon in dev.
3. Initialize DB schema:
   - If `psql` available locally: `psql $DATABASE_URL -f sql/schema.sql`
   - Or connect to Postgres container and run `sql/schema.sql`.
4. Register an app:


## Endpoints
- `POST /api/auth/register` — register app + returns API key (raw).
- `GET /api/auth/api-key?app_id=...&owner_email=...` — list key metadata for app.
- `POST /api/auth/revoke` — revoke key (body: { keyId }).
- `POST /api/auth/regenerate` — revoke app keys & create new (body: { app_id }).
- `POST /api/analytics/collect` — ingest event (requires `x-api-key` header).
- `GET /api/analytics/event-summary` — query aggregated event summary.
- `GET /api/analytics/user-stats?userId=...` — stats for user.

## Deployment
- Create repo, push, connect to Render/Railway and add environment variables:
- `DATABASE_URL`, `REDIS_URL`, `API_KEY_HASH_SECRET`, `RATE_LIMIT_PER_MIN`
- Connect GitHub and deploy the app. Ensure port 3000 is exposed.

## Further improvements
- Add authentication for owners (Google OAuth onboarding).
- Add caching for summary queries (Redis).
- Add background workers for heavy aggregation or streaming ingestion (Kafka).
- Add tests and CI.

