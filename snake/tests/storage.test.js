/**
 * Unit tests for src/utils/storage.js
 * Uses jsdom's localStorage implementation (in-memory, reset per test).
 */
import { getHighScore, saveHighScore } from '../src/utils/storage.js';
import { LS_KEY } from '../src/utils/constants.js';

beforeEach(() => {
  localStorage.clear();
});

describe('getHighScore', () => {
  test('returns 0 when localStorage has no entry', () => {
    expect(getHighScore()).toBe(0);
  });

  test('returns the stored integer value', () => {
    localStorage.setItem(LS_KEY, '42');
    expect(getHighScore()).toBe(42);
  });

  test('returns a number type, not a string', () => {
    localStorage.setItem(LS_KEY, '99');
    expect(typeof getHighScore()).toBe('number');
  });

  test('returns 0 when localStorage has an empty string', () => {
    localStorage.setItem(LS_KEY, '');
    // parseInt('', 10) === NaN, but the function falls back to 0 via || '0'
    // The implementation uses: parseInt(localStorage.getItem(LS_KEY) || '0', 10)
    // Empty string is falsy, so '0' is used → returns 0
    expect(getHighScore()).toBe(0);
  });
});

describe('saveHighScore', () => {
  test('persists the score to localStorage', () => {
    saveHighScore(77);
    expect(localStorage.getItem(LS_KEY)).toBe('77');
  });

  test('overrides an existing high score', () => {
    saveHighScore(10);
    saveHighScore(25);
    expect(localStorage.getItem(LS_KEY)).toBe('25');
  });

  test('saved score is retrievable via getHighScore', () => {
    saveHighScore(50);
    expect(getHighScore()).toBe(50);
  });

  test('saves 0 correctly', () => {
    saveHighScore(0);
    expect(getHighScore()).toBe(0);
  });

  test('saves large numbers correctly', () => {
    saveHighScore(900);
    expect(getHighScore()).toBe(900);
  });
});
