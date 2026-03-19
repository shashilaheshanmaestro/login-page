import { GRID_COLS, GRID_ROWS } from '../utils/constants.js';

/**
 * Returns true if head is outside the grid boundaries.
 * @param {{ x: number, y: number }} head
 */
export function wallCollision(head) {
  return head.x < 0 || head.x >= GRID_COLS || head.y < 0 || head.y >= GRID_ROWS;
}

/**
 * Returns true if head overlaps any segment in body (index 1+).
 * @param {{ x: number, y: number }} head
 * @param {{ x: number, y: number }[]} segments  — full segments array incl. head at [0]
 */
export function selfCollision(head, segments) {
  return segments.slice(1).some(seg => seg.x === head.x && seg.y === head.y);
}
