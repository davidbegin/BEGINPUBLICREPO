import { queryOptions } from '@tanstack/react-query';
import { getFeedPosts, getMyPosts } from '../client';

export const feedPostsQueryOptions = queryOptions({
  queryKey: ['posts', 'feed'],
  queryFn: ({ signal }) => getFeedPosts({ signal }),
  staleTime: 15_000,
});

export const myPostsQueryOptions = queryOptions({
  queryKey: ['posts', 'me'],
  queryFn: ({ signal }) => getMyPosts({ signal }),
  staleTime: 15_000,
});
