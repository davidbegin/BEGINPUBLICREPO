#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'EOF'
Safely clean local Cloudflare persistence state for this worker project.

Usage:
  ./scripts/clean-local-cf-state.sh [options]

Options:
  -f, --force                    Delete without interactive confirmation.
      --persist-path <dir>       Also delete a custom Wrangler --persist-to directory.
      --include-miniflare        Include .mf and .miniflare paths.
      --dry-run                  Show what would be deleted (default behavior).
  -h, --help                     Show this help message.

Examples:
  ./scripts/clean-local-cf-state.sh
  ./scripts/clean-local-cf-state.sh --force
  ./scripts/clean-local-cf-state.sh --force --persist-path .wrangler-persist
  ./scripts/clean-local-cf-state.sh --force --include-miniflare
EOF
}

ROOT="$(pwd)"
FORCE=false
DRY_RUN=true
INCLUDE_MINIFLARE=false
CUSTOM_PERSIST_PATH=""

while (($# > 0)); do
  case "$1" in
    -f|--force)
      FORCE=true
      DRY_RUN=false
      shift
      ;;
    --persist-path)
      if (($# < 2)); then
        echo "Error: --persist-path requires a value." >&2
        exit 1
      fi
      CUSTOM_PERSIST_PATH="$2"
      shift 2
      ;;
    --include-miniflare)
      INCLUDE_MINIFLARE=true
      shift
      ;;
    --dry-run)
      DRY_RUN=true
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

if [[ ! -f "$ROOT/wrangler.toml" && ! -f "$ROOT/wrangler.json" && ! -f "$ROOT/wrangler.jsonc" ]]; then
  echo "Refusing to run: no wrangler config found in $ROOT" >&2
  echo "Run this from your worker project root (apps/api)." >&2
  exit 1
fi

declare -a TARGETS=(
  ".wrangler/state"
  ".wrangler/tmp"
)

if [[ -n "$CUSTOM_PERSIST_PATH" ]]; then
  TARGETS+=("$CUSTOM_PERSIST_PATH")
fi

if [[ "$INCLUDE_MINIFLARE" == "true" ]]; then
  TARGETS+=(".mf" ".miniflare")
fi

canonicalize() {
  local path="$1"
  python3 - "$path" <<'PY'
import os
import sys
print(os.path.realpath(sys.argv[1]))
PY
}

ROOT_REAL="$(canonicalize "$ROOT")"

is_safe_target() {
  local candidate_real="$1"
  [[ -n "$candidate_real" ]] || return 1
  [[ "$candidate_real" != "/" ]] || return 1
  [[ "$candidate_real" != "$ROOT_REAL" ]] || return 1
  [[ "$candidate_real" == "$ROOT_REAL/"* ]] || return 1
  return 0
}

declare -a DELETE_REAL_PATHS=()

for rel in "${TARGETS[@]}"; do
  candidate="$ROOT/$rel"
  candidate_real="$(canonicalize "$candidate")"
  if ! is_safe_target "$candidate_real"; then
    echo "Skipping unsafe target: $candidate ($candidate_real)" >&2
    continue
  fi
  DELETE_REAL_PATHS+=("$candidate_real")
done

if ((${#DELETE_REAL_PATHS[@]} == 0)); then
  echo "No safe cleanup targets found."
  exit 0
fi

echo "Cloudflare local state cleanup plan for: $ROOT_REAL"
for p in "${DELETE_REAL_PATHS[@]}"; do
  if [[ -e "$p" ]]; then
    echo "  - delete: $p"
  else
    echo "  - missing: $p"
  fi
done

if [[ "$DRY_RUN" == "true" ]]; then
  echo
  echo "Dry run only. Re-run with --force to execute deletion."
  exit 0
fi

if [[ "$FORCE" != "true" ]]; then
  if [[ -t 0 ]]; then
    printf "Proceed with deletion? Type 'yes' to continue: "
    read -r response
    if [[ "$response" != "yes" ]]; then
      echo "Aborted."
      exit 0
    fi
  else
    echo "Non-interactive shell detected. Use --force to proceed." >&2
    exit 1
  fi
fi

for p in "${DELETE_REAL_PATHS[@]}"; do
  if [[ -e "$p" ]]; then
    rm -rf -- "$p"
    echo "Deleted: $p"
  fi
done

echo "Done. Wrangler/Miniflare will recreate state on next dev run."
