#!/usr/bin/env bash
set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

step() { echo -e "\n${GREEN}==> $1${NC}"; }
fail() { echo -e "${RED}ERROR: $1${NC}" >&2; exit 1; }
warn() { echo -e "${YELLOW}$1${NC}"; }

# ── 1. Must be on master ──────────────────────────────────────────────
step "Checking current branch..."
BRANCH=$(git branch --show-current)
if [ "$BRANCH" != "master" ]; then
  fail "You must be on master to deploy. Currently on: $BRANCH"
fi
echo "On master."

# ── 2. Pull latest master ────────────────────────────────────────────
step "Pulling latest master..."
git pull --ff-only origin master
echo "master is up to date."

# ── 3. Quality gates ─────────────────────────────────────────────────
step "Running typecheck..."
pnpm typecheck

step "Running lint..."
pnpm lint

step "Running format check..."
pnpm format

step "Running tests..."
pnpm test

echo -e "${GREEN}All quality gates passed.${NC}"

# ── 4. Checkout prod ─────────────────────────────────────────────────
step "Checking out prod..."
git checkout prod

# ── 5. Merge master into prod ────────────────────────────────────────
step "Merging master into prod..."
git merge master --no-edit

# ── 6. Build everything ──────────────────────────────────────────────
step "Building all apps..."
pnpm build

# ── 7-9. Deploy API (migrations + worker) ────────────────────────────
step "Applying D1 migrations (remote)..."
(cd apps/api && pnpm exec wrangler d1 migrations apply the-real-humans --remote)

step "Deploying API worker..."
(cd apps/api && pnpm exec wrangler deploy --minify)

# ── Done ──────────────────────────────────────────────────────────────
step "Pushing prod to origin..."
git push origin prod

step "Switching back to master..."
git checkout master

echo -e "\n${GREEN}Production deploy complete!${NC}"
