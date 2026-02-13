/**
 * Generates and plays a random notification "ding" sound using Web Audio API
 */
export function playNotificationSound(): void {
  if (typeof window === 'undefined' || !window.AudioContext) {
    return;
  }

  try {
    const audioContext = new AudioContext();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    // Random frequency variations for different "ding" sounds
    const frequencies = [800, 900, 1000, 1100, 1200];
    const randomFreq = frequencies[Math.floor(Math.random() * frequencies.length)];

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = randomFreq;
    oscillator.type = 'sine';

    // Envelope for a pleasant "ding" sound
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);

    // Clean up
    oscillator.onended = () => {
      oscillator.disconnect();
      gainNode.disconnect();
      audioContext.close();
    };
  } catch (error) {
    // Silently fail if audio context creation fails
    console.debug('Failed to play notification sound:', error);
  }
}
