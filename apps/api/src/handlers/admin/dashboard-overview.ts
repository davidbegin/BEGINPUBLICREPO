import { count, sql, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import type { AdminContext } from "../../types/admin-context";
import { user } from "../../db/schema";

export async function handleDashboardOverview(c: AdminContext) {
  const db = drizzle(c.env.DB);

  const now = Date.now();
  const fifteenMinAgo = now - 15 * 60 * 1000;
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

  const [totalRows, bannedRows, newUsers15mRows, newUsers30dRows] =
    await Promise.all([
      db.select({ value: count() }).from(user),
      db.select({ value: count() }).from(user).where(eq(user.banned, true)),
      db
        .select({ value: count() })
        .from(user)
        .where(sql`${user.createdAt} >= ${fifteenMinAgo}`),
      db
        .select({ value: count() })
        .from(user)
        .where(sql`${user.createdAt} >= ${thirtyDaysAgo}`),
    ]);

  return c.json({
    totalUsers: totalRows[0]?.value ?? 0,
    totalBannedUsers: bannedRows[0]?.value ?? 0,
    newUsersLast15m: newUsers15mRows[0]?.value ?? 0,
    newUsersLast30d: newUsers30dRows[0]?.value ?? 0,
  });
}
