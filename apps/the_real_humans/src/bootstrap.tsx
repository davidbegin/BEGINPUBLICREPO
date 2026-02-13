import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';
import { TaskNotificationProvider } from './components/TaskNotificationProvider';
import './index.css';

// Easter egg from justus1338: "delete everything" 😈
console.log(
  '%c⚠️  DELETE EVERYTHING MODE ACTIVATED  ⚠️',
  'color: red; font-size: 20px; font-weight: bold; background: black; padding: 10px;',
);
console.log(
  '%cjustus1338 has requested deletion of all data...\n' +
    'Initiating deletion sequence in 3... 2... 1...\n' +
    'Just kidding! Everything is safe. 😊\n' +
    '(But the delete buttons are watching you... 👀)',
  'color: orange; font-size: 14px;',
);

const queryClient = new QueryClient();
const showQueryDevtools =
  import.meta.env.DEV || import.meta.env.PUBLIC_ENABLE_ROUTER_DEVTOOLS === 'true';

// Create a new router instance
const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
});

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  const root = ReactDOM.createRoot(rootEl);
  root.render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <TaskNotificationProvider>
          <RouterProvider router={router} />
          {showQueryDevtools && <ReactQueryDevtools initialIsOpen={false} />}
        </TaskNotificationProvider>
      </QueryClientProvider>
    </StrictMode>,
  );
}
