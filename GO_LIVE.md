# Go-Live Checklist

## Deployment Target

- API will be deployed to: `https://api.therealhumans.app`
- Custom domain configured in `wrangler.jsonc`

## Auth

- Set the Twitter/X OAuth callback URL in the Twitter Developer Portal to: `https://your-api-url.com/api/auth/callback/twitter`
- Set `TWITTER_CLIENT_ID` and `TWITTER_CLIENT_SECRET` as Cloudflare Worker secrets for production.
- Set `BETTER_AUTH_SECRET` as a Cloudflare Worker secret for production (do not use the dev value).
- Set `API_URL` to the production API URL in Cloudflare Worker environment variables.
- Set `ALLOWED_ORIGINS` to include your production frontend URL(s) in Cloudflare Worker environment variables.
- Apply D1 migrations to the remote database: `wrangler d1 migrations apply the-real-humans --remote`
- Ensure users sign in again after deploy so Twitter/X handle mappings are populated in `x_handle_map` for profile URLs.

## Durable Objects

- Deploy the API worker so Wrangler applies the Durable Object migration for `DurableUser` (`migrations.tag = v1`).
- Deploy the API worker so Wrangler applies Durable Object migrations up through `v3` (includes new `DurableGroup`).
- Verify new workflow bindings are present after deploy:
  - `RECOMPUTE_GROUP_MEMBERSHIP_WORKFLOW`
  - `RECONCILE_USER_GROUPS_WORKFLOW`

## Local Dev Flags

- Keep `DEV` as a local-only value (`.dev.vars`) and do not set it in production.
- Verify production environments do not expose local-only endpoints guarded by `DEV=true`.

## Admin App

### D1 Migration

- Apply the `banned` column migration: `wrangler d1 migrations apply the-real-humans --remote` (from `apps/api/`)
- Apply the groups schema migration (`drizzle/0002_groups.sql`) to remote D1:
  - `wrangler d1 migrations apply the-real-humans --remote` (from `apps/api/`)

### Cloudflare Access

1. In Zero Trust dashboard, create an Access Application for `admin.therealhumans.app`
2. Configure access policies (e.g., email allowlist for admin team)
3. Copy the **Application Audience (AUD)** tag

### API Worker Secrets (for admin routes)

- Set `CF_ACCESS_AUD` to the Application Audience tag from step above
- Set `CF_ACCESS_TEAM_DOMAIN` to your team's CF Access domain (e.g., `yourteam.cloudflareaccess.com`)
- Add `https://admin.therealhumans.app` to `ALLOWED_ORIGINS` (defense-in-depth)

### Deploy Admin Worker

- From `apps/admin/`: `pnpm deploy` (runs `vite build && wrangler deploy`)
- The admin worker is deployed as `trh-admin` with custom domain `admin.therealhumans.app`
- Ensure the custom domain DNS record exists in Cloudflare

### Admin Environment

- Set `API_URL` as an environment variable on the admin worker pointing to `https://api.therealhumans.app`

## Analytics

- AE dataset was renamed from `platform_events` to `platform_events_v2` (fresh start)
- D1 `analytics_backfill` table tracks idempotent backfill state — already applied remotely
- After deploying API, run backfill from admin dashboard to populate the new AE dataset
