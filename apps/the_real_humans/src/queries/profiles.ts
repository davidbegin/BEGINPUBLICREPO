import { queryOptions } from '@tanstack/react-query';
import { UserNotFoundError, getPublicProfile } from '../client';

export function publicProfileQueryOptions(handle: string) {
  return queryOptions({
    queryKey: ['profiles', handle],
    queryFn: ({ signal }) => getPublicProfile(handle, { signal }),
    staleTime: 15_000,
    retry: (failureCount, error) => {
      if (error instanceof UserNotFoundError) {
        return false;
      }

      return failureCount < 2;
    },
  });
}
