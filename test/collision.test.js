import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CollisionSystem } from '../src/collision.js';

describe('Student Task B: AABB Collision Detection Tests', () => {
  const collision = new CollisionSystem(800, 600);

  describe('checkAABBOverlap logic', () => {
    it('detects partial overlap between two intersecting boxes', () => {
      const boxA = { x: 10, y: 10, width: 30, height: 30 };
      const boxB = { x: 25, y: 25, width: 30, height: 30 };
      assert.equal(collision.checkAABBOverlap(boxA, boxB), true);
      assert.equal(collision.checkAABBOverlap(boxB, boxA), true);
    });

    it('returns false when boxes are clearly separated horizontally', () => {
      const boxA = { x: 10, y: 10, width: 20, height: 20 };
      const boxB = { x: 50, y: 10, width: 20, height: 20 };
      assert.equal(collision.checkAABBOverlap(boxA, boxB), false);
      assert.equal(collision.checkAABBOverlap(boxB, boxA), false);
    });

    it('returns false when boxes are clearly separated vertically', () => {
      const boxA = { x: 10, y: 10, width: 20, height: 20 };
      const boxB = { x: 10, y: 50, width: 20, height: 20 };
      assert.equal(collision.checkAABBOverlap(boxA, boxB), false);
      assert.equal(collision.checkAABBOverlap(boxB, boxA), false);
    });

    it('detects when one box is completely contained inside another', () => {
      const outer = { x: 0, y: 0, width: 100, height: 100 };
      const inner = { x: 20, y: 20, width: 30, height: 30 };
      assert.equal(collision.checkAABBOverlap(outer, inner), true);
      assert.equal(collision.checkAABBOverlap(inner, outer), true);
    });

    it('returns false when boxes touch flush at adjacent edges (edge touching)', () => {
      // Touching horizontally: boxA right edge (x: 30) touches boxB left edge (x: 30)
      const boxA = { x: 10, y: 10, width: 20, height: 20 };
      const boxB = { x: 30, y: 10, width: 20, height: 20 };
      assert.equal(collision.checkAABBOverlap(boxA, boxB), false);

      // Touching vertically: boxC bottom edge (y: 30) touches boxD top edge (y: 30)
      const boxC = { x: 10, y: 10, width: 20, height: 20 };
      const boxD = { x: 10, y: 30, width: 20, height: 20 };
      assert.equal(collision.checkAABBOverlap(boxC, boxD), false);
    });

    it('returns false for diagonal corner touching', () => {
      const boxA = { x: 10, y: 10, width: 20, height: 20 };
      const boxB = { x: 30, y: 30, width: 20, height: 20 };
      assert.equal(collision.checkAABBOverlap(boxA, boxB), false);
    });
  });

  describe('resolveMovement: boundaries, obstacles & wall sliding', () => {
    it('allows player movement in open space', () => {
      const player = { x: 100, y: 100, width: 32, height: 40 };
      collision.resolveMovement(player, 10, -5);
      assert.equal(player.x, 110);
      assert.equal(player.y, 95);
    });

    it('clamps player against canvas left boundary (x = 0)', () => {
      const player = { x: 5, y: 100, width: 32, height: 40 };
      collision.resolveMovement(player, -10, 0);
      assert.equal(player.x, 5); // Unchanged because proposedX < 0
    });

    it('clamps player against canvas right boundary (x + width = 800)', () => {
      const player = { x: 760, y: 100, width: 32, height: 40 };
      collision.resolveMovement(player, 15, 0); // 760 + 32 + 15 = 807 > 800
      assert.equal(player.x, 760);
    });

    it('clamps player against canvas top boundary (y = 0)', () => {
      const player = { x: 100, y: 5, width: 32, height: 40 };
      collision.resolveMovement(player, 0, -10);
      assert.equal(player.y, 5); // proposedY < 0
    });

    it('clamps player against canvas bottom boundary (y + height = 600)', () => {
      const player = { x: 100, y: 555, width: 32, height: 40 };
      collision.resolveMovement(player, 0, 10); // 555 + 40 + 10 = 605 > 600
      assert.equal(player.y, 555);
    });

    it('stops player from walking into Obstacle A (x: 220, y: 200, w: 90, h: 90)', () => {
      // Approach from left: player at x: 185 (right edge 217), moving right by 10 (proposed right edge 227)
      const player = { x: 185, y: 220, width: 32, height: 40 };
      collision.resolveMovement(player, 10, 0);
      assert.equal(player.x, 185); // Blocked
    });

    it('supports wall sliding: moving diagonally against an obstacle blocks only the obstructed axis', () => {
      // Player is against Obstacle A left side, pressing Down-Right (dx: 10, dy: 10)
      const player = { x: 185, y: 220, width: 32, height: 40 };
      collision.resolveMovement(player, 10, 10);
      assert.equal(player.x, 185); // X blocked
      assert.equal(player.y, 230); // Y moves freely!
    });
  });
});
