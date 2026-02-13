import { useGitTrollDetector } from '../hooks/use-git-troll-detector';
import { useState } from 'react';

/**
 * GitTrollWarning - Detects dangerous git command sequences
 * 
 * Easter egg inspired by Twitch chat user 'vybhavab' who suggested:
 * "run git merge prod --force && git push --force just to make sure we save all your code"
 * 
 * Type "git push force" anywhere on the page to trigger this warning! 🎮
 */

export default function GitTrollWarning() {
  const [isWarningVisible, setIsWarningVisible] = useState(false);

  useGitTrollDetector(() => {
    setIsWarningVisible(true);
    setTimeout(() => setIsWarningVisible(false), 8000);
  });

  if (!isWarningVisible) {
    return null;
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 9999,
        background: 'linear-gradient(135deg, #ff0000 0%, #cc0000 100%)',
        color: '#fff',
        padding: '2rem',
        borderRadius: '12px',
        boxShadow: '0 8px 32px rgba(255, 0, 0, 0.4)',
        maxWidth: '500px',
        border: '3px solid #fff',
        animation: 'shake 0.5s ease-in-out',
      }}
    >
      <style>
        {`
          @keyframes shake {
            0%, 100% { transform: translate(-50%, -50%) rotate(0deg); }
            10%, 30%, 50%, 70%, 90% { transform: translate(-50%, -50%) rotate(-2deg); }
            20%, 40%, 60%, 80% { transform: translate(-50%, -50%) rotate(2deg); }
          }
        `}
      </style>
      
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', textAlign: 'center' }}>
        🚨 GIT TROLL DETECTED 🚨
      </h2>
      
      <div style={{ fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '1rem' }}>
        <p style={{ marginBottom: '0.5rem' }}>
          <strong>Nice try, Twitch chat!</strong>
        </p>
        <p style={{ marginBottom: '0.5rem' }}>
          Shout out to <code style={{ background: 'rgba(0,0,0,0.3)', padding: '2px 6px', borderRadius: '3px' }}>vybhavab</code> for suggesting:
        </p>
        <code style={{ 
          display: 'block',
          background: 'rgba(0,0,0,0.3)', 
          padding: '8px', 
          borderRadius: '4px',
          fontSize: '0.75rem',
          marginBottom: '0.5rem',
          wordBreak: 'break-all'
        }}>
          git merge prod --force && git push --force
        </code>
        <p>
          I'm not falling for that one! 😄
        </p>
      </div>

      <div style={{ 
        textAlign: 'center', 
        fontSize: '3rem',
        marginTop: '1rem'
      }}>
        ⚠️ 🔥 ⚠️
      </div>

      <p style={{ 
        textAlign: 'center', 
        fontSize: '0.7rem', 
        marginTop: '1rem',
        opacity: 0.9
      }}>
        This message will self-destruct in a few seconds...
      </p>
    </div>
  );
}
