import { createRootRoute, Outlet } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/router-devtools';
import Header from '../components/Header';

const showRouterDevtools =
  import.meta.env.DEV || import.meta.env.PUBLIC_ENABLE_ROUTER_DEVTOOLS === 'true';

export const Route = createRootRoute({
  component: () => (
    <>
      <Header />
      <Outlet />
      {showRouterDevtools && <TanStackRouterDevtools />}
    </>
  ),
});
