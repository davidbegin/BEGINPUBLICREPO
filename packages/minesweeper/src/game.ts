/**
 * 💣 MINESWEEPER GAME LOGIC 💣
 * Warning: May cause sweaty palms and trust issues
 */

import type {
  Cell,
  CellType,
  GameState,
  BoardConfig,
  Coordinate,
  GameAction,
} from "./types.js";

/**
 * Creates a new cell (handle with care)
 */
function createCell(row: number, col: number, type: CellType): Cell {
  return {
    type,
    state: "hidden",
    adjacentMines: 0,
    row,
    col,
  };
}

/**
 * Generates a new board - here be dragons (and mines)
 */
function generateBoard(config: BoardConfig, safeSpot?: Coordinate): Cell[][] {
  const { rows, cols, mineCount } = config;
  const board: Cell[][] = [];

  // Initialize empty board
  for (let r = 0; r < rows; r++) {
    board[r] = [];
    for (let c = 0; c < cols; c++) {
      board[r][c] = createCell(r, c, "safe");
    }
  }

  // Plant mines randomly (evil laugh)
  let minesPlaced = 0;
  const safeRow = safeSpot?.[0];
  const safeCol = safeSpot?.[1];

  while (minesPlaced < mineCount) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);

    // Don't place mine on safe spot or where there's already a mine
    const isSafeSpot =
      safeRow !== undefined &&
      safeCol !== undefined &&
      r === safeRow &&
      c === safeCol;

    if (board[r][c].type !== "mine" && !isSafeSpot) {
      board[r][c] = { ...board[r][c], type: "mine" };
      minesPlaced++;
    }
  }

  // Calculate adjacent mine counts
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].type !== "mine") {
        board[r][c] = {
          ...board[r][c],
          adjacentMines: countAdjacentMines(board, r, c),
        };
      }
    }
  }

  return board;
}

/**
 * Counts adjacent mines - the suspense is killing me
 */
function countAdjacentMines(board: Cell[][], row: number, col: number): number {
  let count = 0;
  const directions = [
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [0, -1],
    [0, 1],
    [1, -1],
    [1, 0],
    [1, 1],
  ];

  for (const [dr, dc] of directions) {
    const newRow = row + dr;
    const newCol = col + dc;

    if (
      newRow >= 0 &&
      newRow < board.length &&
      newCol >= 0 &&
      newCol < board[0].length &&
      board[newRow][newCol].type === "mine"
    ) {
      count++;
    }
  }

  return count;
}

/**
 * Creates initial game state - fresh start, new trauma
 */
export function createGame(config: BoardConfig): GameState {
  return {
    board: generateBoard(config),
    status: "idle",
    config,
    revealedCount: 0,
    flaggedCount: 0,
    startTime: null,
    endTime: null,
    firstClick: true,
  };
}

/**
 * Reveals a cell - moment of truth
 */
function revealCell(state: GameState, row: number, col: number): GameState {
  const cell = state.board[row][col];

  // Can't reveal flagged or already revealed cells
  if (cell.state === "flagged" || cell.state === "revealed") {
    return state;
  }

  // First click protection - regenerate board if needed
  if (state.firstClick && cell.type === "mine") {
    const newBoard = generateBoard(state.config, [row, col]);
    state = { ...state, board: newBoard };
  }

  const newBoard = state.board.map((r) => r.map((c) => ({ ...c })));
  let revealedCount = state.revealedCount;

  // Hit a mine? BOOM! 💥
  if (newBoard[row][col].type === "mine") {
    newBoard[row][col].state = "exploded";
    // Reveal all mines on game over
    for (const r of newBoard) {
      for (const c of r) {
        if (c.type === "mine" && c.state !== "exploded") {
          c.state = "revealed";
        }
        if (c.type !== "mine" && c.state === "flagged") {
          c.state = "wrongFlag";
        }
      }
    }
    return {
      ...state,
      board: newBoard,
      status: "lost",
      endTime: Date.now(),
      firstClick: false,
    };
  }

  // Flood fill reveal for empty cells
  const toReveal: Coordinate[] = [[row, col]];
  const visited = new Set<string>();

  while (toReveal.length > 0) {
    const [r, c] = toReveal.pop()!;
    const key = `${r},${c}`;

    if (visited.has(key)) continue;
    visited.add(key);

    const current = newBoard[r][c];
    if (current.state === "revealed" || current.state === "flagged") continue;
    if (current.type === "mine") continue;

    current.state = "revealed";
    revealedCount++;

    // If no adjacent mines, reveal neighbors
    if (current.adjacentMines === 0) {
      const directions = [
        [-1, -1],
        [-1, 0],
        [-1, 1],
        [0, -1],
        [0, 1],
        [1, -1],
        [1, 0],
        [1, 1],
      ];

      for (const [dr, dc] of directions) {
        const nr = r + dr;
        const nc = c + dc;
        if (
          nr >= 0 &&
          nr < newBoard.length &&
          nc >= 0 &&
          nc < newBoard[0].length
        ) {
          toReveal.push([nr, nc]);
        }
      }
    }
  }

  // Check win condition
  const totalSafeCells =
    state.config.rows * state.config.cols - state.config.mineCount;
  const won = revealedCount === totalSafeCells;

  return {
    ...state,
    board: newBoard,
    status: won ? "won" : state.status === "idle" ? "playing" : state.status,
    revealedCount,
    startTime: state.startTime ?? Date.now(),
    endTime: won ? Date.now() : null,
    firstClick: false,
  };
}

/**
 * Toggles flag on a cell - trust your instincts
 */
function toggleFlag(state: GameState, row: number, col: number): GameState {
  const cell = state.board[row][col];

  if (cell.state === "revealed") return state;

  const newBoard = state.board.map((r) => r.map((c) => ({ ...c })));
  const isFlagging = cell.state !== "flagged";

  newBoard[row][col].state = isFlagging ? "flagged" : "hidden";

  return {
    ...state,
    board: newBoard,
    flaggedCount: state.flaggedCount + (isFlagging ? 1 : -1),
  };
}

/**
 * Game reducer - the heart of chaos
 */
export function gameReducer(state: GameState, action: GameAction): GameState {
  if (
    state.status === "won" ||
    state.status === "lost" ||
    state.status === "rage-quit"
  ) {
    if (action.type === "RESET") {
      return createGame(state.config);
    }
    return state;
  }

  switch (action.type) {
    case "REVEAL":
      return revealCell(state, action.coord[0], action.coord[1]);

    case "FLAG":
      return toggleFlag(state, action.coord[0], action.coord[1]);

    case "UNFLAG":
      return toggleFlag(state, action.coord[0], action.coord[1]);

    case "RESET":
      return createGame(state.config);

    case "RAGE_QUIT":
      return { ...state, status: "rage-quit", endTime: Date.now() };

    default:
      return state;
  }
}
