import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import GameBoard from '../components/GameBoard';
import { GAME_STATUS, CELL_SIZE, BOARD_SIZE, GRID_SIZE } from '../constants/gameConstants';

const SAMPLE_SNAKE = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];
const SAMPLE_FOOD = { x: 5, y: 5 };

function renderBoard(overrides = {}) {
  const props = {
    snake: SAMPLE_SNAKE,
    food: SAMPLE_FOOD,
    status: GAME_STATUS.IDLE,
    onStart: vi.fn(),
    onPause: vi.fn(),
    ...overrides,
  };
  return render(<GameBoard {...props} />);
}

describe('GameBoard', () => {
  // ─── Board structure ─────────────────────────
  describe('board structure', () => {
    it('renders the game board wrapper', () => {
      renderBoard();
      expect(document.querySelector('.game-board-wrapper')).not.toBeNull();
    });

    it('board wrapper has correct pixel dimensions', () => {
      renderBoard();
      const wrapper = document.querySelector('.game-board-wrapper');
      expect(wrapper.style.width).toBe(`${BOARD_SIZE}px`);
      expect(wrapper.style.height).toBe(`${BOARD_SIZE}px`);
    });

    it('renders an SVG grid', () => {
      renderBoard();
      expect(document.querySelector('svg.grid-svg')).not.toBeNull();
    });

    it('SVG grid has correct dimensions', () => {
      renderBoard();
      const svg = document.querySelector('svg.grid-svg');
      expect(svg.getAttribute('width')).toBe(String(BOARD_SIZE));
      expect(svg.getAttribute('height')).toBe(String(BOARD_SIZE));
    });

    it('renders the correct number of grid lines', () => {
      renderBoard();
      // (GRID_SIZE + 1) vertical + (GRID_SIZE + 1) horizontal = 2 * 21 = 42 lines
      const lines = document.querySelectorAll('line');
      expect(lines.length).toBe(2 * (GRID_SIZE + 1));
    });
  });

  // ─── Snake rendering ─────────────────────────
  describe('snake rendering', () => {
    it('renders all snake segments', () => {
      renderBoard();
      const cells = document.querySelectorAll('.cell.snake-head, .cell.snake-body, .cell.snake-tail');
      expect(cells.length).toBe(SAMPLE_SNAKE.length);
    });

    it('head segment has snake-head class', () => {
      renderBoard();
      expect(document.querySelector('.cell.snake-head')).not.toBeNull();
    });

    it('tail segment has snake-tail class', () => {
      renderBoard();
      expect(document.querySelector('.cell.snake-tail')).not.toBeNull();
    });

    it('middle segments have snake-body class', () => {
      const longerSnake = [
        { x: 12, y: 10 },
        { x: 11, y: 10 },
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 },
      ];
      renderBoard({ snake: longerSnake });
      const bodySegs = document.querySelectorAll('.cell.snake-body');
      expect(bodySegs.length).toBe(3); // segments at index 1, 2, 3
    });

    it('head segment is positioned correctly', () => {
      renderBoard();
      const head = document.querySelector('.cell.snake-head');
      expect(head.style.left).toBe(`${SAMPLE_SNAKE[0].x * CELL_SIZE}px`);
      expect(head.style.top).toBe(`${SAMPLE_SNAKE[0].y * CELL_SIZE}px`);
    });

    it('head rotation is 90deg when moving right', () => {
      // Head at (10,10), neck at (9,10) → dx=1 → 90deg
      renderBoard();
      const head = document.querySelector('.cell.snake-head');
      expect(head.style.transform).toBe('rotate(90deg)');
    });

    it('head rotation is 270deg when moving left', () => {
      const leftSnake = [
        { x: 8, y: 10 },
        { x: 9, y: 10 },
        { x: 10, y: 10 },
      ];
      renderBoard({ snake: leftSnake });
      const head = document.querySelector('.cell.snake-head');
      expect(head.style.transform).toBe('rotate(270deg)');
    });

    it('head rotation is 180deg when moving down', () => {
      const downSnake = [
        { x: 10, y: 11 },
        { x: 10, y: 10 },
        { x: 10, y: 9 },
      ];
      renderBoard({ snake: downSnake });
      const head = document.querySelector('.cell.snake-head');
      expect(head.style.transform).toBe('rotate(180deg)');
    });

    it('head rotation is 0deg when moving up', () => {
      const upSnake = [
        { x: 10, y: 9 },
        { x: 10, y: 10 },
        { x: 10, y: 11 },
      ];
      renderBoard({ snake: upSnake });
      const head = document.querySelector('.cell.snake-head');
      expect(head.style.transform).toBe('rotate(0deg)');
    });

    it('each segment has correct width and height', () => {
      renderBoard();
      const head = document.querySelector('.cell.snake-head');
      expect(head.style.width).toBe(`${CELL_SIZE}px`);
      expect(head.style.height).toBe(`${CELL_SIZE}px`);
    });
  });

  // ─── Food rendering ──────────────────────────
  describe('food rendering', () => {
    it('renders the food cell', () => {
      renderBoard();
      expect(document.querySelector('.cell.food')).not.toBeNull();
    });

    it('food is positioned correctly', () => {
      renderBoard();
      const food = document.querySelector('.cell.food');
      expect(food.style.left).toBe(`${SAMPLE_FOOD.x * CELL_SIZE}px`);
      expect(food.style.top).toBe(`${SAMPLE_FOOD.y * CELL_SIZE}px`);
    });

    it('food has food-inner element', () => {
      renderBoard();
      expect(document.querySelector('.food-inner')).not.toBeNull();
    });

    it('food has correct dimensions', () => {
      renderBoard();
      const food = document.querySelector('.cell.food');
      expect(food.style.width).toBe(`${CELL_SIZE}px`);
      expect(food.style.height).toBe(`${CELL_SIZE}px`);
    });
  });

  // ─── Overlay ─────────────────────────────────
  describe('overlay', () => {
    it('shows overlay when IDLE', () => {
      renderBoard({ status: GAME_STATUS.IDLE });
      expect(document.querySelector('.board-overlay')).not.toBeNull();
    });

    it('shows overlay when PAUSED', () => {
      renderBoard({ status: GAME_STATUS.PAUSED });
      expect(document.querySelector('.board-overlay')).not.toBeNull();
    });

    it('shows overlay when GAME_OVER', () => {
      renderBoard({ status: GAME_STATUS.GAME_OVER });
      expect(document.querySelector('.board-overlay')).not.toBeNull();
    });

    it('does NOT show overlay when RUNNING', () => {
      renderBoard({ status: GAME_STATUS.RUNNING });
      expect(document.querySelector('.board-overlay')).toBeNull();
    });

    it('IDLE overlay has Start Game button', () => {
      renderBoard({ status: GAME_STATUS.IDLE });
      expect(screen.getByText(/start game/i)).toBeInTheDocument();
    });

    it('IDLE overlay shows snake icon', () => {
      renderBoard({ status: GAME_STATUS.IDLE });
      expect(screen.getByText('🐍')).toBeInTheDocument();
    });

    it('IDLE overlay shows title "Snake"', () => {
      renderBoard({ status: GAME_STATUS.IDLE });
      expect(screen.getByText('Snake')).toBeInTheDocument();
    });

    it('IDLE overlay shows keyboard hint', () => {
      renderBoard({ status: GAME_STATUS.IDLE });
      expect(screen.getByText(/arrow keys or WASD/i)).toBeInTheDocument();
    });

    it('PAUSED overlay has Resume button', () => {
      renderBoard({ status: GAME_STATUS.PAUSED });
      expect(screen.getByText(/resume/i)).toBeInTheDocument();
    });

    it('PAUSED overlay shows pause icon', () => {
      renderBoard({ status: GAME_STATUS.PAUSED });
      expect(screen.getByText('⏸')).toBeInTheDocument();
    });

    it('GAME_OVER overlay has Play Again button', () => {
      renderBoard({ status: GAME_STATUS.GAME_OVER });
      expect(screen.getByText(/play again/i)).toBeInTheDocument();
    });

    it('GAME_OVER overlay shows skull icon', () => {
      renderBoard({ status: GAME_STATUS.GAME_OVER });
      expect(screen.getByText('💀')).toBeInTheDocument();
    });

    it('GAME_OVER overlay shows title Game Over', () => {
      renderBoard({ status: GAME_STATUS.GAME_OVER });
      expect(screen.getByText(/game over/i)).toBeInTheDocument();
    });

    it('Start Game button calls onStart', () => {
      const onStart = vi.fn();
      renderBoard({ status: GAME_STATUS.IDLE, onStart });
      fireEvent.click(screen.getByText(/start game/i));
      expect(onStart).toHaveBeenCalledTimes(1);
    });

    it('Resume button calls onPause (toggle)', () => {
      const onPause = vi.fn();
      renderBoard({ status: GAME_STATUS.PAUSED, onPause });
      fireEvent.click(screen.getByText(/resume/i));
      expect(onPause).toHaveBeenCalledTimes(1);
    });

    it('Play Again button calls onStart', () => {
      const onStart = vi.fn();
      renderBoard({ status: GAME_STATUS.GAME_OVER, onStart });
      fireEvent.click(screen.getByText(/play again/i));
      expect(onStart).toHaveBeenCalledTimes(1);
    });
  });
});
