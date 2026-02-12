const ALWAYS_ALLOWED_ORIGINS = [
  'https://realhumans.app',
  'https://www.realhumans.app',
  'https://therealhumans.app',
  'https://www.therealhumans.app',
  'https://api.therealhumans.app',
];

/**
 * Parses a comma-separated origins string into an array of normalized origins.
 * Falls back to http://localhost:3000 when the input is empty/undefined.
 */
export function parseOrigins(raw: string | undefined): string[] {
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
