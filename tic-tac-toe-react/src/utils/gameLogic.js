/**
 * Core game logic utilities for Tic Tac Toe
 */

export const PLAYERS = {
  X: 'X',
  O: 'O',
}

export const WIN_PATTERNS = [
  [0, 1, 2], // top row
  [3, 4, 5], // middle row
  [6, 7, 8], // bottom row
  [0, 3, 6], // left column
  [1, 4, 7], // middle column
  [2, 5, 8], // right column
  [0, 4, 8], // diagonal
  [2, 4, 6], // anti-diagonal
]

/**
 * Check if there's a winner on the given board
 * @param {Array} board - 9-element array representing the board
 * @returns {{ winner: string, pattern: number[] } | null}
 */
export function checkWinner(board) {
  for (const pattern of WIN_PATTERNS) {
    const [a, b, c] = pattern
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], pattern }
    }
  }
  return null
}

/**
 * Check if the board is full (draw condition)
 * @param {Array} board
 * @returns {boolean}
 */
export function isBoardFull(board) {
  return board.every(cell => cell !== null)
}

/**
 * Get all available (empty) moves on the board
 * @param {Array} board
 * @returns {number[]}
 */
export function getAvailableMoves(board) {
  return board.reduce((moves, cell, index) => {
    if (cell === null) moves.push(index)
    return moves
  }, [])
}

/**
 * Create a fresh empty board
 * @returns {Array}
 */
export function createEmptyBoard() {
  return Array(9).fill(null)
}
