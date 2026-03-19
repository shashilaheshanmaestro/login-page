import { GRID_COLS, GRID_ROWS } from '../utils/constants.js';

export class Food {
  constructor() {
    this.position = { x: 5, y: 5 };
  }

  respawn(occupiedCells) {
    const free = [];
    for (let x = 0; x < GRID_COLS; x++) {
      for (let y = 0; y < GRID_ROWS; y++) {
        if (!occupiedCells.some(c => c.x === x && c.y === y)) {
          free.push({ x, y });
        }
      }
    }
    if (free.length === 0) return; // board full (win condition)
    const pick = free[Math.floor(Math.random() * free.length)];
    this.position = pick;
  }
}
