/**
 * Unit tests for src/core/Food.js
 */
import { Food } from '../src/core/Food.js';
import { GRID_COLS, GRID_ROWS } from '../src/utils/constants.js';

describe('Food – construction', () => {
  test('initialises with a valid position object', () => {
    const food = new Food();
    expect(food.position).toBeDefined();
    expect(typeof food.position.x).toBe('number');
    expect(typeof food.position.y).toBe('number');
  });
});

describe('Food – respawn', () => {
  let food;

  beforeEach(() => {
    food = new Food();
  });

  test('places food within grid bounds', () => {
    food.respawn([]);
    expect(food.position.x).toBeGreaterThanOrEqual(0);
    expect(food.position.x).toBeLessThan(GRID_COLS);
    expect(food.position.y).toBeGreaterThanOrEqual(0);
    expect(food.position.y).toBeLessThan(GRID_ROWS);
  });

  test('never places food on an occupied cell', () => {
    // Fill almost the entire board, leaving only one free cell
    const occupied = [];
    const freeX = 5;
    const freeY = 7;
    for (let x = 0; x < GRID_COLS; x++) {
      for (let y = 0; y < GRID_ROWS; y++) {
        if (!(x === freeX && y === freeY)) {
          occupied.push({ x, y });
        }
      }
    }
    food.respawn(occupied);
    expect(food.position).toEqual({ x: freeX, y: freeY });
  });

  test('does not move food when the board is completely full', () => {
    const occupied = [];
    for (let x = 0; x < GRID_COLS; x++) {
      for (let y = 0; y < GRID_ROWS; y++) {
        occupied.push({ x, y });
      }
    }
    const before = { ...food.position };
    food.respawn(occupied);
    // When the board is full, respawn() returns early – position unchanged
    expect(food.position).toEqual(before);
  });

  test('respawn with empty occupied array always produces valid coords', () => {
    for (let i = 0; i < 20; i++) {
      food.respawn([]);
      expect(food.position.x).toBeGreaterThanOrEqual(0);
      expect(food.position.x).toBeLessThan(GRID_COLS);
      expect(food.position.y).toBeGreaterThanOrEqual(0);
      expect(food.position.y).toBeLessThan(GRID_ROWS);
    }
  });

  test('respawn avoids the current snake body', () => {
    // Occupy an L-shaped region and verify food is not placed there
    const occupied = [
      { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 },
      { x: 0, y: 1 }, { x: 0, y: 2 },
    ];
    for (let i = 0; i < 30; i++) {
      food.respawn(occupied);
      const isOccupied = occupied.some(
        (c) => c.x === food.position.x && c.y === food.position.y
      );
      expect(isOccupied).toBe(false);
    }
  });

  test('uses randomness – position can change across respawns', () => {
    const positions = new Set();
    for (let i = 0; i < 50; i++) {
      food.respawn([]);
      positions.add(`${food.position.x},${food.position.y}`);
    }
    // Over 50 respawns on a 30×30 grid, we should see at least a few distinct positions
    expect(positions.size).toBeGreaterThan(1);
  });
});
