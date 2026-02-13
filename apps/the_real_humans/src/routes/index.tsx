import { createFileRoute, useRouter } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import PostList from '../components/PostList';
import { feedPostsQueryOptions } from '../queries/posts';
import RNGSpamSimulator from '../components/RNGSpamSimulator';
import WarAndPeace from '../components/WarAndPeace';
import TripleFunMode from '../components/TripleFunMode';
import SlothSidSlowPrompt from '../components/SlothSidSlowPrompt';

export const Route = createFileRoute('/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(feedPostsQueryOptions),
  pendingComponent: () => (
    <main className="page-main">
      <p className="page-text">Loading feed…</p>
    </main>
  ),
  errorComponent: FeedRouteError,
  component: Index,
});

function FeedRouteError(props: { error: Error }) {
  const router = useRouter();
  return (
    <main className="page-main">
      <h1 className="page-title">Your Feed</h1>
      <p className="page-text page-text--muted">{props.error.message}</p>
      <button type="button" className="post-form__submit" onClick={() => router.invalidate()}>
        Retry
      </button>
    </main>
  );
}

function Index() {
  const { data: posts } = useSuspenseQuery(feedPostsQueryOptions);
  const [showChaos, setShowChaos] = useState(false);
  const [showWarAndPeace, setShowWarAndPeace] = useState(false);
  const [showTripleFun, setShowTripleFun] = useState(false);
  const [showSlothSid, setShowSlothSid] = useState(false);

  // Easter eggs: 
  // - Press 'r', 'n', 'g' in sequence to activate RNG SPAM
  // - Press 'w', 'a', 'r' in sequence for War and Peace (thx pint_of_milf!)
  // - Press 'f', 'u', 'n' in sequence for TRIPLE FUN MODE (thx justus1338!)
  // - Type 'sloth' to see thisisslothsid's terminal prank tribute! 🦥
  useEffect(() => {
    const keys: string[] = [];
    const handleKeyPress = (e: KeyboardEvent) => {
      keys.push(e.key.toLowerCase());
      if (keys.length > 5) keys.shift();
      if (keys.join('') === 'rng') {
        setShowChaos((prev) => !prev);
      }
      if (keys.join('') === 'war') {
        setShowWarAndPeace((prev) => !prev);
      }
      if (keys.join('') === 'fun') {
        setShowTripleFun((prev) => !prev);
      }
      if (keys.slice(-5).join('') === 'sloth') {
        setShowSlothSid((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  if (posts === null) {
    return (
      <main className="page-main">
        <h1 className="page-title">Welcome to The Real Humans</h1>
        <p className="page-text page-text--muted">
          A community of real humans. Sign in with Twitter to get started.
        </p>
        {showChaos && <RNGSpamSimulator />}
        {showWarAndPeace && <WarAndPeace />}
        {showTripleFun && <TripleFunMode />}
        {showSlothSid && <SlothSidSlowPrompt />}
      </main>
    );
  }

  return (
    <main className="page-main">
      <h1 className="page-title">Your Feed</h1>
      <PostList posts={posts} emptyMessage="Your feed is empty right now." showAuthorId />
      {showChaos && <RNGSpamSimulator />}
      {showWarAndPeace && <WarAndPeace />}
      {showTripleFun && <TripleFunMode />}
      {showSlothSid && <SlothSidSlowPrompt />}
    </main>
  );
}
