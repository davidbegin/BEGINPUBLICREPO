import { queryOptions } from '@tanstack/react-query';
import { getMyTheme, getPublicTheme } from '../client';

export const myThemeQueryOptions = queryOptions({
  queryKey: ['profile', 'me', 'theme'],
  queryFn: ({ signal }) => getMyTheme({ signal }),
  staleTime: 15_000,
});

export function publicThemeQueryOptions(handle: string) {
  return queryOptions({
    queryKey: ['profiles', handle, 'theme'],
    queryFn: ({ signal }) => getPublicTheme(handle, { signal }),
    staleTime: 15_000,
  });
}
