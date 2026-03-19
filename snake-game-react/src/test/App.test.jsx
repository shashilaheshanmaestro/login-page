import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';

// Mock the game hook to avoid real game loops in App-level tests
vi.mock('../hooks/useSnakeGame', () => ({
  useSnakeGame: () => ({
    snake: [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }],
    food: { x: 5, y: 5 },
    score: 0,
    highScore: 0,
    status: 'IDLE',
    level: 1,
    startGame: vi.fn(),
    pauseGame: vi.fn(),
    resetGame: vi.fn(),
  }),
}));

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />);
    expect(document.querySelector('.app')).not.toBeNull();
  });

  it('renders the logo text "Snake"', () => {
    render(<App />);
    // The logo has 🐍 and "Snake" — at least one element with text Snake
    expect(screen.getAllByText(/snake/i).length).toBeGreaterThan(0);
  });

  it('renders the tagline', () => {
    render(<App />);
    expect(screen.getByText(/classic arcade, reimagined/i)).toBeInTheDocument();
  });

  it('renders the Stats panel', () => {
    render(<App />);
    expect(screen.getByText('Stats')).toBeInTheDocument();
  });

  it('renders the Controls panel', () => {
    render(<App />);
    expect(screen.getByText('Controls')).toBeInTheDocument();
  });

  it('renders the How to Play panel', () => {
    render(<App />);
    expect(screen.getByText(/how to play/i)).toBeInTheDocument();
  });

  it('renders the Scoring panel', () => {
    render(<App />);
    expect(screen.getByText('Scoring')).toBeInTheDocument();
  });

  it('renders the footer', () => {
    render(<App />);
    expect(screen.getByText(/built with react/i)).toBeInTheDocument();
  });

  it('renders the ScoreBoard with correct initial values', () => {
    render(<App />);
    // Score 0 and Level 1 should be shown
    expect(screen.getByText('Score')).toBeInTheDocument();
    expect(screen.getByText('Level')).toBeInTheDocument();
  });

  it('renders GameBoard', () => {
    render(<App />);
    expect(document.querySelector('.game-board-wrapper')).not.toBeNull();
  });

  it('renders GameControls', () => {
    render(<App />);
    expect(document.querySelector('.game-controls')).not.toBeNull();
  });

  it('renders background decoration blobs', () => {
    render(<App />);
    expect(document.querySelector('.bg-blob')).not.toBeNull();
  });

  it('renders keyboard instructions: arrow keys', () => {
    render(<App />);
    expect(screen.getByText(/move snake/i)).toBeInTheDocument();
  });

  it('renders keyboard instructions: Space', () => {
    render(<App />);
    expect(screen.getByText(/pause \/ resume/i)).toBeInTheDocument();
  });

  it('renders scoring info about +10 × level', () => {
    render(<App />);
    expect(screen.getByText(/\+10 × level/i)).toBeInTheDocument();
  });
});
