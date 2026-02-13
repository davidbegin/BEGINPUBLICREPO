/**
 * 💣 MINESWEEPER ASCII RENDERER 💣
 * Old school cool since 2025
 */

import type { GameState } from "./types.js";
import { CELL_SYMBOLS } from "./types.js";

/**
 * Renders the game board as beautiful ASCII art
 */
export function renderBoard(state: GameState): string {
  const { board, config } = state;
  let output = "";

  // Header with column numbers
  output += "    "; // offset for row numbers
  for (let c = 0; c < config.cols; c++) {
    output += (c % 10).toString() + " ";
  }
  output += "\n";

  output += "   ┌" + "─".repeat(config.cols * 2) + "┐\n";

  // Render each row
  for (let r = 0; r < config.rows; r++) {
    output += (r % 10).toString().padStart(2, " ") + " │";

    for (let c = 0; c < config.cols; c++) {
      const cell = board[r][c];
      let symbol = "";

      switch (cell.state) {
        case "hidden":
          symbol = CELL_SYMBOLS.hidden;
          break;
        case "flagged":
          symbol = CELL_SYMBOLS.flagged;
          break;
        case "exploded":
          symbol = CELL_SYMBOLS.exploded;
          break;
        case "wrongFlag":
          symbol = CELL_SYMBOLS.wrongFlag;
          break;
        case "revealed":
          if (cell.type === "mine") {
            symbol = CELL_SYMBOLS.mine;
          } else {
            symbol = CELL_SYMBOLS.numbers[cell.adjacentMines];
          }
          break;
      }

      output += symbol + " ";
    }

    output += "│\n";
  }

  output += "   └" + "─".repeat(config.cols * 2) + "┘\n";

  return output;
}

/**
 * Renders game status and stats
 */
export function renderStats(state: GameState): string {
  const { status, config, flaggedCount, startTime, endTime } = state;

  let output = "\n";

  // Status banner
  switch (status) {
    case "idle":
      output += "🎮 Ready to play! Click to start...\n";
      break;
    case "playing":
      output += "🎯 Game in progress... Good luck!\n";
      break;
    case "won":
      output += "🎉 YOU WIN! All mines cleared! 🎉\n";
      break;
    case "lost":
      output += "💥 BOOM! Better luck next time! 💥\n";
      break;
    case "rage-quit":
      output += "😤 Rage quit detected. We understand.\n";
      break;
  }

  // Stats
  output += `📊 Difficulty: ${config.difficulty.toUpperCase()}\n`;
  output += `💣 Mines: ${config.mineCount} | `;
  output += `🚩 Flags: ${flaggedCount}/${config.mineCount}\n`;

  // Timer
  if (startTime !== null) {
    const elapsed =
      endTime !== null ? endTime - startTime : Date.now() - startTime;
    const seconds = Math.floor(elapsed / 1000);
    output += `⏱️  Time: ${seconds}s\n`;
  }

  return output;
}

/**
 * Renders the full game view
 */
export function renderGame(state: GameState): string {
  let output = "";

  output += "\n";
  output += "╔══════════════════════════════════════════════╗\n";
  output += "║          💣 MINESWEEPER 💣                   ║\n";
  output += "║      by theredovenbird (Twitch chat)        ║\n";
  output += "╚══════════════════════════════════════════════╝\n";

  output += renderStats(state);
  output += "\n";
  output += renderBoard(state);

  return output;
}
