/**
 * Normalizes a 2D vector to a unit vector of length 1.
 * Student implementation integrated from javascript-practice/practice.js
 * 
 * @param {number} x Horizontal component
 * @param {number} y Vertical component
 * @returns {{ x: number, y: number }} Normalized unit vector
 */
export function normalizeVector(x, y) {
  if (x === 0 && y === 0) {
    return { x: 0, y: 0 };
  }
  const magnitude = Math.sqrt(x ** 2 + y ** 2);
  const normalized = { x: x / magnitude, y: y / magnitude };
  return normalized;
}

/**
 * Manages active keyboard states and produces directional movement vectors.
 */
export class InputManager {
  constructor() {
    this.keys = {
      up: false,
      down: false,
      left: false,
      right: false
    };

    this.onKeyDown = this.handleKeyDown.bind(this);
    this.onKeyUp = this.handleKeyUp.bind(this);
    this.onBlur = this.handleBlur.bind(this);
    this.listen();
  }

  listen() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
  }

  handleBlur() {
    // Reset all keys when window loses focus to prevent sticky input
    this.keys.up = false;
    this.keys.down = false;
    this.keys.left = false;
    this.keys.right = false;
  }

  handleKeyDown(event) {
    // Prevent default browser scrolling behavior for Arrow keys and Space
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    this.setKeyState(event.code, true);
  }

  handleKeyUp(event) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    this.setKeyState(event.code, false);
  }

  setKeyState(code, isPressed) {
    switch (code) {
      case 'KeyW':
      case 'ArrowUp':
        this.keys.up = isPressed;
        break;
      case 'KeyS':
      case 'ArrowDown':
        this.keys.down = isPressed;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        this.keys.left = isPressed;
        break;
      case 'KeyD':
      case 'ArrowRight':
        this.keys.right = isPressed;
        break;
      default:
        break;
    }
  }

  /**
   * Computes the current normalized movement vector based on active keys.
   * @returns {{ x: number, y: number }}
   */
  getDirection() {
    let rawX = 0;
    let rawY = 0;

    if (this.keys.right) rawX += 1;
    if (this.keys.left) rawX -= 1;
    if (this.keys.down) rawY += 1;
    if (this.keys.up) rawY -= 1;

    return normalizeVector(rawX, rawY);
  }
}
