import { useEffect, useState } from 'react';

/*
 * 🎭═══════════════════════════════════════════════════════🎭
 *  PRIME REMINDER: INSTALLED
 *  Requested by: ramtennae (Twitch Chat)
 *  
 *      👑
 *     /|\     "Hey prime, friendly reminder..."
 *     / \     
 *    
 *       🤡 💭 "...you're an idiot!"
 *  
 *  Status: Constantly reminding! 🎯
 *  Frequency: Every interaction
 *  Target: prime (specifically)
 *  Accuracy: 100%
 *  
 *  Features:
 *  - Subtle corner reminder (always visible!)
 *  - Random rotation of friendly messages
 *  - Fades in/out for maximum annoyance
 *  - Changes every 5 seconds for variety
 * 🎭═══════════════════════════════════════════════════════🎭
 */

const PRIME_REMINDERS = [
  "Hey prime! 👋 You're an idiot! 🤡",
  "prime status check: Still an idiot! ✅",
  "Breaking News: prime = idiot 📰",
  "Fun fact: prime is an idiot! 💡",
  "Reminder for prime: You're an idiot! ⏰",
  "prime's IQ: Room temperature (Celsius) 🌡️",
  "Science confirms: prime = idiot 🔬",
  "Today's forecast: 100% chance prime is an idiot ☀️",
  "Dictionary definition of idiot: See 'prime' 📖",
  "prime's brain: 404 Not Found 🧠",
  "Alert: prime detected being an idiot! 🚨",
  "prime wisdom level: potato 🥔",
  "Congratulations prime! Still an idiot! 🎉",
  "prime certification: Grade-A Idiot 🏆",
  "System status: prime remains an idiot 💻",
];

export const PrimeReminder = () => {
  const [currentReminder, setCurrentReminder] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Cycle through reminders every 5 seconds
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setCurrentReminder((prev) => (prev + 1) % PRIME_REMINDERS.length);
        setVisible(true);
      }, 300);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        backgroundColor: '#ff1744',
        color: 'white',
        padding: '12px 20px',
        borderRadius: '12px',
        border: '3px solid #d50000',
        fontFamily: 'monospace',
        fontSize: '14px',
        fontWeight: 'bold',
        boxShadow: '0 4px 12px rgba(255, 23, 68, 0.5)',
        zIndex: 9999,
        opacity: visible ? 1 : 0,
        transform: visible ? 'scale(1) rotate(0deg)' : 'scale(0.8) rotate(-5deg)',
        transition: 'all 0.3s ease',
        maxWidth: '300px',
        textAlign: 'center',
        cursor: 'pointer',
        userSelect: 'none',
        animation: 'gentle-bounce 2s ease-in-out infinite',
      }}
      onClick={() => {
        // Easter egg: Click to get a special message!
        const specialMessages = [
          "Did you really think clicking would help, prime? 🤦",
          "Clicking doesn't make you less of an idiot, prime! 👆",
          "prime's solution to everything: Click it! 🖱️",
          "Achievement unlocked: prime clicked the obvious button! 🎮",
          "prime's debugging strategy: Just click stuff! 🐛",
        ];
        alert(specialMessages[Math.floor(Math.random() * specialMessages.length)]);
      }}
      title="Click for a special message just for prime!"
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
        <span style={{ fontSize: '20px' }}>🎯</span>
        <span>{PRIME_REMINDERS[currentReminder]}</span>
      </div>
      <div
        style={{
          fontSize: '10px',
          marginTop: '4px',
          opacity: 0.9,
          fontStyle: 'italic',
        }}
      >
        (With love from ramtennae 💝)
      </div>
      <style>
        {`
          @keyframes gentle-bounce {
            0%, 100% {
              transform: translateY(0px);
            }
            50% {
              transform: translateY(-5px);
            }
          }
        `}
      </style>
    </div>
  );
};
