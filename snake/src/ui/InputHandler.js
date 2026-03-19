export class InputHandler {
  constructor() {
    this.onDirectionChange = null; // (dir: Direction) => void
    this.onAction          = null; // (action: 'START'|'PAUSE'|'RESTART') => void
    this._touchStartX = 0;
    this._touchStartY = 0;
    this._keyHandler   = null;
    this._touchStart   = null;
    this._touchEnd     = null;
  }

  listenKeyboard() {
    this._keyHandler = (e) => {
      switch (e.key) {
        // Directions
        case 'ArrowUp':    case 'w': case 'W': this._dir('UP');    break;
        case 'ArrowDown':  case 's': case 'S': this._dir('DOWN');  break;
        case 'ArrowLeft':  case 'a': case 'A': this._dir('LEFT');  break;
        case 'ArrowRight': case 'd': case 'D': this._dir('RIGHT'); break;
        // Actions
        case ' ':      this._act('START');   break;
        case 'Enter':  this._act('START');   break;
        case 'p': case 'P': this._act('PAUSE'); break;
        case 'r': case 'R': this._act('RESTART'); break;
      }
      // Prevent arrow keys from scrolling the page
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) {
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', this._keyHandler);
  }

  listenTouch(element) {
    this._touchStart = (e) => {
      this._touchStartX = e.touches[0].clientX;
      this._touchStartY = e.touches[0].clientY;
    };
    this._touchEnd = (e) => {
      const dx = e.changedTouches[0].clientX - this._touchStartX;
      const dy = e.changedTouches[0].clientY - this._touchStartY;
      const minSwipe = 20; // px threshold
      if (Math.abs(dx) < minSwipe && Math.abs(dy) < minSwipe) {
        this._act('START'); // tap = start/resume
        return;
      }
      if (Math.abs(dx) > Math.abs(dy)) {
        this._dir(dx > 0 ? 'RIGHT' : 'LEFT');
      } else {
        this._dir(dy > 0 ? 'DOWN' : 'UP');
      }
    };
    element.addEventListener('touchstart', this._touchStart, { passive: true });
    element.addEventListener('touchend',   this._touchEnd,   { passive: true });
  }

  destroy() {
    if (this._keyHandler) window.removeEventListener('keydown', this._keyHandler);
  }

  _dir(dir) {
    if (this.onDirectionChange) this.onDirectionChange(dir);
  }

  _act(action) {
    if (this.onAction) this.onAction(action);
  }
}
