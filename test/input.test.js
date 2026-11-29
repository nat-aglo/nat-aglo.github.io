import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { InputManager } from '../src/input.js';
import { Player } from '../src/player.js';
import { CollisionSystem } from '../src/collision.js';

const listeners = new Map();

globalThis.window = {
  addEventListener(type, listener) {
    if (!listeners.has(type)) listeners.set(type, new Set());
    listeners.get(type).add(listener);
  },
  removeEventListener(type, listener) {
    listeners.get(type)?.delete(listener);
  }
};

function dispatch(type, code) {
  const event = {
    code,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    }
  };

  listeners.get(type)?.forEach(listener => listener(event));
  return event;
}

function withInput(run) {
  const input = new InputManager();
  try {
    run(input);
  } finally {
    input.destroy();
  }
}

describe('InputManager directional movement', () => {
  it('maps ArrowUp and KeyW to negative Y', () => {
    withInput(input => {
      for (const code of ['ArrowUp', 'KeyW']) {
        const event = dispatch('keydown', code);
        assert.deepEqual(input.getDirection(), { x: 0, y: -1 }, `${code} should move up`);
        dispatch('keyup', code);
        assert.deepEqual(input.getDirection(), { x: 0, y: 0 });
        if (code === 'ArrowUp') assert.equal(event.defaultPrevented, true);
      }
    });
  });

  it('maps ArrowDown and KeyS to positive Y', () => {
    withInput(input => {
      for (const code of ['ArrowDown', 'KeyS']) {
        dispatch('keydown', code);
        assert.deepEqual(input.getDirection(), { x: 0, y: 1 }, `${code} should move down`);
        dispatch('keyup', code);
      }
    });
  });

  it('maps all four cardinal arrow directions', () => {
    withInput(input => {
      const directions = [
        ['ArrowUp', { x: 0, y: -1 }],
        ['ArrowDown', { x: 0, y: 1 }],
        ['ArrowLeft', { x: -1, y: 0 }],
        ['ArrowRight', { x: 1, y: 0 }]
      ];

      for (const [code, expected] of directions) {
        dispatch('keydown', code);
        assert.deepEqual(input.getDirection(), expected, `${code} direction`);
        dispatch('keyup', code);
      }
    });
  });

  it('cancels opposing directional keys', () => {
    withInput(input => {
      dispatch('keydown', 'KeyW');
      dispatch('keydown', 'KeyS');
      assert.deepEqual(input.getDirection(), { x: 0, y: 0 });
      dispatch('keyup', 'KeyW');
      dispatch('keyup', 'KeyS');

      dispatch('keydown', 'KeyA');
      dispatch('keydown', 'KeyD');
      assert.deepEqual(input.getDirection(), { x: 0, y: 0 });
    });
  });

  it('resets movement on key release and window blur', () => {
    withInput(input => {
      dispatch('keydown', 'ArrowRight');
      dispatch('keyup', 'ArrowRight');
      assert.deepEqual(input.getDirection(), { x: 0, y: 0 });

      dispatch('keydown', 'KeyW');
      dispatch('keydown', 'KeyD');
      dispatch('blur');
      assert.deepEqual(input.getDirection(), { x: 0, y: 0 });
    });
  });

  it('moves the player upward and sets the up-facing sprite direction', () => {
    withInput(input => {
      dispatch('keydown', 'ArrowUp');
      const player = new Player(620, 510, 42, 72, 220);
      const collision = new CollisionSystem(1280, 720);

      player.update(input.getDirection(), 0.1, collision);

      assert.equal(player.y, 488);
      assert.equal(player.facing, 'up');
    });
  });
});
