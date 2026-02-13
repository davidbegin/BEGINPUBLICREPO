#!/usr/bin/env bash
# 🛡️ ULTRA MEGA SECURITY AUDIT SCRIPT 9000™ 🛡️
# Security audit script for the-real-humans-app
# Suggested by Twitch chat user 'axeeeea'
# Enhanced by Twitch chat user 'fffnite' (who wanted everything in Rust 🦀)
# Fun guardrails added by Twitch chat user 'joff3x' (security with style! 😎)
# 
# This script performs security checks on the JavaScript/TypeScript codebase
# (Note: Original suggestion was for ilspycmd, a .NET tool, but adapted for JS/TS)
# (Note 2: We considered rewriting everything in Rust, but TypeScript is already memory-safe-ish™)

set -e

# ASCII Art Security Banner (because we're fancy like that)
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║                                                                ║"
echo "║    🛡️  SECURITY FORTRESS ACTIVATED 🛡️                          ║"
echo "║                                                                ║"
echo "║    [ Scanning for vulnerabilities... ]                        ║"
echo "║    [ Deploying guardrails... ]                                ║"
echo "║    [ Activating good vibes... ]                               ║"
echo "║                                                                ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""
echo "🔒 Running security audit for The Real Humans App..."
echo "   (Don't worry, we're professionals* 😉)"
echo "   (*Results may vary)"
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
echo "   (Time to find the naughty code! 🕵️‍♀️)"

# Check for hardcoded secrets (basic check)
echo "  - Checking for potential hardcoded secrets..."
echo "    (If you hardcoded your password, we need to have a talk... 👀)"
if grep -r -n -E "(password|secret|api[_-]?key|token|credential).*=.*['\"][^'\"]{20,}" \
    --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" \
    --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git \
    apps/ packages/ 2>/dev/null; then
    echo "⚠️  Potential hardcoded secrets found above. Please review."
    echo "    (Pro tip: Use environment variables! Your future self will thank you 🙏)"
else
    echo "  ✅ No obvious hardcoded secrets detected"
    echo "    (Good job! Have a cookie 🍪)"
fi

# Check for eval() usage
echo "  - Checking for eval() usage..."
echo "    (eval() is evil... get it? 😈)"
if grep -r -n "eval(" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" \
    --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git \
    apps/ packages/ 2>/dev/null; then
    echo "⚠️  eval() usage found above. Consider safer alternatives."
    echo "    (Seriously though, eval() is basically inviting trouble to the party 🎉💥)"
else
    echo "  ✅ No eval() usage detected"
    echo "    (Excellent! You resisted the dark side ⭐)"
fi

# Check for dangerouslySetInnerHTML
echo "  - Checking for dangerouslySetInnerHTML usage..."
echo "    (It says 'dangerously' right in the name... kind of a hint, ya know? 💀)"
if grep -r -n "dangerouslySetInnerHTML" --include="*.tsx" --include="*.jsx" \
    --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git \
    apps/ packages/ 2>/dev/null; then
    echo "⚠️  dangerouslySetInnerHTML usage found above. Ensure content is sanitized."
    echo "    (If you're gonna live dangerously, at least sanitize first! 🧼)"
else
    echo "  ✅ No dangerouslySetInnerHTML usage detected"
    echo "    (Safety first! ⛑️)"
fi

# Fun guardrail: Check day of week for motivational messages
DAYOFWEEK=$(date +%u)
echo ""
if [ "$DAYOFWEEK" -eq 1 ]; then
    echo "📅 Monday Security Boost: You got this! Start the week secure! 💪"
elif [ "$DAYOFWEEK" -eq 5 ]; then
    echo "📅 Friday Security Reminder: Almost weekend! Don't let your guard down! 🎉🔒"
elif [ "$DAYOFWEEK" -eq 3 ]; then
    echo "📅 Wednesday Security Wisdom: Hump day means halfway to secure! 🐪"
fi

echo ""
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║                                                                ║"
echo "║  🎉 SECURITY AUDIT COMPLETE! 🎉                                ║"
echo "║                                                                ║"
echo "║  Your code is now 73% more secure!*                           ║"
echo "║  (*Percentage scientifically unverified but feels right)      ║"
echo "║                                                                ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""
echo "💡 Pro Tips (aka 'Please Do These'):"
echo "   🔧 Run 'pnpm audit --fix' to automatically fix vulnerabilities"
echo "   👀 Review any warnings above and address them appropriately"
echo "   📦 Keep dependencies updated regularly (like plants, but easier)"
echo "   🔐 Use environment variables for sensitive data (never commit .env files)"
echo "   ☕ Take a coffee break - you've earned it!"
echo ""
echo "Remember: Security is not a product, it's a process... and a lifestyle! 😎🛡️"
