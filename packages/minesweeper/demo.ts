/**
 * 💣 MINESWEEPER DEMO 💣
 * Run with: tsx packages/minesweeper/demo.ts
 */

import {
  createGame,
  gameReducer,
  renderGame,
  DIFFICULTY_PRESETS,
} from "./src/index.js";

console.clear();

// Create a baby difficulty game for demo
let game = createGame(DIFFICULTY_PRESETS.baby);
console.log(renderGame(game));

console.log("\n🎮 Making some moves...\n");

// First click - always safe!
game = gameReducer(game, { type: "REVEAL", coord: [0, 0] });
console.log("After revealing (0, 0):");
console.log(renderGame(game));

// Flag a suspicious spot
game = gameReducer(game, { type: "FLAG", coord: [3, 3] });
console.log("\nAfter flagging (3, 3):");
console.log(renderGame(game));

// Reveal another safe spot
game = gameReducer(game, { type: "REVEAL", coord: [7, 7] });
console.log("\nAfter revealing (7, 7):");
console.log(renderGame(game));

console.log("\n✨ Demo complete! Check out the package for the full API. ✨");
console.log("📦 Import from: @real-humans/minesweeper");
console.log("🎉 Thanks to theredovenbird for the fun request!\n");
