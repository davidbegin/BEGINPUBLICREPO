import { useCallback, useEffect, useRef, useState } from 'react';

/*
 *  🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀
 *  🌀    CHAOS MODE HOOK     🌀
 *  🌀  Requested by: nicemonitortanbro  🌀
 *  🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀
 *
 *  Inspired by Hyprland monitor chaos script!
 *  Press C-H-A-O-S to unleash madness! 🎨🔄
 *
 *  while true; do
 *    transform = random(0-3)
 *    gamma = random colors
 *    workspace = random
 *    sleep 3
 *  done
 */

const CHAOS_SEQUENCE: ReadonlyArray<string> = ['c', 'h', 'a', 'o', 's'];

interface ChaosTransform {
  rotate: number;
  scale: number;
  hueRotate: number;
  brightness: number;
  saturate: number;
  translateX: number;
  translateY: number;
}

function randomTransform(): ChaosTransform {
  const transforms = [0, 90, 180, 270];
  const rotate = transforms[Math.floor(Math.random() * transforms.length)];
  const scale = 0.8 + Math.random() * 0.4; // 0.8 - 1.2
  const hueRotate = Math.floor(Math.random() * 360);
  const brightness = 0.5 + Math.random() * 1.0; // 0.5 - 1.5
  const saturate = 0.5 + Math.random() * 1.5; // 0.5 - 2.0
  const translateX = (Math.random() - 0.5) * 100; // -50px to 50px
  const translateY = (Math.random() - 0.5) * 100; // -50px to 50px

  return { rotate, scale, hueRotate, brightness, saturate, translateX, translateY };
}

export function useChaosMode() {
  const [isChaos, setIsChaos] = useState(false);
  const [transform, setTransform] = useState<ChaosTransform>(randomTransform());
  const indexRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Ignore keypresses when user is typing in input fields
    const target = e.target as HTMLElement;
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable
    ) {
      return;
    }

    const expected = CHAOS_SEQUENCE[indexRef.current];
    if (e.key.toLowerCase() === expected) {
      indexRef.current += 1;
      if (indexRef.current === CHAOS_SEQUENCE.length) {
        indexRef.current = 0;
        setIsChaos((prev) => !prev);
      }
    } else {
      indexRef.current = 0;
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (!isChaos) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      // Reset transform
      setTransform({
        rotate: 0,
        scale: 1,
        hueRotate: 0,
        brightness: 1,
        saturate: 1,
        translateX: 0,
        translateY: 0,
      });
      return;
    }

    // Chaos loop: change transform every 3 seconds (like the script's sleep 3)
    intervalRef.current = setInterval(() => {
      setTransform(randomTransform());
    }, 3000);

    // Initial random transform
    setTransform(randomTransform());

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isChaos]);

  return { isChaos, transform };
}
