/* ── Tic Tac Toe – Ambient Edition ───────────────────────────── */

'use strict';

// ── Constants ───────────────────────────────────────────────────
const PLAYER = 'X';
const CPU    = 'O';
const EMPTY  = '';

const WIN_COMBOS = [
  [0, 1, 2], // top row
  [3, 4, 5], // mid row
  [6, 7, 8], // bot row
  [0, 3, 6], // left col
  [1, 4, 7], // mid col
  [2, 5, 8], // right col
  [0, 4, 8], // diag ↘
  [2, 4, 6], // diag ↙
];

// CPU think delay range (ms) – feels natural, not instant
const CPU_DELAY_MIN = 400;
const CPU_DELAY_MAX = 900;

// ── State ────────────────────────────────────────────────────────
let board       = Array(9).fill(EMPTY); // current board state
let gameOver    = false;
let playerTurn  = true;                 // true = player's turn
let scores      = { player: 0, cpu: 0, draws: 0 };

// ── DOM references ───────────────────────────────────────────────
const cellEls      = [...document.querySelectorAll('.cell')];
const statusEl     = document.getElementById('status-message');
const statusBar    = statusEl.parentElement;
const boardEl      = document.getElementById('board');
const restartBtn   = document.getElementById('restart-btn');
const playerScoreEl = document.getElementById('player-score');
const cpuScoreEl    = document.getElementById('cpu-score');
const drawsScoreEl  = document.getElementById('draws-score');

// ── Helpers ──────────────────────────────────────────────────────

/**
 * Returns the winning combo array if `mark` has won, otherwise null.
 */
function checkWinner(b, mark) {
  for (const combo of WIN_COMBOS) {
    if (combo.every(i => b[i] === mark)) return combo;
  }
  return null;
}

/**
 * True when all cells are filled (used after checking for winner).
 */
function isBoardFull(b) {
  return b.every(cell => cell !== EMPTY);
}

/**
 * Returns a random integer between min and max (inclusive).
 */
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ── Minimax AI ───────────────────────────────────────────────────

/**
 * Minimax with alpha-beta pruning.
 * Returns { score, index } for the best move for `currentMark`.
 */
function minimax(b, currentMark, alpha, beta, depth) {
  const opponentMark = currentMark === CPU ? PLAYER : CPU;

  // Terminal states
  if (checkWinner(b, CPU))    return { score:  10 - depth };
  if (checkWinner(b, PLAYER)) return { score: -10 + depth };
  if (isBoardFull(b))         return { score: 0 };

  let bestScore = currentMark === CPU ? -Infinity : Infinity;
  let bestIndex = -1;

  for (let i = 0; i < 9; i++) {
    if (b[i] !== EMPTY) continue;

    b[i] = currentMark;
    const result = minimax(b, opponentMark, alpha, beta, depth + 1);
    b[i] = EMPTY;

    if (currentMark === CPU) {
      if (result.score > bestScore) {
        bestScore = result.score;
        bestIndex = i;
      }
      alpha = Math.max(alpha, bestScore);
    } else {
      if (result.score < bestScore) {
        bestScore = result.score;
        bestIndex = i;
      }
      beta = Math.min(beta, bestScore);
    }

    if (beta <= alpha) break; // prune
  }

  return { score: bestScore, index: bestIndex };
}

/**
 * Returns the best cell index for the CPU to play.
 */
function getBestMove() {
  const result = minimax(board.slice(), CPU, -Infinity, Infinity, 0);
  return result.index;
}

// ── UI Updates ───────────────────────────────────────────────────

function renderMark(cellEl, mark) {
  cellEl.innerHTML = `<span class="mark">${mark}</span>`;
  cellEl.classList.add('taken', mark === PLAYER ? 'x-cell' : 'o-cell');
}

function setStatus(text, stateClass) {
  statusEl.innerHTML = text;
  statusBar.className = 'status-bar' + (stateClass ? ` ${stateClass}` : '');
}

function showThinking() {
  setStatus(
    `CPU is thinking <span class="thinking-dots"><span></span><span></span><span></span></span>`,
    'cpu-turn'
  );
}

function highlightWinningCells(combo) {
  combo.forEach(i => cellEls[i].classList.add('winning'));
}

function setAmbientGlow(type) {
  boardEl.classList.remove('glow-player', 'glow-cpu', 'glow-draw');
  if (type) boardEl.classList.add(`glow-${type}`);
}

function updateScoreboard() {
  playerScoreEl.textContent = scores.player;
  cpuScoreEl.textContent    = scores.cpu;
  drawsScoreEl.textContent  = scores.draws;
}

// ── Game Logic ───────────────────────────────────────────────────

function handleWin(winner, combo) {
  gameOver = true;
  highlightWinningCells(combo);

  if (winner === PLAYER) {
    scores.player++;
    setAmbientGlow('player');
    setStatus('You win!', 'win-player');
  } else {
    scores.cpu++;
    setAmbientGlow('cpu');
    setStatus('CPU wins!', 'win-cpu');
  }

  updateScoreboard();
  // Disable all cells
  cellEls.forEach(c => c.classList.add('taken'));
}

function handleDraw() {
  gameOver = true;
  scores.draws++;
  setAmbientGlow('draw');
  setStatus("It's a draw!", 'draw');
  updateScoreboard();
  cellEls.forEach(c => c.classList.add('taken'));
}

/**
 * Place a mark at `index` for `mark`. Returns true if placed.
 */
function placeMark(index, mark) {
  if (board[index] !== EMPTY || gameOver) return false;

  board[index] = mark;
  renderMark(cellEls[index], mark);

  const winCombo = checkWinner(board, mark);
  if (winCombo) {
    handleWin(mark, winCombo);
    return true;
  }
  if (isBoardFull(board)) {
    handleDraw();
    return true;
  }
  return true;
}

/**
 * CPU plays its best move after a short human-feeling delay.
 */
function cpuMove() {
  if (gameOver) return;

  showThinking();

  const delay = randInt(CPU_DELAY_MIN, CPU_DELAY_MAX);

  setTimeout(() => {
    if (gameOver) return; // player may have restarted

    const idx = getBestMove();
    placeMark(idx, CPU);

    if (!gameOver) {
      playerTurn = true;
      setStatus('Your turn', 'player-turn');
    }
  }, delay);
}

/**
 * Handle player clicking a cell.
 */
function onCellClick(e) {
  if (!playerTurn || gameOver) return;

  const idx = parseInt(e.currentTarget.dataset.index, 10);
  if (board[idx] !== EMPTY) return;

  playerTurn = false;
  const placed = placeMark(idx, PLAYER);

  if (placed && !gameOver) {
    cpuMove();
  }
}

/**
 * Reset the board for a new game.
 */
function restartGame() {
  board      = Array(9).fill(EMPTY);
  gameOver   = false;
  playerTurn = true;

  cellEls.forEach(cell => {
    cell.innerHTML = '';
    cell.className = 'cell'; // strip all state classes
  });

  setAmbientGlow(null);
  setStatus('Your turn', 'player-turn');
}

// ── Event Listeners ──────────────────────────────────────────────

cellEls.forEach(cell => cell.addEventListener('click', onCellClick));
restartBtn.addEventListener('click', restartGame);

// ── Init ─────────────────────────────────────────────────────────
updateScoreboard();
setStatus('Your turn', 'player-turn');
