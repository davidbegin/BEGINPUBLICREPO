import { drizzle } from "drizzle-orm/d1";
import { count, gte, eq } from "drizzle-orm";
import { user } from "../../db/schema";
import type { AdminContext } from "../../types/admin-context";

import type { PlatformEventType } from "../../utils/analytics";

type PlatformEvent = PlatformEventType;

interface AeSqlRow {
  event: PlatformEvent;
  total: string; // AE SQL returns numbers as strings
}

interface AeSqlResponse {
  data: AeSqlRow[];
  meta: unknown;
  rows: number;
}

/**
 * Query CF Analytics Engine SQL API.
 * Returns a map of event -> count for the given time window.
 *
 * CF AE interval syntax: INTERVAL '<n>' <UNIT>
 * e.g. INTERVAL '90' DAY, INTERVAL '15' MINUTE
 */
interface AeQueryResult {
  counts: Record<PlatformEvent, number>;
  error: string | undefined;
}

async function queryPlatformEvents(
  accountId: string,
  apiToken: string,
  intervalValue: string,
  intervalUnit: string,
): Promise<AeQueryResult> {
  const sql = `
    SELECT blob1 AS event, SUM(_sample_interval * double1) AS total
    FROM platform_events_v2
    WHERE timestamp > NOW() - INTERVAL '${intervalValue}' ${intervalUnit}
    GROUP BY blob1
  `;

  const defaults: Record<PlatformEvent, number> = {
    post_created: 0,
    post_deleted: 0,
    follow: 0,
    unfollow: 0,
    comment_created: 0,
    feed_viewed: 0,
    profile_viewed: 0,
  };

  try {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/analytics_engine/sql`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${apiToken}` },
        body: sql,
      },
    );

    if (!res.ok) {
      const text = await res.text();
      return {
        counts: defaults,
        error: `AE ${intervalValue}${intervalUnit}: ${res.status} ${text}`,
      };
    }

    const body = (await res.json()) as AeSqlResponse;
    for (const row of body.data) {
      if (row.event in defaults) {
        defaults[row.event] = Math.round(Number(row.total));
      }
    }
    return { counts: defaults, error: undefined };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      counts: defaults,
      error: `AE ${intervalValue}${intervalUnit}: ${msg}`,
    };
  }
}

export async function handleAnalyticsOverview(c: AdminContext) {
  const db = drizzle(c.env.DB);
  const now = Date.now();
  const fifteenMinutesAgo = new Date(now - 15 * 60 * 1000);
  const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);

  const accountId = c.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = c.env.ANALYTICS_API_TOKEN;

  const [
    totalUsersResult,
    totalBannedResult,
    newUsers15mResult,
    newUsers30dResult,
    ae90d,
    ae15m,
  ] = await Promise.all([
    db.select({ value: count() }).from(user),
    db.select({ value: count() }).from(user).where(eq(user.banned, true)),
    db
      .select({ value: count() })
      .from(user)
      .where(gte(user.createdAt, fifteenMinutesAgo)),
    db
      .select({ value: count() })
      .from(user)
      .where(gte(user.createdAt, thirtyDaysAgo)),
    queryPlatformEvents(accountId, apiToken, "90", "DAY"),
    queryPlatformEvents(accountId, apiToken, "15", "MINUTE"),
  ]);

  const aeErrors = [ae90d.error, ae15m.error].filter(
    (e): e is string => e !== undefined,
  );

  return c.json({
    totalUsers: totalUsersResult[0]?.value ?? 0,
    totalBannedUsers: totalBannedResult[0]?.value ?? 0,
    newUsersLast15m: newUsers15mResult[0]?.value ?? 0,
    newUsersLast30d: newUsers30dResult[0]?.value ?? 0,
    postsCreated90d: ae90d.counts.post_created,
    postsCreated15m: ae15m.counts.post_created,
    postsDeleted90d: ae90d.counts.post_deleted,
    followsNet90d: ae90d.counts.follow - ae90d.counts.unfollow,
    follows15m: ae15m.counts.follow,
    comments90d: ae90d.counts.comment_created,
    comments15m: ae15m.counts.comment_created,
    feedViews90d: ae90d.counts.feed_viewed,
    feedViews15m: ae15m.counts.feed_viewed,
    profileViews90d: ae90d.counts.profile_viewed,
    profileViews15m: ae15m.counts.profile_viewed,
    aeErrors: aeErrors.length > 0 ? aeErrors : undefined,
  });
}
