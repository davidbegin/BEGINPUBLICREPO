import { useEffect, useState } from 'react';

/*
 *  ⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️
 *  ⚠️     FORK BOMB DETECTOR 3000™     ⚠️
 *  ⚠️     Hall of Shame:                ⚠️
 *  ⚠️     - dmmulroy (OG fork bomber)   ⚠️
 *  ⚠️     - n0rtv (sudo escalation pro) ⚠️
 *  ⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️
 *
 *  🏆 TWITCH CHAT ATTACKS BLOCKED 🏆
 *
 *  1️⃣  dmmulroy's classic:
 *     while true; do bash -c '$0 & ' ; done
 *     ⬆️ NICE TRY! ⬆️
 *
 *  2️⃣  n0rtv's sudo spammer:
 *     while true; do for i in {1..1000}; do 
 *       (sleep 0.01 && su -l $(echo $RANDOM | base64) -c 
 *       "echo $(echo $RANDOM | base64) | sudo -S 
 *       $(echo $RANDOM | base64)" &); done; done
 *     ⬆️ DOUBLE NICE TRY! ⬆️
 *
 *           💣
 *          /|\     🛡️ ALL FORK BOMBS NEUTRALIZED! 🛡️
 *          / \     
 *     
 *     :(){ :|:& };:  ← Not today, Satan! 😈
 *
 *  Press F-B-D to activate defense systems! 💣🚫
 */

export function ForkBombDetector() {
  const [processes, setProcesses] = useState(0);
  const [visible, setVisible] = useState(false);
  const [detected, setDetected] = useState(false);
  const [attacker, setAttacker] = useState<'dmmulroy' | 'n0rtv' | null>(null);

  useEffect(() => {
    // Easter egg trigger: press 'F', 'B', 'D' in sequence
    const sequence = ['f', 'b', 'd'];
    let currentIndex = 0;
    let timeout: ReturnType<typeof setTimeout>;

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === sequence[currentIndex]) {
        currentIndex++;
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          currentIndex = 0;
        }, 1500);

        if (currentIndex === sequence.length) {
          setVisible((v) => !v);
          if (!visible) {
            setDetected(true);
            // Randomly pick which attacker to show
            setAttacker(Math.random() > 0.5 ? 'dmmulroy' : 'n0rtv');
          }
          currentIndex = 0;
        }
      } else {
        currentIndex = 0;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      clearTimeout(timeout);
    };
  }, [visible]);

  useEffect(() => {
    if (!visible || !detected) return;

    // Simulate process explosion (safely!)
    const interval = setInterval(() => {
      setProcesses((p) => {
        const next = p + Math.floor(Math.random() * 100) + 50;
        // Cap at a reasonable number
        return next > 999999 ? Math.floor(Math.random() * 10000) : next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [visible, detected]);

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        background: 'linear-gradient(135deg, #dc2626, #991b1b)',
        padding: '30px',
        borderRadius: '16px',
        boxShadow: '0 12px 48px rgba(220, 38, 38, 0.5), 0 0 0 4px #fca5a5',
        color: 'white',
        fontFamily: 'monospace',
        fontSize: '14px',
        zIndex: 99999,
        minWidth: '450px',
        maxWidth: '90vw',
        animation: 'shake 0.5s ease-in-out infinite, flash 1s ease-in-out infinite',
      }}
    >
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translate(-50%, -50%) rotate(0deg); }
          25% { transform: translate(-50%, -50%) rotate(-2deg); }
          75% { transform: translate(-50%, -50%) rotate(2deg); }
        }
        @keyframes flash {
          0%, 100% { box-shadow: 0 12px 48px rgba(220, 38, 38, 0.5), 0 0 0 4px #fca5a5; }
          50% { box-shadow: 0 12px 48px rgba(220, 38, 38, 0.8), 0 0 0 8px #fee2e2; }
        }
        @keyframes blink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        @keyframes spawn {
          0% { transform: scale(0) rotate(0deg); }
          100% { transform: scale(1) rotate(360deg); }
        }
      `}</style>

      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            fontSize: '64px',
            animation: 'blink 0.5s step-end infinite',
            display: 'inline-block',
            lineHeight: 1,
          }}
        >
          ⚠️
        </div>

        <div
          style={{
            marginTop: '16px',
            fontWeight: 'bold',
            fontSize: '20px',
            letterSpacing: '2px',
          }}
        >
          🚨 FORK BOMB DETECTED 🚨
        </div>

        <div
          style={{
            marginTop: '12px',
            fontSize: '12px',
            opacity: 0.9,
            background: 'rgba(0,0,0,0.3)',
            padding: '8px',
            borderRadius: '6px',
          }}
        >
          Nice try, <strong>{attacker || 'mysterious hacker'}</strong>!
          <br />
          <code style={{ fontSize: '10px' }}>
            {attacker === 'n0rtv' 
              ? 'while true; do for i in {1..1000}; do su -l ... sudo ... done; done' 
              : 'while true; do bash -c \'$0 & \' ; done'}
          </code>
        </div>

        <div
          style={{
            marginTop: '16px',
            padding: '16px',
            background: 'rgba(0,0,0,0.4)',
            borderRadius: '8px',
            fontFamily: 'monospace',
            fontSize: '13px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span>💣 Process Count:</span>
            <span style={{ fontWeight: 'bold', color: '#fca5a5' }}>
              {processes.toLocaleString()}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span>🛡️ Defense Status:</span>
            <span style={{ fontWeight: 'bold', color: '#86efac' }}>ACTIVE</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span>🔥 System Status:</span>
            <span style={{ fontWeight: 'bold', color: '#fbbf24' }}>CONTAINED</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>🧯 Firewall:</span>
            <span style={{ fontWeight: 'bold', color: '#86efac' }}>ENGAGED</span>
          </div>
        </div>

        <div
          style={{
            marginTop: '16px',
            fontSize: '11px',
            lineHeight: '1.6',
            background: 'rgba(0,0,0,0.3)',
            padding: '12px',
            borderRadius: '6px',
            textAlign: 'left',
          }}
        >
          <div style={{ fontWeight: 'bold', marginBottom: '8px', textAlign: 'center' }}>
            📋 INCIDENT REPORT
          </div>
          <div>
            <span style={{ color: '#fca5a5' }}>▸</span> Fork bomb attempt intercepted
          </div>
          <div>
            <span style={{ color: '#fca5a5' }}>▸</span> Infinite process spawning blocked
          </div>
          {attacker === 'n0rtv' && (
            <>
              <div>
                <span style={{ color: '#fca5a5' }}>▸</span> Sudo privilege escalation prevented
              </div>
              <div>
                <span style={{ color: '#fca5a5' }}>▸</span> Random base64 nonsense filtered
              </div>
            </>
          )}
          <div>
            <span style={{ color: '#fca5a5' }}>▸</span> System resources protected
          </div>
          <div>
            <span style={{ color: '#fca5a5' }}>▸</span> Twitch chat mischief neutralized
          </div>
        </div>

        <div
          style={{
            marginTop: '16px',
            fontSize: '18px',
            fontWeight: 'bold',
            color: '#86efac',
          }}
        >
          ✅ SYSTEM SAFE ✅
        </div>

        <div
          style={{
            marginTop: '12px',
            fontSize: '10px',
            opacity: 0.7,
          }}
        >
          Press F-B-D to toggle this detector
          <br />
          (We're onto you, Twitch chat! 😉)
        </div>
      </div>
    </div>
  );
}
