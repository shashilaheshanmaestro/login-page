import '@testing-library/jest-dom';

// Mock CSS imports so component tests don't fail on .css files
vi.mock('../components/GameBoard.css', () => ({}));
vi.mock('../components/ScoreBoard.css', () => ({}));
vi.mock('../components/GameControls.css', () => ({}));
vi.mock('../App.css', () => ({}));

// Stub localStorage
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: vi.fn((key) => store[key] ?? null),
    setItem: vi.fn((key, value) => { store[key] = String(value); }),
    removeItem: vi.fn((key) => { delete store[key]; }),
    clear: vi.fn(() => { store = {}; }),
  };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });
