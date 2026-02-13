import { useState } from 'react';

type CreatePostFormProps = {
  onSubmit: (content: string) => Promise<void>;
};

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

const CreatePostForm = ({ onSubmit }: CreatePostFormProps) => {
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [frenchModeActive, setFrenchModeActive] = useState(false);

  // 🥐 French keyboard magic handler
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
    } else {
      setContent(newValue);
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

      // StarCraft Easter egg from maxevain
      const lowerContent = trimmedContent.toLowerCase();
      if (
        lowerContent.includes('construct additional pylons') ||
        lowerContent.includes('you must construct additional pylons') ||
        lowerContent.includes('additional pylons')
      ) {
        console.log(
          '%c⚡ YOU MUST CONSTRUCT ADDITIONAL PYLONS ⚡',
          'color: #00FFFF; font-size: 16px; font-weight: bold; text-shadow: 0 0 10px #00FFFF;',
        );
        console.log('%cNot enough minerals!', 'color: #FFD700; font-size: 12px;');
      }
      if (lowerContent.includes('spawn more overlords')) {
        console.log(
          '%c👽 SPAWN MORE OVERLORDS 👽',
          'color: #9932CC; font-size: 16px; font-weight: bold;',
        );
        console.log('%cWe require more vespene gas!', 'color: #32CD32; font-size: 12px;');
      }
      if (lowerContent.includes('nuclear launch detected')) {
        console.log(
          '%c☢️ NUCLEAR LAUNCH DETECTED ☢️',
          'color: red; font-size: 18px; font-weight: bold; animation: blink 1s;',
        );
        console.log(
          '%c⚠️⚠️⚠️ TACTICAL NUKE INCOMING ⚠️⚠️⚠️',
          'color: yellow; font-size: 14px; font-weight: bold;',
        );
      }
      if (
        lowerContent.includes('for the swarm') ||
        lowerContent.includes('my life for aiur') ||
        lowerContent.includes('en taro adun')
      ) {
        console.log(
          '%c🎮 StarCraft detected! maxevain would be proud! 🎮',
          'color: #4169E1; font-size: 14px; font-weight: bold;',
        );
      }

      await onSubmit(trimmedContent);
      setContent('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create post');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="profile-posts">
      <h2 className="profile-posts__title">
        {frenchModeActive ? 'Créer un Post 🇫🇷' : 'Create Post'}
      </h2>
      <form onSubmit={handleSubmit} className="post-form">
        <label htmlFor="post-content" className="post-form__label">
          {frenchModeActive ? "Qu'est-ce que tu penses?" : "What's on your mind?"}
        </label>
        <textarea
          id="post-content"
          className="post-form__textarea"
          value={content}
          onChange={handleTextChange}
          placeholder={
            frenchModeActive
              ? "Écrivez votre message... (utilisez e', e`, a`, c, etc. pour les accents!)"
              : 'Write your post...'
          }
          rows={4}
          maxLength={10_000}
          required
          disabled={isSubmitting}
          title={frenchModeActive ? "🇫🇷 Mode français activé!" : undefined}
        />
        {error && <p className="post-form__error">{error}</p>}
        <div className="post-form__actions">
          <button
            type="submit"
            className="post-form__submit"
            disabled={isSubmitting || !content.trim()}
          >
            {isSubmitting ? 'Posting…' : frenchModeActive ? 'Publier 🥐' : 'Post'}
          </button>
        </div>
      </form>
    </section>
  );
};

export default CreatePostForm;
