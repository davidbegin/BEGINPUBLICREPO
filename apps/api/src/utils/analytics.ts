/**
 * Emit a platform event to Analytics Engine.
 * Fire-and-forget — writeDataPoint returns void, never throws.
 *
 * Schema:
 *   blob1 = event type ("post_created" | "post_deleted" | "follow" | "unfollow")
 *   blob2 = primary actor (userId or followerId)
 *   blob3 = target (postId or followeeId)
 *   double1 = 1 (counter for SUM aggregation with _sample_interval)
 *   index1 = primary actor (used as sampling key)
 */
export function emitPlatformEvent(
  dataset: AnalyticsEngineDataset,
  event: "post_created" | "post_deleted" | "follow" | "unfollow",
  actorId: string,
  targetId: string,
): void {
  dataset.writeDataPoint({
    blobs: [event, actorId, targetId],
    doubles: [1],
    indexes: [actorId],
  });
}
