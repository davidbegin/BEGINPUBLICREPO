/**
 * 💣 MINESWEEPER TYPE DEFINITIONS 💣
 * By theredovenbird - Because who doesn't love type-safe explosions?
 */

// Cell states - because we're fancy like that
export type CellState =
  | "hidden"
  | "revealed"
  | "flagged"
  | "exploded"
  | "wrongFlag";

// Cell types - what's lurking beneath?
export type CellType = "mine" | "safe";

// Difficulty levels for those who dare
export type Difficulty = "baby" | "normal" | "expert" | "insane";

// The almighty Cell - smallest unit of anxiety
export interface Cell {
  readonly type: CellType;
  state: CellState;
  readonly adjacentMines: number; // Your worst nightmare counter
  readonly row: number;
  readonly col: number;
}

// Game state - are we winning yet?
export type GameStatus = "idle" | "playing" | "won" | "lost" | "rage-quit";

// Board configuration - size matters
export interface BoardConfig {
  readonly rows: number;
  readonly cols: number;
  readonly mineCount: number;
  readonly difficulty: Difficulty;
}

// The game itself - where dreams come to die
export interface GameState {
  board: Cell[][];
  status: GameStatus;
  config: BoardConfig;
  revealedCount: number;
  flaggedCount: number;
  startTime: number | null;
  endTime: number | null;
  firstClick: boolean; // First click is always safe... or is it? (it is)
}

// Coordinate type - because tuples are cool
export type Coordinate = readonly [row: number, col: number];

// Actions you can take (probably regret)
export type GameAction =
  | { type: "REVEAL"; coord: Coordinate }
  | { type: "FLAG"; coord: Coordinate }
  | { type: "UNFLAG"; coord: Coordinate }
  | { type: "RESET" }
  | { type: "RAGE_QUIT" };

// Preset difficulties for the indecisive
export const DIFFICULTY_PRESETS: Record<Difficulty, BoardConfig> = {
  baby: { rows: 8, cols: 8, mineCount: 10, difficulty: "baby" },
  normal: { rows: 16, cols: 16, mineCount: 40, difficulty: "normal" },
  expert: { rows: 16, cols: 30, mineCount: 99, difficulty: "expert" },
  insane: { rows: 20, cols: 40, mineCount: 200, difficulty: "insane" }, // good luck lol
};

// ASCII representations because we're retro
export const CELL_SYMBOLS = {
  hidden: "□",
  revealed: "·",
  flagged: "🚩",
  mine: "💣",
  exploded: "💥",
  wrongFlag: "❌",
  numbers: ["·", "1", "2", "3", "4", "5", "6", "7", "8"] as const,
} as const;
