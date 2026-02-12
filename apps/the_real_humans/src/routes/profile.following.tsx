import { useCallback, useRef, useEffect } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { followingInfiniteQueryOptions } from '../queries/friends';

export const Route = createFileRoute('/profile/following')({
  loader: ({ context }) =>
    context.queryClient.ensureInfiniteQueryData(followingInfiniteQueryOptions),
  component: FollowingPage,
});

function FollowingPage() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery(followingInfiniteQueryOptions);

  const sentinelRef = useRef<HTMLDivElement>(null);

  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [fetchNextPage, hasNextPage, isFetchingNextPage],
  );

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(handleIntersect, {
      rootMargin: '200px',
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, [handleIntersect]);

  const following = data?.pages.flatMap((page) => page?.following ?? []) ?? [];

  return (
    <main className="page-main">
      <Link to="/profile" className="profile-link">
        &larr; Back to profile
      </Link>
      <h1 className="page-title">Following</h1>
      {following.length === 0 ? (
        <p className="page-text page-text--muted">Not following anyone yet.</p>
      ) : (
        <ul className="follower-grid">
          {following.map((f) => (
            <li key={f.userId} className="follower-grid__item">
              <div className="follower-grid__avatar">
                {f.image ? (
                  <img src={f.image} alt="" className="follower-grid__img" />
                ) : (
                  <span className="follower-grid__initial" aria-hidden="true">
                    {(f.name ?? 'U').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <p className="follower-grid__name">{f.name ?? 'Unknown'}</p>
              {f.handle ? (
                <p className="follower-grid__handle">@{f.handle}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      <div ref={sentinelRef} aria-hidden="true" />
      {isFetchingNextPage ? (
        <p className="page-text page-text--muted">Loading more...</p>
      ) : null}
    </main>
  );
}
