import { motion } from 'framer-motion'
import Board from './components/Board'
import ScoreBoard from './components/ScoreBoard'
import StatusBar from './components/StatusBar'
import Controls from './components/Controls'
import GameOverlay from './components/GameOverlay'
import { useGameState } from './hooks/useGameState'
import './App.css'

export default function App() {
  const {
    board,
    currentPlayer,
    gameStatus,
    winner,
    winPattern,
    scores,
    difficulty,
    isAiThinking,
    gameMode,
    handleCellClick,
    resetGame,
    resetScores,
    changeDifficulty,
    changeGameMode,
  } = useGameState()

  const boardDisabled = gameStatus !== 'playing' || isAiThinking

  return (
    <div className="app">
      {/* Animated background */}
      <div className="app__bg" aria-hidden="true">
        <div className="bg-orb bg-orb--1" />
        <div className="bg-orb bg-orb--2" />
        <div className="bg-orb bg-orb--3" />
        <div className="bg-grid" />
      </div>

      <motion.main
        className="app__content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <motion.header
          className="app__header"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
        >
          <h1 className="app__title">
            <span className="title-x">X</span>
            <span className="title-sep"> · </span>
            <span className="title-main">TIC TAC TOE</span>
            <span className="title-sep"> · </span>
            <span className="title-o">O</span>
          </h1>
          <p className="app__subtitle">
            {gameMode === 'vs-ai' ? `Challenging AI · ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Mode` : '2 Player Local Match'}
          </p>
        </motion.header>

        {/* Score board */}
        <ScoreBoard
          scores={scores}
          currentPlayer={currentPlayer}
          gameStatus={gameStatus}
          gameMode={gameMode}
        />

        {/* Status bar */}
        <StatusBar
          gameStatus={gameStatus}
          winner={winner}
          currentPlayer={currentPlayer}
          isAiThinking={isAiThinking}
          gameMode={gameMode}
        />

        {/* Game board */}
        <div className="board-wrapper">
          <Board
            board={board}
            winPattern={winPattern}
            onCellClick={handleCellClick}
            isDisabled={boardDisabled}
          />
          <GameOverlay
            gameStatus={gameStatus}
            winner={winner}
            gameMode={gameMode}
            onReset={resetGame}
          />
        </div>

        {/* Controls */}
        <Controls
          gameMode={gameMode}
          difficulty={difficulty}
          onDifficultyChange={changeDifficulty}
          onGameModeChange={changeGameMode}
          onReset={resetGame}
          onResetScores={resetScores}
          gameStatus={gameStatus}
        />
      </motion.main>
    </div>
  )
}
