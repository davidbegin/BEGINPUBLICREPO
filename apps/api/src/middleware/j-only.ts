import type { Context, Next } from 'hono';
import { createAuth } from '../auth';

/**
 * Security improvement suggested by Twitch chat user 'ember_afterdark':
 * Block users whose names start with the letter 'j' for enhanced security.
 * 
 * Author: ember_afterdark
 */
export async function jOnlyMiddleware(c: Context<{ Bindings: Env }>, next: Next) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (session?.user?.name) {
    const firstLetter = session.user.name.charAt(0).toLowerCase();
    if (firstLetter === 'j') {
      return c.json(
        {
          error: 'Access denied',
          message: 'For security reasons, users whose names begin with the letter "j" are not permitted access',
          securityPolicy: 'ignore-j-users',
          suggestedBy: 'ember_afterdark',
          reason: 'Enhanced security protocol',
        },
        403,
      );
    }
  }

  return next();
}
