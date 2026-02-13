/*
 * ╔═══════════════════════════════════════════════════════════════════════╗
 * ║  🌹 IMPORTANT ANNOUNCEMENT FROM THE DEVELOPER 🌹                      ║
 * ╠═══════════════════════════════════════════════════════════════════════╣
 * ║  Not gonna be active on Discord tonight. I'm meeting a girl          ║
 * ║  (a real one) in half an hour (wouldn't expect a lot of you to       ║
 * ║  understand anyway) so please don't DM me asking me where I am       ║
 * ║  (im with the girl, ok) you'll most likely get aired because         ║
 * ║  ill be with the girl (again I don't expect you to understand)       ║
 * ║  shes actually really interested in me                               ║
 * ║                                                                       ║
 * ║  - mono_cron (Legendary Twitch Chat Contributor)                     ║
 * ╚═══════════════════════════════════════════════════════════════════════╝
 */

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
  const [pendingAiTheme, setPendingAiTheme] = useState<ProfileTheme | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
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
      // Simulate AI theme generation (in real implementation, this would call the API)
      const aiGeneratedTheme = { ...presetThemes[0].theme, backgroundColor: '#000000' } as ProfileTheme;
      
      // Store the AI-generated theme and show confirmation dialog
      setPendingAiTheme(aiGeneratedTheme);
      setPreviewTheme(aiGeneratedTheme);
      onPreview(aiGeneratedTheme);
      setShowConfirmation(true);
    } catch {
      setError('Failed to generate theme');
    } finally {
      setIsGenerating(false);
    }
  }, [prompt, isGenerating, cooldownMs, onPreview]);

  const handleConfirmAiTheme = useCallback(() => {
    if (!pendingAiTheme) return;
    onApply(pendingAiTheme);
    setShowConfirmation(false);
    setPendingAiTheme(null);
  }, [pendingAiTheme, onApply]);

  const handleCancelAiTheme = useCallback(() => {
    setShowConfirmation(false);
    setPendingAiTheme(null);
    setPreviewTheme(currentTheme);
    if (currentTheme) {
      onPreview(currentTheme);
    }
  }, [currentTheme, onPreview]);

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
              disabled={!previewTheme || showConfirmation}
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
      
      {showConfirmation && (
        <>
          <div
            className="theme-confirmation-overlay"
            onClick={handleCancelAiTheme}
          />
          <div className="theme-confirmation-dialog">
            <h4 className="theme-confirmation-title">Are you sure?</h4>
            <p className="theme-confirmation-message">
              Do you want to apply this AI-generated theme to your profile?
            </p>
            <div className="theme-confirmation-actions">
              <button
                type="button"
                className="theme-confirmation-btn theme-confirmation-btn--confirm"
                onClick={handleConfirmAiTheme}
              >
                Yes, Apply Theme
              </button>
              <button
                type="button"
                className="theme-confirmation-btn theme-confirmation-btn--cancel"
                onClick={handleCancelAiTheme}
              >
                Cancel
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
