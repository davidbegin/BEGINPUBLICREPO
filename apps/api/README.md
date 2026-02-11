```txt
npm install
npm run dev
```

```txt
npm run deploy
```

Local seed workflow for feed/follow testing:

```txt
pnpm --filter api seed:local
```

- Uses `POST /api/dev/seed` and runs only when `DEV=true`.
- `/api/dev/*` routes are mounted only when runtime `DEV=true`.
- Endpoint is accepted only on loopback hosts (`localhost`, `127.0.0.1`, `::1`).
- Re-running is idempotent for the built-in fixtures.
- Optional: set `SEED_API_URL` if your local API is not `http://127.0.0.1:8787`.

[For generating/synchronizing types based on your Worker configuration run](https://developers.cloudflare.com/workers/wrangler/commands/#types):

```txt
npm run cf-typegen
```

Pass the `CloudflareBindings` as generics when instantiation `Hono`:

```ts
// src/index.ts
const app = new Hono<{ Bindings: CloudflareBindings }>()
```
