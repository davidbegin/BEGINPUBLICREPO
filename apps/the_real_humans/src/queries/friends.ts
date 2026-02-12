import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { getFollowers, getFollowing, getFriendsOverview } from '../client';

export const friendsOverviewQueryOptions = queryOptions({
  queryKey: ['friends', 'overview'],
  queryFn: ({ signal }) => getFriendsOverview({ signal }),
  staleTime: 10_000,
});

export const followersInfiniteQueryOptions = infiniteQueryOptions({
  queryKey: ['friends', 'followers'],
  queryFn: ({ pageParam, signal }) => getFollowers({ cursor: pageParam, signal }),
  initialPageParam: undefined as string | undefined,
  getNextPageParam: (lastPage) => lastPage?.nextCursor ?? undefined,
  staleTime: 30_000,
});

export const followingInfiniteQueryOptions = infiniteQueryOptions({
  queryKey: ['friends', 'following'],
  queryFn: ({ pageParam, signal }) => getFollowing({ cursor: pageParam, signal }),
  initialPageParam: undefined as string | undefined,
  getNextPageParam: (lastPage) => lastPage?.nextCursor ?? undefined,
  staleTime: 30_000,
});
