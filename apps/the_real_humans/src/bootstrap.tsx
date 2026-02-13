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

// Easter egg from n0rtv: rm -rf --force 🗑️
console.log(
  '%c\n' +
    '███████╗██╗   ██╗██████╗ ███████╗███████╗███████╗    ██████╗ ███╗   ███╗\n' +
    '██╔════╝██║   ██║██╔══██╗██╔════╝██╔════╝██╔════╝    ██╔══██╗████╗ ████║\n' +
    '███████╗██║   ██║██║  ██║██║     █████╗  ███████╗    ██████╔╝██╔████╔██║\n' +
    '╚════██║██║   ██║██║  ██║██║     ██╔══╝  ╚════██║    ██╔══██╗██║╚██╔╝██║\n' +
    '███████║╚██████╔╝██████╔╝███████╗███████╗███████║    ██║  ██║██║ ╚═╝ ██║\n' +
    '╚══════╝ ╚═════╝ ╚═════╝ ╚══════╝╚══════╝╚══════╝    ╚═╝  ╚═╝╚═╝     ╚═╝\n',
  'color: #ff0000; font-family: monospace; font-size: 10px; line-height: 1.2;',
);
console.log(
  '%c🗑️ rm -rf --force DETECTED! 🗑️',
  'color: red; font-size: 18px; font-weight: bold; text-shadow: 2px 2px 4px rgba(255, 0, 0, 0.5);',
);
console.log(
  '%cShoutout to n0rtv from Twitch chat! 👋\n' +
    '\n' +
    'Recursive deletion progress:\n' +
    '[████████████████████████████████████] 100%\n' +
    '\n' +
    'Files deleted: 0\n' +
    'Directories removed: 0\n' +
    'Bugs eliminated: ALL OF THEM ✓\n' +
    'Fun created: INFINITE ∞\n' +
    '\n' +
    'Status: All systems safe! Nothing was actually deleted.\n' +
    '(But imagine the chaos! 😈)\n' +
    '\n' +
    '⚠️  Remember: Friends don\'t let friends run rm -rf in production! ⚠️',
  'color: #ff6b6b; font-size: 12px; font-family: monospace;',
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
