import { useState, useEffect } from 'react';

/*
 * ╔═══════════════════════════════════════════════════════╗
 * ║  SYSTEM RESTART SEQUENCE v2.0                        ║
 * ║  Requested by: digitally_dreaming & dark_cabin       ║
 * ║  Warning: May cause excessive nostalgia for MS-DOS   ║
 * ║  Pro tip: Type "shutdown -r now" anywhere! 🔥        ║
 * ╚═══════════════════════════════════════════════════════╝
 */

const SHUTDOWN_MESSAGES = [
  '$ shutdown -r now',
  '',
  'Broadcasting message from dark_cabin@twitch',
  '(The Real Humans will restart NOW!)',
  '',
  'Stopping all processes...',
  'Saving human verification state...',
  'Closing socket connections to reality...',
  'Flushing meme cache to disk...',
  'Unmounting friend filesystems...',
  'Syncing...',
  'Syncing...',
  'Syncing...',
  '',
  '███████████████████████████████ 100%',
  '',
  'System halted.',
  '',
];

const BOOT_MESSAGES = [
  '',
  'BIOS POST: Real Human Detection System v4.2',
  'Memory Test: 69420K OK',
  '',
  '⚡ CONTEXT REFRESH INITIATED BY abdellatifdev ⚡',
  '',
  'Booting from /dev/humans0...',
  '',
  'Loading kernel modules...',
  '  [✓] human_verification.ko',
  '  [✓] existential_crisis.ko',
  '  [✓] reality_filter.ko',
  '  [✓] twitch_sync.ko',
  '  [✓] meme_cache.ko',
  '  [✓] friendship_battery.ko',
  '  [✓] context_refresher.ko 🔄',
  '',
  'Initializing Human Verification Protocol...',
  'Calibrating reality perception filters...',
  'Syncing with Twitch hivemind...',
  'Deploying memes to cache...',
  'Validating that you are, in fact, real...',
  'Charging friendship batteries...',
  'Defragmenting social connections...',
  'Clearing token budget overflow...',
  'Refreshing AI context window... ✨',
  '',
  'digitally_dreaming has blessed this restart 🙏',
  'dark_cabin executed shutdown with style 😎',
  'abdellatifdev refreshed the context 🔄',
  '',
  '███████████████████████████████ 100%',
  '',
  'System restart complete! ✨',
  'Context refreshed! Memory cleared! 🧹',
  'Welcome back, human(s).',
  '',
];

interface SystemRestartProps {
  onTrigger?: () => void;
}

export const SystemRestart = ({ onTrigger }: SystemRestartProps = {}) => {
  const [phase, setPhase] = useState<'idle' | 'shutdown' | 'boot'>('idle');
  const [progress, setProgress] = useState(0);
  const [currentMessages, setCurrentMessages] = useState<string[]>([]);

  useEffect(() => {
    if (phase === 'idle') return;

    const messages = phase === 'shutdown' ? SHUTDOWN_MESSAGES : BOOT_MESSAGES;
    let messageIndex = 0;

    const interval = setInterval(() => {
      if (messageIndex < messages.length) {
        setCurrentMessages((prev) => [...prev, messages[messageIndex]]);
        setProgress(((messageIndex + 1) / messages.length) * 100);
        messageIndex++;
      } else {
        clearInterval(interval);
        if (phase === 'shutdown') {
          // Transition from shutdown to boot
          setTimeout(() => {
            setPhase('boot');
            setCurrentMessages([]);
            setProgress(0);
          }, 1000);
        } else {
          // Boot complete, return to idle
          setTimeout(() => {
            setPhase('idle');
            setCurrentMessages([]);
            setProgress(0);
          }, 2000);
        }
      }
    }, phase === 'shutdown' ? 200 : 150);

    return () => clearInterval(interval);
  }, [phase]);

  const handleRestart = () => {
    setPhase('shutdown');
    onTrigger?.();
  };

  const isActive = phase !== 'idle';
  const title =
    phase === 'shutdown'
      ? 'SHUTDOWN SEQUENCE'
      : phase === 'boot'
        ? 'BOOT SEQUENCE'
        : 'SYSTEM REBOOT SEQUENCE';

  return (
    <>
      <button
        type="button"
        onClick={handleRestart}
        disabled={isActive}
        className="restart-button"
        title="Type 'shutdown -r now' or click here! (dark_cabin & digitally_dreaming)"
      >
        {isActive ? '⚡ RESTARTING...' : '🔥 shutdown -r now'}
      </button>

      {isActive && (
        <div className="restart-overlay">
          <div className="restart-terminal">
            <div className="terminal-header">
              <span className="terminal-title">{title}</span>
              <span className="terminal-blink">█</span>
            </div>
            <div className="terminal-content">
              {currentMessages.map((msg, i) => (
                <div key={i} className="terminal-line">
                  {msg && msg.charAt(0) === '$' ? (
                    <span className="terminal-command">{msg}</span>
                  ) : msg.indexOf('  [') === 0 ? (
                    <span className="terminal-module">{msg}</span>
                  ) : msg.indexOf('███') === 0 ? (
                    <span className="terminal-bar">{msg}</span>
                  ) : (
                    msg
                  )}
                </div>
              ))}
            </div>
            <div className="terminal-progress">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
              <div className="progress-text">{Math.round(progress)}%</div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .restart-button {
          padding: 0.5rem 1rem;
          background: linear-gradient(135deg, #ff3333 0%, #cc0000 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 0.875rem;
          font-family: 'Courier New', monospace;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }

        .restart-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 12px rgba(255, 51, 51, 0.4);
          background: linear-gradient(135deg, #ff4444 0%, #dd0000 100%);
        }

        .restart-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .restart-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(0, 0, 0, 0.95);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          animation: fadeIn 0.3s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .restart-terminal {
          background: #1a1a1a;
          border: 2px solid #00ff00;
          border-radius: 12px;
          width: 90%;
          max-width: 700px;
          padding: 1.5rem;
          box-shadow: 0 0 50px rgba(0, 255, 0, 0.3), inset 0 0 20px rgba(0, 255, 0, 0.05);
          font-family: 'Courier New', monospace;
        }

        .terminal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 2px solid #00ff00;
          padding-bottom: 0.75rem;
          margin-bottom: 1.5rem;
        }

        .terminal-title {
          color: #00ff00;
          font-weight: bold;
          font-size: 1.1rem;
          letter-spacing: 2px;
        }

        .terminal-blink {
          color: #00ff00;
          animation: blink 1s infinite;
        }

        @keyframes blink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }

        .terminal-content {
          min-height: 300px;
          max-height: 400px;
          overflow-y: auto;
          margin-bottom: 1.5rem;
        }

        .terminal-line {
          color: #00ff00;
          margin-bottom: 0.5rem;
          font-size: 0.95rem;
          animation: slideIn 0.3s ease;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .terminal-command {
          color: #ffff00;
          font-weight: bold;
        }

        .terminal-module {
          color: #00ccff;
        }

        .terminal-bar {
          color: #00ff00;
          font-weight: bold;
        }

        .terminal-prompt {
          color: #00ff00;
          margin-right: 0.5rem;
          font-weight: bold;
        }

        .terminal-progress {
          border-top: 2px solid #00ff00;
          padding-top: 1rem;
        }

        .progress-bar {
          background: #0a0a0a;
          border: 1px solid #00ff00;
          height: 24px;
          border-radius: 4px;
          overflow: hidden;
          margin-bottom: 0.5rem;
        }

        .progress-fill {
          background: linear-gradient(90deg, #00ff00, #00cc00);
          height: 100%;
          transition: width 0.4s ease;
          box-shadow: 0 0 10px rgba(0, 255, 0, 0.5);
        }

        .progress-text {
          color: #00ff00;
          text-align: center;
          font-size: 0.875rem;
          font-weight: bold;
          letter-spacing: 1px;
        }
      `}</style>
    </>
  );
};
