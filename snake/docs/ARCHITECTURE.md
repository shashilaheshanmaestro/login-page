# Snake Game — System Architecture

## Overview

A browser-based Snake game built with vanilla HTML, CSS, and JavaScript.
No frameworks, no build tools, no dependencies. Runs directly in any modern browser.

---

## Tech Stack

| Layer       | Technology            | Rationale                              |
|-------------|-----------------------|----------------------------------------|
| Markup      | HTML5                 | Semantic structure, `<canvas>` element |
| Styling     | CSS3                  | Layout, animations, responsive design  |
| Logic       | Vanilla JavaScript ES6+ | Game loop, state machine, DOM control |
| Rendering   | HTML5 Canvas 2D API   | Pixel-accurate grid rendering          |
| Storage     | localStorage          | Persist high score across sessions     |

---

## Folder Structure

```
snake/
├── index.html                  # Entry point — shell, canvas, UI overlays
├── assets/
│   └── sounds/                 # Optional SFX (eat, die) — reserved
├── src/
│   ├── core/
│   │   ├── Game.js             # Game state machine & main loop
│   │   ├── Snake.js            # Snake entity: body, movement, growth
│   │   ├── Food.js             # Food entity: spawn logic
│   │   └── Collision.js        # Collision detection helpers
│   ├── ui/
│   │   ├── Renderer.js         # Canvas drawing: grid, snake, food, overlays
│   │   └── InputHandler.js     # Keyboard & touch input mapping
│   └── utils/
│       ├── constants.js        # Grid size, speed tiers, colors, keycodes
│       └── storage.js          # localStorage read/write for high score
├── styles/
│   └── main.css                # All styles — layout, overlays, animations
└── docs/
    ├── ARCHITECTURE.md         # This file
    └── DATA_MODELS.md          # Entity shapes & state contracts
```

---

## Component Architecture

```
index.html
  └── <canvas id="gameCanvas">    ← Renderer writes here
  └── #overlay (start/pause/gameover screens)

Game.js  (orchestrator)
  ├── owns: Snake, Food, Renderer, InputHandler
  ├── runs: requestAnimationFrame game loop
  └── manages: GameState enum transitions

Snake.js  (entity)
  ├── state: segments[], direction, nextDirection, length
  └── methods: move(), grow(), reset()

Food.js  (entity)
  ├── state: position {x, y}
  └── methods: respawn(occupiedCells)

Collision.js  (pure functions)
  ├── wallCollision(head, gridW, gridH) → boolean
  └── selfCollision(head, body[]) → boolean

Renderer.js  (output)
  ├── drawGrid()
  ├── drawSnake(segments)
  ├── drawFood(position)
  └── drawScore(score, highScore)

InputHandler.js  (input)
  ├── listenKeyboard()
  └── listenTouch()          ← swipe support for mobile
```

---

## Game State Machine

```
         ┌─────────┐
         │  IDLE   │  (initial load, waiting for player)
         └────┬────┘
              │ Space / Enter
         ┌────▼────┐
         │ RUNNING │◄──────────────┐
         └────┬────┘               │
        ┌─────┴──────┐             │
        │            │             │
   P key/blur   collision       Space (resume)
        │            │             │
   ┌────▼───┐   ┌────▼────┐        │
   │ PAUSED │   │  DEAD   │        │
   └────┬───┘   └────┬────┘        │
        │             │            │
        └─────────────┘            │
                   R / Enter ──────┘
```

---

## Rendering Pipeline (per frame)

1. Clear canvas
2. Draw background grid
3. Draw food (pulsing animation via frame counter)
4. Draw snake body segments
5. Draw snake head (distinct color)
6. Draw HUD: score + high score
7. If state != RUNNING → draw overlay panel

---

## Speed Progression

| Score Range | Interval (ms) | Label    |
|-------------|---------------|----------|
| 0–9         | 150           | Normal   |
| 10–19       | 120           | Fast     |
| 20–39       | 90            | Faster   |
| 40+         | 60            | Max      |

---

## Constraints & Decisions

- **No canvas scaling on resize** — fixed 600×600 canvas, centered via CSS flex.
- **Grid unit** = 20px → 30×30 cell grid.
- **Direction buffer** — only one pending direction queued to prevent reverse glitch on fast input.
- **Food never spawns on snake** — `respawn()` receives occupied cells and retries.
- **High score** persisted in `localStorage` key `snake_highscore`.
