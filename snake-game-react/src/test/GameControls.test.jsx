import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import GameControls from '../components/GameControls';
import { GAME_STATUS } from '../constants/gameConstants';

describe('GameControls', () => {
  const noop = vi.fn();

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ─── IDLE ────────────────────────────────────
  describe('IDLE status', () => {
    it('renders Start button', () => {
      render(
        <GameControls status={GAME_STATUS.IDLE} onStart={noop} onPause={noop} onReset={noop} />
      );
      expect(screen.getByText(/start/i)).toBeInTheDocument();
    });

    it('does not render Pause button', () => {
      render(
        <GameControls status={GAME_STATUS.IDLE} onStart={noop} onPause={noop} onReset={noop} />
      );
      expect(screen.queryByText(/pause/i)).toBeNull();
    });

    it('does not render Reset button when IDLE', () => {
      render(
        <GameControls status={GAME_STATUS.IDLE} onStart={noop} onPause={noop} onReset={noop} />
      );
      expect(screen.queryByText(/reset/i)).toBeNull();
    });

    it('calls onStart when Start is clicked', () => {
      const onStart = vi.fn();
      render(
        <GameControls status={GAME_STATUS.IDLE} onStart={onStart} onPause={noop} onReset={noop} />
      );
      fireEvent.click(screen.getByText(/start/i));
      expect(onStart).toHaveBeenCalledTimes(1);
    });
  });

  // ─── RUNNING ─────────────────────────────────
  describe('RUNNING status', () => {
    it('renders Pause button', () => {
      render(
        <GameControls status={GAME_STATUS.RUNNING} onStart={noop} onPause={noop} onReset={noop} />
      );
      expect(screen.getByText(/pause/i)).toBeInTheDocument();
    });

    it('renders Reset button', () => {
      render(
        <GameControls status={GAME_STATUS.RUNNING} onStart={noop} onPause={noop} onReset={noop} />
      );
      expect(screen.getByText(/reset/i)).toBeInTheDocument();
    });

    it('does not render Start button', () => {
      render(
        <GameControls status={GAME_STATUS.RUNNING} onStart={noop} onPause={noop} onReset={noop} />
      );
      expect(screen.queryByText(/^start$/i)).toBeNull();
    });

    it('calls onPause when Pause is clicked', () => {
      const onPause = vi.fn();
      render(
        <GameControls status={GAME_STATUS.RUNNING} onStart={noop} onPause={onPause} onReset={noop} />
      );
      fireEvent.click(screen.getByText(/pause/i));
      expect(onPause).toHaveBeenCalledTimes(1);
    });

    it('calls onReset when Reset is clicked', () => {
      const onReset = vi.fn();
      render(
        <GameControls status={GAME_STATUS.RUNNING} onStart={noop} onPause={noop} onReset={onReset} />
      );
      fireEvent.click(screen.getByText(/reset/i));
      expect(onReset).toHaveBeenCalledTimes(1);
    });
  });

  // ─── PAUSED ──────────────────────────────────
  describe('PAUSED status', () => {
    it('renders Resume button', () => {
      render(
        <GameControls status={GAME_STATUS.PAUSED} onStart={noop} onPause={noop} onReset={noop} />
      );
      expect(screen.getByText(/resume/i)).toBeInTheDocument();
    });

    it('renders Reset button', () => {
      render(
        <GameControls status={GAME_STATUS.PAUSED} onStart={noop} onPause={noop} onReset={noop} />
      );
      expect(screen.getByText(/reset/i)).toBeInTheDocument();
    });

    it('does not render Pause button', () => {
      render(
        <GameControls status={GAME_STATUS.PAUSED} onStart={noop} onPause={noop} onReset={noop} />
      );
      expect(screen.queryByText(/^pause$/i)).toBeNull();
    });

    it('calls onPause when Resume is clicked', () => {
      const onPause = vi.fn();
      render(
        <GameControls status={GAME_STATUS.PAUSED} onStart={noop} onPause={onPause} onReset={noop} />
      );
      fireEvent.click(screen.getByText(/resume/i));
      expect(onPause).toHaveBeenCalledTimes(1);
    });
  });

  // ─── GAME_OVER ───────────────────────────────
  describe('GAME_OVER status', () => {
    it('renders Play Again button', () => {
      render(
        <GameControls status={GAME_STATUS.GAME_OVER} onStart={noop} onPause={noop} onReset={noop} />
      );
      expect(screen.getByText(/play again/i)).toBeInTheDocument();
    });

    it('renders Reset button', () => {
      render(
        <GameControls status={GAME_STATUS.GAME_OVER} onStart={noop} onPause={noop} onReset={noop} />
      );
      expect(screen.getByText(/reset/i)).toBeInTheDocument();
    });

    it('does not render Pause button', () => {
      render(
        <GameControls status={GAME_STATUS.GAME_OVER} onStart={noop} onPause={noop} onReset={noop} />
      );
      expect(screen.queryByText(/^pause$/i)).toBeNull();
    });

    it('calls onStart when Play Again is clicked', () => {
      const onStart = vi.fn();
      render(
        <GameControls status={GAME_STATUS.GAME_OVER} onStart={onStart} onPause={noop} onReset={noop} />
      );
      fireEvent.click(screen.getByText(/play again/i));
      expect(onStart).toHaveBeenCalledTimes(1);
    });
  });

  // ─── Keyboard hint ───────────────────────────
  describe('mobile keyboard hint', () => {
    it('always renders the mobile hint', () => {
      render(
        <GameControls status={GAME_STATUS.IDLE} onStart={noop} onPause={noop} onReset={noop} />
      );
      expect(document.querySelector('.mobile-hint')).not.toBeNull();
    });

    it('shows arrow key hints', () => {
      render(
        <GameControls status={GAME_STATUS.IDLE} onStart={noop} onPause={noop} onReset={noop} />
      );
      const kbds = document.querySelectorAll('kbd');
      const texts = Array.from(kbds).map((k) => k.textContent);
      expect(texts).toContain('W');
      expect(texts).toContain('A');
      expect(texts).toContain('S');
      expect(texts).toContain('D');
    });
  });
});
