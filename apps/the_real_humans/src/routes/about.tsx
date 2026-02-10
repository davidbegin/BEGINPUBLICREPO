import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/about')({
  component: About,
});

function About() {
  return (
    <main className="page-main">
      <h1 className="page-title">About</h1>
      <p className="page-text">This is the about page.</p>
    </main>
  );
}
