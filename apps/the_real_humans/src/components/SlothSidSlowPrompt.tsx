import { useEffect, useState } from 'react';

/**
 * ┌─────────────────────────────────────────────────────────────────┐
 * │  🦥 SLOTH SID'S SLOW PROMPT SIMULATOR 🦥                        │
 * │                                                                 │
 * │  A tribute to thisisslothsid's attempted terminal prank:        │
 * │  export PS1='$(sleep 2)\u@\h:\w\$ '                             │
 * │                                                                 │
 * │  Instead of breaking the terminal, we create a playful          │
 * │  loading component that adds unnecessary delays to              │
 * │  everything... just like that PS1 would!                        │
 * │                                                                 │
 * │  Press 's', 'l', 'o', 't', 'h' on the homepage to activate!     │
 * └─────────────────────────────────────────────────────────────────┘
 */
export default function SlothSidSlowPrompt() {
  const [isLoading, setIsLoading] = useState(true);
  const [dots, setDots] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Simulate the 2-second delay from the PS1 prank
    const messages = [
      'Executing sleep 2...',
      'Still sleeping...',
      'Almost there...',
      'Why is this taking so long?',
      'Thanks thisisslothsid 😴',
      'Just kidding! No terminal pranks here 🎉',
    ];

    let currentMessageIndex = 0;
    const messageInterval = setInterval(() => {
      if (currentMessageIndex < messages.length) {
        setMessage(messages[currentMessageIndex]);
        currentMessageIndex++;
      } else {
        setIsLoading(false);
        clearInterval(messageInterval);
      }
    }, 400);

    // Animated dots for extra "loading" feel
    const dotsInterval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? '' : prev + '.'));
    }, 300);

    return () => {
      clearInterval(messageInterval);
      clearInterval(dotsInterval);
    };
  }, []);

  if (!isLoading) {
    return (
      <div className="rounded-lg bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 p-0.5">
        <div className="rounded-lg bg-gray-900 px-6 py-4">
          <div className="font-mono text-sm">
            <div className="mb-2 text-green-400">
              $ export PS1='$(sleep 2)\u@\h:\w\$ '
            </div>
            <div className="mb-2 text-yellow-400">
              bash: Nice try, but we don't break terminals here! 🦥
            </div>
            <div className="text-gray-400">
              - Courtesy of thisisslothsid's creative chaos attempt
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border-2 border-dashed border-gray-600 bg-gray-800 px-6 py-8 text-center">
      <div className="mb-4 text-6xl">🦥</div>
      <div className="font-mono text-xl text-gray-300">
        {message}
        {dots}
      </div>
      <div className="mt-4 text-sm text-gray-500">
        (Simulating that 2-second PS1 delay you tried to add...)
      </div>
    </div>
  );
}
