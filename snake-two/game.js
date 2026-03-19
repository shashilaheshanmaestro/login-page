/**
 * Snake Game
 * A clean, self-contained implementation using Canvas 2D API.
 * Pure logic lives in game-logic.js; this file handles the DOM/canvas layer.
 */

(() => {
  'use strict';

  // ─── Constants ────────────────────────────────────────────────────────────
  // Re-declare locally so the browser bundle stays self-contained
  // (game-logic.js is only imported in the Node/test environment).

  const GRID_SIZE    = 20;       // number of cells per row/column
  const CELL_SIZE    = 20;       // pixels per cell
  const TICK_MS      = 120;      // base game speed (ms per frame)
  const SPEED_STEP   = 5;        // score increment that increases speed
  const MIN_TICK_MS  = 60;       // fastest possible tick

  const DIRECTION = Object.freeze({
    UP:    { x: 0,  y: -1 },
    DOWN:  { x: 0,  y:  1 },
    LEFT:  { x: -1, y:  0 },
    RIGHT: { x: 1,  y:  0 },
  });

  const OPPOSITE = Object.freeze({
    UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT',
  });

  const KEY_MAP = Object.freeze({
    ArrowUp: 'UP',    w: 'UP',    W: 'UP',
    ArrowDown: 'DOWN', s: 'DOWN', S: 'DOWN',
    ArrowLeft: 'LEFT', a: 'LEFT', A: 'LEFT',
    ArrowRight: 'RIGHT', d: 'RIGHT', D: 'RIGHT',
  });

  const COLORS = Object.freeze({
    gridLine:    'rgba(255, 255, 255, 0.03)',
    snakeHead:   '#4ecca3',
    snakeBody:   '#2a9d7a',
    snakeStroke: '#0f3460',
    food:        '#e94560',
    foodGlow:    'rgba(233, 69, 96, 0.35)',
    foodHighlight: 'rgba(255,255,255,0.45)',
  });

  // ─── State ────────────────────────────────────────────────────────────────

  /** @type {'idle'|'running'|'paused'|'gameover'} */
  let state        = 'idle';
  let snake        = [];          // array of {x, y}, head = snake[0]
  let direction    = 'RIGHT';
  let nextDirection = 'RIGHT';    // buffered input
  let food         = { x: 0, y: 0 };
  let score        = 0;
  let highScore    = loadHighScore();
  let tickInterval = null;

  // ─── DOM ──────────────────────────────────────────────────────────────────

  const canvas       = document.getElementById('game-canvas');
  const ctx          = canvas.getContext('2d');
  const overlay      = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayMsg   = document.getElementById('overlay-message');
  const startBtn     = document.getElementById('start-btn');
  const scoreEl      = document.getElementById('score');
  const highScoreEl  = document.getElementById('high-score');

  // ─── Initialisation ───────────────────────────────────────────────────────

  function init() {
    updateHighScoreDisplay();
    render(); // draw empty board behind the overlay
  }

  function startGame() {
    snake = [
      { x: 10, y: 10 },
      { x: 9,  y: 10 },
      { x: 8,  y: 10 },
    ];
    direction     = 'RIGHT';
    nextDirection = 'RIGHT';
    score         = 0;
    updateScoreDisplay();
    placeFood();
    hideOverlay();
    state = 'running';
    scheduleTick();
  }

  function restartGame() {
    clearInterval(tickInterval);
    startGame();
  }

  // ─── Game Loop ────────────────────────────────────────────────────────────

  function scheduleTick() {
    clearInterval(tickInterval);
    const speed = Math.max(MIN_TICK_MS, TICK_MS - Math.floor(score / SPEED_STEP) * 5);
    tickInterval = setInterval(tick, speed);
  }

  function tick() {
    if (state !== 'running') return;

    direction = nextDirection;

    const head = snake[0];
    const delta = DIRECTION[direction];
    const newHead = { x: head.x + delta.x, y: head.y + delta.y };

    // Wall collision
    if (newHead.x < 0 || newHead.x >= GRID_SIZE ||
        newHead.y < 0 || newHead.y >= GRID_SIZE) {
      endGame();
      return;
    }

    // Self collision (ignore last tail cell — it will move away)
    const bodyWithoutTail = snake.slice(0, snake.length - 1);
    if (bodyWithoutTail.some(seg => seg.x === newHead.x && seg.y === newHead.y)) {
      endGame();
      return;
    }

    // Grow or move
    const ate = newHead.x === food.x && newHead.y === food.y;
    snake.unshift(newHead);
    if (ate) {
      score++;
      updateScoreDisplay();
      if (score > highScore) {
        highScore = score;
        saveHighScore(highScore);
        updateHighScoreDisplay();
      }
      placeFood();
      scheduleTick(); // recalculate speed after scoring
    } else {
      snake.pop();
    }

    render();
  }

  function endGame() {
    state = 'gameover';
    clearInterval(tickInterval);
    render();
    showOverlay('Game Over', `Score: ${score}\nPress Start to play again`, 'Play Again');
  }

  function togglePause() {
    if (state === 'running') {
      state = 'paused';
      clearInterval(tickInterval);
      showOverlay('Paused', 'Press P or Start to resume', 'Resume');
    } else if (state === 'paused') {
      hideOverlay();
      state = 'running';
      scheduleTick();
    }
  }

  // ─── Rendering ────────────────────────────────────────────────────────────

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid();
    if (state !== 'idle') {
      drawFood();
      drawSnake();
    }
  }

  function drawGrid() {
    ctx.strokeStyle = COLORS.gridLine;
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      const pos = i * CELL_SIZE;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(canvas.width, pos);
      ctx.stroke();
    }
  }

  function drawSnake() {
    snake.forEach((seg, index) => {
      const x = seg.x * CELL_SIZE;
      const y = seg.y * CELL_SIZE;
      const radius = index === 0 ? 5 : 3;

      ctx.fillStyle   = index === 0 ? COLORS.snakeHead : COLORS.snakeBody;
      ctx.strokeStyle = COLORS.snakeStroke;
      ctx.lineWidth   = 1;

      drawRoundedRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2, radius);
      ctx.fill();
      ctx.stroke();

      // Eyes on the head
      if (index === 0) {
        drawEyes(x, y);
      }
    });
  }

  function drawEyes(x, y) {
    const eyeRadius = 2;
    const pupilRadius = 1;
    const offsets = getEyeOffsets();

    offsets.forEach(([ex, ey]) => {
      // White
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x + ex, y + ey, eyeRadius, 0, Math.PI * 2);
      ctx.fill();
      // Pupil
      ctx.fillStyle = '#0f0f0f';
      ctx.beginPath();
      ctx.arc(x + ex + 0.5, y + ey + 0.5, pupilRadius, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function getEyeOffsets() {
    const mid = CELL_SIZE / 2;
    const near = 5, far = CELL_SIZE - 5;
    switch (direction) {
      case 'UP':    return [[near, near], [far, near]];
      case 'DOWN':  return [[near, far],  [far, far]];
      case 'LEFT':  return [[near, near], [near, far]];
      case 'RIGHT': return [[far,  near], [far,  far]];
      default:      return [[far,  near], [far,  far]];
    }
  }

  function drawFood() {
    const cx = food.x * CELL_SIZE + CELL_SIZE / 2;
    const cy = food.y * CELL_SIZE + CELL_SIZE / 2;
    const r  = CELL_SIZE / 2 - 2;

    // Glow
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r + 4);
    glow.addColorStop(0,   COLORS.foodGlow);
    glow.addColorStop(1,   'transparent');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.fill();

    // Body
    const gradient = ctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, r);
    gradient.addColorStop(0, '#ff7090');
    gradient.addColorStop(1, COLORS.food);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Highlight
    ctx.fillStyle = COLORS.foodHighlight;
    ctx.beginPath();
    ctx.arc(cx - 2, cy - 2, r * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  /** Utility: draw a rounded rectangle path */
  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y,     x + w, y + r,     r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x,     y + h, x,     y + h - r, r);
    ctx.lineTo(x,     y + r);
    ctx.arcTo(x,     y,     x + r, y,         r);
    ctx.closePath();
  }

  // ─── Food Placement ───────────────────────────────────────────────────────

  function placeFood() {
    const emptyCells = [];
    for (let x = 0; x < GRID_SIZE; x++) {
      for (let y = 0; y < GRID_SIZE; y++) {
        if (!snake.some(seg => seg.x === x && seg.y === y)) {
          emptyCells.push({ x, y });
        }
      }
    }
    if (emptyCells.length === 0) return; // board full — win condition
    food = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  }

  // ─── Overlay ──────────────────────────────────────────────────────────────

  function showOverlay(title, message, btnLabel) {
    overlayTitle.textContent = title;
    overlayMsg.textContent   = message;
    startBtn.textContent     = btnLabel;
    overlay.classList.remove('hidden');
  }

  function hideOverlay() {
    overlay.classList.add('hidden');
  }

  // ─── Score Persistence ────────────────────────────────────────────────────

  function loadHighScore() {
    try { return parseInt(localStorage.getItem('snake_high_score'), 10) || 0; }
    catch { return 0; }
  }

  function saveHighScore(value) {
    try { localStorage.setItem('snake_high_score', String(value)); } catch { /* ignore */ }
  }

  function updateScoreDisplay() {
    scoreEl.textContent = String(score);
  }

  function updateHighScoreDisplay() {
    highScoreEl.textContent = String(highScore);
  }

  // ─── Input Handling ───────────────────────────────────────────────────────

  document.addEventListener('keydown', (e) => {
    // Prevent arrow keys from scrolling the page during gameplay
    if (Object.keys(KEY_MAP).includes(e.key) && state === 'running') {
      e.preventDefault();
    }

    const newDir = KEY_MAP[e.key];
    if (newDir && state === 'running') {
      if (newDir !== OPPOSITE[direction]) {
        nextDirection = newDir;
      }
      return;
    }

    if (e.key === 'p' || e.key === 'P') {
      if (state === 'running' || state === 'paused') togglePause();
      return;
    }

    if (e.key === 'r' || e.key === 'R') {
      if (state !== 'idle') restartGame();
      return;
    }
  });

  startBtn.addEventListener('click', () => {
    if (state === 'idle' || state === 'gameover') {
      startGame();
    } else if (state === 'paused') {
      togglePause();
    }
  });

  // Mobile d-pad
  document.querySelectorAll('.mobile-btn').forEach(btn => {
    const handleInput = (e) => {
      e.preventDefault();
      const newDir = btn.dataset.dir;
      if (newDir && state === 'running' && newDir !== OPPOSITE[direction]) {
        nextDirection = newDir;
      }
    };
    btn.addEventListener('touchstart', handleInput, { passive: false });
    btn.addEventListener('mousedown',  handleInput);
  });

  // ─── Boot ─────────────────────────────────────────────────────────────────

  init();

})();
