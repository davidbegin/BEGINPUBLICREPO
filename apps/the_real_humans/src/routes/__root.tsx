import type { QueryClient } from '@tanstack/react-query';
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/router-devtools';
import { useCallback } from 'react';
import { ChaosMode } from '../components/ChaosMode';
import { CVENotificationBanner } from '../components/CVENotificationBanner';
import { ForkBombDetector } from '../components/ForkBombDetector';
import Header from '../components/Header';
import { InfiniteLoop } from '../components/InfiniteLoop';
import { SecurityTheater } from '../components/SecurityTheater';
import { SteamVeganStore } from '../components/SteamVeganStore';
import { useKonamiCode } from '../hooks/use-konami-code';
import { useRollingCypher } from '../hooks/use-rolling-cypher';
import { useScreenOff } from '../hooks/use-screen-off';

const showRouterDevtools =
  import.meta.env.DEV || import.meta.env.PUBLIC_ENABLE_ROUTER_DEVTOOLS === 'true';

function RootComponent() {
  const fireConfetti = useCallback(() => {
    import('canvas-confetti').then(({ default: confetti }) => {
      const eggplant = confetti.shapeFromText({ text: '\u{1F346}', scalar: 2 });
      confetti({
        particleCount: 50,
        spread: 100,
        origin: { x: 0.5, y: 0.5 },
        gravity: 2.5,
        ticks: 100,
        decay: 0.9,
        scalar: 2,
        shapes: [eggplant],
        flat: true,
      });
    });
  }, []);

  useKonamiCode(fireConfetti);
  useRollingCypher();
  useScreenOff(); // Easter egg from the_northrock 🎮

  return (
    <>
      <SecurityTheater />
      <CVENotificationBanner />
      <Header />
      <Outlet />
      <InfiniteLoop />
      <ChaosMode />
      <SteamVeganStore />
      <ForkBombDetector />
      {showRouterDevtools && <TanStackRouterDevtools />}
    </>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: RootComponent,
});
