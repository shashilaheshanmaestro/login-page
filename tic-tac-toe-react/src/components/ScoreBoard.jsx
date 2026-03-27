import { motion } from 'framer-motion'

function ScoreCard({ label, score, player, isActive }) {
  return (
    <motion.div
      className={`score-card ${isActive ? 'score-card--active' : ''} score-card--${player.toLowerCase()}`}
      animate={{ scale: isActive ? 1.05 : 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <div className="score-card__label">{label}</div>
      <motion.div
        className="score-card__value"
        key={score}
        initial={{ scale: 1.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
      >
        {score}
      </motion.div>
    </motion.div>
  )
}

export default function ScoreBoard({ scores, currentPlayer, gameStatus, gameMode }) {
  return (
    <motion.div
      className="scoreboard"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <ScoreCard
        label={gameMode === 'vs-ai' ? 'You (X)' : 'Player X'}
        score={scores.X}
        player="X"
        isActive={currentPlayer === 'X' && gameStatus === 'playing'}
      />
      <div className="scoreboard__divider">
        <span className="scoreboard__vs">VS</span>
        <div className="scoreboard__draws-label">Draws</div>
        <motion.div
          className="scoreboard__draws"
          key={scores.draws}
          initial={{ scale: 1.3 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          {scores.draws}
        </motion.div>
      </div>
      <ScoreCard
        label={gameMode === 'vs-ai' ? 'AI (O)' : 'Player O'}
        score={scores.O}
        player="O"
        isActive={currentPlayer === 'O' && gameStatus === 'playing'}
      />
    </motion.div>
  )
}
