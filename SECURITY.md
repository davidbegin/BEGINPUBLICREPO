# Security Guidelines

This document outlines security practices and tools for The Real Humans App.

## Security Audit

A comprehensive security audit script has been added to help identify potential security issues in the codebase.

### Running the Security Audit

```bash
pnpm run security:audit
```

This script performs the following checks:

1. **Dependency Vulnerability Scanning** - Uses `pnpm audit` to check for known vulnerabilities
2. **Outdated Dependencies** - Identifies packages that need updating
3. **Type Safety** - Runs TypeScript type checking to catch type-related issues
4. **Linting** - Executes oxlint across all packages
5. **Security Anti-Pattern Detection**:
   - Scans for hardcoded secrets (passwords, API keys, tokens)
   - Detects `eval()` usage (potential code injection risk)
   - Identifies `dangerouslySetInnerHTML` usage (XSS risk)

### Fixing Vulnerabilities

If vulnerabilities are found, you can attempt automatic fixes:

```bash
pnpm audit --fix
```

For issues that can't be automatically fixed, review the audit output and update dependencies manually.

## Security Best Practices

### 1. Environment Variables

- **Never commit** `.env` or `.dev.vars` files to version control
- Always use environment variables for sensitive data (API keys, secrets, database credentials)
- Use `import.meta.env` for frontend variables (must be prefixed with `ZE_PUBLIC_` or `PUBLIC_`)
- Backend secrets go in `.dev.vars` (local) and Cloudflare dashboard (production)

### 2. Authentication & Authorization

- This app uses Better Auth with secure cookie settings
- Cookies use `SameSite=None; Secure=true` for cross-origin auth
- Always validate user sessions server-side
- Use `ALLOWED_ORIGINS` environment variable to restrict CORS

### 3. Input Validation

- All API inputs are validated using Zod schemas
- Never trust client-side data
- Sanitize user input before storing or displaying
- Use parameterized queries (we use Drizzle ORM which handles this)

### 4. Dependencies

- Run `pnpm audit` regularly (included in security audit script)
- Keep dependencies up to date
- Review dependency changes in PRs
- Use `pnpm outdated` to check for updates

### 5. Code Security

- Avoid `eval()` and similar dynamic code execution
- Be cautious with `dangerouslySetInnerHTML` - sanitize content first
- Use Content Security Policy (CSP) headers where applicable
- Validate and sanitize all user-generated content

### 6. API Security

- All sensitive API routes require authentication
- Rate limiting is handled by Cloudflare Workers
- CORS is configured via `ALLOWED_ORIGINS`
- API responses use explicit types (no data leakage)

## Reporting Security Issues

If you discover a security vulnerability:

1. **Do not** open a public issue
2. Contact the maintainers privately
3. Provide detailed information about the vulnerability
4. Allow time for a fix before public disclosure

## AI Agent Security

Running AI agents that execute code based on untrusted input (like Twitch chat) presents unique security challenges. We've published a comprehensive analysis of these risks and our defense mechanisms:

**[📄 Read: Blindly Running Twitch Prompts Considered Harmful](docs/blog/BLINDLY_RUNNING_TWITCH_PROMPTS_CONSIDERED_HARMFUL.md)**

Key protections in place:
- Limited agent capabilities for untrusted sources
- File-level access control (no reading `.env`, `.dev.vars`, etc.)
- No bash execution or deployment capabilities for Twitch prompts
- All changes require PR review before merging
- Comprehensive logging and audit trails

## Security Audit Attribution

Security improvements inspired by Twitch chat:
- **omni5cience**: AI agent security awareness and blog post
- **axeeeea**: Security audit tooling (adapted from .NET tooling to JavaScript/TypeScript ecosystem)
