import { useState, useEffect } from 'react';

/**
 * 💻═══════════════════════════════════════════════════════💻
 *  VISUAL STUDIO CODE: INSTALLED
 *  Requested by: abdellatifdev (Twitch Chat)
 *  
 *      _______________
 *     |  VS CODE ™   |
 *     | { } < > / >  |  "Code editing. Redefined."
 *     |______________|
 *        |      |
 *       ||      ||
 *  
 *  Status: FULLY OPERATIONAL ✓
 *  Extensions Installed: 999+
 *  Theme: One Dark Pro (because taste)
 *  RAM Usage: Only 47 GB (very efficient!)
 *  Electron Layers: 12 deep
 *  
 *  Features:
 *  - Syntax highlighting ✓
 *  - IntelliSense ✓
 *  - Tab auto-complete ✓
 *  - Updates every 5 minutes ✓
 *  
 *  Type 'code' anywhere to launch VS Code in the browser!
 * 💻═══════════════════════════════════════════════════════💻
 */

interface VSCodeInstallerProps {
  externalOpen?: boolean;
  onClose?: () => void;
}

export const VSCodeInstaller = ({ externalOpen = false, onClose }: VSCodeInstallerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [keySequence, setKeySequence] = useState('');
  const [cursorBlink, setCursorBlink] = useState(true);
  const [typedCode, setTypedCode] = useState('');
  
  // Handle external open prop
  useEffect(() => {
    if (externalOpen) {
      setIsOpen(true);
      // Type out the code with a fun animation
      let index = 0;
      const typeInterval = setInterval(() => {
        if (index < sampleCode.length) {
          setTypedCode(sampleCode.slice(0, index + 1));
          index++;
        } else {
          clearInterval(typeInterval);
        }
      }, 20);
    }
  }, [externalOpen]);
  
  const sampleCode = `// Welcome to VS Code in your browser!
// Requested by abdellatifdev

function installVSCode() {
  console.log("Installing VS Code...");
  console.log("Downloading 500 MB of Electron...");
  console.log("Installing 47 extensions...");
  console.log("Configuring TypeScript...");
  console.log("✓ VS Code ready!");
  return "🎉 Success!";
}

// This is running in the browser
// Using approximately 0 bytes of RAM
// (Much better than actual VS Code 😄)

installVSCode();
`;

  // Cursor blink effect
  useEffect(() => {
    const interval = setInterval(() => {
      setCursorBlink((prev) => !prev);
    }, 530);
    return () => clearInterval(interval);
  }, []);

  // Listen for "code" typed anywhere
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return; // Don't trigger in input fields
      }

      const newSequence = (keySequence + e.key.toLowerCase()).slice(-4);
      setKeySequence(newSequence);

      if (newSequence === 'code') {
        setIsOpen(true);
        setKeySequence('');
        // Type out the code with a fun animation
        let index = 0;
        const typeInterval = setInterval(() => {
          if (index < sampleCode.length) {
            setTypedCode(sampleCode.slice(0, index + 1));
            index++;
          } else {
            clearInterval(typeInterval);
          }
        }, 20);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [keySequence, sampleCode]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={() => {
        setIsOpen(false);
        setTypedCode('');
        onClose?.();
      }}
    >
      <div
        style={{
          backgroundColor: '#1e1e1e',
          borderRadius: '8px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
          width: '90%',
          maxWidth: '900px',
          maxHeight: '80vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* VS Code Title Bar */}
        <div
          style={{
            backgroundColor: '#323233',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #1e1e1e',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '6px' }}>
              <div
                onClick={() => {
                  setIsOpen(false);
                  setTypedCode('');
                  onClose?.();
                }}
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  backgroundColor: '#ff5f56',
                  cursor: 'pointer',
                }}
              />
              <div
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  backgroundColor: '#ffbd2e',
                }}
              />
              <div
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  backgroundColor: '#27c93f',
                }}
              />
            </div>
            <div style={{ color: '#cccccc', fontSize: '13px', fontFamily: 'monospace' }}>
              💻 welcome.ts — VS Code (Browser Edition)
            </div>
          </div>
          <div style={{ color: '#858585', fontSize: '11px', fontFamily: 'monospace' }}>
            RAM: 47 GB • Extensions: 999+ • Updates Available: Yes
          </div>
        </div>

        {/* Tab Bar */}
        <div
          style={{
            backgroundColor: '#252526',
            padding: '0',
            display: 'flex',
            borderBottom: '1px solid #1e1e1e',
          }}
        >
          <div
            style={{
              padding: '8px 16px',
              backgroundColor: '#1e1e1e',
              color: '#ffffff',
              fontSize: '13px',
              fontFamily: 'monospace',
              borderRight: '1px solid #252526',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span>📄</span>
            <span>welcome.ts</span>
            <span style={{ color: '#858585', marginLeft: '4px' }}>●</span>
          </div>
        </div>

        {/* Editor Area */}
        <div
          style={{
            flex: 1,
            backgroundColor: '#1e1e1e',
            padding: '16px',
            fontFamily: '"Fira Code", "Courier New", monospace',
            fontSize: '14px',
            lineHeight: '1.6',
            color: '#d4d4d4',
            overflow: 'auto',
            whiteSpace: 'pre-wrap',
            position: 'relative',
          }}
        >
          {typedCode.split('\n').map((line, i) => (
            <div key={i} style={{ display: 'flex' }}>
              <span
                style={{
                  color: '#858585',
                  marginRight: '16px',
                  userSelect: 'none',
                  minWidth: '30px',
                  textAlign: 'right',
                }}
              >
                {i + 1}
              </span>
              <span
                dangerouslySetInnerHTML={{
                  __html: line
                    .replace(/\/\/.*/g, '<span style="color: #6a9955">$&</span>')
                    .replace(/function/g, '<span style="color: #c586c0">function</span>')
                    .replace(/const|return/g, '<span style="color: #569cd6">$&</span>')
                    .replace(/console/g, '<span style="color: #4ec9b0">console</span>')
                    .replace(/"([^"]*)"/g, '<span style="color: #ce9178">"$1"</span>')
                    .replace(/installVSCode/g, '<span style="color: #dcdcaa">installVSCode</span>'),
                }}
              />
            </div>
          ))}
          <span
            style={{
              display: 'inline-block',
              width: '2px',
              height: '18px',
              backgroundColor: cursorBlink ? '#ffffff' : 'transparent',
              marginLeft: '2px',
            }}
          />
        </div>

        {/* Status Bar */}
        <div
          style={{
            backgroundColor: '#007acc',
            padding: '4px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '12px',
            color: '#ffffff',
            fontFamily: 'monospace',
          }}
        >
          <div style={{ display: 'flex', gap: '16px' }}>
            <span>⚡ Ln 1, Col 1</span>
            <span>Spaces: 2</span>
            <span>UTF-8</span>
            <span>TypeScript JSX</span>
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span>✓ Prettier</span>
            <span>✓ ESLint</span>
            <span title="Click the red circle to close">🎉 Installed by abdellatifdev</span>
          </div>
        </div>

        {/* Fun tooltip */}
        <div
          style={{
            padding: '8px',
            backgroundColor: '#2d2d30',
            color: '#cccccc',
            fontSize: '11px',
            textAlign: 'center',
            borderTop: '1px solid #1e1e1e',
          }}
        >
          💡 Pro tip: This VS Code uses 47 GB less RAM than the real one! Click anywhere outside to
          close.
        </div>
      </div>
    </div>
  );
};
