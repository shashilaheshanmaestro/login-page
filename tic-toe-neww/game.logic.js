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

/**
 * Returns the winning combination indices if `player` has won on `board`,
 * else null.
 * @param {(string|null)[]} board
 * @param {string} player
 * @returns {number[] | null}
 */
function getWinningCombo(board, player) {
  return (
    WINNING_COMBINATIONS.find((combo) =>
      combo.every((idx) => board[idx] === player)
    ) || null
  );
}

/** Returns true when all 9 cells are filled. */
function isBoardFull(board) {
  return board.every((cell) => cell !== null);
}

module.exports = { WINNING_COMBINATIONS, PLAYER, SYMBOLS, getWinningCombo, isBoardFull };
