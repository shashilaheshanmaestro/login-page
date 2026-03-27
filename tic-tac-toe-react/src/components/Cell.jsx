import { motion, AnimatePresence } from 'framer-motion'

const XMark = ({ isWinning }) => (
  <motion.svg
    viewBox="0 0 100 100"
    className="cell-mark"
    initial={{ scale: 0, rotate: -90, opacity: 0 }}
    animate={{ scale: 1, rotate: 0, opacity: 1 }}
    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
  >
    <motion.line
      x1="20" y1="20" x2="80" y2="80"
      stroke={isWinning ? '#f97316' : '#60a5fa'}
      strokeWidth="10"
      strokeLinecap="round"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    />
    <motion.line
      x1="80" y1="20" x2="20" y2="80"
      stroke={isWinning ? '#f97316' : '#60a5fa'}
      strokeWidth="10"
      strokeLinecap="round"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut', delay: 0.15 }}
    />
    {isWinning && (
      <motion.circle
        cx="50" cy="50" r="45"
        fill="none"
        stroke="#f97316"
        strokeWidth="3"
        opacity="0.3"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3 }}
      />
    )}
  </motion.svg>
)

const OMark = ({ isWinning }) => (
  <motion.svg
    viewBox="0 0 100 100"
    className="cell-mark"
    initial={{ scale: 0, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
  >
    <motion.circle
      cx="50" cy="50" r="35"
      fill="none"
      stroke={isWinning ? '#f97316' : '#a78bfa'}
      strokeWidth="10"
      strokeLinecap="round"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    />
    {isWinning && (
      <motion.circle
        cx="50" cy="50" r="45"
        fill="none"
        stroke="#f97316"
        strokeWidth="3"
        opacity="0.3"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3 }}
      />
    )}
  </motion.svg>
)

export default function Cell({ value, index, onClick, isWinning, isDisabled }) {
  return (
    <motion.button
      className={`cell ${isWinning ? 'cell--winning' : ''} ${isDisabled ? 'cell--disabled' : ''}`}
      onClick={() => onClick(index)}
      whileHover={!value && !isDisabled ? { scale: 1.05 } : {}}
      whileTap={!value && !isDisabled ? { scale: 0.95 } : {}}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05, type: 'spring', stiffness: 200 }}
      aria-label={`Cell ${index + 1}${value ? `, ${value}` : ', empty'}`}
    >
      <AnimatePresence>
        {value === 'X' && <XMark key="x" isWinning={isWinning} />}
        {value === 'O' && <OMark key="o" isWinning={isWinning} />}
      </AnimatePresence>

      {/* Hover glow hint */}
      {!value && !isDisabled && (
        <motion.div
          className="cell-hover-hint"
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
        />
      )}
    </motion.button>
  )
}
