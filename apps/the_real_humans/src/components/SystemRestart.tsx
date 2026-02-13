import { useState, useEffect } from 'react';

/*
 * ╔═══════════════════════════════════════════════════════╗
 * ║  SYSTEM RESTART SEQUENCE v1.0                        ║
 * ║  Requested by: digitally_dreaming                    ║
 * ║  Warning: May cause excessive nostalgia for MS-DOS   ║
 * ╚═══════════════════════════════════════════════════════╝
 */

const BOOT_MESSAGES = [
  'Initializing Human Verification Protocol...',
  'Loading existential crisis modules...',
  'Calibrating reality perception filters...',
  'Syncing with Twitch hivemind...',
  'Deploying memes to cache...',
  'Validating that you are, in fact, real...',
  'Charging friendship batteries...',
  'Defragmenting social connections...',
  'Rebooting the mainframe...',
  'digitally_dreaming has blessed this restart 🙏',
  '',
  'System restart complete! ✨',
  'Welcome back, human(s).',
];

export const SystemRestart = () => {
  const [isRestarting, setIsRestarting] = useState(false);
  const [bootProgress, setBootProgress] = useState(0);
  const [currentMessages, setCurrentMessages] = useState<string[]>([]);

  useEffect(() => {
    if (!isRestarting) return;

    let messageIndex = 0;
    const interval = setInterval(() => {
      if (messageIndex < BOOT_MESSAGES.length) {
        setCurrentMessages((prev) => [...prev, BOOT_MESSAGES[messageIndex]]);
        setBootProgress(((messageIndex + 1) / BOOT_MESSAGES.length) * 100);
        messageIndex++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setIsRestarting(false);
          setCurrentMessages([]);
          setBootProgress(0);
        }, 2000);
      }
    }, 400);

    return () => clearInterval(interval);
  }, [isRestarting]);

  const handleRestart = () => {
    setIsRestarting(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleRestart}
        disabled={isRestarting}
        className="restart-button"
        title="Restart the entire system (requested by digitally_dreaming)"
      >
        {isRestarting ? '⚡ RESTARTING...' : '🔄 Restart System'}
      </button>

      {isRestarting && (
        <div className="restart-overlay">
          <div className="restart-terminal">
            <div className="terminal-header">
              <span className="terminal-title">SYSTEM REBOOT SEQUENCE</span>
              <span className="terminal-blink">█</span>
            </div>
            <div className="terminal-content">
              {currentMessages.map((msg, i) => (
                <div key={i} className="terminal-line">
                  {msg && <span className="terminal-prompt">&gt;</span>} {msg}
                </div>
              ))}
            </div>
            <div className="terminal-progress">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${bootProgress}%` }} />
              </div>
              <div className="progress-text">{Math.round(bootProgress)}% COMPLETE</div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .restart-button {
          padding: 0.5rem 1rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 0.875rem;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }

        .restart-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 12px rgba(102, 126, 234, 0.4);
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
