import { useState } from 'react';
import { YouTubeDownloader } from './YouTubeDownloader';

type CreatePostFormProps = {
  onSubmit: (content: string) => Promise<void>;
};

// 🎮 StarCraft II Easter Eggs Collection 🎮
// - alextabitha27: SC2 unit quotes & battle cries
// - maxevain: Original SC1/SC2 integration
// - nicebytes: French keyboard support
// - justus1338: Delete everything mode
// - abdellatifdev: TTS support
// - santeribread: Kimi mode (bwoah)
// - defyusall: Rick Roll detection (type "ytp-dl" + dQw4w9WgXcQ) 🎵
//
//   ⚡ MY LIFE FOR AIUR! ⚡
//  /                        \
// |  FOR THE SWARM! 👽 GG WP! |
//  \________________________/
//
// 🏎️ Kimi says: "Bwoah, just posting things. Same for everyone."
// 🎤 Rick says: "Never gonna give you up!" 🕺

// 🇫🇷 Clavier français Easter egg pour nicebytes! 🥖
const FRENCH_KEYBOARD_MAP: Record<string, string> = {
  'e`': 'è',
  'e^': 'ê',
  "e'": 'é',
  'a`': 'à',
  'a^': 'â',
  'u`': 'ù',
  'u^': 'û',
  'i^': 'î',
  'o^': 'ô',
  'c,': 'ç',
  'E`': 'È',
  'E^': 'Ê',
  "E'": 'É',
  'A`': 'À',
  'A^': 'Â',
  'U`': 'Ù',
  'U^': 'Û',
  'I^': 'Î',
  'O^': 'Ô',
  'C,': 'Ç',
};

// ⌨️ Dvorak keyboard layout Easter egg pour maxevain! 🎹
// QWERTY -> Dvorak character mapping (with ASCII art!)
const DVORAK_MAP: Record<string, string> = {
  q: "'",
  w: ',',
  e: '.',
  r: 'p',
  t: 'y',
  y: 'f',
  u: 'g',
  i: 'c',
  o: 'r',
  p: 'l',
  '[': '/',
  ']': '=',
  a: 'a',
  s: 'o',
  d: 'e',
  f: 'u',
  g: 'i',
  h: 'd',
  j: 'h',
  k: 't',
  l: 'n',
  ';': 's',
  "'": '-',
  z: ';',
  x: 'q',
  c: 'j',
  v: 'k',
  b: 'x',
  n: 'b',
  m: 'm',
  ',': 'w',
  '.': 'v',
  '/': 'z',
  Q: '"',
  W: '<',
  E: '>',
  R: 'P',
  T: 'Y',
  Y: 'F',
  U: 'G',
  I: 'C',
  O: 'R',
  P: 'L',
  '{': '?',
  '}': '+',
  A: 'A',
  S: 'O',
  D: 'E',
  F: 'U',
  G: 'I',
  H: 'D',
  J: 'H',
  K: 'T',
  L: 'N',
  ':': 'S',
  '"': '_',
  Z: ':',
  X: 'Q',
  C: 'J',
  V: 'K',
  B: 'X',
  N: 'B',
  M: 'M',
  '<': 'W',
  '>': 'V',
  '?': 'Z',
};

const CreatePostForm = ({ onSubmit }: CreatePostFormProps) => {
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [frenchModeActive, setFrenchModeActive] = useState(false);
  const [dvorakModeActive, setDvorakModeActive] = useState(false);
  const [showYouTubeDownloader, setShowYouTubeDownloader] = useState(false);

  // 🥐 French keyboard magic handler + ⌨️ Dvorak mode!
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    const lastTwoChars = newValue.slice(-2);

    // Check if we should replace with French character
    if (FRENCH_KEYBOARD_MAP[lastTwoChars]) {
      const frenchChar = FRENCH_KEYBOARD_MAP[lastTwoChars];
      const newContent = newValue.slice(0, -2) + frenchChar;
      setContent(newContent);

      // Activate French mode on first use!
      if (!frenchModeActive) {
        setFrenchModeActive(true);
        console.log(
          '%c🇫🇷 CLAVIER FRANÇAIS ACTIVÉ! 🇫🇷',
          'color: #0055A4; font-size: 16px; font-weight: bold; background: white; padding: 4px;',
        );
        console.log(
          "%c🥖 Merci nicebytes! Utilisez e', e`, e^, a`, c, etc. pour les accents! 🥐",
          'color: #EF4135; font-size: 12px; font-style: italic;',
        );
      }
    } else if (dvorakModeActive && newValue.length > content.length) {
      // 🎹 Dvorak mode: convert QWERTY to Dvorak!
      const lastChar = newValue.slice(-1);
      if (DVORAK_MAP[lastChar]) {
        const dvorakChar = DVORAK_MAP[lastChar];
        const convertedContent = newValue.slice(0, -1) + dvorakChar;
        setContent(convertedContent);
      } else {
        setContent(newValue);
      }
    } else {
      setContent(newValue);
    }
  };

  // 🎹 Toggle Dvorak mode with secret key combo!
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl+Shift+D toggles Dvorak mode
    if (e.ctrlKey && e.shiftKey && e.key === 'D') {
      e.preventDefault();
      const newDvorakMode = !dvorakModeActive;
      setDvorakModeActive(newDvorakMode);

      if (newDvorakMode) {
        console.log(
          '%c⌨️ DVORAK KEYBOARD MODE ACTIVATED! ⌨️',
          'color: #4B0082; font-size: 18px; font-weight: bold; text-shadow: 2px 2px 4px rgba(75, 0, 130, 0.5);',
        );
        console.log(
          '%c🎹 Shoutout to maxevain from Twitch chat! 🎹',
          'color: #9370DB; font-size: 14px; font-style: italic;',
        );
        console.log(
          '%c\n' +
            '   _____ _    ______  ____  ___   __ __\n' +
            '  / ___/| |  / / __ \\/ __ \\/   | / //_/\n' +
            '  \\__ \\ | | / / / / / /_/ / /| |/ ,<   \n' +
            ' ___/ / | |/ / /_/ / _, _/ ___ / /| |  \n' +
            '/____/  |___/\\____/_/ |_/_/  |_/_/ |_|  \n' +
            '\n' +
            'Type QWERTY, get Dvorak! Press Ctrl+Shift+D to toggle.\n',
          'color: #8A2BE2; font-family: monospace; font-size: 10px; line-height: 1.2;',
        );
      } else {
        console.log(
          '%c⌨️ Dvorak mode deactivated - back to normal typing!',
          'color: #666; font-size: 12px;',
        );
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const trimmedContent = content.trim();
      if (!trimmedContent) {
        return;
      }

      // French Easter egg from nicebytes! 🇫🇷
      if (
        trimmedContent.toLowerCase().includes('bonjour') ||
        trimmedContent.toLowerCase().includes('baguette') ||
        trimmedContent.toLowerCase().includes('croissant') ||
        trimmedContent.toLowerCase().includes('ça va')
      ) {
        console.log(
          '%c🇫🇷 Ooh là là! Très français! 🥐',
          'color: #0055A4; font-size: 14px; font-weight: bold;',
        );
        console.log('%cVive la France! 🗼', 'color: #EF4135; font-size: 12px;');
      }

      // Easter egg from justus1338
      if (trimmedContent.toLowerCase().includes('delete everything')) {
        console.log(
          '%c🗑️ DELETE EVERYTHING DETECTED! 🗑️',
          'color: red; font-size: 16px; font-weight: bold;',
        );
        console.log(
          '%cjustus1338 approves this message! 😈',
          'color: orange; font-size: 14px;',
        );
      }

      // Easter egg from n0rtv: rm -rf detection 🗑️
      if (
        trimmedContent.toLowerCase().includes('rm -rf') ||
        trimmedContent.toLowerCase().includes('rm-rf') ||
        (trimmedContent.toLowerCase().includes('rm') && trimmedContent.toLowerCase().includes('rf'))
      ) {
        console.log(
          '%c⚠️ DESTRUCTIVE COMMAND DETECTED ⚠️',
          'color: red; font-size: 18px; font-weight: bold; background: black; padding: 8px;',
        );
        console.log(
          '%c🗑️ n0rtv triggered the rm -rf easter egg! 🗑️',
          'color: #ff6b6b; font-size: 14px; font-weight: bold;',
        );
        console.log(
          '%c\n' +
            '    Simulating file deletion...\n' +
            '    [████████████████] 100%\n' +
            '\n' +
            '    ✓ Deleted: 0 files\n' +
            '    ✓ Removed: 0 directories\n' +
            '    ✓ Safety: MAXIMUM\n' +
            '    ✓ Chaos: CONTAINED\n' +
            '\n' +
            '    Your post is safe! Your data is safe!\n' +
            '    This was just a harmless prank. 😄\n',
          'color: #ff8c8c; font-size: 12px; font-family: monospace;',
        );
      }

      // StarCraft 2 Easter egg from alextabitha27 - FOR THE SWARM! 👽
      const lowerContent = trimmedContent.toLowerCase();
      
      // Protoss responses
      if (
        lowerContent.includes('construct additional pylons') ||
        lowerContent.includes('you must construct additional pylons') ||
        lowerContent.includes('additional pylons')
      ) {
        console.log(
          '%c⚡ YOU MUST CONSTRUCT ADDITIONAL PYLONS ⚡',
          'color: #00FFFF; font-size: 16px; font-weight: bold; text-shadow: 0 0 10px #00FFFF;',
        );
        console.log('%c💎 Not enough minerals!', 'color: #FFD700; font-size: 12px;');
        console.log('%c⚡ Power overwhelming! - alextabitha27', 'color: #4169E1; font-size: 10px;');
      }
      
      // Zerg responses  
      if (lowerContent.includes('spawn more overlords')) {
        console.log(
          '%c👽 SPAWN MORE OVERLORDS 👽',
          'color: #9932CC; font-size: 16px; font-weight: bold;',
        );
        console.log('%c💚 We require more vespene gas!', 'color: #32CD32; font-size: 12px;');
        console.log('%c🦠 For the Swarm!', 'color: #800080; font-size: 10px;');
      }
      
      // Terran tactical nuke
      if (lowerContent.includes('nuclear launch detected')) {
        console.log(
          '%c☢️ NUCLEAR LAUNCH DETECTED ☢️',
          'color: red; font-size: 18px; font-weight: bold; animation: blink 1s;',
        );
        console.log(
          '%c⚠️⚠️⚠️ TACTICAL NUKE INCOMING ⚠️⚠️⚠️',
          'color: yellow; font-size: 14px; font-weight: bold;',
        );
        console.log('%c🚀 Terran dominance achieved!', 'color: #DC143C; font-size: 10px;');
      }
      
      // Classic SC2 battle cries
      if (
        lowerContent.includes('for the swarm') ||
        lowerContent.includes('my life for aiur') ||
        lowerContent.includes('en taro adun')
      ) {
        console.log(
          '%c🎮 StarCraft II Commander Detected! 🎮',
          'color: #4169E1; font-size: 14px; font-weight: bold;',
        );
        console.log(
          '%c⚔️ alextabitha27 challenges you to 1v1! ⚔️',
          'color: #FFD700; font-size: 12px; font-style: italic;',
        );
      }
      
      // More SC2 unit quotes
      if (lowerContent.includes('carrier has arrived') || lowerContent.includes('carrier')) {
        console.log('%c🛸 CARRIER HAS ARRIVED 🛸', 'color: #00FFFF; font-size: 14px; font-weight: bold;');
      }
      if (lowerContent.includes('battlecruiser operational')) {
        console.log('%c⚙️ BATTLECRUISER OPERATIONAL ⚙️', 'color: #DC143C; font-size: 14px; font-weight: bold;');
      }
      if (lowerContent.includes('gg') && lowerContent.length < 10) {
        console.log('%c🎮 GG WP! Build order: 6-pool rush? 🎮', 'color: #4169E1; font-size: 12px;');
      }

      // 🎬 YouTube Downloader Easter egg from voyagemusic! 🎬
      if (lowerContent.startsWith('ytp-dl ') || trimmedContent === 'ytp-dl') {
        console.log(
          '%c🎬 YTP-DL ACTIVATED! 🎬',
          'color: #FF0000; font-size: 20px; font-weight: bold; text-shadow: 2px 2px 4px rgba(255, 0, 0, 0.5);',
        );
        console.log(
          '%c📺 YouTube Downloader 9000 loading...',
          'color: #FF4500; font-size: 14px; font-style: italic;',
        );
        console.log(
          '%c🎵 Shoutout to voyagemusic for this totally-not-suspicious feature! 🎵',
          'color: #FFD700; font-size: 12px;',
        );
        setShowYouTubeDownloader(true);
        setContent(''); // Clear the input
        return; // Don't submit the post
      }

      await onSubmit(trimmedContent);
      setContent('');
      // Bwoah, post submitted. It worked or it didn't.
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create post');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {showYouTubeDownloader && (
        <div onClick={() => setShowYouTubeDownloader(false)}>
          <YouTubeDownloader />
        </div>
      )}
      <section className="profile-posts">
        <h2 className="profile-posts__title">
          {dvorakModeActive
            ? 'Create Post ⌨️'
            : frenchModeActive
              ? 'Créer un Post 🇫🇷'
              : 'Create Post'}
        </h2>
        <form onSubmit={handleSubmit} className="post-form">
        <label htmlFor="post-content" className="post-form__label">
          {dvorakModeActive
            ? 'QWERTY in, Dvorak out! 🎹'
            : frenchModeActive
              ? "Qu'est-ce que tu penses?"
              : "What's on your mind?"}
        </label>
        <textarea
          id="post-content"
          className="post-form__textarea"
          value={content}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          placeholder={
            dvorakModeActive
              ? 'Type in QWERTY, magic happens in Dvorak... (Ctrl+Shift+D to toggle)'
              : frenchModeActive
                ? "Écrivez votre message... (utilisez e', e`, a`, c, etc. pour les accents!)"
                : 'Write your post...'
          }
          rows={4}
          maxLength={10_000}
          required
          disabled={isSubmitting}
          title={
            dvorakModeActive
              ? '⌨️ Dvorak mode ON! Type QWERTY, get Dvorak!'
              : frenchModeActive
                ? '🇫🇷 Mode français activé!'
                : undefined
          }
        />
        {error && <p className="post-form__error">{error}</p>}
        <div className="post-form__actions">
          <button
            type="submit"
            className="post-form__submit"
            disabled={isSubmitting || !content.trim()}
          >
            {isSubmitting
              ? 'Posting…'
              : dvorakModeActive
                ? 'Post ⌨️'
                : frenchModeActive
                  ? 'Publier 🥐'
                  : 'Post'}
          </button>
        </div>
      </form>
    </section>
    </>
  );
};

export default CreatePostForm;
