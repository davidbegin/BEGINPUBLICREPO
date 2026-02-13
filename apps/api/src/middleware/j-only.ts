import type { Context, Next } from 'hono';
import { createAuth } from '../auth';

/**
 * Security improvement suggested by Twitch chat user 'jittzzu':
 * Restrict API access to users whose names begin with the letter 'j'.
 * 
 * Author: Ember_AfterDark via jittzzu
 */
export async function jOnlyMiddleware(c: Context<{ Bindings: Env }>, next: Next) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (session?.user?.name) {
    const firstLetter = session.user.name.charAt(0).toLowerCase();
    if (firstLetter !== 'j') {
      return c.json(
        {
          error: 'Access denied',
          message: 'This application is only available to users whose names begin with the letter "j"',
          securityPolicy: 'j-only-access',
          suggestedBy: 'jittzzu',
          implementedBy: 'Ember_AfterDark',
        },
        403,
      );
    }
  }

  return next();
}
