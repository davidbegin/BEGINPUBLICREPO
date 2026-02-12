import type { Context, Next } from 'hono';

/**
 * Middleware that adds security headers to all responses.
 *
 * Headers added:
 * - Strict-Transport-Security (HSTS) - enforces HTTPS for 1 year with includeSubDomains
 * - X-Content-Type-Options - prevents MIME sniffing
 * - X-Frame-Options - prevents clickjacking
 * - X-XSS-Protection - enables browser XSS protection (legacy browsers)
 * - Referrer-Policy - controls referrer information
 * - Permissions-Policy - restricts browser features
 */
export function securityHeaders() {
  return async (c: Context, next: Next) => {
    await next();

    // Only set HSTS for HTTPS connections
    const protocol = c.req.header('x-forwarded-proto') || new URL(c.req.url).protocol;
    if (protocol === 'https:') {
      c.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }

    // Prevent MIME sniffing
    c.header('X-Content-Type-Options', 'nosniff');

    // Prevent clickjacking
    c.header('X-Frame-Options', 'DENY');

    // Enable XSS protection (legacy browsers)
    c.header('X-XSS-Protection', '1; mode=block');

    // Control referrer information
    c.header('Referrer-Policy', 'strict-origin-when-cross-origin');

    // Restrict browser features
    c.header(
      'Permissions-Policy',
      'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
    );
  };
}
