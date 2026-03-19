/**
 * Unit tests for src/utils/constants.js
 * Validates all exported values are self-consistent and correctly shaped.
 */
import {
  GRID_COLS,
  GRID_ROWS,
  CELL_SIZE,
  CANVAS_W,
  CANVAS_H,
  COLORS,
  SPEEDS,
  DIRECTIONS,
  OPPOSITES,
  STATE,
  LS_KEY,
} from '../src/utils/constants.js';

describe('constants – grid dimensions', () => {
  test('CANVAS_W equals GRID_COLS * CELL_SIZE', () => {
    expect(CANVAS_W).toBe(GRID_COLS * CELL_SIZE);
  });

  test('CANVAS_H equals GRID_ROWS * CELL_SIZE', () => {
    expect(CANVAS_H).toBe(GRID_ROWS * CELL_SIZE);
  });

  test('GRID_COLS and GRID_ROWS are positive integers', () => {
    expect(Number.isInteger(GRID_COLS)).toBe(true);
    expect(GRID_COLS).toBeGreaterThan(0);
    expect(Number.isInteger(GRID_ROWS)).toBe(true);
    expect(GRID_ROWS).toBeGreaterThan(0);
  });

  test('CELL_SIZE is a positive number', () => {
    expect(CELL_SIZE).toBeGreaterThan(0);
  });
});

describe('constants – COLORS', () => {
  const required = ['background', 'gridLine', 'snakeHead', 'snakeBody', 'food', 'foodGlow', 'hudText', 'overlayBg'];

  test.each(required)('COLORS.%s is defined', (key) => {
    expect(COLORS[key]).toBeDefined();
    expect(typeof COLORS[key]).toBe('string');
    expect(COLORS[key].length).toBeGreaterThan(0);
  });
});

describe('constants – SPEEDS', () => {
  test('SPEEDS is a non-empty array', () => {
    expect(Array.isArray(SPEEDS)).toBe(true);
    expect(SPEEDS.length).toBeGreaterThan(0);
  });

  test('first speed tier starts at minScore 0', () => {
    expect(SPEEDS[0].minScore).toBe(0);
  });

  test('each tier has a positive interval', () => {
    SPEEDS.forEach((tier) => {
      expect(tier.interval).toBeGreaterThan(0);
    });
  });

  test('speed tiers are ordered by ascending minScore', () => {
    for (let i = 1; i < SPEEDS.length; i++) {
      expect(SPEEDS[i].minScore).toBeGreaterThan(SPEEDS[i - 1].minScore);
    }
  });

  test('speed tiers have decreasing (faster) intervals at higher scores', () => {
    for (let i = 1; i < SPEEDS.length; i++) {
      expect(SPEEDS[i].interval).toBeLessThan(SPEEDS[i - 1].interval);
    }
  });
});

describe('constants – DIRECTIONS', () => {
  const dirs = ['UP', 'DOWN', 'LEFT', 'RIGHT'];

  test.each(dirs)('DIRECTIONS.%s has integer x and y deltas', (dir) => {
    expect(DIRECTIONS[dir]).toBeDefined();
    expect(Number.isInteger(DIRECTIONS[dir].x)).toBe(true);
    expect(Number.isInteger(DIRECTIONS[dir].y)).toBe(true);
  });

  test('UP moves y by -1', () => expect(DIRECTIONS.UP).toEqual({ x: 0, y: -1 }));
  test('DOWN moves y by +1', () => expect(DIRECTIONS.DOWN).toEqual({ x: 0, y: 1 }));
  test('LEFT moves x by -1', () => expect(DIRECTIONS.LEFT).toEqual({ x: -1, y: 0 }));
  test('RIGHT moves x by +1', () => expect(DIRECTIONS.RIGHT).toEqual({ x: 1, y: 0 }));
});

describe('constants – OPPOSITES', () => {
  test('UP opposite is DOWN', () => expect(OPPOSITES.UP).toBe('DOWN'));
  test('DOWN opposite is UP', () => expect(OPPOSITES.DOWN).toBe('UP'));
  test('LEFT opposite is RIGHT', () => expect(OPPOSITES.LEFT).toBe('RIGHT'));
  test('RIGHT opposite is LEFT', () => expect(OPPOSITES.RIGHT).toBe('LEFT'));

  test('opposites are symmetric', () => {
    Object.entries(OPPOSITES).forEach(([dir, opp]) => {
      expect(OPPOSITES[opp]).toBe(dir);
    });
  });
});

describe('constants – STATE', () => {
  const required = ['IDLE', 'RUNNING', 'PAUSED', 'DEAD'];

  test.each(required)('STATE.%s is a non-empty string', (s) => {
    expect(typeof STATE[s]).toBe('string');
    expect(STATE[s].length).toBeGreaterThan(0);
  });

  test('all state values are unique', () => {
    const values = Object.values(STATE);
    expect(new Set(values).size).toBe(values.length);
  });
});

describe('constants – LS_KEY', () => {
  test('LS_KEY is a non-empty string', () => {
    expect(typeof LS_KEY).toBe('string');
    expect(LS_KEY.length).toBeGreaterThan(0);
  });
});
