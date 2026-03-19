import { describe, it, expect } from 'vitest';
import {
  GRID_SIZE,
  CELL_SIZE,
  BOARD_SIZE,
  INITIAL_SPEED,
  SPEED_INCREMENT,
  MIN_SPEED,
  DIRECTIONS,
  OPPOSITE_DIRECTIONS,
  KEY_MAP,
  GAME_STATUS,
  INITIAL_SNAKE,
  SCORES_KEY,
} from '../constants/gameConstants';

describe('gameConstants', () => {
  describe('grid dimensions', () => {
    it('GRID_SIZE is 20', () => {
      expect(GRID_SIZE).toBe(20);
    });

    it('CELL_SIZE is 24', () => {
      expect(CELL_SIZE).toBe(24);
    });

    it('BOARD_SIZE equals GRID_SIZE * CELL_SIZE', () => {
      expect(BOARD_SIZE).toBe(GRID_SIZE * CELL_SIZE);
      expect(BOARD_SIZE).toBe(480);
    });
  });

  describe('speed settings', () => {
    it('INITIAL_SPEED is 150ms', () => {
      expect(INITIAL_SPEED).toBe(150);
    });

    it('SPEED_INCREMENT is 5ms', () => {
      expect(SPEED_INCREMENT).toBe(5);
    });

    it('MIN_SPEED is 60ms', () => {
      expect(MIN_SPEED).toBe(60);
    });

    it('MIN_SPEED is less than INITIAL_SPEED', () => {
      expect(MIN_SPEED).toBeLessThan(INITIAL_SPEED);
    });
  });

  describe('DIRECTIONS', () => {
    it('has all four cardinal directions', () => {
      expect(DIRECTIONS).toHaveProperty('UP');
      expect(DIRECTIONS).toHaveProperty('DOWN');
      expect(DIRECTIONS).toHaveProperty('LEFT');
      expect(DIRECTIONS).toHaveProperty('RIGHT');
    });

    it('UP moves y by -1', () => {
      expect(DIRECTIONS.UP).toEqual({ x: 0, y: -1 });
    });

    it('DOWN moves y by +1', () => {
      expect(DIRECTIONS.DOWN).toEqual({ x: 0, y: 1 });
    });

    it('LEFT moves x by -1', () => {
      expect(DIRECTIONS.LEFT).toEqual({ x: -1, y: 0 });
    });

    it('RIGHT moves x by +1', () => {
      expect(DIRECTIONS.RIGHT).toEqual({ x: 1, y: 0 });
    });

    it('all direction deltas are unit vectors (magnitude 1)', () => {
      Object.values(DIRECTIONS).forEach((d) => {
        const magnitude = Math.abs(d.x) + Math.abs(d.y);
        expect(magnitude).toBe(1);
      });
    });

    it('opposite directions cancel each other out', () => {
      const up = DIRECTIONS.UP;
      const down = DIRECTIONS.DOWN;
      expect(up.x + down.x).toBe(0);
      expect(up.y + down.y).toBe(0);

      const left = DIRECTIONS.LEFT;
      const right = DIRECTIONS.RIGHT;
      expect(left.x + right.x).toBe(0);
      expect(left.y + right.y).toBe(0);
    });
  });

  describe('OPPOSITE_DIRECTIONS', () => {
    it('UP is opposite of DOWN', () => {
      expect(OPPOSITE_DIRECTIONS.UP).toBe('DOWN');
      expect(OPPOSITE_DIRECTIONS.DOWN).toBe('UP');
    });

    it('LEFT is opposite of RIGHT', () => {
      expect(OPPOSITE_DIRECTIONS.LEFT).toBe('RIGHT');
      expect(OPPOSITE_DIRECTIONS.RIGHT).toBe('LEFT');
    });

    it('is symmetric — every direction maps to its true opposite', () => {
      Object.entries(OPPOSITE_DIRECTIONS).forEach(([dir, opp]) => {
        expect(OPPOSITE_DIRECTIONS[opp]).toBe(dir);
      });
    });

    it('has exactly 4 entries', () => {
      expect(Object.keys(OPPOSITE_DIRECTIONS)).toHaveLength(4);
    });
  });

  describe('KEY_MAP', () => {
    it('maps arrow keys to directions', () => {
      expect(KEY_MAP['ArrowUp']).toBe('UP');
      expect(KEY_MAP['ArrowDown']).toBe('DOWN');
      expect(KEY_MAP['ArrowLeft']).toBe('LEFT');
      expect(KEY_MAP['ArrowRight']).toBe('RIGHT');
    });

    it('maps lowercase WASD to directions', () => {
      expect(KEY_MAP['w']).toBe('UP');
      expect(KEY_MAP['s']).toBe('DOWN');
      expect(KEY_MAP['a']).toBe('LEFT');
      expect(KEY_MAP['d']).toBe('RIGHT');
    });

    it('maps uppercase WASD to directions', () => {
      expect(KEY_MAP['W']).toBe('UP');
      expect(KEY_MAP['S']).toBe('DOWN');
      expect(KEY_MAP['A']).toBe('LEFT');
      expect(KEY_MAP['D']).toBe('RIGHT');
    });

    it('all mapped values are valid direction names', () => {
      const validDirs = new Set(Object.keys(DIRECTIONS));
      Object.values(KEY_MAP).forEach((dir) => {
        expect(validDirs.has(dir)).toBe(true);
      });
    });
  });

  describe('GAME_STATUS', () => {
    it('has IDLE status', () => {
      expect(GAME_STATUS.IDLE).toBe('IDLE');
    });

    it('has RUNNING status', () => {
      expect(GAME_STATUS.RUNNING).toBe('RUNNING');
    });

    it('has PAUSED status', () => {
      expect(GAME_STATUS.PAUSED).toBe('PAUSED');
    });

    it('has GAME_OVER status', () => {
      expect(GAME_STATUS.GAME_OVER).toBe('GAME_OVER');
    });

    it('has exactly 4 statuses', () => {
      expect(Object.keys(GAME_STATUS)).toHaveLength(4);
    });

    it('all status values are non-empty strings', () => {
      Object.values(GAME_STATUS).forEach((s) => {
        expect(typeof s).toBe('string');
        expect(s.length).toBeGreaterThan(0);
      });
    });
  });

  describe('INITIAL_SNAKE', () => {
    it('starts with 3 segments', () => {
      expect(INITIAL_SNAKE).toHaveLength(3);
    });

    it('head is at (10, 10)', () => {
      expect(INITIAL_SNAKE[0]).toEqual({ x: 10, y: 10 });
    });

    it('all segments are within grid bounds', () => {
      INITIAL_SNAKE.forEach((seg) => {
        expect(seg.x).toBeGreaterThanOrEqual(0);
        expect(seg.x).toBeLessThan(GRID_SIZE);
        expect(seg.y).toBeGreaterThanOrEqual(0);
        expect(seg.y).toBeLessThan(GRID_SIZE);
      });
    });

    it('segments are horizontally contiguous moving left', () => {
      // Default direction is RIGHT, so body extends to the left
      expect(INITIAL_SNAKE[1]).toEqual({ x: 9, y: 10 });
      expect(INITIAL_SNAKE[2]).toEqual({ x: 8, y: 10 });
    });

    it('no duplicate positions', () => {
      const positions = INITIAL_SNAKE.map((s) => `${s.x},${s.y}`);
      const unique = new Set(positions);
      expect(unique.size).toBe(INITIAL_SNAKE.length);
    });
  });

  describe('SCORES_KEY', () => {
    it('is a non-empty string', () => {
      expect(typeof SCORES_KEY).toBe('string');
      expect(SCORES_KEY.length).toBeGreaterThan(0);
    });

    it('equals snakeHighScore', () => {
      expect(SCORES_KEY).toBe('snakeHighScore');
    });
  });
});
