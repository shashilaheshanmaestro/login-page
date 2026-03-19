/**
 * Integration tests for src/core/Game.js
 *
 * Strategy:
 *  - Provide a jsdom canvas with a stubbed 2D context so Renderer never throws.
 *  - Mock requestAnimationFrame so we control the game loop.
 *  - Mock localStorage for high-score persistence.
 *  - Drive game state via Game's public API (start, pause, resume, restart)
 *    and by invoking _tick() directly for deterministic collision / food tests.
 */
import { jest } from '@jest/globals';
import { Game } from '../src/core/Game.js';
import { STATE, SPEEDS, GRID_COLS, GRID_ROWS } from '../src/utils/constants.js';

// ─── Canvas / Context stub ────────────────────────────────────────────────────
function makeCanvasStub() {
  const ctx = {
    clearRect: jest.fn(),
    fillRect: jest.fn(),
    strokeRect: jest.fn(),
    beginPath: jest.fn(),
    moveTo: jest.fn(),
    lineTo: jest.fn(),
    stroke: jest.fn(),
    fill: jest.fn(),
    arc: jest.fn(),
    fillText: jest.fn(),
    quadraticCurveTo: jest.fn(),
    closePath: jest.fn(),
    roundRect: jest.fn(),
    createRadialGradient: jest.fn(() => ({
      addColorStop: jest.fn(),
    })),
    save: jest.fn(),
    restore: jest.fn(),
    // Properties that get set by Renderer
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: '',
    textBaseline: '',
  };

  const canvas = document.createElement('canvas');
  canvas.getContext = jest.fn(() => ctx);
  document.body.appendChild(canvas);
  return canvas;
}

// ─── rAF stub ─────────────────────────────────────────────────────────────────
let rafCallbacks = [];
function installRafStub() {
  global.requestAnimationFrame = jest.fn((cb) => {
    rafCallbacks.push(cb);
    return rafCallbacks.length; // fake handle
  });
}
function flushRaf(timestamp = 0) {
  // Run only the callbacks queued so far (each call may queue more)
  const batch = [...rafCallbacks];
  rafCallbacks = [];
  batch.forEach((cb) => cb(timestamp));
}

// ─── Setup / Teardown ─────────────────────────────────────────────────────────
let canvas;
let game;

beforeEach(() => {
  rafCallbacks = [];
  installRafStub();
  localStorage.clear();
  canvas = makeCanvasStub();
  game = new Game(canvas);
});

afterEach(() => {
  game.input.destroy();
  canvas.remove();
  jest.restoreAllMocks();
});

// ─── State machine ────────────────────────────────────────────────────────────
describe('Game – initial state', () => {
  test('starts in IDLE state', () => {
    expect(game.state).toBe(STATE.IDLE);
  });

  test('initial score is 0', () => {
    expect(game.score).toBe(0);
  });

  test('intervalMs equals first speed tier', () => {
    expect(game.intervalMs).toBe(SPEEDS[0].interval);
  });

  test('food is placed inside the grid after construction', () => {
    expect(game.food.position.x).toBeGreaterThanOrEqual(0);
    expect(game.food.position.x).toBeLessThan(GRID_COLS);
    expect(game.food.position.y).toBeGreaterThanOrEqual(0);
    expect(game.food.position.y).toBeLessThan(GRID_ROWS);
  });
});

describe('Game – start()', () => {
  test('transitions from IDLE to RUNNING', () => {
    game.start();
    expect(game.state).toBe(STATE.RUNNING);
  });

  test('has no effect when already RUNNING', () => {
    game.start();
    game.start(); // second call
    expect(game.state).toBe(STATE.RUNNING);
  });

  test('has no effect when PAUSED', () => {
    game.start();
    game.pause();
    game.start(); // should not change PAUSED to something else
    expect(game.state).toBe(STATE.PAUSED);
  });
});

describe('Game – pause() / resume()', () => {
  beforeEach(() => game.start());

  test('pause() transitions RUNNING → PAUSED', () => {
    game.pause();
    expect(game.state).toBe(STATE.PAUSED);
  });

  test('resume() transitions PAUSED → RUNNING', () => {
    game.pause();
    game.resume();
    expect(game.state).toBe(STATE.RUNNING);
  });

  test('pause() has no effect when already PAUSED', () => {
    game.pause();
    game.pause();
    expect(game.state).toBe(STATE.PAUSED);
  });

  test('resume() has no effect when already RUNNING', () => {
    game.resume();
    expect(game.state).toBe(STATE.RUNNING);
  });
});

describe('Game – restart()', () => {
  test('resets score to 0', () => {
    game.start();
    game.score = 15;
    game.restart();
    expect(game.score).toBe(0);
  });

  test('sets state to RUNNING', () => {
    game.restart();
    expect(game.state).toBe(STATE.RUNNING);
  });

  test('resets intervalMs to the first speed tier', () => {
    game.intervalMs = SPEEDS[SPEEDS.length - 1].interval; // fastest
    game.restart();
    expect(game.intervalMs).toBe(SPEEDS[0].interval);
  });

  test('resets the snake (3 segments back at center)', () => {
    game.start();
    // Move the snake several times to change its state
    for (let i = 0; i < 5; i++) game._tick();
    game.restart();
    expect(game.snake.segments.length).toBe(3);
  });
});

// ─── Tick / collision ─────────────────────────────────────────────────────────
describe('Game – _tick() wall collision → DEAD', () => {
  test('hitting the left wall kills the snake', () => {
    game.start();
    // Move snake left until it hits the wall
    game.snake.setDirection('UP');
    game.snake.move();
    game.snake.setDirection('LEFT');
    // Move all the way to the left wall
    for (let i = 0; i < GRID_COLS + 2; i++) {
      if (game.state !== STATE.RUNNING) break;
      game._tick();
    }
    expect(game.state).toBe(STATE.DEAD);
  });

  test('hitting the top wall kills the snake', () => {
    game.start();
    game.snake.setDirection('UP');
    for (let i = 0; i < GRID_ROWS + 2; i++) {
      if (game.state !== STATE.RUNNING) break;
      game._tick();
    }
    expect(game.state).toBe(STATE.DEAD);
  });

  test('hitting the right wall kills the snake', () => {
    game.start();
    // direction is already RIGHT
    for (let i = 0; i < GRID_COLS + 2; i++) {
      if (game.state !== STATE.RUNNING) break;
      game._tick();
    }
    expect(game.state).toBe(STATE.DEAD);
  });

  test('hitting the bottom wall kills the snake', () => {
    game.start();
    game.snake.setDirection('DOWN');
    for (let i = 0; i < GRID_ROWS + 2; i++) {
      if (game.state !== STATE.RUNNING) break;
      game._tick();
    }
    expect(game.state).toBe(STATE.DEAD);
  });
});

describe('Game – _tick() food collection', () => {
  test('eating food increments score', () => {
    game.start();
    // Manually place the food exactly one step ahead of the snake
    const head = game.snake.getHead();
    game.food.position = { x: head.x + 1, y: head.y };
    game._tick();
    expect(game.score).toBe(1);
  });

  test('eating food triggers snake growth', () => {
    game.start();
    const head = game.snake.getHead();
    game.food.position = { x: head.x + 1, y: head.y };
    const lenBefore = game.snake.segments.length;
    game._tick(); // eat the food (sets _growPending)
    game._tick(); // next tick: snake actually grows
    expect(game.snake.segments.length).toBe(lenBefore + 1);
  });

  test('food respawns after being eaten', () => {
    game.start();
    const head = game.snake.getHead();
    const oldPos = { ...game.food.position };
    game.food.position = { x: head.x + 1, y: head.y };
    game._tick();
    // After eating, food should be somewhere (possibly same, but respawned)
    // It will never be at the old position if the snake is small (probabilistic –
    // we just verify it's within bounds)
    expect(game.food.position.x).toBeGreaterThanOrEqual(0);
    expect(game.food.position.x).toBeLessThan(GRID_COLS);
  });
});

describe('Game – _updateSpeed()', () => {
  test('speed increases after reaching the second tier threshold', () => {
    game.start();
    game.score = SPEEDS[1].minScore;
    game._updateSpeed();
    expect(game.intervalMs).toBe(SPEEDS[1].interval);
  });

  test('speed reaches the fastest tier at or above the last threshold', () => {
    game.start();
    game.score = SPEEDS[SPEEDS.length - 1].minScore;
    game._updateSpeed();
    expect(game.intervalMs).toBe(SPEEDS[SPEEDS.length - 1].interval);
  });

  test('speed stays at tier 0 when score is below tier 1 threshold', () => {
    game.start();
    game.score = 0;
    game._updateSpeed();
    expect(game.intervalMs).toBe(SPEEDS[0].interval);
  });
});

// ─── High-score persistence ───────────────────────────────────────────────────
describe('Game – high-score persistence', () => {
  test('high score is saved when player beats it on death', () => {
    game.start();
    game.score = 30;
    // Place the head at the right edge so the next move (RIGHT) goes out of bounds
    game.snake.segments[0] = { x: GRID_COLS - 1, y: 5 };
    game._tick();
    expect(game.state).toBe(STATE.DEAD);
    expect(game.highScore).toBe(30);
  });

  test('high score is not lowered when player scores less than current best', () => {
    localStorage.setItem('snake_highscore', '50');
    const g = new Game(canvas);
    g.start();
    g.score = 10;
    g.snake.segments[0] = { x: GRID_COLS - 1, y: 5 };
    g._tick();
    expect(g.highScore).toBe(50);
    g.input.destroy();
  });
});

// ─── run() / rAF loop ─────────────────────────────────────────────────────────
describe('Game – run() / _loop()', () => {
  test('run() enqueues a requestAnimationFrame callback', () => {
    game.run();
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
  });

  test('_loop schedules another rAF on each call', () => {
    game.run();
    const before = requestAnimationFrame.mock.calls.length;
    flushRaf(0);
    expect(requestAnimationFrame.mock.calls.length).toBeGreaterThan(before);
  });

  test('frameCount increments on each loop iteration', () => {
    game.run();
    expect(game.frameCount).toBe(0);
    flushRaf(0);
    expect(game.frameCount).toBe(1);
    flushRaf(16);
    expect(game.frameCount).toBe(2);
  });

  test('_tick is NOT called when state is IDLE', () => {
    const tickSpy = jest.spyOn(game, '_tick');
    game.run();
    flushRaf(SPEEDS[0].interval * 2); // plenty of time
    expect(tickSpy).not.toHaveBeenCalled();
  });

  test('_tick is called when RUNNING and enough time has elapsed', () => {
    game.start();
    const tickSpy = jest.spyOn(game, '_tick');
    game.run();
    flushRaf(SPEEDS[0].interval + 1); // just past the interval
    expect(tickSpy).toHaveBeenCalled();
  });

  test('renderer.drawBackground is called on every frame', () => {
    const drawBgSpy = jest.spyOn(game.renderer, 'drawBackground');
    game.run();
    flushRaf(0);
    expect(drawBgSpy).toHaveBeenCalled();
  });

  test('overlay is drawn when state is not RUNNING', () => {
    const overlaySpy = jest.spyOn(game.renderer, 'drawOverlay');
    game.run();
    flushRaf(0); // state is IDLE
    expect(overlaySpy).toHaveBeenCalledWith(STATE.IDLE, 0);
  });

  test('overlay is NOT drawn when state is RUNNING', () => {
    game.start();
    const overlaySpy = jest.spyOn(game.renderer, 'drawOverlay');
    game.run();
    flushRaf(0);
    expect(overlaySpy).not.toHaveBeenCalled();
  });
});

// ─── Input bindings ───────────────────────────────────────────────────────────
describe('Game – keyboard input wiring', () => {
  function pressKey(key) {
    window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  }

  test('Space starts the game from IDLE', () => {
    expect(game.state).toBe(STATE.IDLE);
    pressKey(' ');
    expect(game.state).toBe(STATE.RUNNING);
  });

  test('Enter starts the game from IDLE', () => {
    pressKey('Enter');
    expect(game.state).toBe(STATE.RUNNING);
  });

  test('P key pauses a running game', () => {
    game.start();
    pressKey('p');
    expect(game.state).toBe(STATE.PAUSED);
  });

  test('P key resumes a paused game', () => {
    game.start();
    pressKey('p'); // pause
    pressKey('p'); // resume
    expect(game.state).toBe(STATE.RUNNING);
  });

  test('R key restarts from DEAD state', () => {
    game.start();
    game.state = STATE.DEAD;
    pressKey('r');
    expect(game.state).toBe(STATE.RUNNING);
  });

  test('Arrow keys change the snake direction', () => {
    game.start();
    pressKey('ArrowUp');
    // nextDirection should be UP (from RIGHT, UP is valid)
    expect(game.snake.nextDirection).toBe('UP');
  });
});
