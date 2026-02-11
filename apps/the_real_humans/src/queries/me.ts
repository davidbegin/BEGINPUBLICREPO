import { queryOptions } from '@tanstack/react-query';
import { getMyProfileStats } from '../client';

export const myProfileStatsQueryOptions = queryOptions({
  queryKey: ['profile', 'me', 'stats'],
  queryFn: ({ signal }) => getMyProfileStats({ signal }),
  staleTime: 15_000,
});
