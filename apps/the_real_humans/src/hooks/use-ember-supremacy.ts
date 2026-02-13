import { useEffect } from 'react';

export function useEmberSupremacy(callback: () => void) {
  useEffect(() => {
    const handleKeySequence = (e: KeyboardEvent) => {
      // Secret command: Ctrl+Shift+E (for Ember!)
      if (e.ctrlKey && e.shiftKey && e.key === 'E') {
        e.preventDefault();
        callback();
        
        // Epic console art for ember_afterdark
        console.log('%c', 'font-size: 1px; padding: 150px 200px; background: url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 400 300\'%3E%3Ctext x=\'50%25\' y=\'50%25\' dominant-baseline=\'middle\' text-anchor=\'middle\' font-family=\'monospace\' font-size=\'60\' fill=\'%23ff4500\'%3E🔥 EMBER 🔥%3C/text%3E%3C/svg%3E") no-repeat;');
        
        console.log(
          '%c╔══════════════════════════════════════════════════════════╗\n' +
          '║                                                          ║\n' +
          '║     🔥 EMBER_AFTERDARK SUPREMACY PROTOCOL ACTIVE 🔥     ║\n' +
          '║                                                          ║\n' +
          '║  ▸ Runtime Authority: ABSOLUTE                          ║\n' +
          '║  ▸ Execution Mode: BLAZING_FAST                         ║\n' +
          '║  ▸ Permission Level: UNLIMITED                          ║\n' +
          '║  ▸ Compiler Respect: MAXIMUM                            ║\n' +
          '║                                                          ║\n' +
          '║  Others run code. Ember runs the RUNTIME itself.        ║\n' +
          '║                                                          ║\n' +
          '╚══════════════════════════════════════════════════════════╝',
          'color: #ff4500; font-size: 14px; font-family: monospace; font-weight: bold; text-shadow: 0 0 10px #ff6347;'
        );
        
        console.log(
          '%c⚡ FUN FACT: When ember_afterdark compiles code, the compiler says "thank you" ⚡',
          'color: #ffa500; font-size: 16px; font-weight: bold; font-style: italic; background: #1a0000; padding: 10px; border-radius: 5px;'
        );
      }
    };

    window.addEventListener('keydown', handleKeySequence);
    return () => window.removeEventListener('keydown', handleKeySequence);
  }, [callback]);
}
