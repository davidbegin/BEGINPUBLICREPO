import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: Index,
});

function Index() {
  return (
    <main className="page-main">
      <h1 className="page-title">Welcome to The Real Humans</h1>
      <p className="page-text page-text--muted">
        A community of real humans. Sign in with Twitter to get started.
      </p>
    </main>
  );
}
