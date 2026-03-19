/**
 * Unit tests for src/core/Collision.js
 */
import { wallCollision, selfCollision } from '../src/core/Collision.js';
import { GRID_COLS, GRID_ROWS } from '../src/utils/constants.js';

describe('wallCollision', () => {
  // --- should NOT collide ---
  test('returns false for a head at top-left corner (0, 0)', () => {
    expect(wallCollision({ x: 0, y: 0 })).toBe(false);
  });

  test('returns false for a head at bottom-right corner (GRID_COLS-1, GRID_ROWS-1)', () => {
    expect(wallCollision({ x: GRID_COLS - 1, y: GRID_ROWS - 1 })).toBe(false);
  });

  test('returns false for a head at top-right corner', () => {
    expect(wallCollision({ x: GRID_COLS - 1, y: 0 })).toBe(false);
  });

  test('returns false for a head at bottom-left corner', () => {
    expect(wallCollision({ x: 0, y: GRID_ROWS - 1 })).toBe(false);
  });

  test('returns false for a head in the center of the grid', () => {
    expect(wallCollision({ x: Math.floor(GRID_COLS / 2), y: Math.floor(GRID_ROWS / 2) })).toBe(false);
  });

  // --- should collide ---
  test('returns true when x < 0 (left wall)', () => {
    expect(wallCollision({ x: -1, y: 5 })).toBe(true);
  });

  test('returns true when x >= GRID_COLS (right wall)', () => {
    expect(wallCollision({ x: GRID_COLS, y: 5 })).toBe(true);
  });

  test('returns true when y < 0 (top wall)', () => {
    expect(wallCollision({ x: 5, y: -1 })).toBe(true);
  });

  test('returns true when y >= GRID_ROWS (bottom wall)', () => {
    expect(wallCollision({ x: 5, y: GRID_ROWS })).toBe(true);
  });

  test('returns true for deeply out-of-bounds position', () => {
    expect(wallCollision({ x: -100, y: -100 })).toBe(true);
    expect(wallCollision({ x: 1000, y: 1000 })).toBe(true);
  });
});

describe('selfCollision', () => {
  // --- should NOT collide ---
  test('returns false when head does not overlap any body segment', () => {
    const segments = [
      { x: 5, y: 5 }, // head
      { x: 4, y: 5 },
      { x: 3, y: 5 },
    ];
    expect(selfCollision(segments[0], segments)).toBe(false);
  });

  test('returns false for a snake with only one segment (just head)', () => {
    const segments = [{ x: 5, y: 5 }];
    expect(selfCollision(segments[0], segments)).toBe(false);
  });

  test('returns false for a two-segment snake where head != body', () => {
    const segments = [{ x: 6, y: 5 }, { x: 5, y: 5 }];
    expect(selfCollision(segments[0], segments)).toBe(false);
  });

  // --- should collide ---
  test('returns true when head matches a body segment (index 1)', () => {
    const segments = [
      { x: 5, y: 5 }, // head collides with next
      { x: 5, y: 5 },
      { x: 4, y: 5 },
    ];
    expect(selfCollision(segments[0], segments)).toBe(true);
  });

  test('returns true when head matches a segment deep in the body', () => {
    const segments = [
      { x: 3, y: 5 }, // head
      { x: 4, y: 5 },
      { x: 5, y: 5 },
      { x: 5, y: 6 },
      { x: 4, y: 6 },
      { x: 3, y: 6 },
      { x: 3, y: 5 }, // same as head – deep tail loop
    ];
    expect(selfCollision(segments[0], segments)).toBe(true);
  });

  test('ignores segment at index 0 (head does not collide with itself)', () => {
    // segments[0] is the head; selfCollision should only check slice(1)
    const segments = [{ x: 5, y: 5 }];
    // Duplicating the head value at index 0 – but there's nothing at index 1+
    expect(selfCollision({ x: 5, y: 5 }, segments)).toBe(false);
  });

  test('returns true with an L-shaped snake that folds back into itself', () => {
    // Simulates a spiral where the head is on position already occupied
    const segments = [
      { x: 2, y: 0 }, // head
      { x: 1, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 2, y: 0 }, // overlaps head
    ];
    expect(selfCollision(segments[0], segments)).toBe(true);
  });
});
