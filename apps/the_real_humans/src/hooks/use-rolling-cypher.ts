import { useEffect, useRef } from 'react';

/**
 * Rolling cypher hook - rotates letter key mappings on every keystroke
 * Suggested by Twitch chat user 'ramtennae'
 */
export function useRollingCypher() {
  const rotationRef = useRef(0);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Only intercept single letter keys (a-z, A-Z)
      const key = event.key;
      if (key.length !== 1 || !/[a-zA-Z]/.test(key)) {
        return;
      }

      // Check if we're in an input/textarea
      const target = event.target;
      if (
        !(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) ||
        target.readOnly ||
        target.disabled
      ) {
        return;
      }

      // Prevent default to stop the original key
      event.preventDefault();
      event.stopPropagation();

      // Apply rotation to get the new letter
      const isUpperCase = key === key.toUpperCase();
      const baseChar = isUpperCase ? 'A' : 'a';
      const charCode = key.charCodeAt(0) - baseChar.charCodeAt(0);
      const rotatedCharCode = (charCode + rotationRef.current) % 26;
      const rotatedChar = String.fromCharCode(baseChar.charCodeAt(0) + rotatedCharCode);

      // Insert the rotated character
      const start = target.selectionStart ?? 0;
      const end = target.selectionEnd ?? 0;
      const currentValue = target.value;
      const newValue = currentValue.slice(0, start) + rotatedChar + currentValue.slice(end);

      // Update the input value
      target.value = newValue;

      // Move cursor after the inserted character
      const newCursorPos = start + 1;
      target.setSelectionRange(newCursorPos, newCursorPos);

      // Trigger change event so React sees the update
      const changeEvent = new Event('input', { bubbles: true });
      target.dispatchEvent(changeEvent);

      // Increment rotation for next keystroke
      rotationRef.current = (rotationRef.current + 1) % 26;
    };

    // Capture phase to intercept before React's event system
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, []);
}
