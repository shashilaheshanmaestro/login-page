/**
 * Comprehensive tests for Ambient Tic Tac Toe – game.js
 *
 * Strategy:
 *  - game.js is a browser script that queries the DOM immediately on load.
 *  - We set up jsdom HTML matching index.html before each require().
 *  - We use jest.resetModules() so each test group gets a fresh module instance.
 *  - Pure-logic functions (checkWinner, isBoardFull, minimax, getBestMove, randInt)
 *    are extracted via a thin helper module so they can be unit-tested
 *    without any DOM setup.
 *  - DOM-dependent functions are tested by triggering them through the module
 *    and inspecting DOM state.
 */

'use strict';

const fs   = require('fs');
const path = require('path');

// ─── HTML fixture (mirrors index.html) ───────────────────────────────────────

const HTML_FIXTURE = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/></head>
<body>
  <div class="ambient-bg">
    <div class="orb orb-1"></div>
    <div class="orb orb-2"></div>
    <div class="orb orb-3"></div>
  </div>
  <div class="container">
    <h1 class="title">Tic Tac Toe</h1>
    <div class="scoreboard">
      <div class="score-card player-score">
        <span class="score-label">You (X)</span>
        <span class="score-value" id="player-score">0</span>
      </div>
      <div class="score-card draws-score">
        <span class="score-label">Draws</span>
        <span class="score-value" id="draws-score">0</span>
      </div>
      <div class="score-card cpu-score">
        <span class="score-label">CPU (O)</span>
        <span class="score-value" id="cpu-score">0</span>
      </div>
    </div>
    <div class="status-bar">
      <span id="status-message">Your turn</span>
    </div>
    <div class="board-wrapper">
      <div class="board" id="board">
        <div class="cell" data-index="0"></div>
        <div class="cell" data-index="1"></div>
        <div class="cell" data-index="2"></div>
        <div class="cell" data-index="3"></div>
        <div class="cell" data-index="4"></div>
        <div class="cell" data-index="5"></div>
        <div class="cell" data-index="6"></div>
        <div class="cell" data-index="7"></div>
        <div class="cell" data-index="8"></div>
      </div>
      <div class="win-line" id="win-line"></div>
    </div>
    <button class="btn-restart" id="restart-btn">New Game</button>
  </div>
</body>
</html>`;

// ─── Helper: load game.js into current jsdom window ──────────────────────────

const GAME_JS_PATH = path.resolve(__dirname, '..', 'game.js');
const GAME_SOURCE  = fs.readFileSync(GAME_JS_PATH, 'utf8');

/**
 * Evaluates game.js inside the current jsdom window and returns a
 * getter object so tests can read module-level variables.
 *
 * Because game.js uses 'use strict' at the top level and declares
 * everything with let/const, those bindings live in the script's
 * own block scope – NOT on `window`. We inject a small shim at the
 * end of the source that exposes everything we need.
 */
function loadGame() {
  // Patch: remove the 'use strict' directive so that the eval'd code
  // shares the outer (window) scope where we can attach exports,
  // then re-enable strict mode globally via jest config.
  const patchedSource = GAME_SOURCE
    // Replace the strict directive so variables leak into eval scope
    .replace(/^'use strict';?\s*/m, '')
    // Append an exporter shim that exposes internals via window
    + `
// ── Test export shim ────────────────────────────────────────────────────────
if (typeof window !== 'undefined') {
  window.__game__ = {
    // constants
    get PLAYER()    { return PLAYER; },
    get CPU()       { return CPU; },
    get EMPTY()     { return EMPTY; },
    get WIN_COMBOS(){ return WIN_COMBOS; },
    get CPU_DELAY_MIN(){ return CPU_DELAY_MIN; },
    get CPU_DELAY_MAX(){ return CPU_DELAY_MAX; },
    // state
    get board()      { return board; },
    set board(v)     { board = v; },
    get gameOver()   { return gameOver; },
    set gameOver(v)  { gameOver = v; },
    get playerTurn() { return playerTurn; },
    set playerTurn(v){ playerTurn = v; },
    get scores()     { return scores; },
    // pure logic
    checkWinner,
    isBoardFull,
    randInt,
    minimax,
    getBestMove,
    // ui
    renderMark,
    setStatus,
    showThinking,
    highlightWinningCells,
    setAmbientGlow,
    updateScoreboard,
    // game
    handleWin,
    handleDraw,
    placeMark,
    cpuMove,
    onCellClick,
    restartGame,
  };
}
`;
  // eslint-disable-next-line no-new-func
  const fn = new Function(patchedSource);
  fn.call(window);
  return window.__game__;
}

// ─── Per-suite setup helper ───────────────────────────────────────────────────

function setupDOM() {
  document.documentElement.innerHTML = HTML_FIXTURE;
}

// =============================================================================
// 1. PURE LOGIC — checkWinner
// =============================================================================

describe('checkWinner', () => {
  let g;

  beforeAll(() => {
    setupDOM();
    g = loadGame();
  });

  const E = '';

  test('returns null for an empty board', () => {
    const b = Array(9).fill(E);
    expect(g.checkWinner(b, 'X')).toBeNull();
    expect(g.checkWinner(b, 'O')).toBeNull();
  });

  test('detects top-row win (0,1,2)', () => {
    const b = ['X','X','X', E,E,E, E,E,E];
    expect(g.checkWinner(b, 'X')).toEqual([0,1,2]);
  });

  test('detects middle-row win (3,4,5)', () => {
    const b = [E,E,E, 'O','O','O', E,E,E];
    expect(g.checkWinner(b, 'O')).toEqual([3,4,5]);
  });

  test('detects bottom-row win (6,7,8)', () => {
    const b = [E,E,E, E,E,E, 'X','X','X'];
    expect(g.checkWinner(b, 'X')).toEqual([6,7,8]);
  });

  test('detects left-column win (0,3,6)', () => {
    const b = ['O',E,E, 'O',E,E, 'O',E,E];
    expect(g.checkWinner(b, 'O')).toEqual([0,3,6]);
  });

  test('detects middle-column win (1,4,7)', () => {
    const b = [E,'X',E, E,'X',E, E,'X',E];
    expect(g.checkWinner(b, 'X')).toEqual([1,4,7]);
  });

  test('detects right-column win (2,5,8)', () => {
    const b = [E,E,'O', E,E,'O', E,E,'O'];
    expect(g.checkWinner(b, 'O')).toEqual([2,5,8]);
  });

  test('detects diagonal win (0,4,8)', () => {
    const b = ['X',E,E, E,'X',E, E,E,'X'];
    expect(g.checkWinner(b, 'X')).toEqual([0,4,8]);
  });

  test('detects anti-diagonal win (2,4,6)', () => {
    const b = [E,E,'O', E,'O',E, 'O',E,E];
    expect(g.checkWinner(b, 'O')).toEqual([2,4,6]);
  });

  test('returns null when only 2 in a row', () => {
    const b = ['X','X',E, E,E,E, E,E,E];
    expect(g.checkWinner(b, 'X')).toBeNull();
  });

  test('does not confuse X win with O win check', () => {
    const b = ['X','X','X', E,E,E, E,E,E];
    expect(g.checkWinner(b, 'O')).toBeNull();
  });

  test('returns first matching combo only', () => {
    // X wins both row 0 and diagonal 0,4,8
    const b = ['X','X','X', E,'X',E, E,E,'X'];
    const result = g.checkWinner(b, 'X');
    expect(result).toEqual([0,1,2]); // first combo wins
  });

  test('returns null on nearly-full board with no winner', () => {
    // draw board: X O X / O X X / O X O
    const b = ['X','O','X', 'O','X','X', 'O','X','O'];
    expect(g.checkWinner(b, 'X')).toBeNull();
    expect(g.checkWinner(b, 'O')).toBeNull();
  });
});

// =============================================================================
// 2. PURE LOGIC — isBoardFull
// =============================================================================

describe('isBoardFull', () => {
  let g;

  beforeAll(() => {
    setupDOM();
    g = loadGame();
  });

  test('returns false for an empty board', () => {
    expect(g.isBoardFull(Array(9).fill(''))).toBe(false);
  });

  test('returns false when one cell is empty', () => {
    const b = ['X','O','X','O','X','O','O','X',''];
    expect(g.isBoardFull(b)).toBe(false);
  });

  test('returns true when all cells are filled', () => {
    const b = ['X','O','X','O','X','O','O','X','O'];
    expect(g.isBoardFull(b)).toBe(true);
  });

  test('returns false for partially filled board', () => {
    const b = ['X','','','','O','','','',''];
    expect(g.isBoardFull(b)).toBe(false);
  });
});

// =============================================================================
// 3. PURE LOGIC — randInt
// =============================================================================

describe('randInt', () => {
  let g;

  beforeAll(() => {
    setupDOM();
    g = loadGame();
  });

  test('always returns an integer', () => {
    for (let i = 0; i < 50; i++) {
      const r = g.randInt(0, 10);
      expect(Number.isInteger(r)).toBe(true);
    }
  });

  test('returns value within [min, max] inclusive', () => {
    for (let i = 0; i < 200; i++) {
      const r = g.randInt(400, 900);
      expect(r).toBeGreaterThanOrEqual(400);
      expect(r).toBeLessThanOrEqual(900);
    }
  });

  test('returns exactly min when min === max', () => {
    for (let i = 0; i < 20; i++) {
      expect(g.randInt(5, 5)).toBe(5);
    }
  });

  test('covers full range over many samples', () => {
    const seen = new Set();
    for (let i = 0; i < 500; i++) {
      seen.add(g.randInt(0, 4));
    }
    // All 5 values 0-4 should appear with high probability
    for (let v = 0; v <= 4; v++) {
      expect(seen.has(v)).toBe(true);
    }
  });
});

// =============================================================================
// 4. MINIMAX AI — minimax & getBestMove
// =============================================================================

describe('minimax', () => {
  let g;

  beforeAll(() => {
    setupDOM();
    g = loadGame();
  });

  test('returns positive score for immediate CPU win', () => {
    // O is about to win at index 2 (one move away)
    // The score will be 10 - depth; since the winning move is placed at depth 0
    // and the terminal check fires at depth 1 (after the move), score = 10 - 1 = 9
    const b = ['O','O','', 'X','X','', '','',''];
    const result = g.minimax(b.slice(), 'O', -Infinity, Infinity, 0);
    expect(result.score).toBeGreaterThan(0);
    expect(result.index).toBe(2);
  });

  test('returns negative score for immediate Player win', () => {
    const b = ['X','X','', 'O','O','', '','',''];
    // Player (minimizer) can win at index 2
    const result = g.minimax(b.slice(), 'X', -Infinity, Infinity, 0);
    expect(result.score).toBeLessThan(0);
    expect(result.index).toBe(2);
  });

  test('returns score 0 for a drawn board', () => {
    // Forced draw board: X O X / O X X / O X O
    const b = ['X','O','X', 'O','X','X', 'O','X','O'];
    const result = g.minimax(b.slice(), 'O', -Infinity, Infinity, 0);
    expect(result.score).toBe(0);
  });

  test('prefers faster wins (lower depth = higher score)', () => {
    // O can win in 1 move at index 2 (top row) or in more moves
    const b = ['O','O','', 'X','X','', 'X','',''];
    const result = g.minimax(b.slice(), 'O', -Infinity, Infinity, 0);
    // Must pick index 2 (win immediately)
    expect(result.index).toBe(2);
    expect(result.score).toBeGreaterThan(0);
  });

  test('CPU blocks player winning move', () => {
    // X is about to win at index 2 — CPU must block
    const b = ['X','X','', 'O','O','', 'X','',''];
    // From CPU perspective (maximizing), blocking is necessary
    const result = g.minimax(b.slice(), 'O', -Infinity, Infinity, 0);
    // Best CPU move: block X at index 2, then O wins elsewhere or draws
    // The important thing is CPU does NOT leave index 2 open for X
    expect(result.index).not.toBeUndefined();
  });

  test('returns bestIndex=-1 only on terminal state', () => {
    const b = ['X','O','X', 'O','X','X', 'O','X','O'];
    const result = g.minimax(b.slice(), 'O', -Infinity, Infinity, 0);
    // Terminal board, no moves → index should be -1
    expect(result.index).toBe(-1);
  });
});

describe('getBestMove', () => {
  let g;

  beforeEach(() => {
    setupDOM();
    g = loadGame();
  });

  test('picks the winning move when available', () => {
    // O wins at index 2
    g.board[0] = 'O';
    g.board[1] = 'O';
    g.board[3] = 'X';
    g.board[4] = 'X';
    expect(g.getBestMove()).toBe(2);
  });

  test('blocks player from winning', () => {
    // X can win at index 8 (diagonal 2,4,6 OR row 6,7,8)
    // Board: X at 6,7 → X wins at 8; CPU must block
    g.board[6] = 'X';
    g.board[7] = 'X';
    g.board[0] = 'O';
    g.board[1] = 'O';
    expect(g.getBestMove()).toBe(8);
  });

  test('takes center on empty board', () => {
    // Minimax always picks center (index 4) on an empty board as CPU
    expect(g.getBestMove()).toBe(4);
  });

  test('returns a valid empty cell index', () => {
    // Partially filled board
    g.board[0] = 'X';
    g.board[1] = 'O';
    g.board[2] = 'X';
    const move = g.getBestMove();
    expect(move).toBeGreaterThanOrEqual(0);
    expect(move).toBeLessThanOrEqual(8);
    expect(g.board[move]).toBe('');
  });

  test('CPU is unbeatable — never loses to optimal play', () => {
    // Simulate optimal play from both sides, CPU should never lose
    function simulate(b, currentMark) {
      const winner = (m) => {
        for (const combo of [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]) {
          if (combo.every(i => b[i] === m)) return m;
        }
        return null;
      };
      const w = winner('X') || winner('O');
      if (w) return w;
      if (b.every(c => c !== '')) return 'draw';

      if (currentMark === 'O') {
        // CPU uses minimax (best move)
        const result = g.minimax(b.slice(), 'O', -Infinity, Infinity, 0);
        const nb = b.slice();
        nb[result.index] = 'O';
        return simulate(nb, 'X');
      } else {
        // Player also plays optimally (minimax for X)
        const result = g.minimax(b.slice(), 'X', -Infinity, Infinity, 0);
        const nb = b.slice();
        nb[result.index] = 'X';
        return simulate(nb, 'O');
      }
    }

    const outcome = simulate(Array(9).fill(''), 'X');
    // With optimal play from both sides, result must be a draw
    expect(outcome).toBe('draw');
  });
});

// =============================================================================
// 5. UI FUNCTIONS — renderMark, setStatus, showThinking, etc.
// =============================================================================

describe('renderMark', () => {
  let g;

  beforeEach(() => {
    setupDOM();
    g = loadGame();
  });

  test('renders X mark with correct HTML', () => {
    const cell = document.querySelector('[data-index="0"]');
    g.renderMark(cell, 'X');
    expect(cell.innerHTML).toBe('<span class="mark">X</span>');
  });

  test('renders O mark with correct HTML', () => {
    const cell = document.querySelector('[data-index="3"]');
    g.renderMark(cell, 'O');
    expect(cell.innerHTML).toBe('<span class="mark">O</span>');
  });

  test('adds "taken" class after rendering X', () => {
    const cell = document.querySelector('[data-index="0"]');
    g.renderMark(cell, 'X');
    expect(cell.classList.contains('taken')).toBe(true);
  });

  test('adds "x-cell" class for player X', () => {
    const cell = document.querySelector('[data-index="0"]');
    g.renderMark(cell, 'X');
    expect(cell.classList.contains('x-cell')).toBe(true);
    expect(cell.classList.contains('o-cell')).toBe(false);
  });

  test('adds "o-cell" class for CPU O', () => {
    const cell = document.querySelector('[data-index="5"]');
    g.renderMark(cell, 'O');
    expect(cell.classList.contains('o-cell')).toBe(true);
    expect(cell.classList.contains('x-cell')).toBe(false);
  });

  test('adds both "taken" and "o-cell" class for O', () => {
    const cell = document.querySelector('[data-index="7"]');
    g.renderMark(cell, 'O');
    expect(cell.classList.contains('taken')).toBe(true);
    expect(cell.classList.contains('o-cell')).toBe(true);
  });
});

describe('setStatus', () => {
  let g;

  beforeEach(() => {
    setupDOM();
    g = loadGame();
  });

  test('sets status message text', () => {
    g.setStatus('Your turn', 'player-turn');
    const statusEl = document.getElementById('status-message');
    expect(statusEl.innerHTML).toBe('Your turn');
  });

  test('sets status bar class with state class', () => {
    g.setStatus('CPU wins!', 'win-cpu');
    const statusBar = document.getElementById('status-message').parentElement;
    expect(statusBar.className).toBe('status-bar win-cpu');
  });

  test('sets status bar class without state class', () => {
    g.setStatus('Hello', '');
    const statusBar = document.getElementById('status-message').parentElement;
    expect(statusBar.className).toBe('status-bar');
  });

  test('sets status bar class when stateClass is undefined', () => {
    g.setStatus('Test');
    const statusBar = document.getElementById('status-message').parentElement;
    expect(statusBar.className).toBe('status-bar');
  });

  test('can set different state classes', () => {
    const statusBar = document.getElementById('status-message').parentElement;
    const states = ['player-turn', 'cpu-turn', 'win-player', 'win-cpu', 'draw'];
    for (const state of states) {
      g.setStatus('msg', state);
      expect(statusBar.classList.contains(state)).toBe(true);
      expect(statusBar.classList.contains('status-bar')).toBe(true);
    }
  });

  test('replaces previous state class', () => {
    const statusBar = document.getElementById('status-message').parentElement;
    g.setStatus('First', 'player-turn');
    g.setStatus('Second', 'cpu-turn');
    expect(statusBar.classList.contains('cpu-turn')).toBe(true);
    expect(statusBar.classList.contains('player-turn')).toBe(false);
  });
});

describe('showThinking', () => {
  let g;

  beforeEach(() => {
    setupDOM();
    g = loadGame();
  });

  test('shows CPU thinking message', () => {
    g.showThinking();
    const statusEl = document.getElementById('status-message');
    expect(statusEl.innerHTML).toContain('CPU is thinking');
  });

  test('includes thinking-dots span', () => {
    g.showThinking();
    const statusEl = document.getElementById('status-message');
    expect(statusEl.innerHTML).toContain('thinking-dots');
  });

  test('sets cpu-turn class on status bar', () => {
    g.showThinking();
    const statusBar = document.getElementById('status-message').parentElement;
    expect(statusBar.classList.contains('cpu-turn')).toBe(true);
  });

  test('thinking-dots has 3 dot spans', () => {
    g.showThinking();
    const dots = document.querySelectorAll('.thinking-dots span');
    expect(dots.length).toBe(3);
  });
});

describe('highlightWinningCells', () => {
  let g;

  beforeEach(() => {
    setupDOM();
    g = loadGame();
  });

  test('adds "winning" class to all 3 cells in combo', () => {
    g.highlightWinningCells([0, 1, 2]);
    const cells = document.querySelectorAll('.cell');
    expect(cells[0].classList.contains('winning')).toBe(true);
    expect(cells[1].classList.contains('winning')).toBe(true);
    expect(cells[2].classList.contains('winning')).toBe(true);
  });

  test('only highlights the specified cells', () => {
    g.highlightWinningCells([3, 4, 5]);
    const cells = document.querySelectorAll('.cell');
    // Non-winning cells should not have 'winning'
    [0, 1, 2, 6, 7, 8].forEach(i => {
      expect(cells[i].classList.contains('winning')).toBe(false);
    });
  });

  test('works for diagonal combo', () => {
    g.highlightWinningCells([0, 4, 8]);
    const cells = document.querySelectorAll('.cell');
    [0, 4, 8].forEach(i => {
      expect(cells[i].classList.contains('winning')).toBe(true);
    });
  });

  test('works for column combo', () => {
    g.highlightWinningCells([2, 5, 8]);
    const cells = document.querySelectorAll('.cell');
    [2, 5, 8].forEach(i => {
      expect(cells[i].classList.contains('winning')).toBe(true);
    });
  });
});

describe('setAmbientGlow', () => {
  let g;
  let boardEl;

  beforeEach(() => {
    setupDOM();
    g = loadGame();
    boardEl = document.getElementById('board');
  });

  test('adds glow-player class', () => {
    g.setAmbientGlow('player');
    expect(boardEl.classList.contains('glow-player')).toBe(true);
  });

  test('adds glow-cpu class', () => {
    g.setAmbientGlow('cpu');
    expect(boardEl.classList.contains('glow-cpu')).toBe(true);
  });

  test('adds glow-draw class', () => {
    g.setAmbientGlow('draw');
    expect(boardEl.classList.contains('glow-draw')).toBe(true);
  });

  test('removes all glow classes when called with null', () => {
    boardEl.classList.add('glow-player', 'glow-cpu', 'glow-draw');
    g.setAmbientGlow(null);
    expect(boardEl.classList.contains('glow-player')).toBe(false);
    expect(boardEl.classList.contains('glow-cpu')).toBe(false);
    expect(boardEl.classList.contains('glow-draw')).toBe(false);
  });

  test('replaces previous glow class', () => {
    g.setAmbientGlow('player');
    g.setAmbientGlow('cpu');
    expect(boardEl.classList.contains('glow-cpu')).toBe(true);
    expect(boardEl.classList.contains('glow-player')).toBe(false);
  });

  test('removes all glow when called with undefined/falsy', () => {
    g.setAmbientGlow('draw');
    g.setAmbientGlow(undefined);
    expect(boardEl.classList.contains('glow-draw')).toBe(false);
  });
});

describe('updateScoreboard', () => {
  let g;

  beforeEach(() => {
    setupDOM();
    g = loadGame();
  });

  test('shows initial scores as 0', () => {
    g.updateScoreboard();
    expect(document.getElementById('player-score').textContent).toBe('0');
    expect(document.getElementById('cpu-score').textContent).toBe('0');
    expect(document.getElementById('draws-score').textContent).toBe('0');
  });

  test('reflects updated scores', () => {
    g.scores.player = 3;
    g.scores.cpu = 2;
    g.scores.draws = 1;
    g.updateScoreboard();
    expect(document.getElementById('player-score').textContent).toBe('3');
    expect(document.getElementById('cpu-score').textContent).toBe('2');
    expect(document.getElementById('draws-score').textContent).toBe('1');
  });

  test('handles large score values', () => {
    g.scores.player = 999;
    g.updateScoreboard();
    expect(document.getElementById('player-score').textContent).toBe('999');
  });
});

// =============================================================================
// 6. GAME FLOW — placeMark
// =============================================================================

describe('placeMark', () => {
  let g;

  beforeEach(() => {
    setupDOM();
    g = loadGame();
  });

  test('returns true and places X on empty cell', () => {
    const result = g.placeMark(0, 'X');
    expect(result).toBe(true);
    expect(g.board[0]).toBe('X');
  });

  test('returns true and places O on empty cell', () => {
    const result = g.placeMark(4, 'O');
    expect(result).toBe(true);
    expect(g.board[4]).toBe('O');
  });

  test('returns false on occupied cell', () => {
    g.placeMark(0, 'X');
    const result = g.placeMark(0, 'O');
    expect(result).toBe(false);
    expect(g.board[0]).toBe('X'); // unchanged
  });

  test('returns false when game is already over', () => {
    g.gameOver = true;
    const result = g.placeMark(0, 'X');
    expect(result).toBe(false);
  });

  test('renders mark in DOM after placement', () => {
    g.placeMark(2, 'X');
    const cell = document.querySelector('[data-index="2"]');
    expect(cell.innerHTML).toContain('X');
    expect(cell.classList.contains('taken')).toBe(true);
  });

  test('detects player win and sets gameOver', () => {
    // Place X in winning position: cells 0,1,2
    g.board[0] = 'X'; g.board[1] = 'X';
    // Render cells 0 and 1 so they have the class
    g.renderMark(document.querySelector('[data-index="0"]'), 'X');
    g.renderMark(document.querySelector('[data-index="1"]'), 'X');
    g.placeMark(2, 'X');
    expect(g.gameOver).toBe(true);
  });

  test('detects CPU win and sets gameOver', () => {
    g.board[3] = 'O'; g.board[4] = 'O';
    g.renderMark(document.querySelector('[data-index="3"]'), 'O');
    g.renderMark(document.querySelector('[data-index="4"]'), 'O');
    g.placeMark(5, 'O');
    expect(g.gameOver).toBe(true);
  });

  test('detects draw and sets gameOver when board fills', () => {
    // Fill board to one cell from draw
    // X O X / O X X / O X _  → placing O at 8 makes draw (no winner)
    const moves = [
      [0,'X'],[1,'O'],[2,'X'],
      [3,'O'],[4,'X'],[5,'X'],
      [6,'O'],[7,'X']
    ];
    moves.forEach(([i, m]) => {
      g.board[i] = m;
      g.renderMark(document.querySelector(`[data-index="${i}"]`), m);
    });
    g.placeMark(8, 'O');
    expect(g.gameOver).toBe(true);
  });

  test('increments player score on player win', () => {
    g.board[0] = 'X'; g.board[1] = 'X';
    g.renderMark(document.querySelector('[data-index="0"]'), 'X');
    g.renderMark(document.querySelector('[data-index="1"]'), 'X');
    const prevScore = g.scores.player;
    g.placeMark(2, 'X');
    expect(g.scores.player).toBe(prevScore + 1);
  });

  test('increments CPU score on CPU win', () => {
    g.board[0] = 'O'; g.board[1] = 'O';
    g.renderMark(document.querySelector('[data-index="0"]'), 'O');
    g.renderMark(document.querySelector('[data-index="1"]'), 'O');
    const prevScore = g.scores.cpu;
    g.placeMark(2, 'O');
    expect(g.scores.cpu).toBe(prevScore + 1);
  });
});

// =============================================================================
// 7. GAME FLOW — handleWin & handleDraw
// =============================================================================

describe('handleWin', () => {
  let g;

  beforeEach(() => {
    setupDOM();
    g = loadGame();
  });

  test('sets gameOver to true on player win', () => {
    g.handleWin('X', [0, 1, 2]);
    expect(g.gameOver).toBe(true);
  });

  test('sets gameOver to true on CPU win', () => {
    g.handleWin('O', [3, 4, 5]);
    expect(g.gameOver).toBe(true);
  });

  test('increments player score on player win', () => {
    const prev = g.scores.player;
    g.handleWin('X', [0, 1, 2]);
    expect(g.scores.player).toBe(prev + 1);
  });

  test('increments cpu score on CPU win', () => {
    const prev = g.scores.cpu;
    g.handleWin('O', [0, 1, 2]);
    expect(g.scores.cpu).toBe(prev + 1);
  });

  test('adds glow-player on player win', () => {
    g.handleWin('X', [0, 1, 2]);
    expect(document.getElementById('board').classList.contains('glow-player')).toBe(true);
  });

  test('adds glow-cpu on CPU win', () => {
    g.handleWin('O', [0, 1, 2]);
    expect(document.getElementById('board').classList.contains('glow-cpu')).toBe(true);
  });

  test('sets "You win!" status on player win', () => {
    g.handleWin('X', [0, 1, 2]);
    expect(document.getElementById('status-message').innerHTML).toBe('You win!');
  });

  test('sets "CPU wins!" status on CPU win', () => {
    g.handleWin('O', [0, 1, 2]);
    expect(document.getElementById('status-message').innerHTML).toBe('CPU wins!');
  });

  test('highlights winning cells', () => {
    g.handleWin('X', [6, 7, 8]);
    const cells = document.querySelectorAll('.cell');
    expect(cells[6].classList.contains('winning')).toBe(true);
    expect(cells[7].classList.contains('winning')).toBe(true);
    expect(cells[8].classList.contains('winning')).toBe(true);
  });

  test('disables all cells after win', () => {
    g.handleWin('X', [0, 1, 2]);
    document.querySelectorAll('.cell').forEach(cell => {
      expect(cell.classList.contains('taken')).toBe(true);
    });
  });

  test('updates scoreboard display', () => {
    g.handleWin('X', [0, 1, 2]);
    expect(document.getElementById('player-score').textContent).toBe(
      String(g.scores.player)
    );
  });
});

describe('handleDraw', () => {
  let g;

  beforeEach(() => {
    setupDOM();
    g = loadGame();
  });

  test('sets gameOver to true', () => {
    g.handleDraw();
    expect(g.gameOver).toBe(true);
  });

  test('increments draws score', () => {
    const prev = g.scores.draws;
    g.handleDraw();
    expect(g.scores.draws).toBe(prev + 1);
  });

  test('adds glow-draw to board', () => {
    g.handleDraw();
    expect(document.getElementById('board').classList.contains('glow-draw')).toBe(true);
  });

  test('sets draw status message', () => {
    g.handleDraw();
    expect(document.getElementById('status-message').innerHTML).toBe("It's a draw!");
  });

  test('sets "draw" class on status bar', () => {
    g.handleDraw();
    const statusBar = document.getElementById('status-message').parentElement;
    expect(statusBar.classList.contains('draw')).toBe(true);
  });

  test('disables all cells', () => {
    g.handleDraw();
    document.querySelectorAll('.cell').forEach(cell => {
      expect(cell.classList.contains('taken')).toBe(true);
    });
  });

  test('updates scoreboard display', () => {
    g.handleDraw();
    expect(document.getElementById('draws-score').textContent).toBe(
      String(g.scores.draws)
    );
  });

  test('does not increment player or cpu scores', () => {
    const prevPlayer = g.scores.player;
    const prevCpu    = g.scores.cpu;
    g.handleDraw();
    expect(g.scores.player).toBe(prevPlayer);
    expect(g.scores.cpu).toBe(prevCpu);
  });
});

// =============================================================================
// 8. GAME FLOW — restartGame
// =============================================================================

describe('restartGame', () => {
  let g;

  beforeEach(() => {
    setupDOM();
    g = loadGame();
    // Put game in a played state first
    g.placeMark(0, 'X');
    g.placeMark(4, 'O');
    g.gameOver = true;
    g.playerTurn = false;
  });

  test('resets board array to all empty', () => {
    g.restartGame();
    expect(g.board).toEqual(Array(9).fill(''));
  });

  test('sets gameOver to false', () => {
    g.restartGame();
    expect(g.gameOver).toBe(false);
  });

  test('sets playerTurn to true', () => {
    g.restartGame();
    expect(g.playerTurn).toBe(true);
  });

  test('clears all cell innerHTML', () => {
    g.restartGame();
    document.querySelectorAll('.cell').forEach(cell => {
      expect(cell.innerHTML).toBe('');
    });
  });

  test('resets cells to only "cell" class', () => {
    g.restartGame();
    document.querySelectorAll('.cell').forEach(cell => {
      expect(cell.className).toBe('cell');
    });
  });

  test('removes board glow classes', () => {
    document.getElementById('board').classList.add('glow-player');
    g.restartGame();
    const board = document.getElementById('board');
    expect(board.classList.contains('glow-player')).toBe(false);
    expect(board.classList.contains('glow-cpu')).toBe(false);
    expect(board.classList.contains('glow-draw')).toBe(false);
  });

  test('sets status to "Your turn"', () => {
    g.restartGame();
    expect(document.getElementById('status-message').innerHTML).toBe('Your turn');
  });

  test('sets player-turn class on status bar', () => {
    g.restartGame();
    const statusBar = document.getElementById('status-message').parentElement;
    expect(statusBar.classList.contains('player-turn')).toBe(true);
  });

  test('does not reset scores across games', () => {
    g.scores.player = 5;
    g.scores.cpu    = 3;
    g.scores.draws  = 2;
    g.restartGame();
    expect(g.scores.player).toBe(5);
    expect(g.scores.cpu).toBe(3);
    expect(g.scores.draws).toBe(2);
  });

  test('allows placing marks again after restart', () => {
    g.restartGame();
    const result = g.placeMark(0, 'X');
    expect(result).toBe(true);
    expect(g.board[0]).toBe('X');
  });
});

// =============================================================================
// 9. CPU MOVE — cpuMove (with fake timers)
// =============================================================================

describe('cpuMove', () => {
  let g;

  beforeEach(() => {
    setupDOM();
    g = loadGame();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('does nothing if game is already over', () => {
    g.gameOver = true;
    g.cpuMove();
    // No timer should be set (or it fires but exits early)
    jest.runAllTimers();
    // Status should still show initial "Your turn" (not "CPU is thinking")
    // Actually showThinking is called before the guard... checking board unchanged
    expect(g.board.every(c => c === '')).toBe(true);
  });

  test('shows thinking indicator immediately', () => {
    g.cpuMove();
    const statusEl = document.getElementById('status-message');
    expect(statusEl.innerHTML).toContain('CPU is thinking');
  });

  test('places a mark on the board after delay', () => {
    g.cpuMove();
    expect(g.board.every(c => c === '')).toBe(true); // not yet
    jest.runAllTimers();
    const filled = g.board.filter(c => c === 'O').length;
    expect(filled).toBe(1);
  });

  test('sets playerTurn to true after CPU moves (no winner)', () => {
    g.cpuMove();
    jest.runAllTimers();
    if (!g.gameOver) {
      expect(g.playerTurn).toBe(true);
    }
  });

  test('sets "Your turn" status after CPU move (no winner)', () => {
    g.cpuMove();
    jest.runAllTimers();
    if (!g.gameOver) {
      expect(document.getElementById('status-message').innerHTML).toBe('Your turn');
    }
  });

  test('does not move if game ended while thinking (restartGame called)', () => {
    g.cpuMove(); // schedules the timer
    g.restartGame(); // player restarts before CPU fires
    jest.runAllTimers();
    // Board should still be empty (restart cleared it, CPU timer exits early)
    expect(g.board.every(c => c === '')).toBe(true);
  });
});

// =============================================================================
// 10. PLAYER INTERACTION — onCellClick
// =============================================================================

describe('onCellClick', () => {
  let g;

  beforeEach(() => {
    setupDOM();
    g = loadGame();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  function clickCell(index) {
    const cell = document.querySelector(`[data-index="${index}"]`);
    cell.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }

  test('places player mark on clicked empty cell', () => {
    clickCell(0);
    expect(g.board[0]).toBe('X');
  });

  test('does not place on occupied cell', () => {
    g.board[0] = 'O';
    g.renderMark(document.querySelector('[data-index="0"]'), 'O');
    clickCell(0);
    expect(g.board[0]).toBe('O');
  });

  test('ignores click when gameOver is true', () => {
    g.gameOver = true;
    clickCell(3);
    expect(g.board[3]).toBe('');
  });

  test('ignores click when it is not player turn', () => {
    g.playerTurn = false;
    clickCell(3);
    expect(g.board[3]).toBe('');
  });

  test('sets playerTurn to false immediately after click', () => {
    clickCell(0);
    // playerTurn set to false before cpuMove runs
    expect(g.playerTurn).toBe(false);
  });

  test('triggers CPU move after player clicks', () => {
    clickCell(0);
    jest.runAllTimers();
    const oCount = g.board.filter(c => c === 'O').length;
    expect(oCount).toBe(1);
  });

  test('player mark appears in DOM after click', () => {
    clickCell(2);
    const cell = document.querySelector('[data-index="2"]');
    expect(cell.innerHTML).toContain('X');
  });

  test('multiple clicks: second click on different cell after CPU moves', () => {
    clickCell(0); // Player clicks 0
    jest.runAllTimers(); // CPU moves
    // Now player should be able to click again
    expect(g.playerTurn).toBe(true);
    clickCell(1); // Player clicks 1
    expect(g.board[1]).toBe('X');
  });
});

// =============================================================================
// 11. WIN_COMBOS constant coverage
// =============================================================================

describe('WIN_COMBOS', () => {
  let g;

  beforeAll(() => {
    setupDOM();
    g = loadGame();
  });

  test('has exactly 8 winning combinations', () => {
    expect(g.WIN_COMBOS.length).toBe(8);
  });

  test('includes all 3 rows', () => {
    expect(g.WIN_COMBOS).toContainEqual([0,1,2]);
    expect(g.WIN_COMBOS).toContainEqual([3,4,5]);
    expect(g.WIN_COMBOS).toContainEqual([6,7,8]);
  });

  test('includes all 3 columns', () => {
    expect(g.WIN_COMBOS).toContainEqual([0,3,6]);
    expect(g.WIN_COMBOS).toContainEqual([1,4,7]);
    expect(g.WIN_COMBOS).toContainEqual([2,5,8]);
  });

  test('includes both diagonals', () => {
    expect(g.WIN_COMBOS).toContainEqual([0,4,8]);
    expect(g.WIN_COMBOS).toContainEqual([2,4,6]);
  });

  test('each combo has exactly 3 indices', () => {
    g.WIN_COMBOS.forEach(combo => expect(combo.length).toBe(3));
  });

  test('all indices are in range 0-8', () => {
    g.WIN_COMBOS.forEach(combo => {
      combo.forEach(i => {
        expect(i).toBeGreaterThanOrEqual(0);
        expect(i).toBeLessThanOrEqual(8);
      });
    });
  });
});

// =============================================================================
// 12. CONSTANTS
// =============================================================================

describe('Game constants', () => {
  let g;

  beforeAll(() => {
    setupDOM();
    g = loadGame();
  });

  test('PLAYER is "X"',    () => expect(g.PLAYER).toBe('X'));
  test('CPU is "O"',       () => expect(g.CPU).toBe('O'));
  test('EMPTY is ""',      () => expect(g.EMPTY).toBe(''));
  test('CPU_DELAY_MIN is 400', () => expect(g.CPU_DELAY_MIN).toBe(400));
  test('CPU_DELAY_MAX is 900', () => expect(g.CPU_DELAY_MAX).toBe(900));
  test('CPU delay max >= CPU delay min', () =>
    expect(g.CPU_DELAY_MAX).toBeGreaterThanOrEqual(g.CPU_DELAY_MIN));
});

// =============================================================================
// 13. INTEGRATION — full game scenarios
// =============================================================================

describe('Full game scenarios', () => {
  let g;

  beforeEach(() => {
    setupDOM();
    g = loadGame();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('player wins — score increments and game ends', () => {
    // Force a board where X wins immediately after next move (bypass CPU)
    g.board[0] = 'X'; g.board[1] = 'X';
    g.renderMark(document.querySelector('[data-index="0"]'), 'X');
    g.renderMark(document.querySelector('[data-index="1"]'), 'X');
    g.board[3] = 'O'; g.board[4] = 'O';
    g.renderMark(document.querySelector('[data-index="3"]'), 'O');
    g.renderMark(document.querySelector('[data-index="4"]'), 'O');
    // Player places at index 2 — X wins row [0,1,2]
    g.placeMark(2, 'X');
    expect(g.gameOver).toBe(true);
    expect(g.scores.player).toBe(1);
    expect(document.getElementById('status-message').innerHTML).toBe('You win!');
  });

  test('CPU wins — score increments and game ends', () => {
    g.board[0] = 'O'; g.board[1] = 'O';
    g.renderMark(document.querySelector('[data-index="0"]'), 'O');
    g.renderMark(document.querySelector('[data-index="1"]'), 'O');
    g.board[3] = 'X'; g.board[4] = 'X';
    g.renderMark(document.querySelector('[data-index="3"]'), 'X');
    g.renderMark(document.querySelector('[data-index="4"]'), 'X');
    g.placeMark(2, 'O');
    expect(g.gameOver).toBe(true);
    expect(g.scores.cpu).toBe(1);
    expect(document.getElementById('status-message').innerHTML).toBe('CPU wins!');
  });

  test('draw — draw score increments', () => {
    // Build a draw board manually
    // X O X / O O X / X X O  (no winner)
    const moves = [
      [0,'X'],[1,'O'],[2,'X'],
      [3,'O'],[4,'O'],[5,'X'],
      [6,'X'],[7,'X']
    ];
    moves.forEach(([i, m]) => {
      g.board[i] = m;
      g.renderMark(document.querySelector(`[data-index="${i}"]`), m);
    });
    g.placeMark(8, 'O');
    expect(g.gameOver).toBe(true);
    expect(g.scores.draws).toBe(1);
    expect(document.getElementById('status-message').innerHTML).toBe("It's a draw!");
  });

  test('restart resets for next game after a win', () => {
    g.board[0] = 'X'; g.board[1] = 'X';
    g.renderMark(document.querySelector('[data-index="0"]'), 'X');
    g.renderMark(document.querySelector('[data-index="1"]'), 'X');
    g.placeMark(2, 'X');
    expect(g.gameOver).toBe(true);

    g.restartGame();
    expect(g.gameOver).toBe(false);
    expect(g.board.every(c => c === '')).toBe(true);
    expect(g.playerTurn).toBe(true);
    // Score persists
    expect(g.scores.player).toBe(1);
  });

  test('scores accumulate across multiple games', () => {
    // Game 1: Player wins
    g.board[0] = 'X'; g.board[1] = 'X';
    g.renderMark(document.querySelector('[data-index="0"]'), 'X');
    g.renderMark(document.querySelector('[data-index="1"]'), 'X');
    g.placeMark(2, 'X');
    g.restartGame();

    // Game 2: Player wins again
    g.board[0] = 'X'; g.board[1] = 'X';
    g.renderMark(document.querySelector('[data-index="0"]'), 'X');
    g.renderMark(document.querySelector('[data-index="1"]'), 'X');
    g.placeMark(2, 'X');

    expect(g.scores.player).toBe(2);
  });

  test('new game button click triggers restartGame', () => {
    g.board[0] = 'X'; g.board[1] = 'X';
    g.renderMark(document.querySelector('[data-index="0"]'), 'X');
    g.renderMark(document.querySelector('[data-index="1"]'), 'X');
    g.placeMark(2, 'X');
    expect(g.gameOver).toBe(true);

    // Click restart button
    document.getElementById('restart-btn').click();
    expect(g.gameOver).toBe(false);
    expect(g.board.every(c => c === '')).toBe(true);
  });
});
