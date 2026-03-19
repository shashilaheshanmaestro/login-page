import React, { useMemo } from 'react';
import { GRID_SIZE, CELL_SIZE, BOARD_SIZE, GAME_STATUS } from '../constants/gameConstants';
import './GameBoard.css';

function getSegmentClasses(snake, index) {
  if (index === 0) return 'cell snake-head';
  if (index === snake.length - 1) return 'cell snake-tail';
  return 'cell snake-body';
}

function getHeadRotation(snake) {
  if (snake.length < 2) return 0;
  const head = snake[0];
  const neck = snake[1];
  const dx = head.x - neck.x;
  const dy = head.y - neck.y;
  if (dx === 1) return 90;
  if (dx === -1) return 270;
  if (dy === 1) return 180;
  return 0;
}

function SnakeSegment({ segment, index, snake }) {
  const style = {
    left: segment.x * CELL_SIZE,
    top: segment.y * CELL_SIZE,
    width: CELL_SIZE,
    height: CELL_SIZE,
  };

  if (index === 0) {
    style.transform = `rotate(${getHeadRotation(snake)}deg)`;
  }

  return <div className={getSegmentClasses(snake, index)} style={style} />;
}

function FoodCell({ food }) {
  const style = {
    left: food.x * CELL_SIZE,
    top: food.y * CELL_SIZE,
    width: CELL_SIZE,
    height: CELL_SIZE,
  };
  return (
    <div className="cell food" style={style}>
      <div className="food-inner" />
    </div>
  );
}

function Overlay({ status, onStart, onResume }) {
  if (status === GAME_STATUS.RUNNING) return null;

  return (
    <div className="board-overlay">
      {status === GAME_STATUS.IDLE && (
        <div className="overlay-content">
          <div className="overlay-icon" aria-hidden="true">🐍</div>
          <h2 className="overlay-title">Snake</h2>
          <p className="overlay-subtitle">Use arrow keys or WASD to move</p>
          <button className="overlay-btn" onClick={onStart}>
            Start Game
          </button>
          <p className="overlay-hint">or press Space / Enter</p>
        </div>
      )}
      {status === GAME_STATUS.PAUSED && (
        <div className="overlay-content">
          <div className="overlay-icon" aria-hidden="true">⏸</div>
          <h2 className="overlay-title">Paused</h2>
          <button className="overlay-btn" onClick={onResume}>
            Resume
          </button>
          <p className="overlay-hint">or press Space</p>
        </div>
      )}
      {status === GAME_STATUS.GAME_OVER && (
        <div className="overlay-content">
          <div className="overlay-icon" aria-hidden="true">💀</div>
          <h2 className="overlay-title">Game Over</h2>
          <button className="overlay-btn" onClick={onStart}>
            Play Again
          </button>
          <p className="overlay-hint">or press Space / Enter</p>
        </div>
      )}
    </div>
  );
}

export default function GameBoard({ snake, food, status, onStart, onPause }) {
  const gridLines = useMemo(() => {
    const lines = [];
    for (let i = 0; i <= GRID_SIZE; i++) {
      lines.push(
        <line
          key={`v${i}`}
          x1={i * CELL_SIZE}
          y1={0}
          x2={i * CELL_SIZE}
          y2={BOARD_SIZE}
          className="grid-line"
        />,
        <line
          key={`h${i}`}
          x1={0}
          y1={i * CELL_SIZE}
          x2={BOARD_SIZE}
          y2={i * CELL_SIZE}
          className="grid-line"
        />
      );
    }
    return lines;
  }, []);

  return (
    <div
      className="game-board-wrapper"
      style={{ width: BOARD_SIZE, height: BOARD_SIZE }}
    >
      {/* Grid background */}
      <svg
        className="grid-svg"
        width={BOARD_SIZE}
        height={BOARD_SIZE}
        style={{ position: 'absolute', top: 0, left: 0 }}
      >
        {gridLines}
      </svg>

      {/* Game elements */}
      <div className="game-board" style={{ width: BOARD_SIZE, height: BOARD_SIZE }}>
        {snake.map((segment, index) => (
          <SnakeSegment
            key={index}
            segment={segment}
            index={index}
            snake={snake}
          />
        ))}
        <FoodCell food={food} />
      </div>

      {/* Overlay for IDLE / PAUSED / GAME_OVER */}
      <Overlay status={status} onStart={onStart} onResume={onPause} />
    </div>
  );
}
