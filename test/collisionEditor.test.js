import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  clientToCanvasCoords,
  getRectHandles,
  hitTestHandle,
  hitTestRect,
  applyResize,
  CollisionEditor
} from '../src/collisionEditor.js';
import { CollisionSystem } from '../src/collision.js';

describe('Collision Geometry Editor Tests', () => {

  describe('clientToCanvasCoords conversion', () => {
    it('accurately converts 1:1 coordinates without scaling', () => {
      const mockCanvas = {
        width: 1280,
        height: 720,
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 })
      };
      const result = clientToCanvasCoords(640, 360, mockCanvas);
      assert.deepEqual(result, { x: 640, y: 360 });
    });

    it('correctly scales coordinates when canvas is responsively resized', () => {
      // Half-size display (640x360 CSS pixels)
      const mockCanvas = {
        width: 1280,
        height: 720,
        getBoundingClientRect: () => ({ left: 50, top: 100, width: 640, height: 360 })
      };
      // Pointer at center of CSS canvas (50 + 320 = 370, 100 + 180 = 280)
      const result = clientToCanvasCoords(370, 280, mockCanvas);
      assert.deepEqual(result, { x: 640, y: 360 });
    });

    it('clamps coordinates to [0, canvas.width] and [0, canvas.height]', () => {
      const mockCanvas = {
        width: 1280,
        height: 720,
        getBoundingClientRect: () => ({ left: 100, top: 100, width: 1000, height: 500 })
      };
      // Far left and above
      assert.deepEqual(clientToCanvasCoords(0, 0, mockCanvas), { x: 0, y: 0 });
      // Far right and below
      assert.deepEqual(clientToCanvasCoords(2000, 1000, mockCanvas), { x: 1280, y: 720 });
    });
  });

  describe('Handle hit testing & resize calculations', () => {
    const rect = { x: 100, y: 200, width: 80, height: 60 };

    it('calculates the correct coordinates for all 8 handles', () => {
      const handles = getRectHandles(rect);
      assert.deepEqual(handles.nw, { x: 100, y: 200 });
      assert.deepEqual(handles.n,  { x: 140, y: 200 });
      assert.deepEqual(handles.ne, { x: 180, y: 200 });
      assert.deepEqual(handles.e,  { x: 180, y: 230 });
      assert.deepEqual(handles.se, { x: 180, y: 260 });
      assert.deepEqual(handles.s,  { x: 140, y: 260 });
      assert.deepEqual(handles.sw, { x: 100, y: 260 });
      assert.deepEqual(handles.w,  { x: 100, y: 230 });
    });

    it('detects handle clicks within hit radius', () => {
      // Exact click on 'se' handle
      assert.equal(hitTestHandle(rect, 180, 260, 8), 'se');
      // Near 'nw' handle within 8px
      assert.equal(hitTestHandle(rect, 103, 198, 8), 'nw');
      // Outside radius
      assert.equal(hitTestHandle(rect, 100, 220, 8), null);
    });

    it('hit-tests inside the rectangle boundary', () => {
      assert.equal(hitTestRect(rect, 140, 230), true); // Center
      assert.equal(hitTestRect(rect, 100, 200), true); // Top-left
      assert.equal(hitTestRect(rect, 90, 230), false);  // Outside left
      assert.equal(hitTestRect(rect, 190, 230), false); // Outside right
    });

    it('applies southeast resize correctly', () => {
      const resized = applyResize(rect, 'se', 200, 300, 4, 1280, 720);
      assert.equal(resized.x, 100);
      assert.equal(resized.y, 200);
      assert.equal(resized.width, 100); // 200 - 100
      assert.equal(resized.height, 100); // 300 - 200
    });

    it('applies northwest resize correctly and clamps minSize', () => {
      const resized = applyResize(rect, 'nw', 120, 210, 4, 1280, 720);
      assert.equal(resized.x, 120);
      assert.equal(resized.y, 210);
      assert.equal(resized.width, 60); // 180 - 120
      assert.equal(resized.height, 50); // 260 - 210
    });
  });

  describe('CollisionEditor state and rectangle management', () => {
    it('initializes with default settings', () => {
      const editor = new CollisionEditor();
      assert.equal(editor.mode, 'edit');
      assert.equal(editor.showGrid, true);
      assert.equal(editor.rectangles.length, 0);
      assert.equal(editor.selectedIndex, -1);
    });

    it('adds and selects newly drawn rectangles', () => {
      const editor = new CollisionEditor();
      const created = editor.addRectangle({ x: 200, y: 440, width: 60, height: 30, label: 'Custom Box 1' });

      assert.equal(editor.rectangles.length, 1);
      assert.equal(editor.selectedIndex, 0);
      assert.equal(created.x, 200);
      assert.equal(created.y, 440);
      assert.equal(created.width, 60);
      assert.equal(created.height, 30);
      assert.equal(editor.getSelectedRect(), created);
    });

    it('updates selected rectangle properties', () => {
      const editor = new CollisionEditor();
      editor.addRectangle({ x: 100, y: 100, width: 50, height: 50 });

      editor.updateSelectedRect({ x: 150, y: 160, width: 70, height: 80, label: 'Updated' });
      const sel = editor.getSelectedRect();
      assert.equal(sel.x, 150);
      assert.equal(sel.y, 160);
      assert.equal(sel.width, 70);
      assert.equal(sel.height, 80);
      assert.equal(sel.label, 'Updated');
    });

    it('nudges selected rectangle by delta steps', () => {
      const editor = new CollisionEditor();
      editor.addRectangle({ x: 100, y: 100, width: 50, height: 50 });

      editor.nudgeSelected(5, -10);
      const sel = editor.getSelectedRect();
      assert.equal(sel.x, 105);
      assert.equal(sel.y, 90);
    });

    it('deletes selected rectangle and clears selection', () => {
      const editor = new CollisionEditor();
      editor.addRectangle({ x: 100, y: 100, width: 50, height: 50 });
      editor.addRectangle({ x: 200, y: 200, width: 50, height: 50 });
      assert.equal(editor.rectangles.length, 2);

      const deleted = editor.deleteSelected();
      assert.equal(deleted, true);
      assert.equal(editor.rectangles.length, 1);
      assert.equal(editor.selectedIndex, -1);
      assert.equal(editor.getSelectedRect(), null);
    });

    it('clears all custom rectangles', () => {
      const editor = new CollisionEditor();
      editor.addRectangle({ x: 100, y: 100, width: 50, height: 50 });
      editor.addRectangle({ x: 200, y: 200, width: 50, height: 50 });

      editor.clearAll();
      assert.equal(editor.rectangles.length, 0);
      assert.equal(editor.selectedIndex, -1);
    });

    it('toggles mode and grid visibility', () => {
      const editor = new CollisionEditor();

      assert.equal(editor.mode, 'edit');
      editor.toggleMode();
      assert.equal(editor.mode, 'gameplay');
      editor.toggleMode();
      assert.equal(editor.mode, 'edit');

      assert.equal(editor.showGrid, true);
      editor.toggleGrid();
      assert.equal(editor.showGrid, false);
    });

    it('exports clean JSON compatible with JavaScript', () => {
      const editor = new CollisionEditor();
      editor.addRectangle({ id: 'obs-1', x: 210, y: 450, width: 40, height: 20, label: 'Box 1' });
      editor.addRectangle({ id: 'obs-2', x: 300, y: 460, width: 50, height: 25, label: 'Box 2' });

      const jsonStr = editor.exportJSON();
      const parsed = JSON.parse(jsonStr);

      assert.equal(Array.isArray(parsed), true);
      assert.equal(parsed.length, 2);
      assert.deepEqual(parsed[0], {
        id: 'obs-1',
        x: 210,
        y: 450,
        width: 40,
        height: 20,
        label: 'Box 1'
      });
      assert.deepEqual(parsed[1], {
        id: 'obs-2',
        x: 300,
        y: 460,
        width: 50,
        height: 25,
        label: 'Box 2'
      });
    });

    it('imports rectangles from JSON string', () => {
      const editor = new CollisionEditor();
      const data = JSON.stringify([
        { id: 'import-1', x: 50, y: 60, width: 80, height: 40, label: 'Imported' }
      ]);
      editor.importRectangles(data);

      assert.equal(editor.rectangles.length, 1);
      assert.equal(editor.rectangles[0].id, 'import-1');
      assert.equal(editor.rectangles[0].x, 50);
      assert.equal(editor.rectangles[0].y, 60);
    });
  });

  describe('Integration with CollisionSystem: Obstacle Previewing with Miffy', () => {
    it('syncs custom obstacles to CollisionSystem and blocks player movement', () => {
      const collision = new CollisionSystem(1280, 720);
      const editor = new CollisionEditor({ collisionSystem: collision });

      // Add a custom obstacle in the pedestrian street right in Miffy path:
      // X: 700 to 760, Y: 490 to 530
      editor.addRectangle({
        id: 'test-obstacle',
        x: 700,
        y: 490,
        width: 60,
        height: 40,
        label: 'Test Solid Obstacle'
      });

      // Miffy at X: 640, Y: 510, Width: 42, Height: 72
      const player = { x: 640, y: 510, width: 42, height: 72 };

      // Try walking right into the custom obstacle (640 + 42 + 25 = 707 > 700)
      collision.resolveMovement(player, 25, 0);

      // Movement should be blocked by the new solid custom obstacle!
      assert.equal(player.x, 640);
    });

    it('supports wall-sliding against custom obstacles', () => {
      const collision = new CollisionSystem(1280, 720);
      const editor = new CollisionEditor({ collisionSystem: collision });

      // Add custom obstacle at x: 700..760, y: 480..520
      editor.addRectangle({
        id: 'test-slide-obstacle',
        x: 700,
        y: 480,
        width: 60,
        height: 40,
        label: 'Slide Obstacle'
      });

      // Player flush against left edge of obstacle (x: 700 - 42 = 658)
      const player = { x: 658, y: 485, width: 42, height: 72 };

      // Moving diagonally: +15 X (blocked by obstacle at 700) and +10 Y (open space)
      collision.resolveMovement(player, 15, 10);

      // X movement blocked, Y movement permitted (wall sliding!)
      assert.equal(player.x, 658);
      assert.equal(player.y, 495);
    });

    it('unblocks player movement when custom obstacle is deleted', () => {
      const collision = new CollisionSystem(1280, 720);
      const editor = new CollisionEditor({ collisionSystem: collision });

      editor.addRectangle({
        id: 'temp-obstacle',
        x: 700,
        y: 490,
        width: 60,
        height: 40
      });

      const player = { x: 640, y: 510, width: 42, height: 72 };

      // Delete obstacle
      editor.deleteSelected();

      // Now moving right should succeed cleanly
      collision.resolveMovement(player, 25, 0);
      assert.equal(player.x, 665);
    });

    it('preserves existing collision geometry and bottom street curb at y=520', () => {
      const collision = new CollisionSystem(1280, 720);
      const editor = new CollisionEditor({ collisionSystem: collision });

      // Add a custom obstacle far away
      editor.addRectangle({ x: 200, y: 200, width: 40, height: 40 });

      // Player at y=520 should still be capped at y=520
      const player = { x: 620, y: 520, width: 42, height: 72 };
      collision.resolveMovement(player, 0, 1);
      assert.equal(player.y, 520);
    });
  });
});
