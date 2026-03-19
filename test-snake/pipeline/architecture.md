# Architecture Decision Record: Advanced Snake Game

**Date:** 2026-03-19  
**Status:** Approved  
**Author:** System Architect

---

## 1. Executive Summary

A browser-based advanced Snake game built with vanilla HTML5, CSS3, and JavaScript (ES6 modules). No frameworks or build tools are required — the game runs directly in any modern browser. The architecture emphasizes clean separation of concerns, a game-loop driven engine, and extensibility for advanced features (power-ups, levels, leaderboard, particle effects).

---

## 2. Requirements

### Functional
- Classic snake movement on a grid
- Food spawning and consumption (snake grows)
- Collision detection (walls, self)
- Score tracking and local high-score persistence
- Multiple difficulty levels (speed tiers)
- Power-ups: speed boost, ghost mode, score multiplier, shrink
- Visual particle effects on food consumption
- Pause / resume / restart controls
- Responsive canvas that adapts to viewport
- Sound effects and background music (toggleable)

### Non-Functional
- Zero dependencies — pure HTML/CSS/JS
- 60 FPS target via `requestAnimationFrame`
- Runs offline (no server required)
- Mobile-friendly touch controls

---

## 3. Architecture Decision Records (ADRs)

### ADR-001: Vanilla JS over Frameworks
**Decision:** Use no framework (no React, Vue, etc.)  
**Rationale:** A game loop is imperative by nature. DOM-diffing frameworks add overhead and complexity with no benefit. ES6 modules give us clean separation without a bundler.  
**Consequence:** All state is managed manually inside engine modules.

### ADR-002: HTML5 Canvas for Rendering
**Decision:** Render the game grid and snake on a `<canvas>` element.  
**Rationale:** Canvas gives pixel-level control, high performance for 2D animation, and avoids layout thrashing from DOM manipulation.  
**Consequence:** Accessibility requires a separate ARIA live-region for score announcements.

### ADR-003: ES6 Module Architecture
**Decision:** Split code into ES6 modules (`type="module"` script).  
**Rationale:** Enables encapsulation, avoids global namespace pollution, and allows future bundling if needed.  
**Consequence:** Must be served from a local HTTP server or file:// with CORS disabled (or use the provided `index.html` directly in Chrome).

### ADR-004: Game Loop via requestAnimationFrame + Delta-Time Throttle
**Decision:** Use `requestAnimationFrame` with a fixed tick interval (not raw rAF speed).  
**Rationale:** rAF gives smooth, battery-efficient animation. A tick accumulator decouples game logic speed from render speed, enabling difficulty levels without frame-rate dependency.  
**Consequence:** Game speed is controlled by `TICK_INTERVAL_MS` per difficulty config.

### ADR-005: LocalStorage for Persistence
**Decision:** Persist high scores and settings in `localStorage`.  
**Rationale:** No backend required; instant read/write; survives page refresh.  
**Consequence:** Scores are device-local only. Cross-device leaderboard would require a backend (out of scope).

### ADR-006: Event-Driven Input Handling
**Decision:** All input (keyboard, touch swipe) emits to a centralized `InputController`.  
**Rationale:** Decouples input source from game logic; easy to add gamepad support later.  
**Consequence:** Input queue prevents 180-degree reversal exploits.

---

## 4. Tech Stack

| Layer | Technology | Reason |
|---|---|---|
| Markup | HTML5 (`<canvas>`, semantic HTML) | Native browser support |
| Styling | CSS3 (custom properties, flexbox, animations) | No runtime cost, GPU-composited transitions |
| Logic | JavaScript ES6+ (modules, classes, WeakMap) | Modern, zero-dependency |
| Audio | Web Audio API | Procedural SFX without audio files |
| Persistence | localStorage | Simple, offline-capable |
| Rendering | Canvas 2D API | High-performance 2D drawing |
| Deployment | Static file (no build step) | Open `index.html` directly |

---

## 5. Folder Structure

```
test-snake/
├── index.html                  # Entry point — loads all modules
├── styles/
│   ├── main.css                # Layout, UI panels, typography
│   ├── hud.css                 # Score, lives, level HUD
│   └── animations.css          # CSS keyframes for UI transitions
├── src/
│   ├── main.js                 # Bootstrap: wires modules, starts game
│   ├── engine/
│   │   ├── GameLoop.js         # rAF loop, delta-time, tick accumulator
│   │   ├── GameState.js        # Central state machine (IDLE|PLAYING|PAUSED|DEAD)
│   │   └── EventBus.js         # Pub/sub for decoupled communication
│   ├── game/
│   │   ├── Snake.js            # Snake entity: body array, direction, growth queue
│   │   ├── Food.js             # Standard food spawning logic
│   │   ├── PowerUp.js          # Power-up types, timers, effects
│   │   ├── Grid.js             # Grid abstraction, cell occupancy map
│   │   └── CollisionDetector.js# Wall, self, and power-up collision checks
│   ├── rendering/
│   │   ├── Renderer.js         # Master renderer — orchestrates draw calls
│   │   ├── SnakeRenderer.js    # Draws snake segments with rounded corners
│   │   ├── GridRenderer.js     # Draws background grid, walls
│   │   ├── ParticleSystem.js   # Particle pool for food-eat effects
│   │   └── UIRenderer.js       # Overlay screens (start, pause, game-over)
│   ├── input/
│   │   └── InputController.js  # Keyboard + touch swipe → direction queue
│   ├── audio/
│   │   └── AudioManager.js     # Web Audio API: SFX + procedural music toggle
│   ├── scoring/
│   │   ├── ScoreManager.js     # Current score, multiplier, combo logic
│   │   └── LeaderboardManager.js# localStorage read/write for top-10 scores
│   └── config/
│       └── constants.js        # Grid size, colors, difficulty presets
├── assets/
│   └── fonts/                  # Optional: pixel/retro font (self-hosted)
└── pipeline/
    └── architecture.md         # This document
```

---

## 6. Data Models

### 6.1 Cell (Grid Unit)
```js
/**
 * A single cell on the grid.
 * @typedef {Object} Cell
 * @property {number} x  - Column index (0-based)
 * @property {number} y  - Row index (0-based)
 */
```

### 6.2 Snake
```js
/**
 * @typedef {Object} SnakeState
 * @property {Cell[]}  body         - Array of cells; body[0] = head
 * @property {string}  direction    - 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'
 * @property {string[]} dirQueue    - Buffered direction changes (max 2)
 * @property {number}  growthPending- Segments to add on next tick(s)
 * @property {boolean} ghostMode    - If true, passes through walls
 * @property {number}  speedModifier- Multiplier applied to tick interval
 */
```

### 6.3 Food
```js
/**
 * @typedef {Object} FoodItem
 * @property {Cell}   position   - Grid position
 * @property {'NORMAL'|'BONUS'} type
 * @property {number} value      - Score value
 * @property {number} spawnedAt  - Timestamp; bonus food expires
 */
```

### 6.4 PowerUp
```js
/**
 * @typedef {Object} PowerUpItem
 * @property {Cell}   position
 * @property {'SPEED_BOOST'|'GHOST'|'SCORE_X2'|'SHRINK'} type
 * @property {number} durationMs - How long effect lasts after collection
 * @property {number} expiresAt  - Absolute timestamp when it vanishes from grid
 */
```

### 6.5 ActiveEffect
```js
/**
 * @typedef {Object} ActiveEffect
 * @property {string} type
 * @property {number} endsAt  - performance.now() timestamp
 */
```

### 6.6 GameState
```js
/**
 * @typedef {'IDLE'|'PLAYING'|'PAUSED'|'DEAD'} GamePhase
 *
 * @typedef {Object} GameState
 * @property {GamePhase}     phase
 * @property {SnakeState}    snake
 * @property {FoodItem}      food
 * @property {PowerUpItem[]} powerUps      - Active power-ups on grid
 * @property {ActiveEffect[]} activeEffects- Effects currently on snake
 * @property {number}        score
 * @property {number}        level
 * @property {number}        tickIntervalMs
 * @property {number}        lastTickTime
 */
```

### 6.7 ScoreEntry (LocalStorage)
```js
/**
 * @typedef {Object} ScoreEntry
 * @property {string} name       - Player initials (3 chars)
 * @property {number} score
 * @property {number} level
 * @property {string} date       - ISO date string
 */
// Stored as: localStorage['snakeLeaderboard'] = JSON.stringify(ScoreEntry[])
```

### 6.8 Particle
```js
/**
 * @typedef {Object} Particle
 * @property {number} x, y       - Canvas pixel coordinates
 * @property {number} vx, vy     - Velocity
 * @property {number} life       - 0.0–1.0, decrements each frame
 * @property {string} color
 * @property {number} radius
 */
```

---

## 7. API Contracts (Module Interfaces)

### 7.1 EventBus
```js
// EventBus.js — simple pub/sub
EventBus.on(event: string, callback: Function): void
EventBus.off(event: string, callback: Function): void
EventBus.emit(event: string, payload?: any): void

// Events used across the system:
// 'game:start'     — player pressed start
// 'game:pause'     — player pressed pause
// 'game:resume'
// 'game:over'      — snake died
// 'game:restart'
// 'snake:move'     — { head: Cell, ate: boolean }
// 'food:eaten'     — { food: FoodItem, position: Cell }
// 'powerup:collected' — { powerUp: PowerUpItem }
// 'powerup:expired'   — { type: string }
// 'score:updated'  — { score: number, multiplier: number }
// 'level:up'       — { level: number }
```

### 7.2 GameLoop
```js
GameLoop.start(): void          // Begin rAF loop
GameLoop.stop(): void           // Cancel rAF
GameLoop.pause(): void
GameLoop.resume(): void
// Internally calls: GameState.tick(deltaMs) on each interval
```

### 7.3 GameState
```js
GameState.init(config: DifficultyConfig): void
GameState.tick(deltaMs: number): void  // Called by GameLoop
GameState.getState(): GameStateSnapshot
GameState.applyEffect(effect: ActiveEffect): void
GameState.removeEffect(type: string): void
```

### 7.4 Snake
```js
Snake.init(startCell: Cell, startLength: number): void
Snake.queueDirection(dir: 'UP'|'DOWN'|'LEFT'|'RIGHT'): void
Snake.move(grid: Grid): { head: Cell, ate: boolean, died: boolean }
Snake.grow(amount: number): void
Snake.shrink(amount: number): void
Snake.getBody(): Cell[]
Snake.getHead(): Cell
```

### 7.5 Grid
```js
Grid.init(cols: number, rows: number): void
Grid.isOccupied(cell: Cell): boolean
Grid.getRandomEmptyCell(): Cell
Grid.markOccupied(cell: Cell, type: string): void
Grid.markEmpty(cell: Cell): void
Grid.isWall(cell: Cell): boolean   // boundary check
```

### 7.6 CollisionDetector
```js
CollisionDetector.checkWall(cell: Cell, grid: Grid, ghostMode: boolean): boolean
CollisionDetector.checkSelf(head: Cell, body: Cell[]): boolean
CollisionDetector.checkFood(head: Cell, food: FoodItem): boolean
CollisionDetector.checkPowerUp(head: Cell, powerUps: PowerUpItem[]): PowerUpItem|null
```

### 7.7 Renderer
```js
Renderer.init(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): void
Renderer.render(state: GameStateSnapshot): void
// Delegates to:
//   GridRenderer.draw(ctx, grid, config)
//   SnakeRenderer.draw(ctx, snake, config)
//   ParticleSystem.draw(ctx)
//   UIRenderer.draw(ctx, state.phase, score, leaderboard)
```

### 7.8 ParticleSystem
```js
ParticleSystem.emit(x: number, y: number, color: string, count: number): void
ParticleSystem.update(deltaMs: number): void
ParticleSystem.draw(ctx: CanvasRenderingContext2D): void
```

### 7.9 InputController
```js
InputController.init(): void     // Attaches keyboard + touch listeners
InputController.getNextDirection(): string|null  // Consumes from queue
InputController.destroy(): void  // Removes listeners
```

### 7.10 ScoreManager
```js
ScoreManager.init(multiplier?: number): void
ScoreManager.add(value: number): number        // Returns new score
ScoreManager.setMultiplier(m: number): void
ScoreManager.resetMultiplier(): void
ScoreManager.getScore(): number
ScoreManager.reset(): void
```

### 7.11 LeaderboardManager
```js
LeaderboardManager.getTopScores(limit?: number): ScoreEntry[]
LeaderboardManager.addScore(entry: ScoreEntry): void   // Persists to localStorage
LeaderboardManager.isHighScore(score: number): boolean
```

### 7.12 AudioManager
```js
AudioManager.init(): void
AudioManager.playEat(): void
AudioManager.playDie(): void
AudioManager.playPowerUp(): void
AudioManager.playLevelUp(): void
AudioManager.toggleMusic(): void
AudioManager.toggleSFX(): void
```

---

## 8. Difficulty Configuration

```js
// src/config/constants.js
export const DIFFICULTY = {
  EASY:   { label: 'Easy',   tickIntervalMs: 160, cols: 20, rows: 20 },
  MEDIUM: { label: 'Medium', tickIntervalMs: 110, cols: 25, rows: 25 },
  HARD:   { label: 'Hard',   tickIntervalMs:  70, cols: 30, rows: 30 },
  INSANE: { label: 'Insane', tickIntervalMs:  40, cols: 30, rows: 30 },
};

export const GRID = { CELL_SIZE: 20 };  // px; canvas resizes to cols*CELL_SIZE

export const COLORS = {
  BG:            '#0d0d0d',
  GRID_LINE:     '#1a1a2e',
  SNAKE_HEAD:    '#39ff14',  // neon green
  SNAKE_BODY:    '#00b300',
  SNAKE_GHOST:   'rgba(57,255,20,0.35)',
  FOOD_NORMAL:   '#ff4444',
  FOOD_BONUS:    '#ffd700',
  POWERUP_SPEED: '#00cfff',
  POWERUP_GHOST: '#bf5fff',
  POWERUP_X2:    '#ff9900',
  POWERUP_SHRINK:'#ff69b4',
};

export const SCORING = {
  FOOD_BASE:       10,
  BONUS_FOOD:      50,
  LEVEL_THRESHOLD: 100,  // score points to advance a level
};

export const POWERUP = {
  SPAWN_CHANCE:  0.15,   // probability per food eaten
  GRID_LIFETIME: 8000,   // ms before power-up vanishes from grid
  DURATIONS: {
    SPEED_BOOST: 5000,
    GHOST:       6000,
    SCORE_X2:    8000,
    SHRINK:      0,      // instant effect
  },
};
```

---

## 9. Game Loop Sequence Diagram

```
Browser
  │
  ▼
requestAnimationFrame
  │
  ├─► GameLoop.tick(timestamp)
  │     │
  │     ├─ Accumulate delta
  │     ├─ If delta >= tickIntervalMs:
  │     │     │
  │     │     ├─ InputController.getNextDirection()
  │     │     ├─ Snake.queueDirection(dir)
  │     │     ├─ Snake.move(grid)  ──────────► CollisionDetector checks
  │     │     │     │                               ├ wall → game:over
  │     │     │     │                               ├ self → game:over
  │     │     │     │                               ├ food → food:eaten
  │     │     │     │                               └ powerup → powerup:collected
  │     │     ├─ ScoreManager.add(value)
  │     │     ├─ Food.respawn(grid) if eaten
  │     │     ├─ PowerUp.spawn/expire(grid)
  │     │     ├─ ActiveEffects.tick()
  │     │     └─ EventBus.emit('state:updated')
  │     │
  │     └─ Renderer.render(state)
  │           ├─ GridRenderer.draw()
  │           ├─ SnakeRenderer.draw()
  │           ├─ ParticleSystem.update() + draw()
  │           └─ UIRenderer.draw()  (HUD overlay)
  │
  └─ (next frame)
```

---

## 10. UI Screen Flow

```
[Start Screen]
  → Select Difficulty
  → Press SPACE / Tap
        │
        ▼
  [Playing]  ←──────────────────────────────┐
  │  SPACE = Pause                           │
  │  Arrow / WASD / Swipe = Direction        │
  │                                          │
  ├─► [Paused Overlay]                       │
  │     SPACE = Resume ──────────────────────┘
  │     R = Restart
  │     ESC = Main Menu
  │
  └─► [Game Over Screen]
        Shows: score, level, new high-score badge
        Enter name (3 chars) if high score
        R = Restart
        M = Main Menu
```

---

## 11. Responsive Design Strategy

- Canvas is sized to `min(viewport_width, viewport_height) * 0.85`, then grid columns/rows are recalculated to fit `CELL_SIZE = 20px`.
- On mobile, touch-swipe events are mapped to direction changes.
- UI panels use CSS Flexbox; font sizes use `clamp()` for fluid scaling.
- A virtual D-pad is rendered below the canvas on screens narrower than 600 px.

---

## 12. File Execution Order

```
index.html
  └── <script type="module" src="src/main.js">
        ├── import constants.js
        ├── import EventBus.js
        ├── import GameState.js
        ├── import GameLoop.js
        ├── import InputController.js
        ├── import Renderer.js  (imports sub-renderers, ParticleSystem)
        ├── import ScoreManager.js + LeaderboardManager.js
        ├── import AudioManager.js
        └── wire all together → GameLoop.start()
```

---

## 13. Out of Scope (v1)

- Server-side leaderboard / multiplayer
- Custom skins or level editor
- PWA / Service Worker offline caching
- WebGL renderer (Canvas 2D is sufficient)

---

## 14. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| ES6 modules blocked on `file://` in some browsers | Document: serve via `npx serve` or VS Code Live Server |
| Web Audio API requires user gesture before init | Unlock AudioContext on first keypress/tap |
| High particle count causing frame drops | Object-pool particles; cap at 200 active particles |
| Touch swipe conflicting with page scroll | `e.preventDefault()` on touch events within canvas area |
| LocalStorage quota exceeded | Limit leaderboard to top 10; catch QuotaExceededError |
