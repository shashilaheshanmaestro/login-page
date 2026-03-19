'use strict';

// ─── Constants ───────────────────────────────────────────────────────────────

const WINNING_COMBINATIONS = [
  [0, 1, 2], // top row
  [3, 4, 5], // middle row
  [6, 7, 8], // bottom row
  [0, 3, 6], // left column
  [1, 4, 7], // middle column
  [2, 5, 8], // right column
  [0, 4, 8], // diagonal top-left → bottom-right
  [2, 4, 6], // diagonal top-right → bottom-left
];

const PLAYER = { X: 'X', O: 'O' };
const SYMBOLS = { X: '✕', O: '○' };

// ─── State ───────────────────────────────────────────────────────────────────

let board = Array(9).fill(null);   // null | 'X' | 'O'
let currentPlayer = PLAYER.X;
let gameOver = false;

const scores = { X: 0, O: 0, draw: 0 };

// ─── DOM References ──────────────────────────────────────────────────────────

const cells      = document.querySelectorAll('.cell');
const statusEl   = document.getElementById('status');
const overlay    = document.getElementById('overlay');
const resultIcon = document.getElementById('result-icon');
const resultText = document.getElementById('result-text');
const scoreX     = document.getElementById('score-x');
const scoreO     = document.getElementById('score-o');
const scoreDraw  = document.getElementById('score-draw');

// ─── Game Logic ──────────────────────────────────────────────────────────────

/**
 * Returns the winning combination indices if `player` has won, else null.
 * @param {string} player
 * @returns {number[] | null}
 */
function getWinningCombo(player) {
  return (
    WINNING_COMBINATIONS.find((combo) =>
      combo.every((idx) => board[idx] === player)
    ) || null
  );
}

/** Returns true when all 9 cells are filled. */
function isBoardFull() {
  return board.every((cell) => cell !== null);
}

/** Handles a cell click at the given index. */
function handleCellClick(index) {
  if (gameOver || board[index] !== null) return;

  // Place mark
  board[index] = currentPlayer;
  renderCell(index);

  // Check result
  const winCombo = getWinningCombo(currentPlayer);
  if (winCombo) {
    endGame('win', currentPlayer, winCombo);
    return;
  }

  if (isBoardFull()) {
    endGame('draw', null, []);
    return;
  }

  // Switch turn
  currentPlayer = currentPlayer === PLAYER.X ? PLAYER.O : PLAYER.X;
  updateStatus();
}

/**
 * Renders the symbol for the cell at `index`.
 * @param {number} index
 */
function renderCell(index) {
  const cell = cells[index];
  cell.textContent = SYMBOLS[board[index]];
  cell.classList.add(board[index].toLowerCase(), 'taken', 'animate-in');
}

/**
 * Ends the game, updates scores, and shows the result overlay.
 * @param {'win'|'draw'} outcome
 * @param {string|null} winner
 * @param {number[]} winCombo
 */
function endGame(outcome, winner, winCombo) {
  gameOver = true;

  if (outcome === 'win') {
    // Highlight winning cells
    winCombo.forEach((idx) => cells[idx].classList.add('winning'));

    scores[winner]++;
    updateScoreboard();

    resultIcon.textContent = SYMBOLS[winner];
    resultIcon.style.color = winner === PLAYER.X ? '#e94560' : '#4cc9f0';
    resultText.textContent = `Player ${winner} wins!`;
    statusEl.textContent = `Player ${winner} wins!`;
  } else {
    scores.draw++;
    updateScoreboard();

    resultIcon.textContent = '🤝';
    resultIcon.style.color = '';
    resultText.textContent = "It's a draw!";
    statusEl.textContent = "It's a draw!";
  }

  // Small delay so the winning animation is visible before overlay
  setTimeout(() => {
    overlay.classList.remove('hidden');
  }, 480);
}

/** Updates the status bar to show whose turn it is. */
function updateStatus() {
  statusEl.textContent = `Player ${currentPlayer}'s turn`;
  statusEl.className = 'status ' + (currentPlayer === PLAYER.X ? 'x-turn' : 'o-turn');
}

/** Syncs score display with the scores object. */
function updateScoreboard() {
  scoreX.textContent    = scores.X;
  scoreO.textContent    = scores.O;
  scoreDraw.textContent = scores.draw;
}

/** Resets the board for a new game without clearing scores. */
function resetGame() {
  board = Array(9).fill(null);
  currentPlayer = PLAYER.X;
  gameOver = false;

  cells.forEach((cell) => {
    cell.textContent = '';
    cell.className = 'cell';
  });

  overlay.classList.add('hidden');
  updateStatus();
}

/** Clears scores and resets the board. */
function clearScores() {
  scores.X = 0;
  scores.O = 0;
  scores.draw = 0;
  updateScoreboard();
  resetGame();
}

// ─── Event Listeners ─────────────────────────────────────────────────────────

cells.forEach((cell) => {
  cell.addEventListener('click', () => {
    handleCellClick(Number(cell.dataset.index));
  });
  cell.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCellClick(Number(cell.dataset.index));
    }
  });
});

document.getElementById('btn-reset').addEventListener('click', resetGame);
document.getElementById('btn-clear').addEventListener('click', clearScores);
document.getElementById('btn-play-again').addEventListener('click', resetGame);

// ─── Init ────────────────────────────────────────────────────────────────────

updateStatus();
