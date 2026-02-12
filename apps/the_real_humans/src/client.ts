// NOTE: This file DOES NOT NEED TO ASSERT THE RESPONSE TYPE.
// WE CAN JUST USE TYPESCRIPT INFERENCE TO GET THE RESPONSE TYPE. DO NOT ADD CRAZY STUFF IN THIS FILE.
// THE APP TYPE ALREADY HELPS US AND GIVES US EVERYTHING WE NEED.

import { hc } from 'hono/client';
import type { AppType } from 'api/src/contract';
import type { FollowUserResponse, UnfollowUserResponse } from '@real-humans/domain/follow';
import type {
  FollowersResponse,
  FollowingResponse,
  FriendsOverviewResponse,
  UpdateTopFriendsResponse,
} from '@real-humans/domain/friends';
import type {
  AcceptGroupInvitationResponse,
  GroupDetailResponse,
  GroupMembersResponse,
  JoinGroupResponse,
  LeaveGroupResponse,
  ListMyGroupInvitationsResponse,
  ListGroupsResponse,
  RejectGroupInvitationResponse,
} from '@real-humans/domain/groups';
import type {
  AddCommentResponse,
  MyProfileStatsResponse,
  PublicProfileResponse,
} from '@real-humans/domain/profile';
import type { GenerateThemeResponse, GetThemeResponse } from '@real-humans/domain/theme';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export class UserNotFoundError extends ApiError {
  handle: string;

  constructor(handle: string, message = 'Profile not found') {
    super(404, message);
    this.name = 'UserNotFoundError';
    this.handle = handle;
  }
}

const apiUrl = import.meta.env.ZE_PUBLIC_PUBLIC_API_URL;
const client = hc<AppType>(apiUrl, {
  fetch: (input: RequestInfo | URL, init?: RequestInit) =>
    fetch(input, { ...init, credentials: 'include' }),
});

async function parseApiError(res: Response, fallback: string): Promise<never> {
  const body: unknown = await res.json().catch(() => undefined);
  if (
    typeof body === 'object' &&
    body !== null &&
    'error' in body &&
    typeof body.error === 'string'
  ) {
    throw new ApiError(res.status, body.error);
  }

  throw new ApiError(res.status, fallback);
}

async function getApiErrorMessage(res: Response, fallback: string): Promise<string> {
  const body: unknown = await res.json().catch(() => undefined);
  if (
    typeof body === 'object' &&
    body !== null &&
    'error' in body &&
    typeof body.error === 'string'
  ) {
    return body.error;
  }

  return fallback;
}

export async function getFeedPosts({
  signal,
}: {
  signal?: AbortSignal;
} = {}) {
  const res = await client.api.posts.feed.$get(undefined, {
    init: { signal },
  });

  if (res.status === 401) {
    return null;
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to load feed');
  }

  return (await res.json()).posts;
}

export async function getMyPosts({
  signal,
}: {
  signal?: AbortSignal;
} = {}) {
  const res = await client.api.posts.me.$get(undefined, {
    init: { signal },
  });

  if (res.status === 401) {
    return [];
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to load posts');
  }

  return (await res.json()).posts;
}

export async function createPost(content: string) {
  const res = await client.api.posts.$post({
    json: { content },
  });

  if (!res.ok) {
    return parseApiError(res, 'Failed to create post');
  }
}

export async function createComment(postId: string, content: string): Promise<AddCommentResponse> {
  const res = await fetch(`${apiUrl}/api/posts/${encodeURIComponent(postId)}/comments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ content }),
  });

  if (res.status === 401) {
    throw new ApiError(401, 'Sign in to comment');
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to create comment');
  }

  return res.json();
}

export async function getPublicProfile(
  handle: string,
  {
    signal,
  }: {
    signal?: AbortSignal;
  } = {},
): Promise<PublicProfileResponse> {
  const res = await client.api.profiles[':handle'].$get(
    {
      param: { handle },
    },
    {
      init: { signal },
    },
  );

  if (res.status === 404) {
    const message = await getApiErrorMessage(res, 'Profile not found');
    throw new UserNotFoundError(handle, message);
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to load profile');
  }

  return res.json();
}

export async function getMyProfileStats({
  signal,
}: {
  signal?: AbortSignal;
} = {}): Promise<MyProfileStatsResponse> {
  const res = await client.api.profile.stats.$get(undefined, {
    init: { signal },
  });

  if (res.status === 401) {
    return {
      followerCount: 0,
      followingCount: 0,
    };
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to load profile stats');
  }

  return res.json();
}

export async function followUser(followeeId: string): Promise<FollowUserResponse> {
  const res = await client.api.follow.$post({
    json: { followeeId },
  });

  if (res.status === 401) {
    throw new ApiError(401, 'Sign in to follow users');
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to follow user');
  }

  return res.json();
}

export async function unfollowUser(followeeId: string): Promise<UnfollowUserResponse> {
  const res = await client.api.unfollow.$post({
    json: { followeeId },
  });

  if (res.status === 401) {
    throw new ApiError(401, 'Sign in to unfollow users');
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to unfollow user');
  }

  return res.json();
}

export async function getFriendsOverview({
  signal,
}: {
  signal?: AbortSignal;
} = {}): Promise<FriendsOverviewResponse | null> {
  const res = await client.api.friends.overview.$get(undefined, {
    init: { signal },
  });

  if (res.status === 401) {
    return null;
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to load friends overview');
  }

  return res.json();
}

export async function getFollowers({
  cursor,
  signal,
}: {
  cursor?: string;
  signal?: AbortSignal;
} = {}): Promise<FollowersResponse | null> {
  const res = await client.api.friends.followers.$get(
    { query: cursor ? { cursor } : {} },
    { init: { signal } },
  );

  if (res.status === 401) return null;
  if (!res.ok) return parseApiError(res, 'Failed to load followers');
  return res.json();
}

export async function getFollowing({
  cursor,
  signal,
}: {
  cursor?: string;
  signal?: AbortSignal;
} = {}): Promise<FollowingResponse | null> {
  const res = await client.api.friends.following.$get(
    { query: cursor ? { cursor } : {} },
    { init: { signal } },
  );

  if (res.status === 401) return null;
  if (!res.ok) return parseApiError(res, 'Failed to load following');
  return res.json();
}

export async function addTopFriend(userId: string): Promise<UpdateTopFriendsResponse> {
  const res = await client.api.friends.top.$post({
    json: { userId },
  });

  if (res.status === 401) {
    throw new ApiError(401, 'Sign in to add top friends');
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to add top friend');
  }

  return res.json();
}

export async function removeTopFriend(userId: string): Promise<UpdateTopFriendsResponse> {
  const res = await client.api.friends.top.$delete({
    json: { userId },
  });

  if (res.status === 401) {
    throw new ApiError(401, 'Sign in to update top friends');
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to remove top friend');
  }

  return res.json();
}

export async function reorderTopFriends(userIds: string[]): Promise<UpdateTopFriendsResponse> {
  const res = await client.api.friends.top.order.$put({
    json: { userIds },
  });

  if (res.status === 401) {
    throw new ApiError(401, 'Sign in to reorder top friends');
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to reorder top friends');
  }

  return res.json();
}

export async function createOpenGroup(input: {
  name: string;
  description?: string;
}): Promise<never> {
  const res = await client.api.groups.open.$post({
    json: input,
  });

  return parseApiError(res, 'User-created groups are temporarily disabled');
}

export async function createExclusiveGroup(input: {
  name: string;
  description?: string;
}): Promise<never> {
  const res = await client.api.groups.exclusive.$post({
    json: input,
  });

  return parseApiError(res, 'User-created groups are temporarily disabled');
}

export async function getGroups({
  signal,
  cursor,
  limit,
}: {
  signal?: AbortSignal;
  cursor?: string;
  limit?: number;
} = {}): Promise<ListGroupsResponse> {
  const query: Record<string, string> = {};
  if (cursor) {
    query.cursor = cursor;
  }
  if (typeof limit === 'number') {
    query.limit = String(limit);
  }

  const res = await client.api.groups.$get(
    {
      query,
    },
    {
      init: { signal },
    },
  );

  if (!res.ok) {
    return parseApiError(res, 'Failed to list groups');
  }

  return res.json();
}

export async function getGroup(
  groupId: string,
  {
    signal,
  }: {
    signal?: AbortSignal;
  } = {},
): Promise<GroupDetailResponse> {
  const res = await client.api.groups[':groupId'].$get(
    {
      param: { groupId },
    },
    {
      init: { signal },
    },
  );

  if (!res.ok) {
    return parseApiError(res, 'Failed to fetch group');
  }

  return res.json();
}

export async function joinOpenGroup(groupId: string): Promise<JoinGroupResponse> {
  const res = await client.api.groups[':groupId'].join.$post({
    param: { groupId },
  });

  if (res.status === 401) {
    throw new ApiError(401, 'Sign in to join groups');
  }
  if (!res.ok) {
    return parseApiError(res, 'Failed to join group');
  }
  return res.json();
}

export async function leaveGroup(groupId: string): Promise<LeaveGroupResponse> {
  const res = await client.api.groups[':groupId'].leave.$post({
    param: { groupId },
  });

  if (res.status === 401) {
    throw new ApiError(401, 'Sign in to leave groups');
  }
  if (!res.ok) {
    return parseApiError(res, 'Failed to leave group');
  }
  return res.json();
}

export async function getGroupMembers(
  groupId: string,
  {
    signal,
  }: {
    signal?: AbortSignal;
  } = {},
): Promise<GroupMembersResponse> {
  const res = await client.api.groups[':groupId'].members.$get(
    {
      param: { groupId },
    },
    {
      init: { signal },
    },
  );
  if (!res.ok) {
    return parseApiError(res, 'Failed to fetch group members');
  }
  return res.json();
}

export async function getMyGroupInvitations({
  signal,
}: {
  signal?: AbortSignal;
} = {}): Promise<ListMyGroupInvitationsResponse> {
  const res = await client.api.groups.invitations.me.$get(undefined, {
    init: { signal },
  });

  if (res.status === 401) {
    return { invitations: [] };
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to fetch invitations');
  }

  return res.json();
}

export async function acceptGroupInvitation(
  groupId: string,
): Promise<AcceptGroupInvitationResponse> {
  const res = await client.api.groups[':groupId'].invitations.accept.$post({
    param: { groupId },
  });

  if (res.status === 401) {
    throw new ApiError(401, 'Sign in to accept invitations');
  }
  if (!res.ok) {
    return parseApiError(res, 'Failed to accept invitation');
  }

  return res.json();
}

export async function rejectGroupInvitation(
  groupId: string,
): Promise<RejectGroupInvitationResponse> {
  const res = await client.api.groups[':groupId'].invitations.reject.$post({
    param: { groupId },
  });

  if (res.status === 401) {
    throw new ApiError(401, 'Sign in to reject invitations');
  }
  if (!res.ok) {
    return parseApiError(res, 'Failed to reject invitation');
  }

  return res.json();
}

export async function getMyTheme({
  signal,
}: {
  signal?: AbortSignal;
} = {}): Promise<GetThemeResponse> {
  const res = await client.api.profile.theme.$get(undefined, {
    init: { signal },
  });

  if (res.status === 401) {
    return { theme: null };
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to load theme');
  }

  return res.json() as Promise<GetThemeResponse>;
}

export async function getPublicTheme(
  handle: string,
  {
    signal,
  }: {
    signal?: AbortSignal;
  } = {},
): Promise<GetThemeResponse> {
  const res = await client.api.profiles[':handle'].theme.$get(
    { param: { handle } },
    { init: { signal } },
  );

  if (res.status === 404) {
    return { theme: null };
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to load theme');
  }

  return res.json() as Promise<GetThemeResponse>;
}

export async function generateTheme(prompt: string): Promise<GenerateThemeResponse> {
  const res = await client.api.profile.theme.$post({
    json: { prompt },
  });

  if (res.status === 401) {
    throw new ApiError(401, 'Sign in to customize your profile');
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to generate theme');
  }

  return res.json() as Promise<GenerateThemeResponse>;
}

export { client };
