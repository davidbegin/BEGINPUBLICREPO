import type { QueryClient } from '@tanstack/react-query';
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/router-devtools';
import { useCallback, useState } from 'react';
import { ChaosMode } from '../components/ChaosMode';
import { CVENotificationBanner } from '../components/CVENotificationBanner';
import { DDoSDefender } from '../components/DDoSDefender';
import { EmberSupremacy } from '../components/EmberSupremacy';
import { ForkBombDetector } from '../components/ForkBombDetector';
import GitTrollWarning from '../components/GitTrollWarning';
import Header from '../components/Header';
import { InfiniteLoop } from '../components/InfiniteLoop';
import { KeyboardChaos } from '../components/KeyboardChaos';
import { MatrixRain } from '../components/MatrixRain';
import { PrimeReminder } from '../components/PrimeReminder';
import { ReverseNavigation } from '../components/ReverseNavigation';
import { RandomBase64Stream } from '../components/RandomBase64Stream';
import { SecurityTheater } from '../components/SecurityTheater';
import { SteamVeganStore } from '../components/SteamVeganStore';
import SunoBail from '../components/SunoBail';
import { SystemDestruction } from '../components/SystemDestruction';
import { SystemRestart } from '../components/SystemRestart';
import { useEmberSupremacy } from '../hooks/use-ember-supremacy';
import { useKeyboardChaos } from '../hooks/use-keyboard-chaos';
import { useKonamiCode } from '../hooks/use-konami-code';
import { useMatrixRain } from '../hooks/use-matrix-rain';
import { useReverseNavigation } from '../hooks/use-reverse-navigation';
import { useRollingCypher } from '../hooks/use-rolling-cypher';
import { useScreenOff } from '../hooks/use-screen-off';
import { useShutdownCommand } from '../hooks/use-shutdown-command';
import { useSunoBail } from '../hooks/use-suno-bail';
import { useUrandomStream } from '../hooks/use-urandom-stream';

const showRouterDevtools =
  import.meta.env.DEV || import.meta.env.PUBLIC_ENABLE_ROUTER_DEVTOOLS === 'true';

function RootComponent() {
  const [showSunoBail, setShowSunoBail] = useState(false);
  const [showMatrixRain, setShowMatrixRain] = useState(false);
  const [showKeyboardChaos, setShowKeyboardChaos] = useState(false);
  const [showUrandomStream, setShowUrandomStream] = useState(false);
  const [showReverseNavigation, setShowReverseNavigation] = useState(false);
  const [showEmberSupremacy, setShowEmberSupremacy] = useState(false);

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

  const triggerShutdown = useCallback(() => {
    const restartButton = document.querySelector('.restart-button') as HTMLButtonElement;
    if (restartButton && !restartButton.disabled) {
      restartButton.click();
    }
  }, []);

  const activateSunoBail = useCallback(() => {
    setShowSunoBail(true);
    // Auto-hide after 15 seconds
    setTimeout(() => setShowSunoBail(false), 15000);
  }, []);

  const toggleMatrixRain = useCallback(() => {
    setShowMatrixRain((prev) => !prev);
    // Show a cool console message when toggling
    console.log(
      showMatrixRain
        ? '%c🔴 Matrix Rain DEACTIVATED - Back to reality, zinnusl! 🔴'
        : '%c🟢 Matrix Rain ACTIVATED - Welcome to the Matrix, zinnusl! 🟢',
      'color: #00ff00; font-size: 18px; font-weight: bold; text-shadow: 0 0 10px #00ff00; font-family: monospace;'
    );
  }, [showMatrixRain]);

  const activateKeyboardChaos = useCallback(() => {
    setShowKeyboardChaos(true);
    // Auto-hide after 5 seconds
    setTimeout(() => setShowKeyboardChaos(false), 5000);
    // Fun console message celebrating the chaos!
    console.log(
      '%c⌨️ KEYBOARD REBELLION ACTIVATED! ESC = CAPS LOCK! 🔥',
      'color: #ff00ff; font-size: 20px; font-weight: bold; background: linear-gradient(90deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff); -webkit-background-clip: text; font-family: monospace;'
    );
  }, []);

  const toggleUrandomStream = useCallback(() => {
    setShowUrandomStream((prev) => !prev);
    // Epic console message for the urandom stream!
    console.log(
      showUrandomStream
        ? '%c🔴 /dev/urandom STREAM TERMINATED - Entropy restored! 🔴'
        : '%c🟢 /dev/urandom STREAM ACTIVATED - Pure chaos! Pure base64! 🟢',
      'color: #00ff00; font-size: 18px; font-weight: bold; text-shadow: 0 0 10px #00ff00; font-family: "Courier New", monospace; background: #000000; padding: 10px;'
    );
  }, [showUrandomStream]);

  const activateReverseNavigation = useCallback(() => {
    setShowReverseNavigation(true);
    // Auto-hide after 5 seconds
    setTimeout(() => setShowReverseNavigation(false), 5000);
    // Fun console message for arrow swap!
    console.log(
      '%c⇄ ARROW KEYS REVERSED! Left is Right, Right is Left! ⇄',
      'color: #00ffff; font-size: 20px; font-weight: bold; background: linear-gradient(90deg, #00ffff, #ff00ff); -webkit-background-clip: text; font-family: monospace;'
    );
  }, []);

  const activateEmberSupremacy = useCallback(() => {
    setShowEmberSupremacy(true);
    // Auto-hide after 10 seconds
    setTimeout(() => setShowEmberSupremacy(false), 10000);
  }, []);

  useKonamiCode(fireConfetti);
  useRollingCypher();
  useScreenOff(); // Easter egg from the_northrock 🎮
  useShutdownCommand(triggerShutdown); // Easter egg from dark_cabin 🔥
  useSunoBail(activateSunoBail); // Easter egg from cmcdowell03 🎵
  useMatrixRain(toggleMatrixRain); // Easter egg from zinnusl 🎬
  useKeyboardChaos(activateKeyboardChaos); // Easter egg from defyusall ⌨️🔥
  useUrandomStream(toggleUrandomStream); // Easter egg from x7ekmx 💻🎲
  useReverseNavigation(activateReverseNavigation); // Easter egg from defyusall ⇄🔄
  useEmberSupremacy(activateEmberSupremacy); // Easter egg from ember_afterdark 🔥👑

  return (
    <>
      {showMatrixRain && <MatrixRain opacity={0.2} />}
      {showUrandomStream && <RandomBase64Stream opacity={0.95} speed={25} />}
      <SecurityTheater />
      <CVENotificationBanner />
      <Header />
      <Outlet />
      <InfiniteLoop />
      <ChaosMode />
      <SteamVeganStore />
      <ForkBombDetector />
      <DDoSDefender />
      <SystemRestart />
      <SystemDestruction />
      {showSunoBail && <SunoBail />}
      {showKeyboardChaos && <KeyboardChaos />}
      {showReverseNavigation && <ReverseNavigation />}
      {showEmberSupremacy && <EmberSupremacy />}
      <GitTrollWarning />
      <PrimeReminder />
      {showRouterDevtools && <TanStackRouterDevtools />}
    </>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: RootComponent,
});
