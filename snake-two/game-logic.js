/**
 * game-logic.js
 * Pure game-logic functions — no DOM, no canvas, no globals.
 * Exported for unit testing and consumed by game.js.
 */

'use strict';

// ─── Constants ────────────────────────────────────────────────────────────────

const GRID_SIZE   = 20;
const CELL_SIZE   = 20;
const TICK_MS     = 120;
const SPEED_STEP  = 5;
const MIN_TICK_MS = 60;

const DIRECTION = Object.freeze({
  UP:    { x: 0,  y: -1 },
  DOWN:  { x: 0,  y:  1 },
  LEFT:  { x: -1, y:  0 },
  RIGHT: { x: 1,  y:  0 },
});

const OPPOSITE = Object.freeze({
  UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT',
});

const KEY_MAP = Object.freeze({
  ArrowUp: 'UP',    w: 'UP',    W: 'UP',
  ArrowDown: 'DOWN', s: 'DOWN', S: 'DOWN',
  ArrowLeft: 'LEFT', a: 'LEFT', A: 'LEFT',
  ArrowRight: 'RIGHT', d: 'RIGHT', D: 'RIGHT',
});

// ─── Initial snake position ───────────────────────────────────────────────────

/**
 * Returns the default starting snake segments.
 * @returns {{ x: number, y: number }[]}
 */
function createInitialSnake() {
  return [
    { x: 10, y: 10 },
    { x: 9,  y: 10 },
    { x: 8,  y: 10 },
  ];
}

// ─── Movement / collision helpers ─────────────────────────────────────────────

/**
 * Compute the new head position given current head and direction.
 * @param {{ x: number, y: number }} head
 * @param {string} dir  – 'UP'|'DOWN'|'LEFT'|'RIGHT'
 * @returns {{ x: number, y: number }}
 */
function computeNewHead(head, dir) {
  const delta = DIRECTION[dir];
  return { x: head.x + delta.x, y: head.y + delta.y };
}

/**
 * Returns true when the position is outside the grid.
 * @param {{ x: number, y: number }} pos
 * @returns {boolean}
 */
function isWallCollision(pos) {
  return pos.x < 0 || pos.x >= GRID_SIZE || pos.y < 0 || pos.y >= GRID_SIZE;
}

/**
 * Returns true when the position collides with a body segment
 * (the last tail element is excluded because it moves away this tick).
 * @param {{ x: number, y: number }} pos
 * @param {{ x: number, y: number }[]} snake
 * @returns {boolean}
 */
function isSelfCollision(pos, snake) {
  const bodyWithoutTail = snake.slice(0, snake.length - 1);
  return bodyWithoutTail.some(seg => seg.x === pos.x && seg.y === pos.y);
}

/**
 * Returns true when pos matches the food position.
 * @param {{ x: number, y: number }} pos
 * @param {{ x: number, y: number }} food
 * @returns {boolean}
 */
function isEatingFood(pos, food) {
  return pos.x === food.x && pos.y === food.y;
}

/**
 * Move the snake: prepend newHead, drop the tail (unless eating).
 * Returns the next snake array (does NOT mutate the input).
 * @param {{ x: number, y: number }[]} snake
 * @param {{ x: number, y: number }} newHead
 * @param {boolean} ate
 * @returns {{ x: number, y: number }[]}
 */
function moveSnake(snake, newHead, ate) {
  const next = [newHead, ...snake];
  if (!ate) next.pop();
  return next;
}

// ─── Direction helpers ────────────────────────────────────────────────────────

/**
 * Returns true when newDir is the exact opposite of currentDir
 * (180-degree reversal — illegal move).
 * @param {string} currentDir
 * @param {string} newDir
 * @returns {boolean}
 */
function isOppositeDirection(currentDir, newDir) {
  return OPPOSITE[currentDir] === newDir;
}

/**
 * Map a keyboard key string to a direction string (or null).
 * @param {string} key
 * @returns {string|null}
 */
function keyToDirection(key) {
  return KEY_MAP[key] ?? null;
}

// ─── Speed calculation ────────────────────────────────────────────────────────

/**
 * Compute tick interval (ms) for the given score.
 * @param {number} score
 * @returns {number}
 */
function calcSpeed(score) {
  return Math.max(MIN_TICK_MS, TICK_MS - Math.floor(score / SPEED_STEP) * 5);
}

// ─── Food placement ───────────────────────────────────────────────────────────

/**
 * Pick a random cell that is NOT occupied by the snake.
 * Returns null when the board is completely full (win condition).
 * @param {{ x: number, y: number }[]} snake
 * @param {function(number):number} [randFn] – injectable random for testing
 * @returns {{ x: number, y: number }|null}
 */
function pickFoodPosition(snake, randFn = Math.random) {
  const emptyCells = [];
  for (let x = 0; x < GRID_SIZE; x++) {
    for (let y = 0; y < GRID_SIZE; y++) {
      if (!snake.some(seg => seg.x === x && seg.y === y)) {
        emptyCells.push({ x, y });
      }
    }
  }
  if (emptyCells.length === 0) return null;
  return emptyCells[Math.floor(randFn() * emptyCells.length)];
}

// ─── Score persistence helpers ────────────────────────────────────────────────

/**
 * Load the high score from localStorage (or 0 on error).
 * @param {Storage} [storage]
 * @returns {number}
 */
function loadHighScore(storage) {
  try {
    const raw = storage ? storage.getItem('snake_high_score') : localStorage.getItem('snake_high_score');
    return parseInt(raw, 10) || 0;
  } catch {
    return 0;
  }
}

/**
 * Persist the high score to localStorage.
 * @param {number} value
 * @param {Storage} [storage]
 */
function saveHighScore(value, storage) {
  try {
    if (storage) {
      storage.setItem('snake_high_score', String(value));
    } else {
      localStorage.setItem('snake_high_score', String(value));
    }
  } catch { /* ignore */ }
}

// ─── Eye offset helper ────────────────────────────────────────────────────────

/**
 * Return the two [ex, ey] pixel offsets for the snake-head eyes
 * relative to the top-left corner of the head cell.
 * @param {string} direction – 'UP'|'DOWN'|'LEFT'|'RIGHT'
 * @returns {[number, number][]}
 */
function getEyeOffsets(direction) {
  const near = 5, far = CELL_SIZE - 5;
  switch (direction) {
    case 'UP':    return [[near, near], [far, near]];
    case 'DOWN':  return [[near, far],  [far, far]];
    case 'LEFT':  return [[near, near], [near, far]];
    case 'RIGHT': return [[far,  near], [far,  far]];
    default:      return [[far,  near], [far,  far]];
  }
}

// ─── Exports ──────────────────────────────────────────────────────────────────

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    GRID_SIZE,
    CELL_SIZE,
    TICK_MS,
    SPEED_STEP,
    MIN_TICK_MS,
    DIRECTION,
    OPPOSITE,
    KEY_MAP,
    createInitialSnake,
    computeNewHead,
    isWallCollision,
    isSelfCollision,
    isEatingFood,
    moveSnake,
    isOppositeDirection,
    keyToDirection,
    calcSpeed,
    pickFoodPosition,
    loadHighScore,
    saveHighScore,
    getEyeOffsets,
  };
}
