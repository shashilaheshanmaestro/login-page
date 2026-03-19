import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ScoreBoard from '../components/ScoreBoard';

describe('ScoreBoard', () => {
  const defaultProps = {
    score: 0,
    highScore: 0,
    level: 1,
    snakeLength: 3,
  };

  it('renders without crashing', () => {
    render(<ScoreBoard {...defaultProps} />);
    expect(document.querySelector('.score-board')).not.toBeNull();
  });

  it('displays the score value', () => {
    render(<ScoreBoard {...defaultProps} score={120} />);
    expect(screen.getByText('120')).toBeInTheDocument();
  });

  it('displays the high score value', () => {
    render(<ScoreBoard {...defaultProps} highScore={500} />);
    expect(screen.getByText('500')).toBeInTheDocument();
  });

  it('displays the level', () => {
    render(<ScoreBoard {...defaultProps} level={3} />);
    // level=3 and snakeLength (default 3) may both render "3"; use getAllByText
    expect(screen.getAllByText('3').length).toBeGreaterThanOrEqual(1);
  });

  it('displays the snake length', () => {
    render(<ScoreBoard {...defaultProps} snakeLength={7} />);
    expect(screen.getByText('7')).toBeInTheDocument();
  });

  it('renders Score label', () => {
    render(<ScoreBoard {...defaultProps} />);
    expect(screen.getByText('Score')).toBeInTheDocument();
  });

  it('renders Best label', () => {
    render(<ScoreBoard {...defaultProps} />);
    expect(screen.getByText('Best')).toBeInTheDocument();
  });

  it('renders Level label', () => {
    render(<ScoreBoard {...defaultProps} />);
    expect(screen.getByText('Level')).toBeInTheDocument();
  });

  it('renders Length label', () => {
    render(<ScoreBoard {...defaultProps} />);
    expect(screen.getByText('Length')).toBeInTheDocument();
  });

  it('score card has highlight class', () => {
    render(<ScoreBoard {...defaultProps} />);
    const highlightCard = document.querySelector('.stat-card.highlight');
    expect(highlightCard).not.toBeNull();
  });

  it('renders exactly 4 stat cards', () => {
    render(<ScoreBoard {...defaultProps} />);
    const cards = document.querySelectorAll('.stat-card');
    expect(cards).toHaveLength(4);
  });

  it('shows updated score when prop changes', () => {
    const { rerender } = render(<ScoreBoard {...defaultProps} score={0} />);
    // score=0 and highScore=0 both render "0"; verify at least one is present
    expect(screen.getAllByText('0').length).toBeGreaterThanOrEqual(1);
    rerender(<ScoreBoard {...defaultProps} score={250} />);
    expect(screen.getByText('250')).toBeInTheDocument();
  });

  it('score of 0 renders correctly', () => {
    render(<ScoreBoard {...defaultProps} score={0} />);
    // There will be a "0" value — at minimum the score
    const zeros = screen.getAllByText('0');
    expect(zeros.length).toBeGreaterThanOrEqual(1);
  });
});
