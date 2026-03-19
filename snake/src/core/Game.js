import { Snake }            from './Snake.js';
import { Food }             from './Food.js';
import { wallCollision, selfCollision } from './Collision.js';
import { Renderer }         from '../ui/Renderer.js';
import { InputHandler }     from '../ui/InputHandler.js';
import { getHighScore, saveHighScore } from '../utils/storage.js';
import { STATE, SPEEDS }    from '../utils/constants.js';

export class Game {
  constructor(canvas) {
    this.canvas      = canvas;
    this.renderer    = new Renderer(canvas);
    this.snake       = new Snake();
    this.food        = new Food();
    this.input       = new InputHandler();

    this.state       = STATE.IDLE;
    this.score       = 0;
    this.highScore   = getHighScore();
    this.frameCount  = 0;
    this.intervalMs  = SPEEDS[0].interval;
    this.lastTick    = 0;

    this._bindInput();
    this.food.respawn(this.snake.getOccupiedCells());
    this._loop = this._loop.bind(this);
  }

  // ─── Public API ─────────────────────────────────────────────────────────────

  run() {
    this.renderer.drawOverlay(this.state, this.score);
    requestAnimationFrame(this._loop);
  }

  start() {
    this.state = STATE.RUNNING;
  }

  pause() {
    if (this.state === STATE.RUNNING) this.state = STATE.PAUSED;
  }

  resume() {
    if (this.state === STATE.PAUSED) this.state = STATE.RUNNING;
  }

  restart() {
    this.snake.reset();
    this.food.respawn(this.snake.getOccupiedCells());
    this.score      = 0;
    this.intervalMs = SPEEDS[0].interval;
    this.state      = STATE.RUNNING;
  }

  // ─── Private ────────────────────────────────────────────────────────────────

  _bindInput() {
    this.input.onDirectionChange = dir => this.snake.setDirection(dir);

    this.input.onAction = action => {
      if (action === 'START') {
        if (this.state === STATE.IDLE)    this.start();
        else if (this.state === STATE.PAUSED) this.resume();
        else if (this.state === STATE.DEAD)   this.restart();
      }
      if (action === 'PAUSE') {
        if (this.state === STATE.RUNNING) this.pause();
        else if (this.state === STATE.PAUSED) this.resume();
      }
      if (action === 'RESTART') {
        if (this.state === STATE.DEAD) this.restart();
      }
    };

    this.input.listenKeyboard();
    this.input.listenTouch(this.canvas);
  }

  _tick() {
    this.snake.move();
    const head = this.snake.getHead();

    // Collision check
    if (wallCollision(head) || selfCollision(head, this.snake.segments)) {
      this.state = STATE.DEAD;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        saveHighScore(this.highScore);
      }
      return;
    }

    // Food check
    const food = this.food.position;
    if (head.x === food.x && head.y === food.y) {
      this.score++;
      this.snake.grow();
      this.food.respawn(this.snake.getOccupiedCells());
      this._updateSpeed();
    }
  }

  _updateSpeed() {
    for (let i = SPEEDS.length - 1; i >= 0; i--) {
      if (this.score >= SPEEDS[i].minScore) {
        this.intervalMs = SPEEDS[i].interval;
        break;
      }
    }
  }

  _loop(timestamp) {
    requestAnimationFrame(this._loop);
    this.frameCount++;

    if (this.state === STATE.RUNNING) {
      if (timestamp - this.lastTick >= this.intervalMs) {
        this.lastTick = timestamp;
        this._tick();
      }
    }

    // Render every animation frame regardless of state
    this.renderer.clear();
    this.renderer.drawBackground();
    this.renderer.drawGrid();
    this.renderer.drawFood(this.food.position, this.frameCount);
    this.renderer.drawSnake(this.snake.segments);
    this.renderer.drawHUD(this.score, this.highScore);

    if (this.state !== STATE.RUNNING) {
      this.renderer.drawOverlay(this.state, this.score);
    }
  }
}
