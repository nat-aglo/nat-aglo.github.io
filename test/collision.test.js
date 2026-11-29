import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CollisionSystem } from '../src/collision.js';

describe('Student Task B: AABB Collision Detection Tests', () => {
  // Retain legacy 800x600 test fixture to guarantee backwards-compatibility of the AABB logic
  const legacyCollision = new CollisionSystem(800, 600, [
    { id: 'obs-left', x: 220, y: 200, width: 90, height: 90, label: 'Obstacle A' },
    { id: 'obs-right', x: 500, y: 320, width: 120, height: 80, label: 'Obstacle B' }
  ]);

  describe('checkAABBOverlap logic', () => {
    it('detects partial overlap between two intersecting boxes', () => {
      const boxA = { x: 10, y: 10, width: 30, height: 30 };
      const boxB = { x: 25, y: 25, width: 30, height: 30 };
      assert.equal(legacyCollision.checkAABBOverlap(boxA, boxB), true);
      assert.equal(legacyCollision.checkAABBOverlap(boxB, boxA), true);
    });

    it('returns false when boxes are clearly separated horizontally', () => {
      const boxA = { x: 10, y: 10, width: 20, height: 20 };
      const boxB = { x: 50, y: 10, width: 20, height: 20 };
      assert.equal(legacyCollision.checkAABBOverlap(boxA, boxB), false);
      assert.equal(legacyCollision.checkAABBOverlap(boxB, boxA), false);
    });

    it('returns false when boxes are clearly separated vertically', () => {
      const boxA = { x: 10, y: 10, width: 20, height: 20 };
      const boxB = { x: 10, y: 50, width: 20, height: 20 };
      assert.equal(legacyCollision.checkAABBOverlap(boxA, boxB), false);
      assert.equal(legacyCollision.checkAABBOverlap(boxB, boxA), false);
    });

    it('detects when one box is completely contained inside another', () => {
      const outer = { x: 0, y: 0, width: 100, height: 100 };
      const inner = { x: 20, y: 20, width: 30, height: 30 };
      assert.equal(legacyCollision.checkAABBOverlap(outer, inner), true);
      assert.equal(legacyCollision.checkAABBOverlap(inner, outer), true);
    });

    it('returns false when boxes touch flush at adjacent edges (edge touching)', () => {
      const boxA = { x: 10, y: 10, width: 20, height: 20 };
      const boxB = { x: 30, y: 10, width: 20, height: 20 };
      assert.equal(legacyCollision.checkAABBOverlap(boxA, boxB), false);

      const boxC = { x: 10, y: 10, width: 20, height: 20 };
      const boxD = { x: 10, y: 30, width: 20, height: 20 };
      assert.equal(legacyCollision.checkAABBOverlap(boxC, boxD), false);
    });

    it('returns false for diagonal corner touching', () => {
      const boxA = { x: 10, y: 10, width: 20, height: 20 };
      const boxB = { x: 30, y: 30, width: 20, height: 20 };
      assert.equal(legacyCollision.checkAABBOverlap(boxA, boxB), false);
    });
  });

  describe('resolveMovement: boundaries, obstacles & wall sliding (legacy fixture)', () => {
    it('allows player movement in open space', () => {
      const player = { x: 100, y: 100, width: 32, height: 40 };
      legacyCollision.resolveMovement(player, 10, -5);
      assert.equal(player.x, 110);
      assert.equal(player.y, 95);
    });

    it('clamps player against canvas left boundary (x = 0)', () => {
      const player = { x: 5, y: 100, width: 32, height: 40 };
      legacyCollision.resolveMovement(player, -10, 0);
      assert.equal(player.x, 5);
    });

    it('clamps player against canvas right boundary (x + width = 800)', () => {
      const player = { x: 760, y: 100, width: 32, height: 40 };
      legacyCollision.resolveMovement(player, 15, 0);
      assert.equal(player.x, 760);
    });

    it('clamps player against canvas top boundary (y = 0)', () => {
      const player = { x: 100, y: 5, width: 32, height: 40 };
      legacyCollision.resolveMovement(player, 0, -10);
      assert.equal(player.y, 5);
    });

    it('clamps player against canvas bottom boundary (y + height = 600)', () => {
      const player = { x: 100, y: 555, width: 32, height: 40 };
      legacyCollision.resolveMovement(player, 0, 10);
      assert.equal(player.y, 555);
    });

    it('stops player from walking into Obstacle A (x: 220, y: 200, w: 90, h: 90)', () => {
      const player = { x: 185, y: 220, width: 32, height: 40 };
      legacyCollision.resolveMovement(player, 10, 0);
      assert.equal(player.x, 185);
    });

    it('supports wall sliding: moving diagonally against an obstacle blocks only the obstructed axis', () => {
      const player = { x: 185, y: 220, width: 32, height: 40 };
      legacyCollision.resolveMovement(player, 10, 10);
      assert.equal(player.x, 185);
      assert.equal(player.y, 230);
    });
  });

  describe('Stage 3 Neighborhood Environment (1280x720 canvas)', () => {
    const neighborhoodCollision = new CollisionSystem(1280, 720);

    it('instantiates the 1280x720 world dimensions correctly', () => {
      assert.equal(neighborhoodCollision.worldWidth, 1280);
      assert.equal(neighborhoodCollision.worldHeight, 720);
      assert.ok(neighborhoodCollision.obstacles.length >= 8);
    });

    it('allows Miffy to stroll freely along the pedestrian street (X: 100 -> 1180, Y: 510)', () => {
      const player = { x: 620, y: 510, width: 42, height: 72 };
      // Move right 50px
      neighborhoodCollision.resolveMovement(player, 50, 0);
      assert.equal(player.x, 670);
      assert.equal(player.y, 510);
      // Move left 100px
      neighborhoodCollision.resolveMovement(player, -100, 0);
      assert.equal(player.x, 570);
      assert.equal(player.y, 510);
    });

    it('blocks Miffy from walking up into solid upper building facades (y < 455)', () => {
      // Position Miffy on sidewalk between doors and move Up into building wall
      const player = { x: 500, y: 460, width: 42, height: 72 };
      neighborhoodCollision.resolveMovement(player, 0, -20);
      assert.equal(player.y, 460); // Blocked by wall-bookstore-toy
    });

    it('allows Miffy to reach all five storefront entrances cleanly', () => {
      const entranceCenters = [
        { name: 'Cafe', x: 130 },
        { name: 'Bookstore', x: 385 },
        { name: 'Toy Shop', x: 640 },
        { name: 'Convenience', x: 895 },
        { name: 'Flower Shop', x: 1150 }
      ];

      for (const entrance of entranceCenters) {
        const player = { x: entrance.x - 21, y: 480, width: 42, height: 72 };
        neighborhoodCollision.resolveMovement(player, 0, -55);
        // Player should step up into the door opening past wallY (455) down to doorY (425)
        assert.ok(player.y <= 430, `${entrance.name} should allow stepping up to door, reached y=${player.y}`);
      }
    });

    it('clamps Miffy at canvas boundaries (1280x720 space)', () => {
      const player = { x: 1240, y: 510, width: 42, height: 72 };
      neighborhoodCollision.resolveMovement(player, 50, 0); // 1240 + 42 + 50 = 1332 > 1280
      assert.equal(player.x, 1240); // Movement blocked because proposedX + width > 1280
    });

    it('blocks Miffy from walking below the lower street curb boundary (y > 675)', () => {
      const player = { x: 620, y: 620, width: 42, height: 72 };
      neighborhoodCollision.resolveMovement(player, 0, 80); // 620 + 72 + 80 = 772, intersects street-bottom (y: 675)
      assert.equal(player.y, 620); // Blocked
    });
  });
});
