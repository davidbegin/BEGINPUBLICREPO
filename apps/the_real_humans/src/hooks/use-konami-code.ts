import { useCallback, useEffect, useRef } from 'react';

const KONAMI_SEQUENCE: ReadonlyArray<string> = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

export function useKonamiCode(onActivate: () => void): void {
  const indexRef = useRef(0);
  const onActivateRef = useRef(onActivate);
  onActivateRef.current = onActivate;

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const expected = KONAMI_SEQUENCE[indexRef.current];
    if (e.key === expected || e.key === expected?.toUpperCase()) {
      indexRef.current += 1;
      if (indexRef.current === KONAMI_SEQUENCE.length) {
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
