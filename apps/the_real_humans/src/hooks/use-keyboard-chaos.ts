import { useEffect, useRef } from 'react';

/*
 * ╔═══════════════════════════════════════════════════════╗
 * ║  KEYBOARD CHAOS EASTER EGG                           ║
 * ║  Requested by: defyusall                             ║
 * ║  Press ESC three times to celebrate the rebellion!   ║
 * ║  "keysym Escape = Caps_Lock" - xmodmap chaos! 🎹🔥   ║
 * ╚═══════════════════════════════════════════════════════╝
 */

const ESCAPE_COUNT_THRESHOLD = 3;
const RESET_TIMEOUT_MS = 1500; // Reset counter if 1.5s passes between escapes

export function useKeyboardChaos(onActivate: () => void): void {
  const escapeCountRef = useRef(0);
  const timeoutRef = useRef<number | null>(null);
  const onActivateRef = useRef(onActivate);
  onActivateRef.current = onActivate;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only care about Escape key
      if (e.key !== 'Escape') {
        return;
      }

      // Don't trigger if user is in an input field (they might be trying to close something)
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      // Clear existing timeout
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }

      // Increment escape count
      escapeCountRef.current += 1;

      // Check if we've hit the threshold
      if (escapeCountRef.current >= ESCAPE_COUNT_THRESHOLD) {
        escapeCountRef.current = 0;
        onActivateRef.current();
        return;
      }

      // Set timeout to reset counter
      timeoutRef.current = window.setTimeout(() => {
        escapeCountRef.current = 0;
      }, RESET_TIMEOUT_MS);
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);
}
