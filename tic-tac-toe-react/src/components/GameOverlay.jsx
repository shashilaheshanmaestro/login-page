import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const CONFETTI_COLORS = ['#60a5fa', '#a78bfa', '#f97316', '#34d399', '#f472b6', '#fbbf24']
const CONFETTI_COUNT = 20

// Pre-generate stable confetti data outside component to avoid recalculation on re-renders
function generateConfettiData() {
  return Array.from({ length: CONFETTI_COUNT }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    width: Math.random() * 10 + 5,
    height: Math.random() * 10 + 5,
    isCircle: Math.random() > 0.5,
    rotate: Math.random() * 720 - 360,
    x: Math.random() * 100 - 50,
    duration: 2 + Math.random() * 1.5,
    delay: Math.random() * 0.8,
  }))
}

function Confetti() {
  // Stable confetti data per mount — regenerates only when component mounts
  const pieces = useMemo(() => generateConfettiData(), [])

  return (
    <div className="confetti-container" aria-hidden="true">
      {pieces.map((piece) => (
        <motion.div
          key={piece.id}
          className="confetti-piece"
          style={{
            left: `${piece.left}%`,
            background: piece.color,
            width: `${piece.width}px`,
            height: `${piece.height}px`,
            borderRadius: piece.isCircle ? '50%' : '2px',
          }}
          initial={{ y: -20, opacity: 1, rotate: 0 }}
          animate={{
            y: ['0%', '100vh'],
            opacity: [1, 1, 0],
            rotate: piece.rotate,
            x: `${piece.x}px`,
          }}
          transition={{
            duration: piece.duration,
            delay: piece.delay,
            ease: 'easeIn',
          }}
        />
      ))}
    </div>
  )
}

export default function GameOverlay({ gameStatus, winner, gameMode, onReset }) {
  const isGameOver = gameStatus === 'won' || gameStatus === 'draw'

  const isPlayerWin =
    gameStatus === 'won' &&
    ((gameMode === 'vs-ai' && winner === 'X') || gameMode === 'vs-player')

  const title =
    gameStatus === 'draw'
      ? "It's a Draw!"
      : gameMode === 'vs-ai'
      ? winner === 'X'
        ? 'You Win!'
        : 'AI Wins!'
      : `Player ${winner} Wins!`

  const subtitle =
    gameStatus === 'draw'
      ? 'A perfectly matched game!'
      : gameMode === 'vs-ai'
      ? winner === 'X'
        ? 'Outstanding strategy!'
        : 'The AI was unbeatable this time.'
      : 'Well played!'

  return (
    <AnimatePresence>
      {isGameOver && (
        <>
          {isPlayerWin && <Confetti />}
          <motion.div
            className="game-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className={`game-overlay__card ${gameStatus === 'draw' ? 'game-overlay__card--draw' : isPlayerWin ? 'game-overlay__card--win' : 'game-overlay__card--lose'}`}
              initial={{ scale: 0.5, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.5, opacity: 0, y: 30 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            >
              <motion.div
                className="game-overlay__emoji"
                animate={{ rotate: [0, -10, 10, -10, 0] }}
                transition={{ delay: 0.3, duration: 0.6 }}
              >
                {gameStatus === 'draw' ? '🤝' : isPlayerWin ? '🏆' : '🤖'}
              </motion.div>

              <motion.h2
                className="game-overlay__title"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                {title}
              </motion.h2>

              <motion.p
                className="game-overlay__subtitle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35 }}
              >
                {subtitle}
              </motion.p>

              <motion.button
                className="game-overlay__btn"
                onClick={onReset}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, type: 'spring' }}
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.95 }}
              >
                Play Again
              </motion.button>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
