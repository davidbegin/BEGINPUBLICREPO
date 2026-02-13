import { useEffect, useRef } from 'react';

/*
 * ╔═══════════════════════════════════════════════════════╗
 * ║  SHUTDOWN COMMAND EASTER EGG                         ║
 * ║  Requested by: dark_cabin                            ║
 * ║  Type "shutdown -r now" anywhere to reboot! 🔥       ║
 * ╚═══════════════════════════════════════════════════════╝
 */

const SHUTDOWN_COMMAND = 'shutdown -r now';
const TIMEOUT_MS = 3000; // Reset if typing stops for 3 seconds

export function useShutdownCommand(onActivate: () => void): void {
  const bufferRef = useRef('');
  const timeoutRef = useRef<number | null>(null);
  const onActivateRef = useRef(onActivate);
  onActivateRef.current = onActivate;

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ignore keypresses when user is typing in input fields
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

      // Add the key to our buffer
      bufferRef.current += e.key;

      // Keep buffer manageable (only last 50 chars)
      if (bufferRef.current.length > 50) {
        bufferRef.current = bufferRef.current.slice(-50);
      }

      // Check if buffer contains the shutdown command
      if (bufferRef.current.indexOf(SHUTDOWN_COMMAND) !== -1) {
        bufferRef.current = '';
        onActivateRef.current();
        return;
      }

      // Set timeout to reset buffer
      timeoutRef.current = window.setTimeout(() => {
        bufferRef.current = '';
      }, TIMEOUT_MS);
    };

    window.addEventListener('keypress', handleKeyPress);

    return () => {
      window.removeEventListener('keypress', handleKeyPress);
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);
}
