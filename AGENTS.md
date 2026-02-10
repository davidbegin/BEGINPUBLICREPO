# Type script styles
* Never use barrel files.  Everything should simply required, no batch requiring.

## ALL CHANGES
* every time you make a change, YOU MUST typecheck, lint, test, and build.
* if typechecking fails, fix it before proceeding
* if any lint appears, fix it before proceeding.
* if any test appears broken, fix it before proceeding.
* if the build doesnt work, fix it before proceeding.
* keep running this until there is no lint, test, or build failures.
* do not delete test to fix them, delete tests ONLY when a feature has been removed.
* when running tests make sure that you put a timeout so the tests dont run forever.

### Initialize Project
* create .npmrc with the following:
```
stream=true
reporter=append-only
```

* create a folder called apps and a folder called packages
  * apps are for things we are going to deploy with zephyr (both hosts and mfes)
  * packages are for shared logic and or configuration (such as tsconfig).  they are plain old javascript modules
* shared tsconfig for all packages and apps
  * The packages/repo-tsconfig package provides shared TypeScript configurations for the entire monorepo.  All apps and packages must extend from it via pnpm workspace dependency.
  * packages/repo-tsconfig/base.json - base compilerOptions shared by all projects. set strictest settings
  * packages/repo-tsconfig/react.json - extends base.json, adds "jsx": "react-jsx".  Used by all React apps (hosts and MFEs)
  * for consuming
    * Add "repo-tsconfig": "workspace:*" to the consumer's devDependencies
    * In the consumer's tsconfig.json:
```
{
  extends: repo-tsconfig/react.json,
  include: [src]
}
```
    * Test-specific tsconfigs should extend their app's tsconfig.json (e.g. "extends": "../tsconfig.json") so they inherit repo-tsconfig transitively

<Rule>All tsconfig.json files in apps and packages MUST extend from repo-tsconfig.  Never duplicate compilerOptions that belong in the shared config.</Rule>

### Initializing Host
hosts are in the apps folder

* pnpm create rsbuild@latest apps/<hostName> --template react-ts --tools rstest,tailwindcss --packageName <hostName>
* make sure you follow the TanStack section thoroughly for Hosts
* pnpx with-zephyr (in the host directory)
* add oxlint to the host, and use pnpm workspaces for versioning
* install TanStack Router directly in RSBuild apps (do NOT scaffold with create-tsrouter-app)
  * pnpm add @tanstack/react-router zod
  * pnpm add react@^19 react-dom@^19
  * pnpm add -D @types/react@^19 @types/react-dom@^19
* make sure that host has a bootstrap pattern approach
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
<Rule>After every change, execute formatting, linting, testing, and build to validate everything works</Rule>
<Rule>`pnpm dev` must run ALL apps simultaneously in watch mode, building continuously with Zephyr Cloud URLs. Never use localhost dev servers - all development happens through Zephyr Cloud edge deployment.</Rule>

### Top Level Commands
build, lint, test, dev, and format commands that will build the host and all MFEs.
* **dev**: `pnpm dev` runs ALL apps in parallel with `pnpm -r --parallel dev`
  * MFEs and Hosts: `rsbuild build --watch` with Zephyr Cloud deployment
  * API: `wrangler dev` for Cloudflare Workers
  * No localhost servers - all access via Zephyr Cloud URLs
  * Apps automatically rebuild and redeploy on file changes
* **build**: `pnpm -r build` - production builds for all apps
* **lint**: `pnpm -r lint` - lint all apps
* **test**: `pnpm -r test` - test all apps
* **format**: `pnpm -r format` - format all apps

This should be done when creating the host

### MFEs
<Rule>Make sure you follow the TanStack section for MFEs</Rule>
<Rule>The main app component should be named after the MFE or Host.  Example: theFeed MFE exports theFeed/TheFeed and the file name is TheFeed.tsx and component name is TheFeed</Rule>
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
import("./index")
export {}
```

<new_mfe>/src/index.ts
* should assume full app rendering (getting root element)

<new_mfe>/src/NewMFEName.tsx
the MFE's main component entry point.  This should be the thing that is lazy imported in the host application

#### Example MFE RSBuild
```typescript
import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { withZephyr } from "zephyr-rsbuild-plugin";

// Docs: https://rsbuild.rs/config/
export default defineConfig({
  server: {
    port: 3001,
  },
  source: {
    entry: {
      index: {
        import: "./src/entry.ts",
        html: true,
      },
    },
  },
  tools: {
    rspack: {
      output: {
        publicPath: "auto",
        uniqueName: "masher",
      },
    },
  },
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: "masher",
      exposes: {
        "./Masher": "./src/Masher",
      },
      filename: "remoteEntry.js",
      shared: {
        react: {
          singleton: true,
        },
        "react-dom": {
          singleton: true,
        },
      },
    }),
    withZephyr(),
  ],
});
```

### TanStack Router - Host Creation
* Host routing should be file-based for host-owned pages/layouts.
* Keep host-owned route files in the host route tree; this is preferred for local host routes.
* At federation boundaries, host route files should explicitly mount MFEs via lazy imports (example: `lazy(() => import("the_feed/TheFeed"))`).
* Host owns browser history and top-level route boundaries; MFEs must not control global navigation state.
* Use route-level loaders for host data/auth checks and route-level pending/error/notFound boundaries.

### TanStack Router - MFE Creation
* MFEs are still created with RSBuild; TanStack Router is installed manually when needed.
* If an MFE is consumed by a host, expose named components/modules and let the host own URL structure.
* If an MFE also runs standalone, it may use its own TanStack file-based route tree for standalone mode.
* Keep host-consumed MFE entry contracts stable and explicit (named exposure + matching component filename).
* MFE route components that are host-imported must use `export default`.

### TanStack Router - Shared Rules (Host + MFE)
<Rule>Do not use `create-tsrouter-app` in this repo. RSBuild is the only project creation command.</Rule>
<Rule>Use typed navigation APIs (`Link`, `useNavigate`) and typed params/search contracts. Do not build URLs with string concatenation.</Rule>
<Rule>Validate route search params in routes (`validateSearch`) and keep page-critical fetching in route loaders.</Rule>
<Rule>For Hono API calls from loaders/actions, use shared API client helpers, pass AbortSignal, and use `credentials: "include"` for cookie auth.</Rule>
<Rule>Use `import.meta.env.PUBLIC_API_URL` on the frontend; never hardcode localhost or origin allowlists in route code.</Rule>
<Rule>All Host and MFE API calls must use a shared Hono client package typed from the API contract; do not use raw `fetch` in app code.</Rule>
<Rule>Hosts and MFEs must import API contract types from a shared package (for example `packages/api-contract`), never from `apps/api` directly.</Rule>

### Debugging (TanStack Router + Zephyr)
* install Router Devtools in hosts and standalone MFEs: `pnpm add -D @tanstack/router-devtools`
* when using TanStack Query, install Query Devtools: `pnpm add -D @tanstack/react-query-devtools`
* Host should always include Router Devtools wiring because host owns top-level navigation
* standalone MFEs should include Router Devtools wiring; component-only remotes may skip it
* render devtools only when enabled:
```typescript
const showRouterDevtools =
  import.meta.env.DEV || import.meta.env.PUBLIC_ENABLE_ROUTER_DEVTOOLS === 'true';
```
* Zephyr testing does not imply localhost. Control devtools with build mode (`import.meta.env.DEV`) and optional flag (`PUBLIC_ENABLE_ROUTER_DEVTOOLS`)

### APIs
* Never use barrel files.
* when creating any changes that require new actions to be performed before going into production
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
* use 2 databases
  * d1 auth database <appname>-auth
  * d1 app data <appname>

### API Contracts (Hono)
<Rule>API route inputs must be runtime-validated (for example with zod validators), and responses must be explicitly typed and returned from Hono handlers so frontend clients stay contract-safe.</Rule>

### Auth
* When you setup auth, please remind me to set the url to /api/auth/callback/<service>
* use better-auth with drizzle-orm adapter and Cloudflare D1 as the database (provider: "sqlite")
* install better-auth, drizzle-orm as dependencies; drizzle-kit as devDependency
* create D1 database with `wrangler d1 create <name>` and add the binding to wrangler.jsonc
* when creating the database, use the host name as the database.
* drizzle instance must be created per-request from `c.env.DB` binding, never at module scope
* use a factory function that takes the D1 binding and returns a betterAuth instance with drizzleAdapter
* generate the drizzle schema with `pnpm dlx @better-auth/cli@latest generate`
* run migrations with `pnpm dlx drizzle-kit generate` then `wrangler d1 migrations apply <db-name>`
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

<Rule>better-auth's `handler(c.req.raw)` returns a raw Response that bypasses Hono's middleware pipeline.  The auth route handler MUST copy CORS headers from `c.res` onto the better-auth response before returning it, otherwise the browser will block cross-origin requests.</Rule>

