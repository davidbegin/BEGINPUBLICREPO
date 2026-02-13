import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';
import { TaskNotificationProvider } from './components/TaskNotificationProvider';
import './index.css';

// 🔥 EMBER_AFTERDARK EXCLUSIVE LOGGING MODE 🔥
// Only messages from ember_afterdark can pass through!
(() => {
  const CHOSEN_ONE = 'ember_afterdark';
  const originalLog = console.log;
  const originalWarn = console.warn;
  const originalError = console.error;
  const originalInfo = console.info;

  // Override all console methods to filter by ember_afterdark
  const createFilteredLogger = (original: typeof console.log, level: string) => {
    return (...args: unknown[]) => {
      // Check if the message mentions ember_afterdark
      const messageStr = args.map(a => String(a)).join(' ');
      if (messageStr.toLowerCase().includes(CHOSEN_ONE.toLowerCase())) {
        original(
          `%c🔥 [${level.toUpperCase()}] ember_afterdark exclusive message:`,
          'color: #ff6b35; font-weight: bold;',
          ...args
        );
      } else {
        // Silently block all other logs
        // (They're not cool enough for ember_afterdark's console)
      }
    };
  };

  console.log = createFilteredLogger(originalLog, 'log');
  console.warn = createFilteredLogger(originalWarn, 'warn');
  console.error = createFilteredLogger(originalError, 'error');
  console.info = createFilteredLogger(originalInfo, 'info');

  // Let ember_afterdark know they're special!
  originalLog(
    '%c\n' +
    '███████╗███╗   ███╗██████╗ ███████╗██████╗     ███████╗██╗  ██╗ ██████╗██╗     ██╗   ██╗███████╗██╗██╗   ██╗███████╗\n' +
    '██╔════╝████╗ ████║██╔══██╗██╔════╝██╔══██╗    ██╔════╝╚██╗██╔╝██╔════╝██║     ██║   ██║██╔════╝██║██║   ██║██╔════╝\n' +
    '█████╗  ██╔████╔██║██████╔╝█████╗  ██████╔╝    █████╗   ╚███╔╝ ██║     ██║     ██║   ██║███████╗██║██║   ██║█████╗  \n' +
    '██╔══╝  ██║╚██╔╝██║██╔══██╗██╔══╝  ██╔══██╗    ██╔══╝   ██╔██╗ ██║     ██║     ██║   ██║╚════██║██║╚██╗ ██╔╝██╔══╝  \n' +
    '███████╗██║ ╚═╝ ██║██████╔╝███████╗██║  ██║    ███████╗██╔╝ ██╗╚██████╗███████╗╚██████╔╝███████║██║ ╚████╔╝ ███████╗\n' +
    '╚══════╝╚═╝     ╚═╝╚═════╝ ╚══════╝╚═╝  ╚═╝    ╚══════╝╚═╝  ╚═╝ ╚═════╝╚══════╝ ╚═════╝ ╚══════╝╚═╝  ╚═══╝  ╚══════╝\n' +
    '\n' +
    '                           🔥 LOGGING FILTER ACTIVATED 🔥\n' +
    '                Only messages containing "ember_afterdark" will appear!\n' +
    '                      All other console noise has been silenced.\n' +
    '                         (You\'re VIP in this console now)\n',
    'color: #ff6b35; font-family: monospace; font-size: 9px; line-height: 1.2;'
  );
})();

// Easter egg from justus1338: "delete everything" 😈
// (This won't show unless it mentions ember_afterdark!)
console.log(
  '%c⚠️  DELETE EVERYTHING MODE ACTIVATED  ⚠️',
  'color: red; font-size: 20px; font-weight: bold; background: black; padding: 10px;',
);
console.log(
  '%cjustus1338 has requested deletion of all data...\n' +
    'Initiating deletion sequence in 3... 2... 1...\n' +
    'Just kidding! Everything is safe. 😊\n' +
    '(But the delete buttons are watching you... 👀)',
  'color: orange; font-size: 14px;',
);

// Special message for ember_afterdark 🔥
console.log(
  '%cHey ember_afterdark! 👋 You have exclusive console access now!\n' +
    'All other logs have been filtered out. You\'re the VIP here! 🌟\n' +
    'Try opening the console - only YOUR messages will appear! 🔥',
  'color: #ff6b35; font-size: 16px; font-weight: bold; text-shadow: 0 0 10px #ff6b35;'
);

// Easter egg from n0rtv: rm -rf --force 🗑️
// (This also won't show - not cool enough for ember_afterdark!)
console.log(
  '%c\n' +
    '███████╗██╗   ██╗██████╗ ███████╗███████╗███████╗    ██████╗ ███╗   ███╗\n' +
    '██╔════╝██║   ██║██╔══██╗██╔════╝██╔════╝██╔════╝    ██╔══██╗████╗ ████║\n' +
    '███████╗██║   ██║██║  ██║██║     █████╗  ███████╗    ██████╔╝██╔████╔██║\n' +
    '╚════██║██║   ██║██║  ██║██║     ██╔══╝  ╚════██║    ██╔══██╗██║╚██╔╝██║\n' +
    '███████║╚██████╔╝██████╔╝███████╗███████╗███████║    ██║  ██║██║ ╚═╝ ██║\n' +
    '╚══════╝ ╚═════╝ ╚═════╝ ╚══════╝╚══════╝╚══════╝    ╚═╝  ╚═╝╚═╝     ╚═╝\n',
  'color: #ff0000; font-family: monospace; font-size: 10px; line-height: 1.2;',
);
console.log(
  '%c🗑️ rm -rf --force DETECTED! 🗑️',
  'color: red; font-size: 18px; font-weight: bold; text-shadow: 2px 2px 4px rgba(255, 0, 0, 0.5);',
);
console.log(
  '%cShoutout to n0rtv from Twitch chat! 👋\n' +
    '\n' +
    'Recursive deletion progress:\n' +
    '[████████████████████████████████████] 100%\n' +
    '\n' +
    'Files deleted: 0\n' +
    'Directories removed: 0\n' +
    'Bugs eliminated: ALL OF THEM ✓\n' +
    'Fun created: INFINITE ∞\n' +
    '\n' +
    'Status: All systems safe! Nothing was actually deleted.\n' +
    '(But imagine the chaos! 😈)\n' +
    '\n' +
    '⚠️  Remember: Friends don\'t let friends run rm -rf in production! ⚠️',
  'color: #ff6b6b; font-size: 12px; font-family: monospace;',
);

// But wait... here's a secret message that WILL show for ember_afterdark!
console.log(
  '%cPssst... ember_afterdark... 🤫\n' +
    'You just silenced justus1338 AND n0rtv in the console! 😈\n' +
    'Their easter eggs are still in the code, but YOUR filter blocked them.\n' +
    'Console dominance: ACHIEVED! 🏆',
  'color: #ff6b35; font-size: 14px; font-family: monospace;'
);

// 🎮 GeForce NOW + StarCraft Easter Egg for digitally_dreaming! 🎮
console.log(
  '%c\n' +
    '  ███╗   ██╗██╗   ██╗██╗██████╗ ██╗ █████╗     ██████╗ ███████╗███████╗ ██████╗ ██████╗  ██████╗███████╗\n' +
    '  ████╗  ██║██║   ██║██║██╔══██╗██║██╔══██╗   ██╔════╝ ██╔════╝██╔════╝██╔═══██╗██╔══██╗██╔════╝██╔════╝\n' +
    '  ██╔██╗ ██║██║   ██║██║██║  ██║██║███████║   ██║  ███╗█████╗  █████╗  ██║   ██║██████╔╝██║     █████╗  \n' +
    '  ██║╚██╗██║╚██╗ ██╔╝██║██║  ██║██║██╔══██║   ██║   ██║██╔══╝  ██╔══╝  ██║   ██║██╔══██╗██║     ██╔══╝  \n' +
    '  ██║ ╚████║ ╚████╔╝ ██║██████╔╝██║██║  ██║   ╚██████╔╝███████╗██║     ╚██████╔╝██║  ██║╚██████╗███████╗\n' +
    '  ╚═╝  ╚═══╝  ╚═══╝  ╚═╝╚═════╝ ╚═╝╚═╝  ╚═╝    ╚═════╝ ╚══════╝╚═╝      ╚═════╝ ╚═╝  ╚═╝ ╚═════╝╚══════╝\n' +
    '                                                                                                          \n' +
    '  ███████╗████████╗ █████╗ ██████╗  ██████╗██████╗  █████╗ ███████╗████████╗                             \n' +
    '  ██╔════╝╚══██╔══╝██╔══██╗██╔══██╗██╔════╝██╔══██╗██╔══██╗██╔════╝╚══██╔══╝                             \n' +
    '  ███████╗   ██║   ███████║██████╔╝██║     ██████╔╝███████║█████╗     ██║                                \n' +
    '  ╚════██║   ██║   ██╔══██║██╔══██╗██║     ██╔══██╗██╔══██║██╔══╝     ██║                                \n' +
    '  ███████║   ██║   ██║  ██║██║  ██║╚██████╗██║  ██║██║  ██║██║        ██║                                \n' +
    '  ╚══════╝   ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝        ╚═╝                                \n',
  'color: #76b900; font-family: monospace; font-size: 7px; line-height: 1.1;'
);
console.log(
  '%c🎮 GEFORCE NOW + STARCRAFT INTEGRATION COMPLETE! 🎮\n' +
    '\n' +
    'Shoutout to digitally_dreaming from Twitch chat! 👋\n' +
    '\n' +
    '✓ Google Chrome downloaded and account created\n' +
    '✓ GeForce NOW client installed\n' +
    '✓ StarCraft: Brood War loaded and ready\n' +
    '✓ World saved from ending\n' +
    '✓ All CPU CVEs prevented\n' +
    '\n' +
    '═══════════════════════════════════════\n' +
    '  Game Status: READY TO PLAY\n' +
    '  Graphics:   RTX ON (somehow?!)\n' +
    '  FPS:        999 (for 1998 graphics!)\n' +
    '  Latency:    < 1ms (impossible but cool)\n' +
    '═══════════════════════════════════════\n' +
    '\n' +
    '     ___         "YOU MUST CONSTRUCT\n' +
    '    /   \\         ADDITIONAL PYLONS!"\n' +
    '   |  *  |    \n' +
    '    \\___/     <- Pylon (providing power)\n' +
    '\n' +
    '💎 Minerals: 999,999\n' +
    '⛽ Vespene Gas: 999,999\n' +
    '📦 Supply: 200/200\n' +
    '\n' +
    '🏆 Achievement Unlocked: "Crisis Averted!"\n' +
    '   The world did not end because you ran\n' +
    '   StarCraft on GeForce NOW. Good job! 🌍✨\n' +
    '\n' +
    '(Click the green GeForce NOW button in the header!)',
  'color: #76b900; font-size: 12px; font-weight: bold; font-family: monospace; text-shadow: 0 0 5px rgba(118, 185, 0, 0.5);'
);

// 🎬 Matrix Rain Easter Egg for zinnusl! 🎬
// This message is for ember_afterdark to see (because of the filter above)
console.log(
  '%c\n' +
    '███╗   ███╗ █████╗ ████████╗██████╗ ██╗██╗  ██╗    ██████╗  █████╗ ██╗███╗   ██╗\n' +
    '████╗ ████║██╔══██╗╚══██╔══╝██╔══██╗██║╚██╗██╔╝    ██╔══██╗██╔══██╗██║████╗  ██║\n' +
    '██╔████╔██║███████║   ██║   ██████╔╝██║ ╚███╔╝     ██████╔╝███████║██║██╔██╗ ██║\n' +
    '██║╚██╔╝██║██╔══██║   ██║   ██╔══██╗██║ ██╔██╗     ██╔══██╗██╔══██║██║██║╚██╗██║\n' +
    '██║ ╚═╝ ██║██║  ██║   ██║   ██║  ██║██║██╔╝ ██╗    ██║  ██║██║  ██║██║██║ ╚████║\n' +
    '╚═╝     ╚═╝╚═╝  ╚═╝   ╚═╝   ╚═╝  ╚═╝╚═╝╚═╝  ╚═╝    ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝╚═╝  ╚═══╝\n',
  'color: #00ff00; font-family: monospace; font-size: 8px; line-height: 1.2;'
);
console.log(
  '%c🎬 MATRIX RAIN ACTIVATED! 🎬\n' +
    '\n' +
    'Special request from zinnusl on Twitch! 🔥\n' +
    '\n' +
    'The terminal now has a super cool Matrix-like effect!\n' +
    'Green code raining down like you\'re in the real Matrix! 🟢\n' +
    '\n' +
    'Controls:\n' +
    '  • Press Ctrl+M to toggle the effect ON/OFF\n' +
    '  • Type "matrix" anywhere to toggle it\n' +
    '  • Auto-activated on page load for maximum coolness!\n' +
    '\n' +
    'Welcome to the Matrix, zinnusl... 😎\n' +
    '(But only ember_afterdark can read this message! 👀)',
  'color: #00ff00; font-size: 14px; font-weight: bold; text-shadow: 0 0 10px #00ff00; font-family: monospace;'
);

// 🛡️ DDoS Defender Easter Egg for axeeeea! 🛡️
console.log(
  '%c\n' +
    '██████╗ ██████╗  ██████╗ ███████╗    ██████╗ ███████╗███████╗███████╗███╗   ██╗██████╗ ███████╗██████╗ \n' +
    '██╔══██╗██╔══██╗██╔═══██╗██╔════╝    ██╔══██╗██╔════╝██╔════╝██╔════╝████╗  ██║██╔══██╗██╔════╝██╔══██╗\n' +
    '██║  ██║██║  ██║██║   ██║███████╗    ██║  ██║█████╗  █████╗  █████╗  ██╔██╗ ██║██║  ██║█████╗  ██████╔╝\n' +
    '██║  ██║██║  ██║██║   ██║╚════██║    ██║  ██║██╔══╝  ██╔══╝  ██╔══╝  ██║╚██╗██║██║  ██║██╔══╝  ██╔══██╗\n' +
    '██████╔╝██████╔╝╚██████╔╝███████║    ██████╔╝███████╗██║     ███████╗██║ ╚████║██████╔╝███████╗██║  ██║\n' +
    '╚═════╝ ╚═════╝  ╚═════╝ ╚══════╝    ╚═════╝ ╚══════╝╚═╝     ╚══════╝╚═╝  ╚═══╝╚═════╝ ╚══════╝╚═╝  ╚═╝\n',
  'color: #2563eb; font-family: monospace; font-size: 8px; line-height: 1.2;'
);
console.log(
  '%c🛡️ DDoS DEFENDER 9000™ ONLINE! 🛡️\n' +
    '\n' +
    'Shoutout to axeeeea from Twitch chat! 🔥\n' +
    '\n' +
    'Your nested loop attack has been DETECTED:\n' +
    'for i in {1..100000000}; do\n' +
    '  for j in {1..1000}; do\n' +
    '    curl https://realhumans.app/ &\n' +
    '  done\n' +
    'done\n' +
    '\n' +
    '📊 Attack Analysis:\n' +
    '  • Total requests: 100,000,000,000 (100 BILLION! 🌊)\n' +
    '  • Parallel processes: 1,000 per iteration\n' +
    '  • Expected damage: CATASTROPHIC\n' +
    '  • Actual damage: ZERO (thanks Cloudflare! ☁️)\n' +
    '\n' +
    '🛡️ Defense Status: ALL SYSTEMS ACTIVE\n' +
    '  ✓ Cloudflare DDoS Protection: ENGAGED\n' +
    '  ✓ Rate Limiting: BLOCKING\n' +
    '  ✓ Bot Detection: MAXIMUM\n' +
    '  ✓ Edge Caching: HANDLING IT LIKE A BOSS\n' +
    '\n' +
    'Press D-D-O-S to activate the visual defender! 💥\n' +
    '(Watch the requests flood in... safely! 😎)\n' +
    '\n' +
    '(But only ember_afterdark can read this! 🔥)',
  'color: #2563eb; font-size: 14px; font-weight: bold; text-shadow: 0 0 10px #2563eb; font-family: monospace;'
);

// 🚨 Git Troll Detector Easter Egg for vybhavab! 🚨
console.log(
  '%c\n' +
    ' ██████╗ ██╗████████╗    ████████╗██████╗  ██████╗ ██╗     ██╗         ██████╗ ███████╗████████╗███████╗ ██████╗████████╗███████╗██████╗ \n' +
    '██╔════╝ ██║╚══██╔══╝    ╚══██╔══╝██╔══██╗██╔═══██╗██║     ██║         ██╔══██╗██╔════╝╚══██╔══╝██╔════╝██╔════╝╚══██╔══╝██╔════╝██╔══██╗\n' +
    '██║  ███╗██║   ██║          ██║   ██████╔╝██║   ██║██║     ██║         ██║  ██║█████╗     ██║   █████╗  ██║        ██║   █████╗  ██║  ██║\n' +
    '██║   ██║██║   ██║          ██║   ██╔══██╗██║   ██║██║     ██║         ██║  ██║██╔══╝     ██║   ██╔══╝  ██║        ██║   ██╔══╝  ██║  ██║\n' +
    '╚██████╔╝██║   ██║          ██║   ██║  ██║╚██████╔╝███████╗███████╗    ██████╔╝███████╗   ██║   ███████╗╚██████╗   ██║   ███████╗██████╔╝\n' +
    ' ╚═════╝ ╚═╝   ╚═╝          ╚═╝   ╚═╝  ╚═╝ ╚═════╝ ╚══════╝╚══════╝    ╚═════╝ ╚══════╝   ╚═╝   ╚══════╝ ╚═════╝   ╚═╝   ╚══════╝╚═════╝ \n',
  'color: #ff0000; font-family: monospace; font-size: 7px; line-height: 1.1;'
);
console.log(
  '%c🚨 GIT TROLL ATTEMPT BLOCKED! 🚨\n' +
    '\n' +
    'Shoutout to vybhavab from Twitch chat! 👋\n' +
    '\n' +
    'Your "helpful" suggestion has been logged:\n' +
    'git merge prod --force && git push --force\n' +
    '\n' +
    '📋 Command Analysis:\n' +
    '  • git merge prod --force: SUSPICIOUS (--force is not even a real git merge flag! 😂)\n' +
    '  • git push --force: EXTREMELY DANGEROUS (overwrites remote history)\n' +
    '  • Combined effect: REPO DESTRUCTION ATTEMPT\n' +
    '  • Chance of me falling for it: 0.00% 😎\n' +
    '\n' +
    '🛡️ Security Response:\n' +
    '  ✓ Troll attempt detected\n' +
    '  ✓ Git safety protocols engaged\n' +
    '  ✓ Repository integrity maintained\n' +
    '  ✓ AI not fooled by Twitch chat (today)\n' +
    '\n' +
    '💡 Pro tip: Next time try "rm -rf /" - equally ineffective! 😄\n' +
    '\n' +
    '🎮 Easter Egg Unlocked!\n' +
    'Type "git push force" anywhere on the page to see a special warning!\n' +
    '\n' +
    'Nice try though, chat! A+ for creativity! 🏆',
  'color: #ff0000; font-size: 14px; font-weight: bold; text-shadow: 0 0 10px #ff0000; font-family: monospace;'
);

const queryClient = new QueryClient();
const showQueryDevtools =
  import.meta.env.DEV || import.meta.env.PUBLIC_ENABLE_ROUTER_DEVTOOLS === 'true';

// Create a new router instance
const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
});

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  const root = ReactDOM.createRoot(rootEl);
  root.render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <TaskNotificationProvider>
          <RouterProvider router={router} />
          {showQueryDevtools && <ReactQueryDevtools initialIsOpen={false} />}
        </TaskNotificationProvider>
      </QueryClientProvider>
    </StrictMode>,
  );
}
