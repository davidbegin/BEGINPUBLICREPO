import { useState } from 'react';

/*
 * 🍎═══════════════════════════════════════════════════════🍎
 *  GOOD NIGHT TIM COOK EMAIL SENDER
 *  Requested by: theredovenbird (Twitch Chat)
 *  
 *      _____
 *     /     \     <- Apple Logo (probably)
 *    | () () |       (Definitely needs sleep)
 *     \  ^  /
 *      |||||
 *  
 *  Status: Ready to wish sweet dreams! 😴
 *  Email Queue: Standing by
 *  Tim's Expected Response Time: ∞ hours
 *  
 *  Warning: Clicking this button will definitely,
 *  absolutely, 100% send an email to Tim Cook.
 *  (Just kidding! It's all client-side fun!)
 * 🍎═══════════════════════════════════════════════════════🍎
 */

interface EmailTemplate {
  subject: string;
  body: string;
  emoji: string;
}

const EMAIL_TEMPLATES: EmailTemplate[] = [
  {
    subject: '🌙 Good Night, Tim!',
    body: `Dear Tim,

Just wanted to wish you a restful evening! 

May your dreams be filled with:
✨ Perfectly rounded corners
📱 Unannounced product launches
🍎 Infinite courage to remove more ports
💰 The sound of App Store revenue (cha-ching!)

Sleep tight, and don't let the Android bugs bite!

Best regards,
A Real Human™ from The Real Humans App

P.S. Please bring back the headphone jack. Just kidding... unless? 👀`,
    emoji: '🌙',
  },
  {
    subject: '😴 Sweet Dreams from a Real Human',
    body: `Hey Tim,

Time to put down that iPhone and get some shut-eye!

Tonight's bedtime story:
Once upon a time, there was a magical company that made computers
so powerful, they could run Chrome AND have battery life left over.
The end. ✨

Remember: Even Tim Apple needs sleep!

Good night! 🛌
-Sent from definitely not an iPhone`,
    emoji: '😴',
  },
  {
    subject: '🍎 Nighty Night, Apple Overlord',
    body: `Greetings, Tim "Apple" Cook!

The Real Humans App wishes you a peaceful slumber.

Fun fact: Did you know that if you count all the Lightning cables
ever made instead of sheep, you'd never fall asleep? 🐑⚡

Tomorrow's a new day to:
• Announce "one more thing"
• Make dongles even more expensive
• Revolutionize courage in tech

Rest well, captain of the good ship Cupertino! 🚢

Warmly,
A definitely real human (not an AI)`,
    emoji: '🍎',
  },
];

export function GoodNightTimCook() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState(0);

  const handleSendEmail = () => {
    setIsSending(true);
    
    // Simulate sending with dramatic effect
    setTimeout(() => {
      setIsSending(false);
      setEmailSent(true);
      
      // Auto-close after showing success
      setTimeout(() => {
        setEmailSent(false);
        setIsOpen(false);
      }, 3000);
    }, 2000);
  };

  const cycleTemplate = () => {
    setCurrentTemplate((prev) => (prev + 1) % EMAIL_TEMPLATES.length);
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="tim-cook-button"
        title="Send Good Night Email to Tim Cook"
        style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          border: 'none',
          borderRadius: '8px',
          padding: '8px 16px',
          color: 'white',
          fontSize: '14px',
          cursor: 'pointer',
          fontWeight: '600',
          boxShadow: '0 2px 8px rgba(102, 126, 234, 0.3)',
          transition: 'all 0.3s ease',
          marginRight: '12px',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.5)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 8px rgba(102, 126, 234, 0.3)';
        }}
      >
        🍎 Tim Cook
      </button>
    );
  }

  const template = EMAIL_TEMPLATES[currentTemplate];

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10000,
        backdropFilter: 'blur(4px)',
      }}
      onClick={() => !isSending && !emailSent && setIsOpen(false)}
    >
      <div
        style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '16px',
          padding: '32px',
          maxWidth: '600px',
          width: '90%',
          maxHeight: '80vh',
          overflow: 'auto',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <style>{`
          @keyframes sendingPulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.1); opacity: 0.8; }
          }
          @keyframes successBounce {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.2); }
          }
          @keyframes floatApple {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
          }
        `}</style>

        <button
          type="button"
          onClick={() => setIsOpen(false)}
          disabled={isSending}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'rgba(255, 255, 255, 0.2)',
            border: 'none',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            color: 'white',
            fontSize: '20px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
          }}
        >
          ×
        </button>

        <div style={{ textAlign: 'center', color: 'white' }}>
          <div
            style={{
              fontSize: '72px',
              marginBottom: '16px',
              animation: emailSent ? 'successBounce 0.6s ease' : 'floatApple 3s ease-in-out infinite',
            }}
          >
            {emailSent ? '✅' : template.emoji}
          </div>

          <h2 style={{ fontSize: '28px', marginBottom: '8px', fontWeight: 'bold' }}>
            {emailSent ? 'Email Sent! 🎉' : 'Good Night Email to Tim Cook'}
          </h2>

          <p style={{ fontSize: '14px', opacity: 0.9, marginBottom: '24px' }}>
            {emailSent
              ? "Tim will definitely read this in the morning! (Maybe...)"
              : 'Requested by: theredovenbird'}
          </p>

          {!emailSent && (
            <>
              <div
                style={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  borderRadius: '12px',
                  padding: '24px',
                  textAlign: 'left',
                  color: '#333',
                  marginBottom: '20px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                }}
              >
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '11px', color: '#666', marginBottom: '4px' }}>To:</div>
                  <div style={{ fontWeight: 'bold' }}>tim@apple.com</div>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '11px', color: '#666', marginBottom: '4px' }}>Subject:</div>
                  <div style={{ fontWeight: 'bold' }}>{template.subject}</div>
                </div>

                <div>
                  <div style={{ fontSize: '11px', color: '#666', marginBottom: '8px' }}>Message:</div>
                  <div
                    style={{
                      whiteSpace: 'pre-wrap',
                      fontFamily: 'monospace',
                      fontSize: '13px',
                      lineHeight: '1.6',
                      background: '#f9f9f9',
                      padding: '12px',
                      borderRadius: '6px',
                      border: '1px solid #e0e0e0',
                    }}
                  >
                    {template.body}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                <button
                  type="button"
                  onClick={cycleTemplate}
                  disabled={isSending}
                  style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    border: '2px solid rgba(255, 255, 255, 0.4)',
                    borderRadius: '8px',
                    padding: '12px 24px',
                    color: 'white',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: isSending ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s',
                    opacity: isSending ? 0.5 : 1,
                  }}
                  onMouseEnter={(e) => {
                    if (!isSending) {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                  }}
                >
                  🔄 Try Another
                </button>

                <button
                  type="button"
                  onClick={handleSendEmail}
                  disabled={isSending}
                  style={{
                    background: isSending
                      ? 'rgba(255, 255, 255, 0.3)'
                      : 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '12px 32px',
                    color: '#764ba2',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    cursor: isSending ? 'not-allowed' : 'pointer',
                    boxShadow: isSending ? 'none' : '0 4px 12px rgba(0, 0, 0, 0.2)',
                    transition: 'all 0.2s',
                    animation: isSending ? 'sendingPulse 1s ease-in-out infinite' : 'none',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSending) {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.3)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSending) {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.2)';
                    }
                  }}
                >
                  {isSending ? '📧 Sending...' : '🚀 Send Email'}
                </button>
              </div>

              <p
                style={{
                  marginTop: '16px',
                  fontSize: '11px',
                  opacity: 0.7,
                  fontStyle: 'italic',
                }}
              >
                ⚠️ Disclaimer: No actual emails are sent. This is just for fun! 😄
              </p>
            </>
          )}

          {emailSent && (
            <div style={{ fontSize: '14px', marginTop: '16px' }}>
              <p style={{ marginBottom: '8px' }}>
                ✨ Your heartfelt message is on its way to Cupertino! ✨
              </p>
              <p style={{ fontSize: '12px', opacity: 0.8 }}>
                Tim Cook's bedtime reading list just got more interesting! 😴
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
