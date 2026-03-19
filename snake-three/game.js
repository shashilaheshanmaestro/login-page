'use strict';

// ─── Constants ────────────────────────────────────────────────────────────────

const WIN_COMBOS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
  [0, 4, 8], [2, 4, 6],             // diagonals
];

// ─── State ────────────────────────────────────────────────────────────────────

const state = {
  board: Array(9).fill(null), // null | 'X' | 'O'
  currentPlayer: 'X',
  winner: null,               // null | 'X' | 'O' | 'draw'
  gameOver: false,
  scores: { X: 0, O: 0, draw: 0 },
};

// ─── DOM References ───────────────────────────────────────────────────────────

const cells      = document.querySelectorAll('.cell');
const statusEl   = document.getElementById('status');
const scoreXEl   = document.getElementById('score-x-val');
const scoreOEl   = document.getElementById('score-o-val');
const scoreDrawEl= document.getElementById('score-draw-val');
const scoreCardX = document.getElementById('score-x');
const scoreCardO = document.getElementById('score-o');
const btnRestart = document.getElementById('btn-restart');
const btnReset   = document.getElementById('btn-reset');

// ─── Game Logic ───────────────────────────────────────────────────────────────

/**
 * Check for a winner or draw.
 * @returns {{ winner: string, combo: number[] } | { winner: 'draw' } | null}
 */
function checkWinner() {
  for (const combo of WIN_COMBOS) {
    const [a, b, c] = combo;
    if (
      state.board[a] &&
      state.board[a] === state.board[b] &&
      state.board[a] === state.board[c]
    ) {
      return { winner: state.board[a], combo };
    }
  }
  if (state.board.every(cell => cell !== null)) {
    return { winner: 'draw', combo: [] };
  }
  return null;
}

function switchPlayer() {
  state.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
}

function handleCellClick(index) {
  if (state.gameOver || state.board[index] !== null) return;

  // Place mark
  state.board[index] = state.currentPlayer;
  renderCell(index);

  // Evaluate
  const result = checkWinner();
  if (result) {
    state.winner  = result.winner;
    state.gameOver = true;
    state.scores[result.winner]++;
    updateScoreboard();
    highlightWinningCells(result.combo);
    updateStatus();
    highlightActivePlayer(null);
  } else {
    switchPlayer();
    updateStatus();
    highlightActivePlayer(state.currentPlayer);
  }
}

// ─── UI Rendering ─────────────────────────────────────────────────────────────

function renderCell(index) {
  const cell = cells[index];
  cell.textContent = state.board[index];
  cell.classList.add(state.board[index].toLowerCase(), 'taken', 'pop');
  cell.addEventListener('animationend', () => cell.classList.remove('pop'), { once: true });
}

function updateStatus() {
  if (state.winner === 'draw') {
    statusEl.textContent = "It's a draw!";
    statusEl.className = 'status draw';
  } else if (state.winner) {
    statusEl.textContent = `Player ${state.winner} wins!`;
    statusEl.className = 'status winner';
  } else {
    statusEl.textContent = `Player ${state.currentPlayer}'s turn`;
    statusEl.className = 'status';
  }
}

function highlightWinningCells(combo) {
  combo.forEach(i => cells[i].classList.add('winning'));
}

function highlightActivePlayer(player) {
  scoreCardX.classList.toggle('active', player === 'X');
  scoreCardO.classList.toggle('active', player === 'O');
}

function updateScoreboard() {
  scoreXEl.textContent    = state.scores.X;
  scoreOEl.textContent    = state.scores.O;
  scoreDrawEl.textContent = state.scores.draw;
}

// ─── Game Control ─────────────────────────────────────────────────────────────

/** Reset the board but keep scores. */
function initGame() {
  state.board         = Array(9).fill(null);
  state.currentPlayer = 'X';
  state.winner        = null;
  state.gameOver      = false;

  cells.forEach(cell => {
    cell.textContent = '';
    cell.className   = 'cell';
  });

  updateStatus();
  highlightActivePlayer('X');
}

/** Full reset including scores. */
function resetScores() {
  state.scores = { X: 0, O: 0, draw: 0 };
  updateScoreboard();
  initGame();
}

// ─── Event Listeners ──────────────────────────────────────────────────────────

cells.forEach(cell => {
  cell.addEventListener('click', () => {
    handleCellClick(Number(cell.dataset.index));
  });
});

btnRestart.addEventListener('click', initGame);
btnReset.addEventListener('click', resetScores);

// ─── Boot ─────────────────────────────────────────────────────────────────────

initGame();
