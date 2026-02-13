import { useEffect, useState } from 'react';

/*
 * 🎵🚔═══════════════════════════════════════════════════🚔🎵
 *  SUNO - BEGIN MAKING BAIL
 *  Requested by: cmcdowell03 (Twitch Chat)
 *  
 *       🎤
 *      /|\     "Time to drop the sickest bail request
 *      / \      the legal system has ever heard!" 🎶
 *  
 *  Status: BREAKING OUT WITH BEATS
 *  Bail Amount: ∞ BANGERS
 *  Freedom Level: MAXIMUM
 *  Vibe Check: IMMACULATE ✨
 *  
 *  Type "suno" anywhere on the page to activate!
 * 🎵🚔═══════════════════════════════════════════════════🚔🎵
 */

const MUSIC_NOTES = ['🎵', '🎶', '🎤', '🎧', '🎸', '🎹', '🥁', '🎺', '🎻'];
const FREEDOM_EMOJIS = ['🔓', '⭐', '✨', '💫', '🌟', '🎉', '🎊', '🚀'];

const BAIL_MESSAGES = [
  '🎵 TRACK 1: "Breaking Free (Bail Remix)" 🎵',
  '🎤 VERSE 1: Your Honor, this beat slaps! 🎤',
  '🎶 CHORUS: Making bail with STYLE! 🎶',
  '🔥 DROP: Freedom sounds SICK! 🔥',
  '✨ OUTRO: Bail posted, case closed! ✨',
  '🚀 BONUS TRACK: Can\'t arrest these vibes! 🚀',
];

type Note = {
  id: number;
  emoji: string;
  left: number;
  delay: number;
  duration: number;
  rotation: number;
};

type JailBar = {
  id: number;
  left: number;
  broken: boolean;
};

export default function SunoBail() {
  const [message, setMessage] = useState(BAIL_MESSAGES[0]);
  const [beatLevel, setBeatLevel] = useState(0);
  const [notes, setNotes] = useState<Note[]>([]);
  const [jailBars, setJailBars] = useState<JailBar[]>([]);
  const [isFree, setIsFree] = useState(false);

  useEffect(() => {
    // Initialize jail bars
    const initialBars = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      left: 10 + i * 7,
      broken: false,
    }));
    setJailBars(initialBars);

    // Message rotation
    const messageInterval = setInterval(() => {
      setMessage(BAIL_MESSAGES[Math.floor(Math.random() * BAIL_MESSAGES.length)]);
    }, 2500);

    // Beat pulse animation
    const beatInterval = setInterval(() => {
      setBeatLevel((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 30);

    // Generate musical notes
    const notesInterval = setInterval(() => {
      const newNote: Note = {
        id: Date.now() + Math.random(),
        emoji: MUSIC_NOTES[Math.floor(Math.random() * MUSIC_NOTES.length)],
        left: Math.random() * 100,
        delay: Math.random() * 0.3,
        duration: 2 + Math.random() * 1.5,
        rotation: Math.random() * 360,
      };
      setNotes((prev) => [...prev.slice(-40), newNote]);
    }, 200);

    // Break jail bars progressively
    let barIndex = 0;
    const breakInterval = setInterval(() => {
      setJailBars((prev) => {
        const updated = [...prev];
        if (barIndex < updated.length) {
          updated[barIndex] = { ...updated[barIndex], broken: true };
          barIndex++;
        } else {
          setIsFree(true);
        }
        return updated;
      });
    }, 400);

    // Freedom confetti when all bars are broken
    const freedomCheck = setInterval(() => {
      if (isFree) {
        const freedomNote: Note = {
          id: Date.now() + Math.random(),
          emoji: FREEDOM_EMOJIS[Math.floor(Math.random() * FREEDOM_EMOJIS.length)],
          left: Math.random() * 100,
          delay: 0,
          duration: 1.5 + Math.random() * 1,
          rotation: Math.random() * 360,
        };
        setNotes((prev) => [...prev.slice(-60), freedomNote]);
      }
    }, 100);

    return () => {
      clearInterval(messageInterval);
      clearInterval(beatInterval);
      clearInterval(notesInterval);
      clearInterval(breakInterval);
      clearInterval(freedomCheck);
    };
  }, [isFree]);

  const pulseScale = 1 + (beatLevel / 100) * 0.15;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 9999,
        overflow: 'hidden',
      }}
    >
      {/* Musical notes rain */}
      {notes.map((note) => (
        <div
          key={note.id}
          style={{
            position: 'absolute',
            top: '-50px',
            left: `${note.left}%`,
            fontSize: '28px',
            animation: `fall ${note.duration}s linear ${note.delay}s`,
            transform: `rotate(${note.rotation}deg)`,
            opacity: 0.9,
          }}
        >
          {note.emoji}
        </div>
      ))}

      {/* Jail bars breaking effect */}
      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '100%',
          maxWidth: '600px',
          height: '400px',
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          opacity: isFree ? 0 : 0.3,
          transition: 'opacity 1s ease-out',
        }}
      >
        {jailBars.map((bar) => (
          <div
            key={bar.id}
            style={{
              width: '8px',
              height: '100%',
              background: bar.broken ? 'transparent' : 'linear-gradient(180deg, #666, #999)',
              borderRadius: '4px',
              transform: bar.broken ? 'translateY(200%) rotate(45deg)' : 'translateY(0) rotate(0deg)',
              transition: 'all 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
              opacity: bar.broken ? 0 : 1,
            }}
          />
        ))}
      </div>

      {/* Beat meter */}
      <div
        style={{
          position: 'fixed',
          top: '100px',
          right: '20px',
          background: 'linear-gradient(135deg, #FF0080 0%, #FF8C00 50%, #FFD700 100%)',
          padding: '16px 24px',
          borderRadius: '16px',
          boxShadow: '0 8px 32px rgba(255,0,128,0.4)',
          color: 'white',
          fontWeight: 'bold',
          textAlign: 'center',
          transform: `scale(${pulseScale})`,
          transition: 'transform 0.03s ease-out',
        }}
      >
        <div style={{ fontSize: '16px', marginBottom: '8px' }}>
          🎵 BAIL BEATS 🎵
        </div>
        <div
          style={{
            fontSize: '36px',
            textShadow: '0 2px 8px rgba(0,0,0,0.3)',
          }}
        >
          {beatLevel}%
        </div>
        <div style={{ fontSize: '12px', marginTop: '8px', opacity: 0.9 }}>
          {isFree ? '🔓 FREEDOM!' : '⚖️ MAKING BAIL...'}
        </div>
      </div>

      {/* Bail message banner */}
      <div
        style={{
          position: 'fixed',
          bottom: '30px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: isFree 
            ? 'linear-gradient(135deg, #00FF87 0%, #60EFFF 100%)'
            : 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
          padding: '14px 28px',
          borderRadius: '28px',
          boxShadow: '0 6px 24px rgba(0,0,0,0.3)',
          color: 'white',
          fontWeight: 'bold',
          fontSize: '18px',
          maxWidth: '85%',
          textAlign: 'center',
          animation: 'bounce 1.5s ease-in-out infinite',
          transition: 'background 0.5s ease',
        }}
      >
        {message}
      </div>

      {/* Freedom announcement */}
      {isFree && (
        <div
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: '72px',
            fontWeight: 'bold',
            background: 'linear-gradient(135deg, #FFD700, #FFA500, #FF69B4)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            textShadow: '0 0 40px rgba(255,215,0,0.5)',
            animation: 'freedom-pulse 1s ease-in-out infinite',
            textAlign: 'center',
          }}
        >
          🎉 BAIL POSTED! 🎉
        </div>
      )}

      {/* CSS animations */}
      <style>
        {`
          @keyframes fall {
            0% {
              transform: translateY(0) rotate(0deg);
              opacity: 1;
            }
            100% {
              transform: translateY(100vh) rotate(720deg);
              opacity: 0;
            }
          }

          @keyframes bounce {
            0%, 100% {
              transform: translateX(-50%) translateY(0);
            }
            50% {
              transform: translateX(-50%) translateY(-12px);
            }
          }

          @keyframes freedom-pulse {
            0%, 100% {
              transform: translate(-50%, -50%) scale(1);
              opacity: 1;
            }
            50% {
              transform: translate(-50%, -50%) scale(1.1);
              opacity: 0.9;
            }
          }
        `}
      </style>
    </div>
  );
}
