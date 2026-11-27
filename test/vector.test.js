import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeVector } from '../src/input.js';

// Helper for floating-point tolerance check
function assertClose(actual, expected, tolerance = 1e-6, message = '') {
  const diff = Math.abs(actual - expected);
  assert.ok(
    diff <= tolerance,
    `${message} Expected ${actual} to be within ${tolerance} of ${expected} (diff: ${diff})`
  );
}

describe('Vector Normalization Tests (Student Implementation)', () => {
  it('returns (0, 0) for zero vector without division by zero', () => {
    const result = normalizeVector(0, 0);
    assert.deepEqual(result, { x: 0, y: 0 });
  });

  it('preserves unit cardinal directions', () => {
    assert.deepEqual(normalizeVector(1, 0), { x: 1, y: 0 });
    assert.deepEqual(normalizeVector(-1, 0), { x: -1, y: 0 });
    assert.deepEqual(normalizeVector(0, 1), { x: 0, y: 1 });
    assert.deepEqual(normalizeVector(0, -1), { x: 0, y: -1 });
  });

  it('normalizes diagonal vectors to unit length with floating-point tolerance', () => {
    const diag = normalizeVector(1, 1);
    const expectedComp = 1 / Math.SQRT2; // ~0.70710678
    
    assertClose(diag.x, expectedComp, 1e-6, 'Diagonal X component');
    assertClose(diag.y, expectedComp, 1e-6, 'Diagonal Y component');

    const length = Math.sqrt(diag.x * diag.x + diag.y * diag.y);
    assertClose(length, 1.0, 1e-6, 'Normalized vector length should be 1.0');
  });

  it('normalizes arbitrary non-unit vectors (e.g., 3-4-5 right triangle)', () => {
    const result = normalizeVector(3, 4);
    assertClose(result.x, 3 / 5, 1e-6, '3-4-5 vector X');
    assertClose(result.y, 4 / 5, 1e-6, '3-4-5 vector Y');
  });
});
