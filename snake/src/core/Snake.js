import { DIRECTIONS, OPPOSITES, GRID_COLS, GRID_ROWS } from '../utils/constants.js';

export class Snake {
  constructor() {
    this.reset();
  }

  reset() {
    const cx = Math.floor(GRID_COLS / 2);
    const cy = Math.floor(GRID_ROWS / 2);
    this.segments      = [{ x: cx, y: cy }, { x: cx - 1, y: cy }, { x: cx - 2, y: cy }];
    this.direction     = 'RIGHT';
    this.nextDirection = 'RIGHT';
    this._growPending  = false;
  }

  setDirection(dir) {
    // Ignore opposite direction (no 180° reversal)
    if (OPPOSITES[this.direction] !== dir) {
      this.nextDirection = dir;
    }
  }

  move() {
    this.direction = this.nextDirection;
    const delta = DIRECTIONS[this.direction];
    const head  = this.segments[0];
    const newHead = { x: head.x + delta.x, y: head.y + delta.y };

    this.segments.unshift(newHead);

    if (this._growPending) {
      this._growPending = false; // keep tail
    } else {
      this.segments.pop();
    }
  }

  grow() {
    this._growPending = true;
  }

  getHead() {
    return this.segments[0];
  }

  getOccupiedCells() {
    return [...this.segments];
  }
}
