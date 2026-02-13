import { useCallback, useEffect, useRef } from 'react';

/*
 * 🎵═══════════════════════════════════════════════════════🎵
 *  SUNO - BEGIN MAKING BAIL
 *  Requested by: cmcdowell03 (Twitch Chat)
 *  
 *  When you're in musical jail and need to break free!
 *  Type "suno" to start making bail with sick beats! 🎶
 *  
 *  Features:
 *  - Musical jail break sequence
 *  - Beat-synchronized animations
 *  - Freedom confetti
 *  - Certified banger status
 * 🎵═══════════════════════════════════════════════════════🎵
 */

const SUNO_SEQUENCE: ReadonlyArray<string> = ['s', 'u', 'n', 'o'];

export function useSunoBail(onActivate: () => void): void {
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

    const expected = SUNO_SEQUENCE[indexRef.current];
    if (e.key === expected || e.key === expected?.toUpperCase()) {
      indexRef.current += 1;
      if (indexRef.current === SUNO_SEQUENCE.length) {
        indexRef.current = 0;
        onActivateRef.current();
      }
    } else {
      indexRef.current = 0;
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
