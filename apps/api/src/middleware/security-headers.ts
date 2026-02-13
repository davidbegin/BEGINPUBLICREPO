import type { Context, Next } from 'hono';

/**
 * 🛡️ SECURITY FORTRESS 9000™ 🛡️
 * Middleware that adds security headers to all responses.
 * Now with 100% more fun guardrails! (Thanks joff3x!)
 *
 * Headers added:
 * - Strict-Transport-Security (HSTS) - enforces HTTPS for 1 year with includeSubDomains
 * - X-Content-Type-Options - prevents MIME sniffing (no sniffing allowed! 👃🚫)
 * - X-Frame-Options - prevents clickjacking (nice try, hackers! 🎣)
 * - X-XSS-Protection - enables browser XSS protection (legacy browsers need love too ❤️)
 * - Referrer-Policy - controls referrer information (snitches get... policies)
 * - Permissions-Policy - restricts browser features (no touchy! 🙅)
 * - Content-Security-Policy - defense against XSS and injection attacks (the big boss 💪)
 * - X-Powered-By-Real-Humans - because we're not robots 🤖❌
 * - X-Security-Level - it goes to 11 🎸
 */
export function securityHeaders() {
  return async (c: Context, next: Next) => {
    await next();

    // Only set HSTS for HTTPS connections
    // (HTTP is so 1991 🦕)
    const protocol = c.req.header('x-forwarded-proto') || new URL(c.req.url).protocol;
    if (protocol === 'https:') {
      c.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }

    // Prevent MIME sniffing
    // The only thing that should be sniffing is your dog 🐕
    c.header('X-Content-Type-Options', 'nosniff');

    // Prevent clickjacking
    // Frame me? I don't think so! 🖼️❌
    c.header('X-Frame-Options', 'DENY');

    // Enable XSS protection (legacy browsers)
    // Extra Small Security? No, Cross-Site Scripting protection! ✂️🔒
    c.header('X-XSS-Protection', '1; mode=block');

    // Control referrer information
    // We don't talk about our exes... I mean, previous pages 🤫
    c.header('Referrer-Policy', 'strict-origin-when-cross-origin');

    // Restrict browser features
    // Sorry, no camera access. This isn't a selfie app 📸🚫
    c.header(
      'Permissions-Policy',
      'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
    );

    // Content Security Policy - defense against XSS and injection attacks
    // CSP: The bouncer at the club of your browser 🕴️
    c.header(
      'Content-Security-Policy',
      "default-src 'self'; " +
        "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
        "style-src 'self' 'unsafe-inline'; " +
        "img-src 'self' data: https:; " +
        "font-src 'self' data:; " +
        "connect-src 'self'; " +
        "frame-ancestors 'none'; " +
        "base-uri 'self'; " +
        "form-action 'self'",
    );

    // Fun guardrails from joff3x 🎉
    // These are totally non-standard but harmless headers for fun!
    c.header('X-Powered-By-Real-Humans', 'true (we promise 🤞)');
    c.header('X-Security-Level', 'over-9000');
    c.header('X-Hacker-Motivation', 'please-dont (we have cookies 🍪)');
    c.header('X-Protected-By', 'vibes-and-good-intentions ✨');

    // Easter egg: if it's Friday, extra motivation!
    const dayOfWeek = new Date().getDay();
    if (dayOfWeek === 5) {
      c.header('X-Friday-Bonus', 'security-boost-activated 🎊');
    }

    // Secret message for curious developers 🕵️
    const path = new URL(c.req.url).pathname;
    if (path.includes('secret') || path.includes('admin')) {
      c.header('X-Nice-Try', 'we-see-you-👀');
    }
  };
}
