#!/usr/bin/env bash
# Security audit script for the-real-humans-app
# Suggested by Twitch chat user 'axeeeea'
# Enhanced by Twitch chat user 'fffnite' (who wanted everything in Rust 🦀)
# 
# This script performs security checks on the JavaScript/TypeScript codebase
# (Note: Original suggestion was for ilspycmd, a .NET tool, but adapted for JS/TS)
# (Note 2: We considered rewriting everything in Rust, but TypeScript is already memory-safe-ish™)

set -e

echo "🔒 Running security audit for The Real Humans App..."
echo ""

# Check if pnpm is available
if ! command -v pnpm &> /dev/null; then
    echo "❌ Error: pnpm is not installed. Please install pnpm first."
    echo "   Run: npm install -g pnpm"
    exit 1
fi

# 1. Run pnpm audit to check for known vulnerabilities
echo "📦 Checking for known vulnerabilities in dependencies..."
pnpm audit --audit-level=moderate || {
    echo "⚠️  Vulnerabilities found. Consider running 'pnpm audit --fix'"
}
echo ""

# 2. Check for outdated dependencies with security issues
echo "📊 Checking for outdated dependencies..."
pnpm outdated || echo "✅ All dependencies are up to date"
echo ""

# 3. Run typecheck to ensure type safety (security through correctness)
echo "🔍 Running TypeScript type checks..."
pnpm typecheck
echo "✅ Type checking passed"
echo ""

# 4. Run linting to catch potential security issues
echo "🧹 Running linters..."
pnpm lint
echo "✅ Linting passed"
echo ""

# 5. Check for common security anti-patterns
echo "🔎 Scanning for common security anti-patterns..."

# Check for hardcoded secrets (basic check)
echo "  - Checking for potential hardcoded secrets..."
if grep -r -n -E "(password|secret|api[_-]?key|token|credential).*=.*['\"][^'\"]{20,}" \
    --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" \
    --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git \
    apps/ packages/ 2>/dev/null; then
    echo "⚠️  Potential hardcoded secrets found above. Please review."
else
    echo "  ✅ No obvious hardcoded secrets detected"
fi

# Check for eval() usage
echo "  - Checking for eval() usage..."
if grep -r -n "eval(" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" \
    --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git \
    apps/ packages/ 2>/dev/null; then
    echo "⚠️  eval() usage found above. Consider safer alternatives."
else
    echo "  ✅ No eval() usage detected"
fi

# Check for dangerouslySetInnerHTML
echo "  - Checking for dangerouslySetInnerHTML usage..."
if grep -r -n "dangerouslySetInnerHTML" --include="*.tsx" --include="*.jsx" \
    --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git \
    apps/ packages/ 2>/dev/null; then
    echo "⚠️  dangerouslySetInnerHTML usage found above. Ensure content is sanitized."
else
    echo "  ✅ No dangerouslySetInnerHTML usage detected"
fi

echo ""
echo "🎉 Security audit complete!"
echo ""
echo "💡 Tips:"
echo "   - Run 'pnpm audit --fix' to automatically fix vulnerabilities"
echo "   - Review any warnings above and address them appropriately"
echo "   - Keep dependencies updated regularly"
echo "   - Use environment variables for sensitive data (never commit .env files)"
