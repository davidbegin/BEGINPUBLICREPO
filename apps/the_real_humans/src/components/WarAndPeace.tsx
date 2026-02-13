import { useState, useEffect } from 'react';

/**
 * ╔══════════════════════════════════════════╗
 * ║  WAR AND PEACE EASTER EGG                ║
 * ║  Requested by: pint_of_milf (Twitch)     ║
 * ║  Press W-A-R to activate                 ║
 * ╚══════════════════════════════════════════╝
 * 
 * A playful tribute to Leo Tolstoy's epic novel
 * (All 587,287 words, compressed for your convenience)
 */
export default function WarAndPeace() {
  const [page, setPage] = useState(0);
  const [isReading, setIsReading] = useState(true);

  // The "complete" text of War and Peace, compressed for your convenience
  const warAndPeace = [
    "📖 WAR AND PEACE 📖",
    "By Leo Tolstoy",
    "(Abridged for Twitch Chat)",
    "(You're welcome)",
    "",
    "⚔️ PART I: WAR ⚔️",
    "Chapter 1: There was war...",
    "Chapter 2: Then there was peace...",
    "Chapter 3: Just kidding, more war...",
    "",
    "👑 PART II: NAPOLEON 👑",
    "Chapter 4: Napoleon shows up",
    "Chapter 5: Everyone freaks out",
    "Chapter 6: Russian names get confusing",
    "(Seriously, so many Nikolais)",
    "",
    "🤔 PART III: PHILOSOPHY 🤔",
    "Chapter 7: Deep thoughts about history",
    "Chapter 8-427: More deep thoughts",
    "Chapter 428: Still thinking...",
    "",
    "🕊️ PART IV: PEACE (?) 🕊️",
    "Chapter 429: Maybe peace this time?",
    "Chapter 430: Narrator: It was complicated",
    "",
    "Epilogue: History is chaos, actually",
    "Second Epilogue: No seriously, it's random",
    "",
    "🎭 THE END 🎭",
    "",
    "📊 STATS 📊",
    "Total pages: 1,225",
    "Total words: 587,287",
    "Reading time saved: ~60 hours",
    "Existential crises avoided: Several",
    "",
    "Special thanks to pint_of_milf",
    "for this literary speedrun! 🏃‍♂️💨",
  ];

  useEffect(() => {
    if (!isReading) return;
    
    const timer = setTimeout(() => {
      if (page < warAndPeace.length - 1) {
        setPage(p => p + 1);
      } else {
        setIsReading(false);
      }
    }, 150); // Speed-reading mode

    return () => clearTimeout(timer);
  }, [page, isReading, warAndPeace.length]);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.95)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        fontFamily: 'Georgia, serif',
        color: '#f5f5dc',
        padding: '2rem',
        overflow: 'auto',
      }}
      onClick={() => setIsReading(false)}
    >
      <div
        style={{
          maxWidth: '600px',
          textAlign: 'center',
          fontSize: '1.5rem',
          lineHeight: '2',
          whiteSpace: 'pre-line',
        }}
      >
        {warAndPeace.slice(0, page + 1).map((line, i) => (
          <div
            key={i}
            style={{
              opacity: i === page ? 1 : 0.3,
              transition: 'opacity 0.3s',
              marginBottom: '0.5rem',
            }}
          >
            {line}
          </div>
        ))}
        
        {!isReading && (
          <div
            style={{
              marginTop: '2rem',
              fontSize: '1rem',
              fontStyle: 'italic',
              opacity: 0.6,
            }}
          >
            (Click anywhere to close this literary masterpiece)
          </div>
        )}
      </div>
    </div>
  );
}
