import { useEffect, useState } from 'react';

/**
 * 🎭 SECURITY THEATER COMPONENT 🎭
 * For entertainment purposes only!
 * Requested by karmaistakenalready from Twitch chat
 */
export function SecurityTheater() {
  const [phase, setPhase] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setPhase((p) => (p < 4 ? p + 1 : p));
    }, 1200);
    return () => clearInterval(timer);
  }, []);

  if (dismissed || phase > 4) return null;

  const messages = [
    '🔍 SCANNING FOR MALICIOUS ACTORS...',
    '⚠️  WARNING: 247 SUSPICIOUS USERS DETECTED',
    '🛡️  CROSS-REFERENCING WITH TWITCH DATABASE...',
    '✅ VERIFIED: karmaistakenalready IS LEGIT',
    '🎉 ACCESS GRANTED TO THE CHOSEN ONE',
  ];

  const ascii = `
    ╔════════════════════════════════════════╗
    ║   ULTRA SECURE™ VERIFICATION SYSTEM   ║
    ║           v4.2.0-karma-edition        ║
    ╚════════════════════════════════════════╝
  `;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="max-w-2xl rounded-lg border-2 border-green-500 bg-gray-900 p-6 font-mono text-green-400 shadow-2xl shadow-green-500/50">
        <pre className="mb-4 text-xs leading-tight">{ascii}</pre>
        
        <div className="space-y-3">
          {messages.slice(0, phase + 1).map((msg, i) => (
            <div
              key={i}
              className={`flex items-center gap-2 text-sm ${
                i === phase ? 'animate-pulse font-bold' : 'opacity-80'
              }`}
            >
              <span className="text-green-500">{'>'}</span>
              <span>{msg}</span>
            </div>
          ))}
        </div>

        {phase >= 4 && (
          <div className="mt-6 border-t border-green-500/30 pt-4">
            <p className="mb-3 text-xs text-green-300">
              🎭 SPOILER: Everyone else is totally fine. This is just security
              theater for fun!
            </p>
            <button
              onClick={() => setDismissed(true)}
              className="w-full rounded bg-green-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-500"
            >
              [ENTER] PROCEED AS karmaistakenalready
            </button>
          </div>
        )}

        <div className="mt-4 text-center text-xs text-gray-500">
          Requested by: karmaistakenalready | Twitch Chat Easter Egg
        </div>
      </div>
    </div>
  );
}
