export const PAGE_SIZE = 20;
export const MAX_ITEMS = 1000;

export type CursorParts = { timestamp: number; id: string };

/** Parse "1738000000_user-abc" into { timestamp, id }. Returns null for invalid input. */
export function parseCursor(raw: string | undefined): CursorParts | null {
  if (!raw) return null;
  const idx = raw.indexOf('_');
  if (idx === -1) return null;
  const ts = Number(raw.slice(0, idx));
  const id = raw.slice(idx + 1);
  if (!Number.isFinite(ts) || ts < 0 || !id) return null;
  return { timestamp: ts, id };
}

/** Build cursor string from last item. */
export function buildCursor(timestamp: Date, id: string): string {
  return `${Math.floor(timestamp.getTime() / 1000)}_${id}`;
}
