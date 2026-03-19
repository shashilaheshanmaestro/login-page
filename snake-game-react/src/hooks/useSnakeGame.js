import { useState, useEffect, useCallback, useRef } from 'react';
import {
  GRID_SIZE,
  DIRECTIONS,
  OPPOSITE_DIRECTIONS,
  KEY_MAP,
  GAME_STATUS,
  INITIAL_SNAKE,
  INITIAL_SPEED,
  SPEED_INCREMENT,
  MIN_SPEED,
  SCORES_KEY,
} from '../constants/gameConstants';

function getRandomFood(snake) {
  let food;
  do {
    food = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (snake.some((seg) => seg.x === food.x && seg.y === food.y));
  return food;
}

function getInitialState() {
  const snake = INITIAL_SNAKE.map((s) => ({ ...s }));
  return {
    snake,
    food: getRandomFood(snake),
    direction: 'RIGHT',
    nextDirection: 'RIGHT',
    status: GAME_STATUS.IDLE,
    score: 0,
    highScore: parseInt(localStorage.getItem(SCORES_KEY) || '0', 10),
    speed: INITIAL_SPEED,
    level: 1,
  };
}

export function useSnakeGame() {
  const [state, setState] = useState(getInitialState);
  const stateRef = useRef(state);
  stateRef.current = state;

  const gameLoopRef = useRef(null);

  const clearLoop = useCallback(() => {
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
      gameLoopRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    setState((prev) => {
      if (prev.status !== GAME_STATUS.RUNNING) return prev;

      const direction = prev.nextDirection;
      const delta = DIRECTIONS[direction];
      const head = prev.snake[0];
      const newHead = {
        x: head.x + delta.x,
        y: head.y + delta.y,
      };

      // Wall collision
      if (
        newHead.x < 0 ||
        newHead.x >= GRID_SIZE ||
        newHead.y < 0 ||
        newHead.y >= GRID_SIZE
      ) {
        const newHighScore = Math.max(prev.score, prev.highScore);
        if (newHighScore > prev.highScore) {
          localStorage.setItem(SCORES_KEY, String(newHighScore));
        }
        return { ...prev, status: GAME_STATUS.GAME_OVER, highScore: newHighScore };
      }

      // Self collision (skip tail since it will move)
      const bodyWithoutTail = prev.snake.slice(0, -1);
      if (bodyWithoutTail.some((seg) => seg.x === newHead.x && seg.y === newHead.y)) {
        const newHighScore = Math.max(prev.score, prev.highScore);
        if (newHighScore > prev.highScore) {
          localStorage.setItem(SCORES_KEY, String(newHighScore));
        }
        return { ...prev, status: GAME_STATUS.GAME_OVER, highScore: newHighScore };
      }

      const ateFood = newHead.x === prev.food.x && newHead.y === prev.food.y;
      const newSnake = ateFood
        ? [newHead, ...prev.snake]
        : [newHead, ...prev.snake.slice(0, -1)];

      let newFood = prev.food;
      let newScore = prev.score;
      let newSpeed = prev.speed;
      let newLevel = prev.level;

      if (ateFood) {
        newFood = getRandomFood(newSnake);
        newScore = prev.score + 10 * prev.level;
        newSpeed = Math.max(prev.speed - SPEED_INCREMENT, MIN_SPEED);
        newLevel = Math.floor(newScore / 100) + 1;
      }

      return {
        ...prev,
        snake: newSnake,
        food: newFood,
        direction,
        score: newScore,
        speed: newSpeed,
        level: newLevel,
      };
    });
  }, []);

  const startLoop = useCallback(
    (speed) => {
      clearLoop();
      gameLoopRef.current = setInterval(tick, speed);
    },
    [tick, clearLoop]
  );

  // Restart loop when speed changes
  useEffect(() => {
    if (state.status === GAME_STATUS.RUNNING) {
      startLoop(state.speed);
    }
    return clearLoop;
  }, [state.speed, state.status, startLoop, clearLoop]);

  const startGame = useCallback(() => {
    const initial = getInitialState();
    setState({ ...initial, status: GAME_STATUS.RUNNING });
  }, []);

  const pauseGame = useCallback(() => {
    setState((prev) => {
      if (prev.status !== GAME_STATUS.RUNNING && prev.status !== GAME_STATUS.PAUSED)
        return prev;
      return {
        ...prev,
        status:
          prev.status === GAME_STATUS.RUNNING ? GAME_STATUS.PAUSED : GAME_STATUS.RUNNING,
      };
    });
  }, []);

  const resetGame = useCallback(() => {
    clearLoop();
    setState(getInitialState());
  }, [clearLoop]);

  // Keyboard controls
  useEffect(() => {
    const handleKey = (e) => {
      const dir = KEY_MAP[e.key];
      if (!dir) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          setState((prev) => {
            if (prev.status === GAME_STATUS.IDLE || prev.status === GAME_STATUS.GAME_OVER) {
              const initial = getInitialState();
              return { ...initial, status: GAME_STATUS.RUNNING };
            }
            if (
              prev.status === GAME_STATUS.RUNNING ||
              prev.status === GAME_STATUS.PAUSED
            ) {
              return {
                ...prev,
                status:
                  prev.status === GAME_STATUS.RUNNING
                    ? GAME_STATUS.PAUSED
                    : GAME_STATUS.RUNNING,
              };
            }
            return prev;
          });
        }
        return;
      }
      e.preventDefault();
      setState((prev) => {
        if (prev.status !== GAME_STATUS.RUNNING) return prev;
        if (OPPOSITE_DIRECTIONS[dir] === prev.direction) return prev;
        return { ...prev, nextDirection: dir };
      });
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return {
    snake: state.snake,
    food: state.food,
    score: state.score,
    highScore: state.highScore,
    status: state.status,
    level: state.level,
    startGame,
    pauseGame,
    resetGame,
  };
}
