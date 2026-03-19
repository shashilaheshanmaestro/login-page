// ─── Grid ─────────────────────────────────────────────────────────────────────
export const GRID_COLS  = 30;
export const GRID_ROWS  = 30;
export const CELL_SIZE  = 20; // px
export const CANVAS_W   = GRID_COLS * CELL_SIZE; // 600
export const CANVAS_H   = GRID_ROWS * CELL_SIZE; // 600

// ─── Colors ───────────────────────────────────────────────────────────────────
export const COLORS = {
  background : '#1a1a2e',
  gridLine   : '#16213e',
  snakeHead  : '#4ecca3',
  snakeBody  : '#3ab795',
  food       : '#e94560',
  foodGlow   : '#ff6b6b',
  hudText    : '#eaeaea',
  overlayBg  : 'rgba(0,0,0,0.75)',
};

// ─── Speed tiers (score threshold → loop interval ms) ─────────────────────────
export const SPEEDS = [
  { minScore:  0, interval: 150 },
  { minScore: 10, interval: 120 },
  { minScore: 20, interval:  90 },
  { minScore: 40, interval:  60 },
];

// ─── Direction helpers ─────────────────────────────────────────────────────────
export const DIRECTIONS = {
  UP    : { x:  0, y: -1 },
  DOWN  : { x:  0, y:  1 },
  LEFT  : { x: -1, y:  0 },
  RIGHT : { x:  1, y:  0 },
};

export const OPPOSITES = {
  UP: 'DOWN', DOWN: 'UP',
  LEFT: 'RIGHT', RIGHT: 'LEFT',
};

// ─── Game states ───────────────────────────────────────────────────────────────
export const STATE = {
  IDLE    : 'IDLE',
  RUNNING : 'RUNNING',
  PAUSED  : 'PAUSED',
  DEAD    : 'DEAD',
};

// ─── localStorage key ─────────────────────────────────────────────────────────
export const LS_KEY = 'snake_highscore';
