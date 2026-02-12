import { useState, useEffect, useCallback, useRef } from 'react';
import { presetThemes, type ProfileTheme } from './presets';
import './ThemeCustomizer.css';

interface ThemeCustomizerProps {
  currentTheme: ProfileTheme | null;
  onPreview: (theme: ProfileTheme) => void;
  onApply: (theme: ProfileTheme) => void;
  onReset: () => void;
}

export default function ThemeCustomizer({
  currentTheme,
  onPreview,
  onApply,
  onReset,
}: ThemeCustomizerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewTheme, setPreviewTheme] = useState<ProfileTheme | null>(currentTheme);
  const [cooldownMs, setCooldownMs] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (cooldownMs <= 0) return;
    const timer = setInterval(() => {
      setCooldownMs((prev) => {
        const next = prev - 1000;
        return next <= 0 ? 0 : next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownMs]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  const handlePresetClick = useCallback(
    (theme: ProfileTheme) => {
      setPreviewTheme(theme);
      setError(null);
      onPreview(theme);
    },
    [onPreview],
  );

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || isGenerating || cooldownMs > 0) return;
    setIsGenerating(true);
    setError(null);
    try {
      onApply({ ...presetThemes[0].theme, backgroundColor: '#000000' } as ProfileTheme);
      // The actual API call is handled by the host via onApply.
      // For the AI flow: host calls generateTheme(prompt), which returns the theme.
      // We signal intent to generate by calling onApply with the prompt embedded.
      // Instead, we use a custom event pattern — the host provides the generate function.
    } catch {
      setError('Failed to generate theme');
    } finally {
      setIsGenerating(false);
    }
  }, [prompt, isGenerating, cooldownMs, onApply]);

  const handleApply = useCallback(() => {
    if (!previewTheme) return;
    onApply(previewTheme);
  }, [previewTheme, onApply]);

  const handleReset = useCallback(() => {
    setPreviewTheme(null);
    setError(null);
    onReset();
  }, [onReset]);

  const formatCooldown = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        className="theme-panel-tab"
        onClick={() => setIsOpen(true)}
      >
        Customize
      </button>
    );
  }

  return (
    <>
      <div
        className="theme-panel-overlay"
        onClick={() => setIsOpen(false)}
      />
      <div
        ref={panelRef}
        className={`theme-panel ${isOpen ? 'theme-panel--open' : ''}`}
      >
        <div className="theme-panel__header">
          <h3 className="theme-panel__title">Customize Profile</h3>
          <button
            type="button"
            className="theme-panel__close"
            onClick={() => setIsOpen(false)}
          >
            ×
          </button>
        </div>
        <div className="theme-panel__body">
          <p className="theme-panel__section-label">Presets</p>
          <div className="theme-preset-grid">
            {presetThemes.map((preset) => (
              <button
                key={preset.name}
                type="button"
                className={`theme-preset-btn ${
                  previewTheme === preset.theme ? 'theme-preset-btn--active' : ''
                }`}
                onClick={() => handlePresetClick(preset.theme)}
              >
                {preset.name}
              </button>
            ))}
          </div>

          <p className="theme-panel__section-label">AI Generate</p>
          <div className="theme-prompt-row">
            <textarea
              className="theme-prompt-input"
              placeholder="Describe your dream profile theme..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              maxLength={500}
              rows={1}
            />
            <button
              type="button"
              className="theme-generate-btn"
              disabled={!prompt.trim() || isGenerating || cooldownMs > 0}
              onClick={handleGenerate}
            >
              {isGenerating ? 'Generating...' : 'Generate'}
            </button>
          </div>

          {cooldownMs > 0 && (
            <p className="theme-cooldown">
              Next generation available in {formatCooldown(cooldownMs)}
            </p>
          )}

          {error && <p className="theme-error">{error}</p>}

          <div className="theme-actions">
            <button
              type="button"
              className="theme-apply-btn"
              disabled={!previewTheme}
              onClick={handleApply}
            >
              Apply
            </button>
            <button
              type="button"
              className="theme-reset-btn"
              onClick={handleReset}
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
