import { CELL_SIZE, CANVAS_W, CANVAS_H, GRID_COLS, GRID_ROWS, COLORS, STATE } from '../utils/constants.js';

export class Renderer {
  constructor(canvas) {
    this.canvas       = canvas;
    this.ctx          = canvas.getContext('2d');
    canvas.width      = CANVAS_W;
    canvas.height     = CANVAS_H;
  }

  clear() {
    this.ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  }

  drawBackground() {
    this.ctx.fillStyle = COLORS.background;
    this.ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  drawGrid() {
    this.ctx.strokeStyle = COLORS.gridLine;
    this.ctx.lineWidth   = 0.5;
    for (let x = 0; x <= GRID_COLS; x++) {
      this.ctx.beginPath();
      this.ctx.moveTo(x * CELL_SIZE, 0);
      this.ctx.lineTo(x * CELL_SIZE, CANVAS_H);
      this.ctx.stroke();
    }
    for (let y = 0; y <= GRID_ROWS; y++) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y * CELL_SIZE);
      this.ctx.lineTo(CANVAS_W, y * CELL_SIZE);
      this.ctx.stroke();
    }
  }

  drawSnake(segments) {
    segments.forEach((seg, i) => {
      const x   = seg.x * CELL_SIZE;
      const y   = seg.y * CELL_SIZE;
      const pad = 1;
      const r   = i === 0 ? 5 : 3;

      this.ctx.fillStyle = i === 0 ? COLORS.snakeHead : COLORS.snakeBody;
      this._roundRect(x + pad, y + pad, CELL_SIZE - pad * 2, CELL_SIZE - pad * 2, r);
    });
  }

  drawFood(pos, frameCount) {
    const x  = pos.x * CELL_SIZE;
    const y  = pos.y * CELL_SIZE;
    const pulse = Math.sin(frameCount * 0.12) * 2; // ±2px glow pulse
    const r  = CELL_SIZE / 2 - 2 + pulse;
    const cx = x + CELL_SIZE / 2;
    const cy = y + CELL_SIZE / 2;

    // Glow halo
    const grd = this.ctx.createRadialGradient(cx, cy, 0, cx, cy, r + 6);
    grd.addColorStop(0,   COLORS.food);
    grd.addColorStop(0.5, COLORS.foodGlow);
    grd.addColorStop(1,   'transparent');
    this.ctx.fillStyle = grd;
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
    this.ctx.fill();

    // Solid dot
    this.ctx.fillStyle = COLORS.food;
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, r, 0, Math.PI * 2);
    this.ctx.fill();
  }

  drawHUD(score, highScore) {
    const ctx = this.ctx;
    ctx.fillStyle = COLORS.hudText;
    ctx.font      = 'bold 15px monospace';

    ctx.textAlign    = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`Score: ${score}`, 10, 8);

    ctx.textAlign = 'right';
    ctx.fillText(`Best: ${highScore}`, CANVAS_W - 10, 8);

    ctx.textBaseline = 'alphabetic'; // reset
  }

  drawOverlay(state, score) {
    const ctx = this.ctx;

    // Semi-transparent backdrop
    ctx.fillStyle = COLORS.overlayBg;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';

    if (state === STATE.IDLE) {
      ctx.fillStyle = COLORS.snakeHead;
      ctx.font      = 'bold 52px monospace';
      ctx.fillText('SNAKE', CANVAS_W / 2, CANVAS_H / 2 - 50);

      ctx.fillStyle = COLORS.hudText;
      ctx.font      = '20px monospace';
      ctx.fillText('Press Space or Enter to start', CANVAS_W / 2, CANVAS_H / 2 + 8);

      ctx.font      = '14px monospace';
      ctx.fillStyle = '#888';
      ctx.fillText('Arrow keys / WASD  ·  P to pause', CANVAS_W / 2, CANVAS_H / 2 + 44);
    }

    if (state === STATE.PAUSED) {
      ctx.fillStyle = COLORS.snakeHead;
      ctx.font      = 'bold 44px monospace';
      ctx.fillText('PAUSED', CANVAS_W / 2, CANVAS_H / 2 - 24);

      ctx.fillStyle = COLORS.hudText;
      ctx.font      = '20px monospace';
      ctx.fillText('Press P or Space to resume', CANVAS_W / 2, CANVAS_H / 2 + 24);
    }

    if (state === STATE.DEAD) {
      ctx.fillStyle = COLORS.food;
      ctx.font      = 'bold 44px monospace';
      ctx.fillText('GAME OVER', CANVAS_W / 2, CANVAS_H / 2 - 48);

      ctx.fillStyle = COLORS.hudText;
      ctx.font      = '24px monospace';
      ctx.fillText(`Score: ${score}`, CANVAS_W / 2, CANVAS_H / 2 + 2);

      ctx.font      = '18px monospace';
      ctx.fillStyle = '#aaa';
      ctx.fillText('Enter or R to restart', CANVAS_W / 2, CANVAS_H / 2 + 40);
    }

    ctx.textBaseline = 'alphabetic'; // reset
  }

  // ─── Private helpers ─────────────────────────────────────────────────────────

  /**
   * Draws a filled rounded rectangle.
   * Uses the native ctx.roundRect() when available, falls back to manual arcs.
   */
  _roundRect(x, y, w, h, r) {
    const ctx = this.ctx;
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
    ctx.fill();
  }
}
