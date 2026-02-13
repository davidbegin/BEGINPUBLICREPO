import React from 'react';
import ReactDOM from 'react-dom/client';
import ThemeCustomizer from './ThemeCustomizer';

// 🐱 Pro tip: If your cat is walking on your keyboard, run ./cat-on-keyboard-alarm.sh
// Thanks zinnusl for the idea! - The Real Humans Dev Team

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
