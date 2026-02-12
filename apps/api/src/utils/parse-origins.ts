const ALWAYS_ALLOWED_ORIGINS = [
  'https://realhumans.app',
  'https://www.realhumans.app',
  'https://api.realhumans.app',
];

/**
 * Parses a comma-separated origins string into an array of normalized origins.
 * Falls back to http://localhost:3000 when the input is empty/undefined in development.
 * Throws an error in production if ALLOWED_ORIGINS is not set.
 */
export function parseOrigins(raw: string | undefined, environment?: string): string[] {
  if (!raw && environment === 'production') {
    throw new Error('ALLOWED_ORIGINS must be set in production');
  }

  const configuredOrigins = raw
    ? raw
      .split(',')
      .map((origin) => {
        try {
          return new URL(origin.trim()).origin;
        } catch {
          return origin.trim();
        }
      })
      .filter(Boolean)
    : ['http://localhost:3000'];

  return [...new Set([...ALWAYS_ALLOWED_ORIGINS, ...configuredOrigins])];
}
