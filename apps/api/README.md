```txt
npm install
npm run dev
```

```txt
npm run deploy
```

Local seed workflow for feed/follow/top-friends testing:

```txt
pnpm seed:local
```

- `/api/dev/*` routes are mounted only when runtime `DEV=true`.
- Endpoints are accepted only on loopback hosts (`localhost`, `127.0.0.1`, `::1`).
- `pnpm seed:local` prints command help and checks whether API is reachable on `localhost:8787`.

Create fake users + random graph and attach a target local user:

```txt
pnpm seed:local add <id> --users <number> --connections <number>
```

- `--users`/`-u`: how many fake users to add
- `--connections`/`-c`: how many follower connections to add to `<id>`
- Also adds random graph edges equal to `3 x users`

Add mutual friends to an existing local user:

```txt
pnpm seed:local friend <id> <count>
```

- Adds `<count>` mutual friends to `<id>` (bidirectional follow edges)

List all local users and connection counts:

```txt
pnpm seed:local list
```

Reset local D1 tables using hard-coded SQL delete operations:

```txt
pnpm seed:local reset
```

[For generating/synchronizing types based on your Worker configuration run](https://developers.cloudflare.com/workers/wrangler/commands/#types):

```txt
npm run cf-typegen
```

Pass the `CloudflareBindings` as generics when instantiation `Hono`:

```ts
// src/index.ts
const app = new Hono<{ Bindings: CloudflareBindings }>()
```
