// 🎬 Secret YouTube Downloader Easter Egg! 🎬
// Triggered by typing "ytp-dl" in the post input
// Because every social network needs a totally-not-suspicious downloader, right? 😏

import { useState } from 'react';

export function YouTubeDownloader() {
  const [url, setUrl] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [complete, setComplete] = useState(false);

  const handleDownload = async () => {
    if (!url) return;
    
    setDownloading(true);
    setProgress(0);
    setComplete(false);

    // Fake download with hilarious progress
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 300));
      setProgress(i);
    }

    setDownloading(false);
    setComplete(true);
    
    // Reset after 3 seconds
    setTimeout(() => {
      setComplete(false);
      setUrl('');
    }, 3000);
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
                    className="bg-gradient-to-r from-green-400 to-blue-500 h-full transition-all duration-300 flex items-center justify-center"
                    style={{ width: `${progress}%` }}
                  >
                    <span className="text-xs font-bold text-white drop-shadow">
                      {progress}%
                    </span>
                  </div>
                </div>
                <p className="text-center text-white/90 text-sm mt-2 animate-pulse">
                  {progress < 30 && '🔍 Locating video...'}
                  {progress >= 30 && progress < 50 && '🚀 Downloading at warp speed...'}
                  {progress >= 50 && progress < 70 && '🎨 Enhancing quality...'}
                  {progress >= 70 && progress < 90 && '💾 Saving locally...'}
                  {progress >= 90 && '✨ Finalizing...'}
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
