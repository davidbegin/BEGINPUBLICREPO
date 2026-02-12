import type { Context } from 'hono';
import {
  friendsOverviewResponseSchema,
  type FriendListItem,
  type FriendsOverviewResponse,
  type TopFriend,
  type TopFriendListItem,
} from '@real-humans/domain/friends';
import { createAuth } from '../../auth';
import { getFriendSummariesById, mapIdsToFriendSummaries, uniqueInOrder } from './friend-summary';

type FriendsOverviewContext = Context<{ Bindings: Env }>;

function mapTopFriends(
  topFriends: TopFriend[],
  summariesById: Record<string, FriendListItem>,
): TopFriendListItem[] {
  return topFriends.map((topFriend) => {
    const summary = summariesById[topFriend.userId];
    return {
      rank: topFriend.rank,
      userId: topFriend.userId,
      name: summary?.name ?? null,
      handle: summary?.handle ?? null,
      image: summary?.image ?? null,
    };
  });
}

export async function buildFriendsOverview(
  c: FriendsOverviewContext,
  viewerId: string,
): Promise<FriendsOverviewResponse> {
  const userStub = c.env.DURABLE_USER.getByName(viewerId);
  const [topFriends, followers, following] = await Promise.all([
    userStub.getTopFriends(),
    userStub.getFollowers(),
    userStub.getFollowing(),
  ]);

  const followerIds = uniqueInOrder(followers.map((entry) => entry.followerId));
  const followingIds = uniqueInOrder(following.map((entry) => entry.followingId));
  const followingSet = new Set(followingIds);
  const mutualIds = followerIds.filter((followerId) => followingSet.has(followerId));

  const summaryIds = uniqueInOrder([
    ...topFriends.map((entry) => entry.userId),
    ...mutualIds,
    ...followerIds,
    ...followingIds,
  ]);
  const summariesById = await getFriendSummariesById(c, summaryIds);

  const payload = {
    topFriends: mapTopFriends(topFriends, summariesById),
    mutuals: mapIdsToFriendSummaries(mutualIds, summariesById),
    followers: mapIdsToFriendSummaries(followerIds, summariesById),
    following: mapIdsToFriendSummaries(followingIds, summariesById),
  } satisfies FriendsOverviewResponse;

  const parsedPayload = friendsOverviewResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    throw new Error('Invalid friends overview response shape');
  }

  return parsedPayload.data;
}

export async function handleGetFriendsOverview(c: FriendsOverviewContext) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session?.user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const payload = await buildFriendsOverview(c, session.user.id);
  return c.json(payload);
}
