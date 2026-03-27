import { motion, AnimatePresence } from 'framer-motion'

const DIFFICULTIES = ['easy', 'medium', 'hard']

export default function Controls({
  gameMode,
  difficulty,
  onDifficultyChange,
  onGameModeChange,
  onReset,
  onResetScores,
}) {
  return (
    <motion.div
      className="controls"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      {/* Game mode toggle */}
      <div className="controls__section">
        <div className="controls__label">Mode</div>
        <div className="toggle-group">
          <button
            className={`toggle-btn ${gameMode === 'vs-ai' ? 'toggle-btn--active' : ''}`}
            onClick={() => onGameModeChange('vs-ai')}
          >
            vs AI
          </button>
          <button
            className={`toggle-btn ${gameMode === 'vs-player' ? 'toggle-btn--active' : ''}`}
            onClick={() => onGameModeChange('vs-player')}
          >
            2 Players
          </button>
        </div>
      </div>

      {/* Difficulty (only in vs-ai mode) */}
      <AnimatePresence>
        {gameMode === 'vs-ai' && (
          <motion.div
            className="controls__section"
            initial={{ opacity: 0, height: 0, overflow: 'hidden' }}
            animate={{ opacity: 1, height: 'auto', overflow: 'visible' }}
            exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
            transition={{ duration: 0.2 }}
          >
            <div className="controls__label">Difficulty</div>
            <div className="toggle-group">
              {DIFFICULTIES.map(d => (
                <button
                  key={d}
                  className={`toggle-btn toggle-btn--diff ${difficulty === d ? 'toggle-btn--active' : ''} toggle-btn--${d}`}
                  onClick={() => onDifficultyChange(d)}
                >
                  {d.charAt(0).toUpperCase() + d.slice(1)}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action buttons */}
      <div className="controls__actions">
        <motion.button
          className="action-btn action-btn--new"
          onClick={onReset}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          New Game
        </motion.button>
        <motion.button
          className="action-btn action-btn--reset"
          onClick={onResetScores}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Reset Scores
        </motion.button>
      </div>
    </motion.div>
  )
}
