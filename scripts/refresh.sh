#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET="${1:-all}"

echo "Running refresh from: $ROOT_DIR"

case "$TARGET" in
  all)
    pnpm -r --if-present refresh
    ;;
  api)
    pnpm --filter api refresh
    ;;
  *)
    echo "Unknown refresh target: $TARGET" >&2
    echo "Usage: pnpm refresh [all|api]" >&2
    exit 1
    ;;
esac
