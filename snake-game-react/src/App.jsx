import React from 'react';
import { useSnakeGame } from './hooks/useSnakeGame';
import GameBoard from './components/GameBoard';
import ScoreBoard from './components/ScoreBoard';
import GameControls from './components/GameControls';
import './App.css';

export default function App() {
  const { snake, food, score, highScore, status, level, startGame, pauseGame, resetGame } =
    useSnakeGame();

  return (
    <div className="app">
      {/* Ambient background blobs */}
      <div className="bg-blob blob-1" />
      <div className="bg-blob blob-2" />
      <div className="bg-blob blob-3" />

      <div className="app-container">
        {/* Header */}
        <header className="app-header">
          <div className="logo">
            <span className="logo-icon">🐍</span>
            <span className="logo-text">Snake</span>
          </div>
          <p className="tagline">Classic arcade, reimagined</p>
        </header>

        {/* Main layout */}
        <main className="game-layout">
          {/* Left sidebar */}
          <aside className="sidebar sidebar-left">
            <section className="panel">
              <h3 className="panel-title">Stats</h3>
              <ScoreBoard
                score={score}
                highScore={highScore}
                level={level}
                snakeLength={snake.length}
              />
            </section>

            <section className="panel">
              <h3 className="panel-title">Controls</h3>
              <GameControls
                status={status}
                onStart={startGame}
                onPause={pauseGame}
                onReset={resetGame}
              />
            </section>
          </aside>

          {/* Game board */}
          <div className="board-area">
            <GameBoard
              snake={snake}
              food={food}
              status={status}
              onStart={startGame}
              onPause={pauseGame}
            />
          </div>

          {/* Right sidebar */}
          <aside className="sidebar sidebar-right">
            <section className="panel">
              <h3 className="panel-title">How to Play</h3>
              <ul className="instructions">
                <li>
                  <span className="inst-key">↑↓←→</span>
                  <span>Move snake</span>
                </li>
                <li>
                  <span className="inst-key">Space</span>
                  <span>Pause / Resume</span>
                </li>
                <li>
                  <span className="inst-key">WASD</span>
                  <span>Alternative keys</span>
                </li>
              </ul>
            </section>

            <section className="panel scoring-panel">
              <h3 className="panel-title">Scoring</h3>
              <div className="scoring-info">
                <div className="scoring-row">
                  <span className="food-dot" />
                  <span>Each food</span>
                  <span className="scoring-pts">+10 × level</span>
                </div>
                <div className="scoring-row">
                  <span className="speed-icon">⚡</span>
                  <span>Speed increases</span>
                  <span className="scoring-pts">per food</span>
                </div>
                <div className="scoring-row">
                  <span className="level-icon">🏆</span>
                  <span>Level up</span>
                  <span className="scoring-pts">every 100 pts</span>
                </div>
              </div>
            </section>
          </aside>
        </main>

        <footer className="app-footer">
          Built with React · Eat the red dots · Don&apos;t hit the walls
        </footer>
      </div>
    </div>
  );
}
