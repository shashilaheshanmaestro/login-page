import { LS_KEY } from './constants.js';

export function getHighScore() {
  return parseInt(localStorage.getItem(LS_KEY) || '0', 10);
}

export function saveHighScore(score) {
  localStorage.setItem(LS_KEY, String(score));
}
