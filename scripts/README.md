# Scripts Directory

This directory contains utility scripts for development, deployment, and security.

## Security Scripts

### 🔒 Security Audit (`security-audit.sh`)

**Suggested by**: Twitch chat user `axeeeea`

Comprehensive security scanning for the entire monorepo.

```bash
pnpm run security:audit
# or
bash scripts/security-audit.sh
```

**What it checks**:
- 🔍 Dependency vulnerabilities (`pnpm audit`)
- 📦 Outdated packages
- 🔧 TypeScript type safety
- 🎨 Code quality (oxlint)
- 🔑 Hardcoded secrets detection
- ⚠️ Unsafe patterns (`eval`, `dangerouslySetInnerHTML`)

**Exit codes**:
- `0` - All checks passed
- `1` - Issues found (warnings, not blocking)

### 🔀 Workspace Rotation (`workspace-rotation.js`)

**Suggested by**: Twitch chat user `nicemonitortanbro`

Randomly rotates through workspaces for 5 minutes to create unpredictable patterns.

```bash
pnpm workspace:rotate
# or
node scripts/workspace-rotation.js
```

**Features**:
- ⏱️ Runs for exactly 5 minutes
- 🎲 Switches workspaces every 10 seconds
- 📊 Real-time statistics and countdown
- 🎨 Color-coded terminal output
- 🛑 Graceful shutdown on Ctrl+C

**Security benefit**: Makes behavioral monitoring and timing attacks more difficult through randomness.

## Fun & Utility Scripts

### 📖 Bash Manual (`bash-manual.sh`)

**Requested by**: Twitch chat user `composedd`

The ultimate (unofficial, unsanctioned, unauthorized) guide to Bash you didn't ask for!

```bash
pnpm man
# or
pnpm rtfm
# or
bash scripts/bash-manual.sh
```

**Features**:
- 🎨 Beautiful ASCII art header
- 📚 Essential bash commands with humorous commentary
- 💡 Pro tips (from people who should know better)
- 🚨 Common mistakes to avoid (or not, we're not your parents)
- 🎓 Advanced techniques you probably read on Stack Overflow
- 🎲 Random tips on each run
- 🎪 Party tricks (don't run the fork bomb)

**Educational value**: Moderate. Entertainment value: High.

### 🎨 Terminal Party (`terminal-party.sh`)

**Requested by**: Twitch chat user `dark_cabin`

Make your terminal more playful and fun with colorful background themes!

```bash
pnpm party              # Hot pink party mode! 💖
pnpm party:random       # Surprise me with a random theme!
pnpm party:reset        # Back to normal
pnpm vibe               # Show all available themes
# or
bash scripts/terminal-party.sh [theme|random|reset]
```

**Available themes**:
- 🤍 `white` - Clean white background (the original request!)
- 💖 `party` - Hot pink party mode!
- 🌊 `ocean` - Deep blue ocean vibes
- 🌲 `forest` - Calm forest green
- 🌅 `sunset` - Orange sunset glow
- 💜 `lavender` - Soft purple dreams
- 🍃 `mint` - Fresh mint breeze
- 🍑 `peach` - Peachy keen
- 🌙 `midnight` - Midnight blue mystery
- 👾 `hacker` - Dark hacker mode

**Fun factor**: Maximum! 🎉

## Development Scripts

### 🔄 Refresh (`refresh.sh`)

Refreshes the development environment by cleaning and reinstalling dependencies.

```bash
pnpm refresh
# or
bash scripts/refresh.sh
```

### 📊 Generate DO Migrations (`generate-do-migrations.mjs`)

Generates TypeScript migration files for Durable Objects from drizzle journal files.

```bash
pnpm migrate:gen
```

This runs `drizzle-migrations.sh` which internally uses this script.

### 🔧 Drizzle Migrations (`drizzle-migrations.sh`)

Orchestrates drizzle schema generation and DO migration file creation.

```bash
bash scripts/drizzle-migrations.sh
```

Called by `pnpm migrate:gen`.

## Deployment Scripts

### 🚀 Production Deploy (`production-deploy.sh`)

Deploys the application to production (Cloudflare infrastructure).

```bash
pnpm deploy
# or
bash scripts/production-deploy.sh
```

**Prerequisites**:
- Cloudflare credentials configured
- Environment variables set in `.prod-vars`
- All tests passing

## Statistics Scripts

### 📈 Git LOC Stats (`git-loc-stats.sh`)

Shows lines-of-code statistics from git history.

```bash
bash scripts/git-loc-stats.sh
```

## Contributing

When adding new scripts:

1. **Make them executable**: `chmod +x scripts/your-script.sh`
2. **Add shebang**: `#!/usr/bin/env bash` or `#!/usr/bin/env node`
3. **Document here**: Add entry to this README
4. **Add to package.json**: Create a pnpm script alias if appropriate
5. **Follow conventions**:
   - Bash scripts: Use `.sh` extension
   - Node scripts: Use `.js` or `.mjs` extension
   - Include error handling and helpful output
   - Use colors for terminal output (but make them optional)

## Twitch Chat Contributions

Special thanks to Twitch chat for awesome suggestions:
- **axeeeea**: Security audit tooling
- **nicemonitortanbro**: Workspace rotation security
- **composedd**: Bash manual installation (RTFM in style!)
- **dark_cabin**: Terminal party mode with colorful themes! 🎨

Keep the suggestions coming! 🎉
