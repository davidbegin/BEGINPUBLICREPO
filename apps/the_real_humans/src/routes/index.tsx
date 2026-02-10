import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: Index,
});

function Index() {
  return (
    <div className="p-2">
      <h1 className="text-3xl font-bold">Welcome to The Real Humans!</h1>
      <p className="mt-4">Start building amazing things with Rsbuild and TanStack Router.</p>
    </div>
  );
}
