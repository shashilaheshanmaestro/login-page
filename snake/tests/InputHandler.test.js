/**
 * Unit tests for src/ui/InputHandler.js
 * jsdom provides window and addEventListener so keyboard/touch events work.
 */
import { InputHandler } from '../src/ui/InputHandler.js';

// Helper: fire a keydown event on window
function pressKey(key) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  window.dispatchEvent(event);
  return event;
}

// Helper: build a minimal touch-like element
function makeMockCanvas() {
  const el = document.createElement('canvas');
  document.body.appendChild(el);
  return el;
}

function touch(element, type, clientX, clientY) {
  const touch = { clientX, clientY };
  const event = new TouchEvent(type, {
    touches: [touch],
    changedTouches: [touch],
    bubbles: true,
    cancelable: true,
  });
  element.dispatchEvent(event);
  return event;
}

describe('InputHandler – construction', () => {
  test('creates instance without throwing', () => {
    expect(() => new InputHandler()).not.toThrow();
  });

  test('callbacks are null by default', () => {
    const ih = new InputHandler();
    expect(ih.onDirectionChange).toBeNull();
    expect(ih.onAction).toBeNull();
  });
});

describe('InputHandler – keyboard direction keys', () => {
  let ih;
  let dirs;

  beforeEach(() => {
    ih = new InputHandler();
    dirs = [];
    ih.onDirectionChange = (d) => dirs.push(d);
    ih.listenKeyboard();
  });

  afterEach(() => {
    ih.destroy();
  });

  const dirCases = [
    ['ArrowUp',    'UP'],
    ['ArrowDown',  'DOWN'],
    ['ArrowLeft',  'LEFT'],
    ['ArrowRight', 'RIGHT'],
    ['w',          'UP'],
    ['W',          'UP'],
    ['s',          'DOWN'],
    ['S',          'DOWN'],
    ['a',          'LEFT'],
    ['A',          'LEFT'],
    ['d',          'RIGHT'],
    ['D',          'RIGHT'],
  ];

  test.each(dirCases)('key "%s" fires direction "%s"', (key, expectedDir) => {
    pressKey(key);
    expect(dirs).toContain(expectedDir);
  });
});

describe('InputHandler – keyboard action keys', () => {
  let ih;
  let actions;

  beforeEach(() => {
    ih = new InputHandler();
    actions = [];
    ih.onAction = (a) => actions.push(a);
    ih.listenKeyboard();
  });

  afterEach(() => {
    ih.destroy();
  });

  test('Space fires START', () => {
    pressKey(' ');
    expect(actions).toContain('START');
  });

  test('Enter fires START', () => {
    pressKey('Enter');
    expect(actions).toContain('START');
  });

  test('p fires PAUSE', () => {
    pressKey('p');
    expect(actions).toContain('PAUSE');
  });

  test('P fires PAUSE', () => {
    pressKey('P');
    expect(actions).toContain('PAUSE');
  });

  test('r fires RESTART', () => {
    pressKey('r');
    expect(actions).toContain('RESTART');
  });

  test('R fires RESTART', () => {
    pressKey('R');
    expect(actions).toContain('RESTART');
  });

  test('unrecognised key fires nothing', () => {
    pressKey('z');
    expect(actions).toHaveLength(0);
  });
});

describe('InputHandler – arrow key default prevention', () => {
  let ih;

  beforeEach(() => {
    ih = new InputHandler();
    ih.onDirectionChange = () => {};
    ih.listenKeyboard();
  });

  afterEach(() => {
    ih.destroy();
  });

  test.each(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '])(
    'key "%s" has its default prevented',
    (key) => {
      const evt = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      let prevented = false;
      evt.preventDefault = () => { prevented = true; };
      window.dispatchEvent(evt);
      expect(prevented).toBe(true);
    }
  );

  test('Enter does NOT have its default prevented', () => {
    const evt = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    let prevented = false;
    evt.preventDefault = () => { prevented = true; };
    window.dispatchEvent(evt);
    expect(prevented).toBe(false);
  });
});

describe('InputHandler – touch events', () => {
  let ih;
  let canvas;
  let dirs;
  let actions;

  beforeEach(() => {
    canvas = makeMockCanvas();
    ih = new InputHandler();
    dirs = [];
    actions = [];
    ih.onDirectionChange = (d) => dirs.push(d);
    ih.onAction = (a) => actions.push(a);
    ih.listenTouch(canvas);
  });

  afterEach(() => {
    canvas.remove();
  });

  test('swipe right fires RIGHT direction', () => {
    touch(canvas, 'touchstart', 100, 200);
    touch(canvas, 'touchend',   150, 200); // dx=50, dy=0
    expect(dirs).toContain('RIGHT');
  });

  test('swipe left fires LEFT direction', () => {
    touch(canvas, 'touchstart', 200, 200);
    touch(canvas, 'touchend',   140, 200); // dx=-60
    expect(dirs).toContain('LEFT');
  });

  test('swipe down fires DOWN direction', () => {
    touch(canvas, 'touchstart', 200, 100);
    touch(canvas, 'touchend',   200, 160); // dy=60
    expect(dirs).toContain('DOWN');
  });

  test('swipe up fires UP direction', () => {
    touch(canvas, 'touchstart', 200, 200);
    touch(canvas, 'touchend',   200, 140); // dy=-60
    expect(dirs).toContain('UP');
  });

  test('small movement (tap) fires START action', () => {
    touch(canvas, 'touchstart', 200, 200);
    touch(canvas, 'touchend',   205, 202); // within 20px threshold
    expect(actions).toContain('START');
    expect(dirs).toHaveLength(0);
  });

  test('diagonal swipe with |dx| > |dy| fires horizontal direction', () => {
    touch(canvas, 'touchstart', 100, 100);
    touch(canvas, 'touchend',   160, 120); // dx=60, dy=20 → horizontal
    expect(dirs).toContain('RIGHT');
  });

  test('diagonal swipe with |dy| > |dx| fires vertical direction', () => {
    touch(canvas, 'touchstart', 100, 100);
    touch(canvas, 'touchend',   120, 160); // dx=20, dy=60 → vertical
    expect(dirs).toContain('DOWN');
  });
});

describe('InputHandler – destroy', () => {
  test('removes keyboard listener so no more events fire', () => {
    const ih = new InputHandler();
    const dirs = [];
    ih.onDirectionChange = (d) => dirs.push(d);
    ih.listenKeyboard();

    pressKey('ArrowUp');
    expect(dirs).toHaveLength(1);

    ih.destroy();
    pressKey('ArrowUp');
    expect(dirs).toHaveLength(1); // no second entry
  });

  test('calling destroy before listenKeyboard does not throw', () => {
    const ih = new InputHandler();
    expect(() => ih.destroy()).not.toThrow();
  });
});
