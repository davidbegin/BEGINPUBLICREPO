#!/usr/bin/env bash
set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

step() { echo -e "\n${GREEN}==> $1${NC}"; }
fail() { echo -e "${RED}ERROR: $1${NC}" >&2; exit 1; }
warn() { echo -e "${YELLOW}$1${NC}"; }

# ── 1. Must be on master with clean working tree ─────────────────────
step "Checking current branch..."
BRANCH=$(git branch --show-current)
if [ "$BRANCH" != "master" ]; then
  fail "You must be on master to deploy. Currently on: $BRANCH"
fi
echo "On master."

step "Checking for local changes..."
if ! git diff --quiet || ! git diff --cached --quiet; then
  git status --short
  fail "Working tree is dirty. Commit or stash your changes before deploying."
fi
if [ -n "$(git ls-files --others --exclude-standard)" ]; then
  git ls-files --others --exclude-standard
  fail "Untracked files found. Commit or remove them before deploying."
fi
echo "Working tree is clean."

# ── 2. Verify master is in sync with remote ───────────────────────────
step "Fetching latest from origin..."
git fetch origin master prod 2>/dev/null || git fetch origin master

LOCAL_SHA=$(git rev-parse HEAD)
REMOTE_SHA=$(git rev-parse origin/master)

if [ "$LOCAL_SHA" != "$REMOTE_SHA" ]; then
  echo "  Local:  $LOCAL_SHA"
  echo "  Remote: $REMOTE_SHA"
  fail "Local master is not in sync with origin/master. Pull or push first."
fi
echo "master is in sync with origin/master."

# ── 2b. Check if prod already matches master ─────────────────────────
PROD_SHA=$(git rev-parse origin/prod 2>/dev/null || echo "")
if [ "$LOCAL_SHA" = "$PROD_SHA" ]; then
  warn "origin/prod is already at the same commit as master ($LOCAL_SHA)."
  warn "Nothing to deploy — push won't trigger a rebuild."
  exit 0
fi

# ── 3. Quality gates ─────────────────────────────────────────────────
step "Running lint..."
pnpm lint || fail "Lint failed."

step "Running format check..."
pnpm format:check || fail "Format check failed."

step "Running typecheck..."
pnpm typecheck || fail "Typecheck failed."

# ── 4. Tests ──────────────────────────────────────────────────────────
step "Running tests..."
pnpm test || fail "Tests failed."

echo -e "\n${GREEN}All quality gates passed.${NC}"

# ── 5. Re-verify clean tree before push ───────────────────────────────
step "Verifying no files changed during quality gates..."
if ! git diff --quiet || ! git diff --cached --quiet || [ -n "$(git ls-files --others --exclude-standard)" ]; then
  echo ""
  git status --short
  git ls-files --others --exclude-standard 2>/dev/null
  fail "Quality gates generated or modified files. Clean up and commit before deploying."
fi
echo "Working tree is still clean."

# ── 6. Push to remote prod branch ────────────────────────────────────
step "Pushing master to origin/prod..."
git push origin master:prod

echo -e "\n${GREEN}Successfully pushed master to prod.${NC}"
