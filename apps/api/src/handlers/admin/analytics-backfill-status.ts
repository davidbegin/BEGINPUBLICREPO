import { drizzle } from "drizzle-orm/d1";
import { count } from "drizzle-orm";
import { user, analyticsBackfill } from "../../db/schema";
import type { AdminContext } from "../../types/admin-context";

export async function handleAnalyticsBackfillStatus(c: AdminContext) {
  const db = drizzle(c.env.DB);

  const [totalResult, backfilledResult] = await Promise.all([
    db.select({ value: count() }).from(user),
    db.select({ value: count() }).from(analyticsBackfill),
  ]);

  const total = totalResult[0]?.value ?? 0;
  const backfilled = backfilledResult[0]?.value ?? 0;

  return c.json({
    total,
    backfilled,
    remaining: total - backfilled,
  });
}
