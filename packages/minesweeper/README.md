# 💣 @real-humans/minesweeper

A fully type-safe Minesweeper implementation in TypeScript!

**Fun request from Twitch chat user: theredovenbird** 🎉

## Features

- 🎯 **100% TypeScript** with strict typing
- 💣 **Multiple difficulty levels** (baby, normal, expert, insane)
- 🚩 **Flag suspicious cells** to mark potential mines
- 🎨 **Beautiful ASCII rendering** for retro vibes
- 🛡️ **First click protection** - first click is always safe!
- 🌊 **Flood fill algorithm** reveals empty cell regions
- ⏱️ **Timer and statistics** track your performance
- 🎮 **Immutable state** with reducer pattern

## Quick Start

```typescript
import {
  createGame,
  gameReducer,
  renderGame,
  DIFFICULTY_PRESETS,
} from "@real-humans/minesweeper";

// Create a new game
let game = createGame(DIFFICULTY_PRESETS.normal);
console.log(renderGame(game));

// Reveal a cell at row 0, col 0
game = gameReducer(game, { type: "REVEAL", coord: [0, 0] });
console.log(renderGame(game));

// Flag a suspicious cell
game = gameReducer(game, { type: "FLAG", coord: [1, 1] });

// Unflag a cell
game = gameReducer(game, { type: "UNFLAG", coord: [1, 1] });

// Reset the game
game = gameReducer(game, { type: "RESET" });
```

## Difficulty Levels

| Difficulty | Grid Size | Mines | Challenge          |
| ---------- | --------- | ----- | ------------------ |
| `baby`     | 8×8       | 10    | Beginner friendly  |
| `normal`   | 16×16     | 40    | Classic experience |
| `expert`   | 16×30     | 99    | Advanced players   |
| `insane`   | 20×40     | 200   | Good luck! 😈      |

## Custom Board

```typescript
const customConfig: BoardConfig = {
  rows: 10,
  cols: 10,
  mineCount: 15,
  difficulty: "normal",
};

const game = createGame(customConfig);
```

## Game Actions

```typescript
// Reveal a cell
{ type: 'REVEAL', coord: [row, col] }

// Flag a cell as mine
{ type: 'FLAG', coord: [row, col] }

// Remove flag from cell
{ type: 'UNFLAG', coord: [row, col] }

// Start new game with same config
{ type: 'RESET' }

// Give up (we don't judge)
{ type: 'RAGE_QUIT' }
```

## ASCII Symbols

- `□` - Hidden cell
- `·` - Empty revealed cell
- `1-8` - Number of adjacent mines
- `🚩` - Flagged cell
- `💣` - Mine (shown after game over)
- `💥` - Exploded mine
- `❌` - Wrong flag

## Example Output

```
╔══════════════════════════════════════════════╗
║          💣 MINESWEEPER 💣                   ║
║      by theredovenbird (Twitch chat)        ║
╚══════════════════════════════════════════════╝

🎯 Game in progress... Good luck!
📊 Difficulty: NORMAL
💣 Mines: 40 | 🚩 Flags: 5/40
⏱️  Time: 42s

    0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5
   ┌────────────────────────────────┐
 0 │· · · 1 □ □ □ □ □ □ □ □ □ □ □ □ │
 1 │· · · 1 □ □ □ □ □ □ □ □ □ □ □ □ │
 2 │· · 1 2 □ □ □ □ □ □ □ □ □ □ □ □ │
 3 │· · 1 🚩 □ □ □ □ □ □ □ □ □ □ □ □ │
 4 │1 1 2 □ □ □ □ □ □ □ □ □ □ □ □ □ │
 ...
```

## Type Safety

All game state transitions are fully typed:

```typescript
type GameStatus = "idle" | "playing" | "won" | "lost" | "rage-quit";
type CellState = "hidden" | "revealed" | "flagged" | "exploded" | "wrongFlag";
type Difficulty = "baby" | "normal" | "expert" | "insane";
```

## Pro Tips

1. **First click is always safe** - the board regenerates if you hit a mine on first click
2. **Flood fill is your friend** - clicking an empty cell reveals surrounding safe areas
3. **Flag count matters** - track how many flags you've placed vs total mines
4. **Numbers are clues** - each number shows adjacent mines (including diagonals)

## License

Made with ❤️ for theredovenbird and the Twitch chat community!

---

_"In a world full of mines, be someone's safe click."_ 💣✨
