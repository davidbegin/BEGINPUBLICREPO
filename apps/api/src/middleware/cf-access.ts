import type { Context, Next } from 'hono';
import { createRemoteJWKSet, jwtVerify } from 'jose';

export type CfAccessEnv = {
  CF_ACCESS_TEAM_DOMAIN?: string;
  CF_ACCESS_AUD?: string;
  ENVIRONMENT?: string;
};

export type CfAccessIdentity = {
  email: string;
  sub: string;
};

export type CfAccessVariables = {
  cfAccessIdentity: CfAccessIdentity;
};

/**
 * Hono middleware that validates the Cf-Access-Jwt-Assertion header
 * against Cloudflare Access public keys.
 *
 * In dev (CF_ACCESS_AUD unset), validation is bypassed with a console warning.
 */
export function cfAccessGuard() {
  // Cache the JWKS fetcher per team domain to avoid re-creating on every request.
  let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;
  let cachedTeamDomain: string | undefined;

  return async (
    c: Context<{ Bindings: CfAccessEnv; Variables: CfAccessVariables }>,
    next: Next,
  ) => {
    const aud = c.env.CF_ACCESS_AUD;
    const teamDomain = c.env.CF_ACCESS_TEAM_DOMAIN;

    // Dev bypass: skip validation when CF_ACCESS_AUD is not configured
    if (!aud) {
      if (c.env.ENVIRONMENT === 'production') {
        return c.json({ error: 'CF Access not configured for production' }, 500);
      }
      console.warn('[cf-access] CF_ACCESS_AUD not set — skipping JWT validation (dev mode)');
      c.set('cfAccessIdentity', { email: 'dev@localhost', sub: 'dev' });
      return next();
    }

    const jwt = c.req.header('Cf-Access-Jwt-Assertion');
    if (!jwt) {
      return c.json({ error: 'Missing Cf-Access-Jwt-Assertion header' }, 403);
    }

    if (!teamDomain) {
      return c.json({ error: 'CF_ACCESS_TEAM_DOMAIN not configured' }, 500);
    }

    // Lazily create / re-create JWKS fetcher when team domain changes
    if (!jwks || cachedTeamDomain !== teamDomain) {
      const certsUrl = new URL(`https://${teamDomain}/cdn-cgi/access/certs`);
      jwks = createRemoteJWKSet(certsUrl);
      cachedTeamDomain = teamDomain;
    }

    try {
      const { payload } = await jwtVerify(jwt, jwks, {
        audience: aud,
        issuer: `https://${teamDomain}`,
      });

      const email = payload.email;
      const sub = payload.sub;

      if (typeof email !== 'string' || typeof sub !== 'string') {
        return c.json({ error: 'Invalid CF Access token claims' }, 403);
      }

      c.set('cfAccessIdentity', { email, sub });
    } catch {
      return c.json({ error: 'Invalid or expired CF Access token' }, 403);
    }

    return next();
  };
}
