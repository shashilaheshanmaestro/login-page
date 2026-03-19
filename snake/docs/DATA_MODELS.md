# Snake Game — Data Models & API Contracts

---

## Primitive Types

```js
/** A cell coordinate on the grid */
typedef Position = { x: number, y: number }

/** Possible movement directions */
typedef Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'

/** Game lifecycle states */
typedef GameState = 'IDLE' | 'RUNNING' | 'PAUSED' | 'DEAD'
```

---

## Entity: Snake

```js
class Snake {
  // State
  segments: Position[]     // Index 0 = head, last = tail
  direction: Direction     // Current frame direction
  nextDirection: Direction // Buffered input direction

  // Methods
  move(): void
    // Shifts head by direction, removes tail — O(n) array update

  grow(): void
    // Next move() appends tail instead of removing it

  reset(): void
    // Restores initial 3-segment state at grid center, facing RIGHT

  getHead(): Position
    // Returns segments[0]

  getOccupiedCells(): Position[]
    // Returns copy of segments array
}
```

### Initial State
```js
{
  segments: [
    { x: 15, y: 15 },   // head
    { x: 14, y: 15 },
    { x: 13, y: 15 },   // tail
  ],
  direction: 'RIGHT',
  nextDirection: 'RIGHT'
}
```

---

## Entity: Food

```js
class Food {
  // State
  position: Position

  // Methods
  respawn(occupiedCells: Position[]): void
    // Picks random free cell; retries until not in occupiedCells
}
```

---

## Entity: Game (Orchestrator)

```js
class Game {
  // State
  state: GameState
  score: number
  highScore: number
  frameCount: number       // used for food pulse animation
  lastFrameTime: number    // timestamp for delta-based speed control
  intervalMs: number       // current speed tier

  // Dependencies (injected on construction)
  snake: Snake
  food: Food
  renderer: Renderer
  input: InputHandler

  // Methods
  start(): void            // IDLE → RUNNING
  pause(): void            // RUNNING → PAUSED
  resume(): void           // PAUSED → RUNNING
  restart(): void          // DEAD → RUNNING (resets snake, score)
  tick(): void             // one game step: move, check collision, check food
  loop(timestamp): void    // rAF callback, delegates to tick() on interval
}
```

---

## Module: Collision (pure functions)

```js
// Returns true if head is outside grid bounds
wallCollision(head: Position, gridW: number, gridH: number): boolean

// Returns true if head overlaps any body segment
selfCollision(head: Position, body: Position[]): boolean
```

---

## Module: Renderer

```js
class Renderer {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  cellSize: number         // pixels per grid cell

  drawBackground(): void
  drawGrid(): void
  drawSnake(segments: Position[]): void
  drawFood(position: Position, frameCount: number): void
  drawHUD(score: number, highScore: number): void
  drawOverlay(state: GameState, score: number): void
  clear(): void
}
```

---

## Module: InputHandler

```js
class InputHandler {
  // Emits direction changes via callback
  onDirectionChange: (dir: Direction) => void
  onAction: (action: 'START' | 'PAUSE' | 'RESTART') => void

  listenKeyboard(): void
  listenTouch(): void      // tracks touchstart/touchend for swipe detection
  destroy(): void          // removes event listeners
}
```

### Key Bindings

| Key(s)               | Action                  |
|----------------------|-------------------------|
| Arrow keys / WASD    | Change direction        |
| Space                | Start / Pause / Resume  |
| Enter                | Start / Restart         |
| R                    | Restart (on DEAD state) |
| P                    | Pause / Resume          |

### Swipe Bindings (mobile)

| Swipe     | Direction |
|-----------|-----------|
| Up        | UP        |
| Down      | DOWN      |
| Left      | LEFT      |
| Right     | RIGHT     |

---

## Module: Storage

```js
// utils/storage.js
getHighScore(): number        // reads localStorage, returns 0 if unset
saveHighScore(score: number): void
```

---

## Constants (utils/constants.js)

```js
GRID_COLS      = 30
GRID_ROWS      = 30
CELL_SIZE      = 20          // px
CANVAS_WIDTH   = GRID_COLS * CELL_SIZE   // 600
CANVAS_HEIGHT  = GRID_ROWS * CELL_SIZE   // 600

COLORS = {
  background:   '#1a1a2e',
  gridLine:     '#16213e',
  snakeHead:    '#4ecca3',
  snakeBody:    '#3ab795',
  food:         '#e94560',
  foodGlow:     '#ff6b6b',
  hudText:      '#eaeaea',
  overlayBg:    'rgba(0,0,0,0.75)',
}

SPEEDS = [
  { minScore: 0,  interval: 150 },
  { minScore: 10, interval: 120 },
  { minScore: 20, interval:  90 },
  { minScore: 40, interval:  60 },
]

DIRECTION_OPPOSITES = {
  UP: 'DOWN', DOWN: 'UP',
  LEFT: 'RIGHT', RIGHT: 'LEFT',
}
```
