import { motion, AnimatePresence } from 'framer-motion'

const STATUS_MESSAGES = {
  playing_X_ai: "Your turn — make a move!",
  playing_O_ai: "AI is thinking...",
  playing_X_player: "Player X's turn",
  playing_O_player: "Player O's turn",
  won_X_ai: "You win! Excellent play!",
  won_O_ai: "AI wins! Better luck next time.",
  won_X_player: "Player X wins!",
  won_O_player: "Player O wins!",
  draw: "It's a draw! Great match!",
}

export default function StatusBar({ gameStatus, winner, currentPlayer, isAiThinking, gameMode }) {
  let messageKey
  if (gameStatus === 'draw') {
    messageKey = 'draw'
  } else if (gameStatus === 'won') {
    messageKey = `won_${winner}_${gameMode === 'vs-ai' ? 'ai' : 'player'}`
  } else {
    messageKey = `playing_${currentPlayer}_${gameMode === 'vs-ai' ? 'ai' : 'player'}`
  }

  const message = STATUS_MESSAGES[messageKey] || 'Playing...'
  const isGameOver = gameStatus !== 'playing'
  const isWin = gameStatus === 'won'

  return (
    <div className="status-bar">
      <AnimatePresence mode="wait">
        <motion.div
          key={messageKey}
          className={`status-bar__message ${isWin ? 'status-bar__message--win' : ''} ${gameStatus === 'draw' ? 'status-bar__message--draw' : ''}`}
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        >
          {isAiThinking && (
            <motion.span
              className="status-bar__thinking-dots"
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              ●●●
            </motion.span>
          )}
          {!isAiThinking && (
            <>
              {isWin && <span className="status-bar__icon">{winner === 'X' ? '🎉' : '🤖'}</span>}
              {gameStatus === 'draw' && <span className="status-bar__icon">🤝</span>}
              {message}
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Turn indicator */}
      {!isGameOver && !isAiThinking && (
        <div className="turn-indicator">
          <motion.div
            className={`turn-dot turn-dot--${currentPlayer.toLowerCase()}`}
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        </div>
      )}
    </div>
  )
}
