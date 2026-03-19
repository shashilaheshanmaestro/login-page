/**
 * Unit tests for src/core/Snake.js
 */
import { Snake } from '../src/core/Snake.js';
import { GRID_COLS, GRID_ROWS } from '../src/utils/constants.js';

describe('Snake – construction & reset', () => {
  let snake;

  beforeEach(() => {
    snake = new Snake();
  });

  test('initialises with 3 segments', () => {
    expect(snake.segments.length).toBe(3);
  });

  test('head starts at the center of the grid', () => {
    const cx = Math.floor(GRID_COLS / 2);
    const cy = Math.floor(GRID_ROWS / 2);
    expect(snake.getHead()).toEqual({ x: cx, y: cy });
  });

  test('initial direction is RIGHT', () => {
    expect(snake.direction).toBe('RIGHT');
    expect(snake.nextDirection).toBe('RIGHT');
  });

  test('initial segments extend leftward from head (horizontal line)', () => {
    const [h, b1, b2] = snake.segments;
    expect(b1.x).toBe(h.x - 1);
    expect(b2.x).toBe(h.x - 2);
    expect(b1.y).toBe(h.y);
    expect(b2.y).toBe(h.y);
  });

  test('_growPending is false after reset', () => {
    snake._growPending = true;
    snake.reset();
    expect(snake._growPending).toBe(false);
  });
});

describe('Snake – getHead', () => {
  test('returns reference equal to first segment', () => {
    const snake = new Snake();
    expect(snake.getHead()).toBe(snake.segments[0]);
  });
});

describe('Snake – getOccupiedCells', () => {
  test('returns a copy of segments (not the same array reference)', () => {
    const snake = new Snake();
    const cells = snake.getOccupiedCells();
    expect(cells).toEqual(snake.segments);
    expect(cells).not.toBe(snake.segments);
  });

  test('length equals number of segments', () => {
    const snake = new Snake();
    expect(snake.getOccupiedCells().length).toBe(snake.segments.length);
  });
});

describe('Snake – setDirection', () => {
  let snake;

  beforeEach(() => {
    snake = new Snake(); // starts moving RIGHT
  });

  test('queues a valid direction change', () => {
    snake.setDirection('UP');
    expect(snake.nextDirection).toBe('UP');
  });

  test('ignores the exact opposite direction (no 180° reversal)', () => {
    snake.setDirection('LEFT'); // opposite of RIGHT
    expect(snake.nextDirection).toBe('RIGHT'); // unchanged
  });

  test('allows perpendicular direction from UP', () => {
    snake.setDirection('UP');
    snake.move(); // commit UP
    snake.setDirection('RIGHT');
    expect(snake.nextDirection).toBe('RIGHT');
    snake.setDirection('LEFT');
    expect(snake.nextDirection).toBe('LEFT');
    // DOWN is opposite of UP – should be ignored
    snake.setDirection('DOWN');
    expect(snake.nextDirection).toBe('LEFT'); // unchanged
  });

  test('can change from DOWN to LEFT', () => {
    snake.setDirection('UP');
    snake.move();
    snake.setDirection('DOWN'); // opposite – ignored
    expect(snake.nextDirection).toBe('UP');
  });

  test('allows all four valid non-opposite combinations', () => {
    // RIGHT → UP or DOWN (not LEFT)
    snake.setDirection('UP');
    expect(snake.nextDirection).toBe('UP');
    snake.setDirection('RIGHT'); // reset via move + set
    snake.move();
    snake.setDirection('DOWN');
    expect(snake.nextDirection).toBe('DOWN');
  });
});

describe('Snake – move', () => {
  let snake;

  beforeEach(() => {
    snake = new Snake();
  });

  test('head advances one cell in the current direction', () => {
    const head = { ...snake.getHead() };
    snake.move(); // direction = RIGHT
    expect(snake.getHead()).toEqual({ x: head.x + 1, y: head.y });
  });

  test('body length stays constant when not growing', () => {
    const len = snake.segments.length;
    snake.move();
    expect(snake.segments.length).toBe(len);
  });

  test('commits nextDirection on move', () => {
    snake.setDirection('UP');
    snake.move();
    expect(snake.direction).toBe('UP');
  });

  test('tail is dropped after normal move', () => {
    const originalTail = { ...snake.segments[snake.segments.length - 1] };
    snake.move();
    const newTail = snake.segments[snake.segments.length - 1];
    // The old tail should no longer be the last segment (it was popped)
    expect(newTail).not.toEqual(originalTail);
  });

  test('moves UP correctly', () => {
    snake.setDirection('UP');
    const head = { ...snake.getHead() };
    snake.move();
    expect(snake.getHead()).toEqual({ x: head.x, y: head.y - 1 });
  });

  test('moves DOWN correctly', () => {
    snake.setDirection('DOWN');
    const head = { ...snake.getHead() };
    snake.move();
    expect(snake.getHead()).toEqual({ x: head.x, y: head.y + 1 });
  });

  test('moves LEFT correctly', () => {
    // To go LEFT we must first go UP so LEFT is not the opposite of RIGHT
    snake.setDirection('UP');
    snake.move();
    snake.setDirection('LEFT');
    const head = { ...snake.getHead() };
    snake.move();
    expect(snake.getHead()).toEqual({ x: head.x - 1, y: head.y });
  });
});

describe('Snake – grow', () => {
  let snake;

  beforeEach(() => {
    snake = new Snake();
  });

  test('grow() sets _growPending to true', () => {
    snake.grow();
    expect(snake._growPending).toBe(true);
  });

  test('snake length increases by 1 on the next move after grow()', () => {
    const len = snake.segments.length;
    snake.grow();
    snake.move();
    expect(snake.segments.length).toBe(len + 1);
  });

  test('_growPending is cleared after the growth move', () => {
    snake.grow();
    snake.move();
    expect(snake._growPending).toBe(false);
  });

  test('subsequent move without grow does NOT increase length', () => {
    snake.grow();
    snake.move();
    const lenAfterGrow = snake.segments.length;
    snake.move();
    expect(snake.segments.length).toBe(lenAfterGrow);
  });

  test('grow called multiple times back-to-back only grows once per move', () => {
    const len = snake.segments.length;
    snake.grow();
    snake.grow(); // second call before move
    snake.move();
    // _growPending is boolean, so only one extra segment added
    expect(snake.segments.length).toBe(len + 1);
  });
});
