import React from 'react';
import { GAME_STATUS } from '../constants/gameConstants';
import './GameControls.css';

export default function GameControls({ status, onStart, onPause, onReset }) {
  const isIdle = status === GAME_STATUS.IDLE;
  const isRunning = status === GAME_STATUS.RUNNING;
  const isPaused = status === GAME_STATUS.PAUSED;
  const isGameOver = status === GAME_STATUS.GAME_OVER;

  return (
    <div className="game-controls">
      {/* Primary action */}
      {(isIdle || isGameOver) && (
        <button className="ctrl-btn primary" onClick={onStart}>
          <span className="ctrl-icon" aria-hidden="true">▶</span>
          {isGameOver ? 'Play Again' : 'Start'}
        </button>
      )}

      {isRunning && (
        <button className="ctrl-btn secondary" onClick={onPause}>
          <span className="ctrl-icon" aria-hidden="true">⏸</span>
          Pause
        </button>
      )}

      {isPaused && (
        <button className="ctrl-btn primary" onClick={onPause}>
          <span className="ctrl-icon" aria-hidden="true">▶</span>
          Resume
        </button>
      )}

      {/* Reset always visible when not idle */}
      {!isIdle && (
        <button className="ctrl-btn danger" onClick={onReset}>
          <span className="ctrl-icon" aria-hidden="true">↺</span>
          Reset
        </button>
      )}

      {/* Mobile D-pad hint */}
      <div className="mobile-hint">
        <span>Use</span>
        <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd>
        <span>or</span>
        <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>
      </div>
    </div>
  );
}
