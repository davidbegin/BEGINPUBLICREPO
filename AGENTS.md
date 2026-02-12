# Type script styles

- Never use barrel files. Everything should simply required, no batch requiring.

## ALL CHANGES

- every time you make a change, YOU MUST run typecheck, then lint, then format.
- if typechecking fails, fix it before proceeding
- if any lint appears, fix it before proceeding.
- if formatting makes code invalid or inconsistent, fix it before proceeding.
- keep running this until there is no typecheck, lint, or formatting failure.
- never use type assertions (`as ...`) to silence type errors. fix the underlying types/interfaces so TypeScript remains trustworthy.

### Initialize Project

- create .npmrc with the following:

```
stream=true
reporter=append-only
```

- create a folder called apps and a folder called packages
  - apps are for things we are going to deploy with zephyr (both hosts and mfes)
  - packages are for shared logic and or configuration (such as tsconfig). they are plain old javascript modules
- shared tsconfig for all packages and apps
  - The packages/repo-tsconfig package provides shared TypeScript configurations for the entire monorepo. All apps and packages must extend from it via pnpm workspace dependency.
  - packages/repo-tsconfig/base.json - base compilerOptions shared by all projects. set strictest settings
  - packages/repo-tsconfig/react.json - extends base.json, adds "jsx": "react-jsx". Used by all React apps (hosts and MFEs)
  - for consuming
    - Add "repo-tsconfig": "workspace:\*" to the consumer's devDependencies
    - In the consumer's tsconfig.json:

```
{
  extends: repo-tsconfig/react.json,
  include: [src]
}
```

<Rule>All tsconfig.json files in apps and packages MUST extend from repo-tsconfig. Never duplicate compilerOptions that belong in the shared config.</Rule>

### Initializing Host

hosts are in the apps folder

- pnpm create rsbuild@latest apps/<hostName> --template react-ts --tools rstest,tailwindcss --packageName <hostName>
- make sure you follow the TanStack section thoroughly for Hosts
- pnpx with-zephyr (in the host directory)
- add oxlint to the host, and use pnpm workspaces for versioning
- install TanStack Router directly in RSBuild apps (do NOT scaffold with create-tsrouter-app)
  - pnpm add @tanstack/react-router zod
  - pnpm add react@^19 react-dom@^19
  - pnpm add -D @types/react@^19 @types/react-dom@^19
- make sure that host has a bootstrap pattern approach

```typescript
// <name>/src/entry.ts
import('./bootstrap');
```

RSBuild file should contain at a minimum:
@module-federation/rsbuild-plugin
zephyr-rsbuild-rplugin

and all the other plugins for building react, oxlint, and any other supportin libs

we need a defaultRemotes specified as an empty object to begin with since there is no
MFEs upon host creation

Here is a simple example:

```typescript
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { withZephyr } from 'zephyr-rsbuild-plugin';

const defaultRemotes = {
  // ... MFEs <name>: true,
} as const;

export default defineConfig({
  server: {
    port: 3000,
  },
  tools: {
    rspack: {
      output: {
        uniqueName: 'host',
        publicPath: 'auto',
      },
    },
  },
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'host',
      remotes: defaultRemotes,
      shared: {
        react: {
          singleton: true,
        },
        'react-dom': {
          singleton: true,
        },
      },
    }),
    withZephyr(),
  ],
});
```

## Initializing

<Rule>Everything is done with pnpm and pnpx</Rule>
<Rule>MFEs and Hosts name's must be valid javascript identifiers</Rule>
<Rule>Use PNPM workspaces</Rule>
<Rule>We use Module Federation</Rule>
<Rule>After every change, execute typechecking, then linting, then formatting. Do not run build as part of agent validation.</Rule>
<Rule>`pnpm dev` must run ALL apps simultaneously in watch mode, building continuously with Zephyr Cloud URLs. Never use localhost dev servers - all development happens through Zephyr Cloud edge deployment.</Rule>

### Top Level Commands

build, lint, test, dev, and format commands that will build the host and all MFEs.

- **dev**: `pnpm dev` runs ALL apps in parallel with `pnpm -r --parallel dev`
  - MFEs and Hosts: `rsbuild build --watch` with Zephyr Cloud deployment
  - API: `wrangler dev` for Cloudflare Workers
  - No localhost servers - all access via Zephyr Cloud URLs
  - Apps automatically rebuild and redeploy on file changes
- **build**: `pnpm -r build` - production builds for all apps
- **lint**: `pnpm -r lint` - lint all apps
- **test**: `pnpm -r test` - test all apps
- **format**: `pnpm -r format` - format all apps

This should be done when creating the host

### MFEs

<Rule>Make sure you follow the TanStack section for MFEs</Rule>
<Rule>The main app component should be named after the MFE or Host. Example: theFeed MFE exports theFeed/TheFeed and the file name is TheFeed.tsx and component name is TheFeed</Rule>
<Rule>the main app component MUST use `export default` (not named export). React.lazy() requires a default export — a named export will cause React error #306 at runtime.</Rule>
<Rule>Do not expose `./App` from MFEs. Expose the component with the MFE name (example: `./TheFeed`).</Rule>
<Rule>MFEs using Tailwind must import a CSS file containing `@import 'tailwindcss';` from the exposed module/component so styles load across federation boundaries.</Rule>
<Rule>All MFEs must install and run oxlint (via each MFE's `lint` script).</Rule>

#### Updates to Host:

##### <host>/package.json

```json
  "zephyr:dependencies": {
    ... other deps ...
    "<new_mfe>": "left@workspace:*",
  }
```

##### <host>/rsbuild.config.ts

```typescript
const defaultRemotes = {
    // ... other remotes ...
    <new_mfe>: '',
} as const;
```

##### <host>/src/App.tsx

const NewMFEName = lazy(() => import("new_mfe/NewMFEName"));

#### MFE Init

MFE entries should follow the same bootstrap pattern for their entry file:

```typescript
import('./index');
export {};
```

<new_mfe>/src/index.ts

- should assume full app rendering (getting root element)

<new_mfe>/src/NewMFEName.tsx
the MFE's main component entry point. This should be the thing that is lazy imported in the host application

#### Example MFE RSBuild

```typescript
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { withZephyr } from 'zephyr-rsbuild-plugin';

// Docs: https://rsbuild.rs/config/
export default defineConfig({
  server: {
    port: 3001,
  },
  source: {
    entry: {
      index: {
        import: './src/entry.ts',
        html: true,
      },
    },
  },
  tools: {
    rspack: {
      output: {
        publicPath: 'auto',
        uniqueName: 'masher',
      },
    },
  },
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'masher',
      exposes: {
        './Masher': './src/Masher',
      },
      filename: 'remoteEntry.js',
      shared: {
        react: {
          singleton: true,
        },
        'react-dom': {
          singleton: true,
        },
      },
    }),
    withZephyr(),
  ],
});
```

### TanStack Router - Host Creation

- Host routing should be file-based for host-owned pages/layouts.
- Keep host-owned route files in the host route tree; this is preferred for local host routes.
- At federation boundaries, host route files should explicitly mount MFEs via lazy imports (example: `lazy(() => import("the_feed/TheFeed"))`).
- Host owns browser history and top-level route boundaries; MFEs must not control global navigation state.
- Use route-level loaders for host data/auth checks and route-level pending/error/notFound boundaries.

### TanStack Router - MFE Creation

- MFEs are still created with RSBuild; TanStack Router is installed manually when needed.
- If an MFE is consumed by a host, expose named components/modules and let the host own URL structure.
- If an MFE also runs standalone, it may use its own TanStack file-based route tree for standalone mode.
- Keep host-consumed MFE entry contracts stable and explicit (named exposure + matching component filename).
- MFE route components that are host-imported must use `export default`.

### TanStack Router - Shared Rules (Host + MFE)

<Rule>Do not use `create-tsrouter-app` in this repo. RSBuild is the only project creation command.</Rule>
<Rule>Use typed navigation APIs (`Link`, `useNavigate`) and typed params/search contracts. Do not build URLs with string concatenation.</Rule>
<Rule>Validate route search params in routes (`validateSearch`) and keep page-critical fetching in route loaders.</Rule>
<Rule>For Hono API calls from loaders/actions, use shared API client helpers, pass AbortSignal, and use `credentials: "include"` for cookie auth.</Rule>
<Rule>Use `import.meta.env.ZE_PUBLIC_PUBLIC_API_URL` on the frontend; never hardcode localhost or origin allowlists in route code.</Rule>

### Debugging (TanStack Router + Zephyr)

- install Router Devtools in hosts and standalone MFEs: `pnpm add -D @tanstack/router-devtools`
- when using TanStack Query, install Query Devtools: `pnpm add -D @tanstack/react-query-devtools`
- Host should always include Router Devtools wiring because host owns top-level navigation
- standalone MFEs should include Router Devtools wiring; component-only remotes may skip it
- render devtools only when enabled:

```typescript
const showRouterDevtools =
  import.meta.env.DEV || import.meta.env.PUBLIC_ENABLE_ROUTER_DEVTOOLS === 'true';
```

- Zephyr testing does not imply localhost. Control devtools with build mode (`import.meta.env.DEV`) and optional flag (`PUBLIC_ENABLE_ROUTER_DEVTOOLS`)

### Durable Objects

- `Env` is the global interface alias of `Cloudflare.Env` (generated by `wrangler types`). Use `Env` everywhere in app code, never `Cloudflare.Env` directly.
- all DOs in this project use SQLite storage (`new_sqlite_classes` in wrangler.jsonc)
- SQLite-backed DOs have three storage APIs — all ultimately backed by SQLite:
  - **SQL API** (`ctx.storage.sql.exec`) — raw SQL, sync, for relational data via drizzle
  - **Async KV API** (`ctx.storage.get/put/delete`) — async, serializes to a hidden `_cf_KV` SQLite table
  - **Sync KV API** (`ctx.storage.kv.get/put/delete`) — sync variant of same hidden table
- both KV APIs share the same `SqliteKv` instance and `_cf_KV` table in the workerd runtime (confirmed via workerd source: `src/workerd/util/sqlite-kv.c++`)
- prefer **sync KV** (`ctx.storage.kv`) over async KV (`ctx.storage.get/put`) — simpler, no `await`, same SQLite backing. Use for simple key-value state (e.g. caching a user object).
- drizzle-orm `durable-sqlite` wraps the sync SQL API; its methods return promises but execute synchronously under the hood
- every Durable Object constructor MUST call `ctx.blockConcurrencyWhile(...)` for startup initialization. If a DO has SQL schema migrations (Drizzle or raw SQL), run them inside that block (`await this.migrate()`) before serving any RPC/fetch calls. Do not create dummy migrations for KV-only DOs.

#### DurableUser

- one instance per user, keyed by `user.id` via `getByName(userId)`
- stores user profile in sync KV (`ctx.storage.kv`)
- stores authored post references (`post` table: `post_id` PK + `timestamp`) — posts this user created
- stores feed references (`feed` table: `post_id` PK + `timestamp`) — posts this user should see (followed users')
- stores follower relationships (`follower` table: `follower_id` PK + `timestamp`) — who follows this user
- stores following relationships (`following` table: `following_id` PK + `timestamp`) — who this user follows
- methods: `createUser`, `createPost`, `listPosts`, `removePost`, `addToFeed`, `removeFromFeed`, `listFeed`, `getStoredUser`, `insertFollowerUserId`, `removeFollower`, `getFollowers`, `addFollowing`, `removeFollowing`, `getFollowing`

#### DurablePost

- one instance per post, keyed by `postId` via `getByName(postId)`
- stores the full post (content, likes, comments, userId, timestamp) in sync KV (`ctx.storage.kv`)
- kicks off `CREATE_POST_WORKFLOW` after creating a post
- methods: `createPost`, `getPost`, `deletePost`, `restorePost`

#### Workflows

- `step.do` and `step.undo` results are **cached** by the Cloudflare Workflows runtime — once a step completes, re-invocations replay the cached result; the `run`/`undo` callbacks do not re-execute
- DO mutations should still be idempotent (`onConflictDoNothing`) as a defense-in-depth measure
- `CreatePostWorkflow` fans out a new post to followers' feeds
  - adds post ref to author's `post` table (authored)
  - fan-out queries the author's DurableUser for followers (not D1 `user` table)
  - each follower write adds to the follower's `feed` table (not their `post` table)
  - fan-out writes all followers' feeds in a single batched step (`Promise.all`) with 3 retries
- `FollowUserWorkflow` synchronizes follow state across two DurableUser instances (bidirectional: follower on B + following on A)
- `UnfollowUserWorkflow` removes follow state across two DurableUser instances (inverse of FollowUserWorkflow)
  - removes A from B's follower table, removes B from A's following table
  - self-unfollow guard (`NonRetryableError`)
- `DeletePostWorkflow` removes a post and fans out deletion to all followers' feeds (inverse of CreatePostWorkflow)
  - snapshots the post + fetches followers for rollback data
  - fan-out: removes post ref from each follower's `feed` table (each its own durable step)
  - removes post ref from author's `post` table, then deletes from DurablePost
  - rollback uses `restorePost` (not `createPost`) to avoid re-triggering CreatePostWorkflow
- all workflows use `cf-workflow-rollback` for saga-style compensation on failure

### APIs

- Never use barrel files.
  <Rule>Never use `@cloudflare/workers-types`. Use `wrangler types` / `cf-typegen` to generate worker-configuration.d.ts for bindings and runtime types.</Rule>
- `wrangler types` reads `.dev.vars` to generate string env vars into `Cloudflare.Env`. Without `.dev.vars`, only bindings (D1, DOs, Workflows) appear in the generated types. Always create `.dev.vars` with at least dummy values so `wrangler types` produces a complete `Cloudflare.Env`.
- when creating any changes that require new actions to be performed before going into production
  1. inform the user
  2. put those changes in GO_LIVE.md

* use pnpm create hono@latest api to create an API (if non exists)
* should be created in apps
* always use wrangler.jsonc and exists at the root of the app
* always create a healthcheck end point
* there is only one api
* api app should always just be called api
* when creating cloudflare things D1 i need you to create the database and just insert the id into wrangler.jsonc
* provide a better-auth secret and put it into .dev.vars, do not ask the user to do that
* when creating the ALLOWED_ORIGINS, make sure you prompt the user for the zephyr web address they will be using.
* wrangler.jsonc must include `"compatibility_flags": ["nodejs_compat"]` when using better-auth or other Node.js-dependent libraries
* API app must install and run oxlint (via the API app's `lint` script)

### API Contracts (Hono)

<Rule>API route inputs must be runtime-validated (for example with zod validators), and responses must be explicitly typed and returned from Hono handlers so frontend clients stay contract-safe.</Rule>
<Rule>Prefer single request shapes whenever practical: a frontend screen should usually make one API call, and each API handler should prefer one higher-level DO RPC that returns all needed fields (instead of multiple round trips for related data).</Rule>
<Rule>Prefer shared domain contracts in `packages` (for example `@real-humans/domain`) for request/response schemas and types that are used by both API and frontend. Keep this package lightweight with minimal dependencies (for example only zod).</Rule>

### Auth

- When you setup auth, please remind me to set the url to /api/auth/callback/<service>
- use better-auth with drizzle-orm adapter and Cloudflare D1 as the database (provider: "sqlite")
- install better-auth, drizzle-orm as dependencies; drizzle-kit as devDependency
- create D1 database with `wrangler d1 create <name>` and add the binding to wrangler.jsonc
- when creating the database, use the host name as the database.
- drizzle instance must be created per-request from `c.env.DB` binding, never at module scope
- use a factory function that takes the D1 binding and returns a betterAuth instance with drizzleAdapter
- generate the drizzle schema with `pnpm dlx @better-auth/cli@latest generate`
- mount auth on `/api/auth/*` in Hono, forwarding `c.req.raw` to the auth handler
- drizzle.config.ts must specify dialect "sqlite" and point to the schema file
- all auth tables (user, session, account, verification) come from better-auth's CLI — never define them manually
- use better auth's cookies because they safe and secure
- use API_URL ENV var to create the url or fallback to localhost:8787
- use ALLOWED_ORIGINS ENV var (comma-separated) for both Hono CORS `origin` and better-auth `trustedOrigins`; when unset in local dev, fallback to http://localhost:3000
- never hardcode origin allowlists in code; use `ALLOWED_ORIGINS` only (comma-separated). Add exact dev/staging/prod frontend origins there
- normalize origins before comparison (use URL `.origin`) so trailing slashes in ALLOWED_ORIGINS do not break matching
- for cross-origin cookie auth, set Better Auth cookie attributes dynamically: use `SameSite=None` with `Secure=true` when API_URL is HTTPS (or loopback localhost), otherwise use `SameSite=Lax`
- frontend auth client must use `import.meta.env.ZE_PUBLIC_PUBLIC_API_URL` and `fetchOptions.credentials = "include"`
- social sign-in callbackURL must be runtime origin-based (`window.location.origin`), not hardcoded localhost
- if there is an origin issue and a software engineer asks about it, make sure you first ask did he update his ALLOWED_ORIGINS with his UNCHANGING zephyr url (in dev.vars in apps/api)

* When you setup auth, please remind me to set the url to /api/auth/callback/<service>
* use better-auth with drizzle-orm adapter and Cloudflare D1 as the database (provider: "sqlite")
* install better-auth, drizzle-orm as dependencies; drizzle-kit as devDependency
* create D1 database with `wrangler d1 create <name>` and add the binding to wrangler.jsonc
* when creating the database, use the host name as the database.
* drizzle instance must be created per-request from `c.env.DB` binding, never at module scope
* use a factory function that takes the D1 binding and returns a betterAuth instance with drizzleAdapter
* generate the drizzle schema with `pnpm dlx @better-auth/cli@latest generate`
* mount auth on `/api/auth/*` in Hono, forwarding `c.req.raw` to the auth handler
* drizzle.config.ts must specify dialect "sqlite" and point to the schema file
* all auth tables (user, session, account, verification) come from better-auth's CLI — never define them manually
* use better auth's cookies because they safe and secure
* use API_URL ENV var to create the url or fallback to localhost:8787
* use ALLOWED_ORIGINS ENV var (comma-separated) for both Hono CORS `origin` and better-auth `trustedOrigins`; when unset in local dev, fallback to http://localhost:3000
* never hardcode origin allowlists in code; use `ALLOWED_ORIGINS` only (comma-separated). Add exact dev/staging/prod frontend origins there
* normalize origins before comparison (use URL `.origin`) so trailing slashes in ALLOWED_ORIGINS do not break matching
* for cross-origin cookie auth, set Better Auth cookie attributes dynamically: use `SameSite=None` with `Secure=true` when API_URL is HTTPS (or loopback localhost), otherwise use `SameSite=Lax`
* frontend auth client must use `import.meta.env.PUBLIC_API_URL` and `fetchOptions.credentials = "include"`
* social sign-in callbackURL must be runtime origin-based (`window.location.origin`), not hardcoded localhost
* if there is an origin issue and a software engineer asks about it, make sure you first ask did he update his ALLOWED_ORIGINS with his UNCHANGING zephyr url (in dev.vars in apps/api)

<Rule>better-auth's `handler(c.req.raw)` returns a raw Response that bypasses Hono's middleware pipeline. The auth route handler MUST copy CORS headers from `c.res` onto the better-auth response before returning it, otherwise the browser will block cross-origin requests.</Rule>

### Testing

All Cloudflare Worker tests use `vitest` with `@cloudflare/vitest-pool-workers`. This runs tests inside the Workers runtime (`workerd`) with real bindings — not mocks.

#### Dependencies

Every app that has tests must install:

```bash
pnpm add -D "vitest@~3.2.0" @cloudflare/vitest-pool-workers
```

#### Vitest Config

Each app with tests needs a `vitest.config.ts` at its root:

```typescript
import { defineWorkersConfig } from '@cloudflare/vitest-pool-workers/config';

export default defineWorkersConfig({
  test: {
    poolOptions: {
      workers: {
        wrangler: { configPath: './wrangler.jsonc' },
      },
    },
  },
});
```

#### Type Declarations

Create `test/env.d.ts` so `cloudflare:test` knows your binding types:

```typescript
declare module 'cloudflare:test' {
  interface ProvidedEnv extends Env {}
}
```

#### tsconfig

Test-specific tsconfigs should extend their app's `tsconfig.json` (e.g. `"extends": "./tsconfig.json"`) so they inherit repo-tsconfig transitively. Add `@cloudflare/vitest-pool-workers` to the `types` array:

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "types": ["./worker-configuration.d.ts", "node", "@cloudflare/vitest-pool-workers"]
  },
  "include": ["src", "test"]
}
```

#### Package.json Test Script

```json
"test": "vitest run"
```

Use `pnpm test` from the app directory or `pnpm -r test` from the repo root.

#### Testing Durable Objects

Since all DO methods are public async methods on the `DurableObject` subclass, `cloudflare:test` exposes them as RPC on the stub. Get a stub via `env.<BINDING>.getByName(key)` and call methods directly:

```typescript
import { env } from 'cloudflare:test';
import { describe, it, expect } from 'vitest';

describe('DurableUser', () => {
  it('should create a user and validate it exists', async () => {
    const userId = 'test-user-001';
    const stub = env.DURABLE_USER.getByName(userId);

    await stub.createUser({
      id: userId,
      name: 'Alice',
      email: 'alice@example.com',
      emailVerified: true,
      image: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const stored = await stub.getStoredUser();
    expect(stored).toBeDefined();
    expect(stored!.id).toBe(userId);
    expect(stored!.name).toBe('Alice');
  });
});
```

- Each unique `getByName` key gets its own isolated SQLite database, just like production.
- DO constructors (including `blockConcurrencyWhile` and migrations) run automatically on first access.
- No `runInDurableObject` needed when testing via the public RPC surface. Only use `runInDurableObject` when you need to inspect raw storage internals (e.g. `state.storage.sql.exec`, `state.storage.kv.get`) or access private fields.

#### Testing Workflows

Workflows are asynchronous and multi-step. Trigger a workflow instance, poll for completion, then verify side effects on DOs/D1:

```typescript
import { env } from 'cloudflare:test';
import { describe, it, expect } from 'vitest';

describe('CreatePostWorkflow', () => {
  it('should fan out post to followers', async () => {
    // Set up DOs first (create users, follow relationships)
    // ...

    // Trigger the workflow
    const instance = await env.CREATE_POST_WORKFLOW.create({
      id: 'test-run-1',
      params: { postId: 'post-abc', userId: 'user-123' },
    });

    // Poll for completion
    let status;
    do {
      status = await instance.status();
      if (status.status === 'running' || status.status === 'queued') {
        await new Promise((r) => setTimeout(r, 100));
      }
    } while (status.status === 'running' || status.status === 'queued');

    expect(status.status).toBe('complete');

    // Verify side effects on DOs
    const followerStub = env.DURABLE_USER.getByName('follower-456');
    const feed = await followerStub.listFeed();
    expect(feed).toContainEqual(expect.objectContaining({ postId: 'post-abc' }));
  });
});
```

#### Integration Tests via SELF

Use the `SELF` fetcher from `cloudflare:test` to test the full Hono handler stack (routes, middleware, CORS, auth):

```typescript
import { SELF } from 'cloudflare:test';
import { describe, it, expect } from 'vitest';

describe('API integration', () => {
  it('should return 200 from healthcheck', async () => {
    const res = await SELF.fetch('https://fake-host/healthcheck');
    expect(res.status).toBe(200);
  });
});
```

#### Other cloudflare:test Utilities

- `runInDurableObject(stub, callback)` — access DO instance internals and raw storage for verification. Temporarily replaces the DO's `fetch()` handler with your callback.
- `runDurableObjectAlarm(stub)` — immediately triggers a scheduled alarm without waiting for the timer.
- `listDurableObjectIds(namespace)` — lists all DO IDs that have been created in the test namespace.
- `introspectWorkflowInstance(binding, instanceId)` — inspect workflow step state for unit-testing workflows with known instance IDs.
- `introspectWorkflow(binding)` — inspect all instances of a workflow binding.

#### Isolated Storage

- Each test file gets an isolated miniflare environment by default, so DOs do not leak state between files.
- Apply checked-in migrations in test setup (`beforeAll`) so schema matches production.
- Do not create tables inline in tests. Test schema must come from repo migrations.
- For test schema setup, use the migration runner/pipeline (same migration path used by the app), not ad-hoc SQL execution in test code.
- Prefer shared migration helpers/scripts for tests; do not duplicate migration application logic per test file.
- Auth-dependent routes require seeding a session in D1 or bypassing auth in tests.

<Rule>The test script for all apps must be `vitest run`. Do not use `tsx --test` or `node --test`.</Rule>
<Rule>Never mock Cloudflare bindings. Tests run inside `workerd` with real simulated bindings via `@cloudflare/vitest-pool-workers`.</Rule>
<Rule>Never write raw SQL strings in test files for schema/migrations (no inline `CREATE TABLE`, `ALTER TABLE`, etc.). Use migration files/utilities only.</Rule>

# Migrations
- Use `pnpm run migrate:gen` to generate drizzle migrations for each DO and the base api.
- IT IS IMPORTANT TO NEVER EVER EVER EVER TRY TO MAKE MIGRATIONS YOURSELF.
- `pnpm run migrate:gen` now does two things automatically:
  1. runs `drizzle-kit generate` for each configured schema
  2. regenerates each DO `drizzle/migrations.ts` from `drizzle/migrations/meta/_journal.json`
- Durable Object drizzle configs should use sqlite + durable sqlite driver:
  - `dialect: "sqlite"`
  - `driver: "durable-sqlite"`
  - `schema: "./src/do/<name>/drizzle/schema.ts"`
  - `out: "./src/do/<name>/drizzle/migrations"`
- DO SQL migrations are imported as text modules; wrangler must include a text rule for SQL files.
  - In `apps/api/wrangler.jsonc`, keep a `rules` entry with `type: "Text"` and SQL globs that cover DO migration files.
- Durable Object constructors must run DB migrations inside `ctx.blockConcurrencyWhile(...)` before serving requests:
  - initialize drizzle with DO storage
  - call `await migrate(db, migrations)` inside the block
- Cloudflare `migrations` in wrangler are for Durable Object class lifecycle (new class/rename/delete), NOT drizzle SQL schema migrations. Keep these concerns separate.
