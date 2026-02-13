import { useCallback, useState } from 'react';

/**
 * 🔊 TTS Hook - Making posts audible!
 * 
 *   _____ _____ ____  
 *  |_   _|_   _/ ___| 
 *    | |   | | \___ \ 
 *    | |   | |  ___) |
 *    |_|   |_| |____/ 
 * 
 * Shoutout to abdellatifdev from Twitch chat for this fun feature!
 * Every post now greets you with "Hi there" before reading the content!
 */
export function useTTS() {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speak = useCallback((text: string, prefix = '') => {
    if ('speechSynthesis' in window) {
      // Stop any ongoing speech
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance();
      
      // Easter egg: prepend a greeting from abdellatifdev
      const fullText = prefix 
        ? `${prefix}... ${text}` 
        : text;
      
      utterance.text = fullText;
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    }
  }, []);

  const stop = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return { speak, stop, isSpeaking };
}
