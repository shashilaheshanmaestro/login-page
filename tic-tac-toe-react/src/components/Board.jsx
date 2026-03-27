import { motion } from 'framer-motion'
import Cell from './Cell'

export default function Board({ board, winPattern, onCellClick, isDisabled }) {
  return (
    <motion.div
      className="board"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
    >
      {/* Grid lines */}
      <div className="board-grid-lines">
        <div className="grid-line grid-line--v1" />
        <div className="grid-line grid-line--v2" />
        <div className="grid-line grid-line--h1" />
        <div className="grid-line grid-line--h2" />
      </div>

      {/* Cells */}
      <div className="board-cells">
        {board.map((value, index) => (
          <Cell
            key={index}
            value={value}
            index={index}
            onClick={onCellClick}
            isWinning={winPattern?.includes(index) ?? false}
            isDisabled={isDisabled || value !== null}
          />
        ))}
      </div>
    </motion.div>
  )
}
