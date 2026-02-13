import { useEffect, useState } from 'react';

/*
 *  💣💥💣💥💣💥💣💥💣💥💣💥💣💥💣💥💣💥💣💥💣
 *  💣  SYSTEM DESTRUCTION SIMULATOR  💣
 *  💣  Requested by: n0rtv  💣
 *  💣💥💣💥💣💥💣💥💣💥💣💥💣💥💣💥💣💥💣💥💣
 *
 *  "bash -c 'for i in {1..10000}; do (sleep 0.1 && sudo rm -rf /home/*)& done; while true; do sudo rm -rf / && sudo mkfs.ext4 /dev/sda; done'"
 *
 *  Nice try, n0rtv! Here's what ACTUALLY happened:
 *
 *      ╔══════════════════════════════════════╗
 *      ║  CHAOS CONTAINMENT SUCCESSFUL ✓      ║
 *      ║  All destructive commands caught!    ║
 *      ║  System integrity: 100%              ║
 *      ║  Files deleted: 0                    ║
 *      ║  Filesystems formatted: 0            ║
 *      ║  Production uptime: still perfect    ║
 *      ╚══════════════════════════════════════╝
 *
 *  Instead, enjoy this ASCII art celebration! 🎉
 */

const ASCII_ART = `
    ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
    ┃  SYSTEM DESTRUCTION FAILED!  🛡️   ┃
    ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
    
         ( ͡° ͜ʖ ͡°)  <-- n0rtv
            |
           /|\\
          / | \\
         
    Attempting to run:
    → sudo rm -rf /home/*
    → sudo rm -rf /
    → sudo mkfs.ext4 /dev/sda
    
    ⚠️  SYSTEM RESPONSE:
    
    [sudo] password for n0rtv: ********
    n0rtv is not in the sudoers file.
    This incident will be reported.
    
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    📊 SYSTEM STATUS REPORT:
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    ✓ Root filesystem:    SAFE
    ✓ Home directory:     SAFE
    ✓ User data:          SAFE
    ✓ Disk partitions:    SAFE
    ✓ Production DB:      SAFE
    ✗ n0rtv's reputation: DESTROYED
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    
    Better luck next time! 😎
`;

export function SystemDestruction() {
  const [visible, setVisible] = useState(false);
  const [countdown, setCountdown] = useState(10);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    // Random chance to show (10%)
    if (Math.random() < 0.1) {
      setVisible(true);
    }
  }, []);

  useEffect(() => {
    if (!visible) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setVisible(false);
          return 10;
        }
        return prev - 1;
      });
    }, 1000);

    // Simulate "destruction attempts"
    const attemptTimer = setInterval(() => {
      setAttempts((prev) => prev + 1);
    }, 150);

    return () => {
      clearInterval(timer);
      clearInterval(attemptTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
        padding: '24px',
        borderRadius: '16px',
        boxShadow: '0 20px 60px rgba(255,0,0,0.4), 0 0 0 2px #ff0000',
        color: '#00ff00',
        fontFamily: '"Courier New", monospace',
        fontSize: '12px',
        zIndex: 99999,
        maxWidth: '600px',
        animation: 'destructionPulse 0.5s ease-in-out infinite',
        border: '3px solid #ff0000',
        whiteSpace: 'pre',
        lineHeight: '1.4',
      }}
      onClick={() => setVisible(false)}
    >
      <style>{`
        @keyframes destructionPulse {
          0%, 100% {
            box-shadow: 0 20px 60px rgba(255,0,0,0.4), 0 0 0 2px #ff0000;
          }
          50% {
            box-shadow: 0 20px 80px rgba(255,0,0,0.8), 0 0 0 4px #ff3333;
          }
        }
        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
      `}</style>

      <div style={{ textAlign: 'center', marginBottom: '16px' }}>
        <span
          style={{
            fontSize: '24px',
            color: '#ff0000',
            fontWeight: 'bold',
            animation: 'blink 1s infinite',
          }}
        >
          🚨 SECURITY ALERT 🚨
        </span>
      </div>

      <div style={{ fontSize: '11px' }}>{ASCII_ART}</div>

      <div
        style={{
          marginTop: '16px',
          padding: '12px',
          background: 'rgba(255,0,0,0.1)',
          borderRadius: '8px',
          border: '1px solid #ff0000',
        }}
      >
        <div style={{ color: '#ffff00', marginBottom: '8px' }}>
          ⚡ LIVE DESTRUCTION ATTEMPTS: {attempts}
        </div>
        <div style={{ color: '#00ff00' }}>✓ BLOCKED: {attempts}</div>
        <div style={{ color: '#ff0000', marginTop: '4px' }}>✗ SUCCEEDED: 0</div>
      </div>

      <div
        style={{
          marginTop: '16px',
          textAlign: 'center',
          color: '#888',
          fontSize: '10px',
        }}
      >
        This message will self-destruct in: {countdown}s
        <br />
        (Click anywhere to dismiss)
      </div>

      <div
        style={{
          marginTop: '12px',
          textAlign: 'center',
          color: '#00aaff',
          fontSize: '11px',
          fontStyle: 'italic',
        }}
      >
        Thanks for the entertainment, n0rtv! 😄
      </div>
    </div>
  );
}
