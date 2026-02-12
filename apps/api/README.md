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

Create fake users + random graph:

```txt
pnpm seed:local add <number>
```

- `<number>`: how many fake users to add
- Automatically adds random graph edges equal to `3 x users` (30% fill)

Add mutual friends to an existing local user:

```txt
pnpm seed:local friend <id> <count>
```

- Adds `<count>` mutual friends to `<id>` (bidirectional follow edges)

List all local users and connection counts:

```txt
pnpm seed:local list
```

Reset local data while preserving real auth accounts:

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
