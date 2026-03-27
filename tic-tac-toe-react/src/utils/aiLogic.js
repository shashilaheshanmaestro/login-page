/**
 * AI opponent using the Minimax algorithm with alpha-beta pruning
 */
import { checkWinner, isBoardFull, getAvailableMoves, PLAYERS } from './gameLogic'

const AI_PLAYER = PLAYERS.O
const HUMAN_PLAYER = PLAYERS.X

/**
 * Score the board from AI perspective
 */
function score(board, depth) {
  const result = checkWinner(board)
  if (result) {
    if (result.winner === AI_PLAYER) return 10 - depth
    if (result.winner === HUMAN_PLAYER) return depth - 10
  }
  return 0
}

/**
 * Minimax with alpha-beta pruning
 * @param {Array} board
 * @param {number} depth
 * @param {boolean} isMaximizing
 * @param {number} alpha
 * @param {number} beta
 * @returns {number}
 */
function minimax(board, depth, isMaximizing, alpha, beta) {
  const terminalScore = score(board, depth)
  if (terminalScore !== 0) return terminalScore
  if (isBoardFull(board)) return 0

  const moves = getAvailableMoves(board)

  if (isMaximizing) {
    let best = -Infinity
    for (const move of moves) {
      board[move] = AI_PLAYER
      best = Math.max(best, minimax(board, depth + 1, false, alpha, beta))
      board[move] = null
      alpha = Math.max(alpha, best)
      if (beta <= alpha) break
    }
    return best
  } else {
    let best = Infinity
    for (const move of moves) {
      board[move] = HUMAN_PLAYER
      best = Math.min(best, minimax(board, depth + 1, true, alpha, beta))
      board[move] = null
      beta = Math.min(beta, best)
      if (beta <= alpha) break
    }
    return best
  }
}

/**
 * Get the best move for the AI
 * @param {Array} board - board state (not mutated)
 * @param {string} difficulty - 'easy' | 'medium' | 'hard'
 * @returns {number} - index of the best move
 */
export function getBestMove(board, difficulty = 'hard') {
  const moves = getAvailableMoves(board)
  if (moves.length === 0) return -1

  // Easy: random move
  if (difficulty === 'easy') {
    return moves[Math.floor(Math.random() * moves.length)]
  }

  // Medium: 40% chance of random move, otherwise play optimally
  if (difficulty === 'medium') {
    if (Math.random() < 0.4) {
      return moves[Math.floor(Math.random() * moves.length)]
    }
  }

  // Hard (and medium fallthrough): full minimax on a copy to avoid mutating input
  const boardCopy = [...board]
  let bestScore = -Infinity
  let bestMove = moves[0]

  for (const move of moves) {
    boardCopy[move] = AI_PLAYER
    const moveScore = minimax(boardCopy, 0, false, -Infinity, Infinity)
    boardCopy[move] = null
    if (moveScore > bestScore) {
      bestScore = moveScore
      bestMove = move
    }
  }

  return bestMove
}
