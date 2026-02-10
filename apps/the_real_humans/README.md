# Rsbuild project

## Setup

Install the dependencies:

```bash
pnpm install
```

## Get started

Start the dev server, and the app will be available at [http://localhost:3000](http://localhost:3000).

```bash
pnpm run dev
```

## Environment

Frontend API calls must use `ZE_PUBLIC_PUBLIC_API_URL` (not `PUBLIC_API_URL`).
Set it in `apps/the_real_humans/.env`, for example:

```bash
ZE_PUBLIC_PUBLIC_API_URL=http://localhost:8787
```

Build the app for production:

```bash
pnpm run build
```

Preview the production build locally:

```bash
pnpm run preview
```

## Learn more

To learn more about Rsbuild, check out the following resources:

- [Rsbuild documentation](https://rsbuild.rs) - explore Rsbuild features and APIs.
- [Rsbuild GitHub repository](https://github.com/web-infra-dev/rsbuild) - your feedback and contributions are welcome!
