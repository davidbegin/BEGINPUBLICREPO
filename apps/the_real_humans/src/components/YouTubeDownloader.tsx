// 🎬 Secret YouTube Downloader Easter Egg! 🎬
// Triggered by typing "ytp-dl" in the post input
// Because every social network needs a totally-not-suspicious downloader, right? 😏
// 
// 🎵 SPECIAL RICK ROLL DETECTION ENABLED! 🎵
// shoutout to defyusall for the classic dQw4w9WgXcQ request 😎
//
//     ♪┏(・o･)┛♪┗ ( ･o･) ┓♪
//          RICK ASTLEY
//     Never Gonna Give You Up
//          Est. 1987
//     ♪┏(・o･)┛♪┗ ( ･o･) ┓♪

import { useState } from 'react';

// The one. The only. The legendary.
const RICK_ROLL_ID = 'dQw4w9WgXcQ';

export function YouTubeDownloader() {
  const [url, setUrl] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [complete, setComplete] = useState(false);
  const [isRickRoll, setIsRickRoll] = useState(false);

  const detectRickRoll = (videoUrl: string): boolean => {
    // We know what you're trying to download 😏
    return videoUrl.includes(RICK_ROLL_ID);
  };

  const handleDownload = async () => {
    if (!url) return;
    
    const rickRollDetected = detectRickRoll(url);
    setIsRickRoll(rickRollDetected);
    setDownloading(true);
    setProgress(0);
    setComplete(false);

    // Fake download with hilarious progress
    const _messages: string[] = rickRollDetected ? [
      '🕺 Detecting legendary status...',
      '🎵 Never gonna give you up...',
      '🎶 Never gonna let you down...',
      '💃 Never gonna run around...',
      '🎤 And desert you...',
    ] : null;

    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, rickRollDetected ? 500 : 300));
      setProgress(i);
    }

    setDownloading(false);
    setComplete(true);
    
    // Reset after longer time for Rick Roll
    setTimeout(() => {
      setComplete(false);
      setUrl('');
      setIsRickRoll(false);
    }, rickRollDetected ? 5000 : 3000);
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-gradient-to-br from-purple-600 to-pink-600 p-8 rounded-2xl shadow-2xl max-w-md w-full mx-4 border-4 border-white/20">
        <div className="text-center mb-6">
          <h2 className="text-4xl font-bold text-white mb-2">
            🎬 YTP-DL 9000 🎬
          </h2>
          <p className="text-white/80 text-sm">
            Definitely Not Suspicious YouTube Downloader™
          </p>
          <div className="mt-2 text-xs text-white/60">
            (Made with ❤️ for voyagemusic)
          </div>
        </div>

        {!complete ? (
          <>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full px-4 py-3 rounded-lg mb-4 text-gray-800 font-mono text-sm border-2 border-white/50 focus:outline-none focus:border-white"
              disabled={downloading}
            />

            {downloading && (
              <div className="mb-4">
                <div className="bg-white/20 rounded-full h-4 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 flex items-center justify-center ${
                      isRickRoll 
                        ? 'bg-gradient-to-r from-orange-400 via-red-500 to-pink-500 animate-pulse' 
                        : 'bg-gradient-to-r from-green-400 to-blue-500'
                    }`}
                    style={{ width: `${progress}%` }}
                  >
                    <span className="text-xs font-bold text-white drop-shadow">
                      {progress}%
                    </span>
                  </div>
                </div>
                <p className="text-center text-white/90 text-sm mt-2 animate-pulse">
                  {isRickRoll ? (
                    <>
                      {progress < 25 && '🕺 Detecting legendary status...'}
                      {progress >= 25 && progress < 45 && '🎵 Never gonna give you up...'}
                      {progress >= 45 && progress < 65 && '🎶 Never gonna let you down...'}
                      {progress >= 65 && progress < 85 && '💃 Never gonna run around...'}
                      {progress >= 85 && '🎤 And desert you...'}
                    </>
                  ) : (
                    <>
                      {progress < 30 && '🔍 Locating video...'}
                      {progress >= 30 && progress < 50 && '🚀 Downloading at warp speed...'}
                      {progress >= 50 && progress < 70 && '🎨 Enhancing quality...'}
                      {progress >= 70 && progress < 90 && '💾 Saving locally...'}
                      {progress >= 90 && '✨ Finalizing...'}
                    </>
                  )}
                </p>
              </div>
            )}

            <button
              onClick={handleDownload}
              disabled={!url || downloading}
              className="w-full bg-white text-purple-600 font-bold py-3 rounded-lg hover:bg-purple-100 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {downloading ? '⏳ Downloading...' : '⬇️ Download Video'}
            </button>
          </>
        ) : (
          <div className="text-center py-8">
            {isRickRoll ? (
              <>
                <div className="text-6xl mb-4 animate-bounce">🎤</div>
                <h3 className="text-2xl font-bold text-white mb-2 animate-pulse">
                  YOU JUST GOT RICK ROLLED!
                </h3>
                <pre className="text-white/90 text-xs mb-4 font-mono leading-tight">
{`    ♪┏(・o･)┛♪┗ ( ･o･) ┓♪
    
    Never gonna give you up
    Never gonna let you down
    Never gonna run around
       and desert you!
    
    🎵 Rick Astley 1987 🎵`}
                </pre>
                <p className="text-white/80 text-sm">
                  Classic choice, defyusall! 🕺
                </p>
                <div className="mt-4 text-xs text-white/60">
                  (The most downloaded video of all time 😄)
                </div>
              </>
            ) : (
              <>
                <div className="text-6xl mb-4 animate-bounce">🎉</div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  Download Complete!
                </h3>
                <p className="text-white/80 text-sm">
                  Video saved to your imagination folder! 📁✨
                </p>
                <div className="mt-4 text-xs text-white/60">
                  (Just kidding! This is a fun Easter egg 😄)
                </div>
              </>
            )}
          </div>
        )}

        <div className="mt-6 p-4 bg-white/10 rounded-lg border border-white/20">
          <p className="text-white/70 text-xs text-center">
            ⚠️ Disclaimer: This is a playful UI demo created for entertainment.
            No actual downloading happens here! For real downloads, use official tools
            and respect copyright laws! 📜
          </p>
        </div>
      </div>
    </div>
  );
}
