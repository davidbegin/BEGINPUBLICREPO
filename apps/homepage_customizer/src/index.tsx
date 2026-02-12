import React from 'react';
import ReactDOM from 'react-dom/client';
import ThemeCustomizer from './ThemeCustomizer';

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
