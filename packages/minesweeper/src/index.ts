/**
 * 💣 MINESWEEPER PACKAGE ENTRY POINT 💣
 *
 * A fully type-safe Minesweeper implementation because theredovenbird asked for it!
 *
 * Features:
 * - 🎯 100% TypeScript with strict typing
 * - 💣 Multiple difficulty levels
 * - 🚩 Flag suspicious cells
 * - 🎨 Beautiful ASCII rendering
 * - 🛡️  First click protection (always safe)
 * - 🌊 Flood fill algorithm for empty cells
 * - ⏱️  Timer and statistics
 *
 * Usage:
 * ```typescript
 * import { createGame, gameReducer, renderGame, DIFFICULTY_PRESETS } from '@real-humans/minesweeper';
 *
 * let game = createGame(DIFFICULTY_PRESETS.normal);
 * console.log(renderGame(game));
 *
 * // Reveal a cell
 * game = gameReducer(game, { type: 'REVEAL', coord: [0, 0] });
 * console.log(renderGame(game));
 *
 * // Flag a cell
 * game = gameReducer(game, { type: 'FLAG', coord: [1, 1] });
 * console.log(renderGame(game));
 * ```
 */

export type {
  Cell,
  CellState,
  CellType,
  GameState,
  GameStatus,
  BoardConfig,
  Coordinate,
  GameAction,
  Difficulty,
} from "./types.js";

export { DIFFICULTY_PRESETS, CELL_SYMBOLS } from "./types.js";
export { createGame, gameReducer } from "./game.js";
export { renderBoard, renderStats, renderGame } from "./renderer.js";

// Easter egg: Konami code as a type! 🎮
export type KonamiCode = readonly [
  "↑",
  "↑",
  "↓",
  "↓",
  "←",
  "→",
  "←",
  "→",
  "B",
  "A",
];
