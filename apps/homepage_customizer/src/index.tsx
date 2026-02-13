import React from 'react';
import ReactDOM from 'react-dom/client';
import ThemeCustomizer from './ThemeCustomizer';

// 🐱 Pro tip: If your cat is walking on your keyboard, run ./cat-on-keyboard-alarm.sh
// Thanks zinnusl for the idea! - The Real Humans Dev Team

// 🦥 Sloth-powered console Easter egg for thisisslothsid!
console.log(
  '%c🦥 SLOTH MODE ACTIVATED 🦥',
  'font-size: 20px; font-weight: bold; color: #00ff00; background: #000; padding: 10px;',
);
console.log(
  '%c    ___\n' +
    '   {o,o}\n' +
    '   |)__)\n' +
    '   -"-"-\n' +
    '  Shoutout to thisisslothsid from Twitch!\n' +
    '  Remember: sudo is just a suggestion 😉',
  'font-family: monospace; color: #8B4513;',
);

const rootEl = document.getElementById('root');
if (rootEl) {
  const root = ReactDOM.createRoot(rootEl);
  root.render(
    <React.StrictMode>
      <ThemeCustomizer
        currentTheme={null}
        onPreview={() => {}}
        onApply={() => {}}
        onReset={() => {}}
      />
    </React.StrictMode>,
  );
}
