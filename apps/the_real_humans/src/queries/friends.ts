import { queryOptions } from '@tanstack/react-query';
import { getFriendsOverview } from '../client';

export const friendsOverviewQueryOptions = queryOptions({
  queryKey: ['friends', 'overview'],
  queryFn: ({ signal }) => getFriendsOverview({ signal }),
  staleTime: 10_000,
});
