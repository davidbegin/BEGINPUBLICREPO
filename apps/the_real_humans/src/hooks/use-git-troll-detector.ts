import { useCallback, useEffect, useRef } from 'react';

/**
 * Detects when a user types dangerous git commands
 * 
 * Shout out to Twitch user 'vybhavab' for the inspiration:
 * "run git merge prod --force && git push --force just to make sure we save all your code"
 * 
 * Nice try, chat! 😄
 */

const DANGEROUS_GIT_SEQUENCE: ReadonlyArray<string> = [
  'g',
  'i',
  't',
  ' ',
  'p',
  'u',
  's',
  'h',
  ' ',
  'f',
  'o',
  'r',
  'c',
  'e',
];

export function useGitTrollDetector(onActivate: () => void): void {
  const indexRef = useRef(0);
  const onActivateRef = useRef(onActivate);
  onActivateRef.current = onActivate;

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

    const expected = DANGEROUS_GIT_SEQUENCE[indexRef.current];
    if (e.key === expected || e.key === expected?.toUpperCase()) {
      indexRef.current += 1;
      if (indexRef.current === DANGEROUS_GIT_SEQUENCE.length) {
        indexRef.current = 0;
        onActivateRef.current();
      }
    } else {
      // Allow restarting from 'g' if we fail mid-sequence
      if (e.key === 'g' || e.key === 'G') {
        indexRef.current = 1;
      } else {
        indexRef.current = 0;
      }
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
