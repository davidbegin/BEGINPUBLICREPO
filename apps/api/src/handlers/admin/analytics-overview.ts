import { drizzle } from 'drizzle-orm/d1';
import { count, gte, eq } from 'drizzle-orm';
import { user } from '../../db/schema';
import type { AdminContext } from '../../types/admin-context';

export async function handleAnalyticsOverview(c: AdminContext) {
  const db = drizzle(c.env.DB);
  const now = Date.now();
  const fifteenMinutesAgo = new Date(now - 15 * 60 * 1000);
  const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);

  const [totalUsersResult, totalBannedResult, newUsers15mResult, newUsers30dResult] =
    await Promise.all([
      db.select({ value: count() }).from(user),
      db.select({ value: count() }).from(user).where(eq(user.banned, true)),
      db.select({ value: count() }).from(user).where(gte(user.createdAt, fifteenMinutesAgo)),
      db.select({ value: count() }).from(user).where(gte(user.createdAt, thirtyDaysAgo)),
    ]);

  return c.json({
    totalUsers: totalUsersResult[0]?.value ?? 0,
    totalBannedUsers: totalBannedResult[0]?.value ?? 0,
    newUsersLast15m: newUsers15mResult[0]?.value ?? 0,
    newUsersLast30d: newUsers30dResult[0]?.value ?? 0,
  });
}
