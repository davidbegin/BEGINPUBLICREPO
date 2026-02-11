/**
 * Emit a platform event to Analytics Engine.
 * Fire-and-forget — writeDataPoint returns void, never throws.
 *
 * Schema:
 *   blob1 = event type
 *   blob2 = primary actor (userId or followerId)
 *   blob3 = target (postId, followeeId, handle, or "feed")
 *   double1 = 1 (counter for SUM aggregation with _sample_interval)
 *   index1 = primary actor (used as sampling key)
 */
export type PlatformEventType =
  | "post_created"
  | "post_deleted"
  | "follow"
  | "unfollow"
  | "comment_created"
  | "feed_viewed"
  | "profile_viewed";

export function emitPlatformEvent(
  dataset: AnalyticsEngineDataset,
  event: PlatformEventType,
  actorId: string,
  targetId: string,
): void {
  dataset.writeDataPoint({
    blobs: [event, actorId, targetId],
    doubles: [1],
    indexes: [actorId],
  });
}
