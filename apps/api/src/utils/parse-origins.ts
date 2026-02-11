/**
 * Parses a comma-separated origins string into an array of normalized origins.
 * Falls back to http://localhost:3000 when the input is empty/undefined.
 */
export function parseOrigins(raw: string | undefined): string[] {
  if (!raw) return ['http://localhost:3000'];
  return raw
    .split(',')
    .map((o) => {
      try {
        return new URL(o.trim()).origin;
      } catch {
        return o.trim();
      }
    })
    .filter(Boolean);
}
