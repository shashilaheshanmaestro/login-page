import { CELL_SIZE, CANVAS_W, CANVAS_H, GRID_COLS, GRID_ROWS, COLORS, STATE } from '../utils/constants.js';

export class Renderer {
  constructor(canvas) {
    this.canvas  = canvas;
    this.ctx     = canvas.getContext('2d');
    canvas.width  = CANVAS_W;
    canvas.height = CANVAS_H;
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
      const x = seg.x * CELL_SIZE;
      const y = seg.y * CELL_SIZE;
      const pad = 1;

      this.ctx.fillStyle = i === 0 ? COLORS.snakeHead : COLORS.snakeBody;
      this.ctx.beginPath();
      this.ctx.roundRect(x + pad, y + pad, CELL_SIZE - pad * 2, CELL_SIZE - pad * 2, i === 0 ? 5 : 3);
      this.ctx.fill();
    });
  }

  drawFood(pos, frameCount) {
    const x = pos.x * CELL_SIZE;
    const y = pos.y * CELL_SIZE;
    const pulse = Math.sin(frameCount * 0.12) * 2; // ±2px glow pulse
    const r = CELL_SIZE / 2 - 2 + pulse;
    const cx = x + CELL_SIZE / 2;
    const cy = y + CELL_SIZE / 2;

    // Glow
    const grd = this.ctx.createRadialGradient(cx, cy, 0, cx, cy, r + 4);
    grd.addColorStop(0, COLORS.food);
    grd.addColorStop(1, 'transparent');
    this.ctx.fillStyle = grd;
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    this.ctx.fill();

    // Solid dot
    this.ctx.fillStyle = COLORS.food;
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, r, 0, Math.PI * 2);
    this.ctx.fill();
  }

  drawHUD(score, highScore) {
    this.ctx.fillStyle = COLORS.hudText;
    this.ctx.font      = 'bold 16px monospace';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(`Score: ${score}`, 10, 20);
    this.ctx.textAlign = 'right';
    this.ctx.fillText(`Best: ${highScore}`, CANVAS_W - 10, 20);
  }

  drawOverlay(state, score) {
    const ctx = this.ctx;
    ctx.fillStyle = COLORS.overlayBg;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.textAlign  = 'center';
    ctx.fillStyle  = COLORS.snakeHead;

    if (state === STATE.IDLE) {
      ctx.font = 'bold 48px monospace';
      ctx.fillText('SNAKE', CANVAS_W / 2, CANVAS_H / 2 - 40);
      ctx.font = '20px monospace';
      ctx.fillStyle = COLORS.hudText;
      ctx.fillText('Press Space or Enter to start', CANVAS_W / 2, CANVAS_H / 2 + 10);
      ctx.font = '14px monospace';
      ctx.fillText('Arrow keys / WASD to move  |  P to pause', CANVAS_W / 2, CANVAS_H / 2 + 45);
    }

    if (state === STATE.PAUSED) {
      ctx.font = 'bold 40px monospace';
      ctx.fillText('PAUSED', CANVAS_W / 2, CANVAS_H / 2 - 20);
      ctx.font = '20px monospace';
      ctx.fillStyle = COLORS.hudText;
      ctx.fillText('Press P or Space to resume', CANVAS_W / 2, CANVAS_H / 2 + 25);
    }

    if (state === STATE.DEAD) {
      ctx.font = 'bold 40px monospace';
      ctx.fillStyle = COLORS.food;
      ctx.fillText('GAME OVER', CANVAS_W / 2, CANVAS_H / 2 - 40);
      ctx.font = '22px monospace';
      ctx.fillStyle = COLORS.hudText;
      ctx.fillText(`Score: ${score}`, CANVAS_W / 2, CANVAS_H / 2 + 5);
      ctx.font = '18px monospace';
      ctx.fillText('Press Enter or R to restart', CANVAS_W / 2, CANVAS_H / 2 + 40);
    }
  }
}
