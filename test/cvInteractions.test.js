import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { STOREFRONTS } from '../src/cvData.js';
import { CVManager } from '../src/cvManager.js';
import { InputManager } from '../src/input.js';

describe('CV Interactions and Storefront System', () => {
  describe('Storefront Mapping and Content Integrity', () => {
    it('defines exactly five storefronts with required metadata', () => {
      assert.equal(STOREFRONTS.length, 5);
      const ids = STOREFRONTS.map(s => s.id);
      assert.deepEqual(ids, ['cafe', 'bookstore', 'stationery', 'convenience', 'flower']);
    });

    it('correctly maps storefronts to CV sections', () => {
      const mapping = {
        cafe: 'About Me',
        bookstore: 'Education',
        stationery: 'Projects',
        convenience: 'Technical Skills',
        flower: 'Experience & Achievements'
      };

      for (const [id, section] of Object.entries(mapping)) {
        const sf = STOREFRONTS.find(s => s.id === id);
        assert.ok(sf, `Storefront ${id} should exist`);
        assert.equal(sf.section, section);
        assert.ok(sf.name, `Storefront ${id} should have a name`);
        assert.ok(sf.pictogram, `Storefront ${id} should have a pictogram`);
        assert.ok(sf.entrance, `Storefront ${id} should have entrance coordinates`);
      }
    });

    it('contains corrected content in the education fragment', () => {
      const bookstore = STOREFRONTS.find(s => s.id === 'bookstore');
      assert.ok(bookstore);
      assert.equal(bookstore.items[0].period, '7th Semester');
      assert.ok(bookstore.items[0].gpa.includes('8.66'));
      assert.deepEqual(bookstore.items[0].distinctions, [
        'Fondo Miguel Mancera (FMM) scholarship recipient.'
      ]);
    });
  });

  describe('Proximity Detection', () => {
    let cvManager;

    beforeEach(() => {
      cvManager = new CVManager(STOREFRONTS);
    });

    it('detects proximity when Miffy is in front of each entrance', () => {
      const entranceCenters = [
        { id: 'cafe', x: 118 },
        { id: 'bookstore', x: 385 },
        { id: 'stationery', x: 682 },
        { id: 'convenience', x: 872 },
        { id: 'flower', x: 1140 }
      ];

      for (const { id, x } of entranceCenters) {
        // Miffy is 42x72. When centered at x, player.x = x - 21.
        // Standing at entrance step-up y = 460
        const player = { x: x - 21, y: 460, width: 42, height: 72 };
        const nearby = cvManager.findNearbyStorefront(player);
        assert.ok(nearby, `Miffy should be detected near ${id}`);
        assert.equal(nearby.id, id);
      }
    });

    it('returns null when player is far away on the pedestrian street', () => {
      // Walking in the middle or bottom of the street (Y: 580)
      const player = { x: 620, y: 580, width: 42, height: 72 };
      const nearby = cvManager.findNearbyStorefront(player);
      assert.equal(nearby, null);
    });

    it('returns null when player is between storefronts outside door zone', () => {
      // Between cafe and bookstore (x = 260)
      const player = { x: 260, y: 460, width: 42, height: 72 };
      const nearby = cvManager.findNearbyStorefront(player);
      assert.equal(nearby, null);
    });
  });

  describe('Collection State & Duplicate Prevention', () => {
    let cvManager;

    beforeEach(() => {
      cvManager = new CVManager(STOREFRONTS);
    });

    it('initializes with 0/5 fragments collected', () => {
      const progress = cvManager.getProgress();
      assert.equal(progress.collectedCount, 0);
      assert.equal(progress.totalCount, 5);
      assert.equal(progress.isComplete, false);
      assert.deepEqual(progress.collectedIds, []);
    });

    it('collects a fragment and updates progress', () => {
      const collected = cvManager.collect('cafe');
      assert.equal(collected, true);
      assert.equal(cvManager.isCollected('cafe'), true);

      const progress = cvManager.getProgress();
      assert.equal(progress.collectedCount, 1);
      assert.equal(progress.isComplete, false);
      assert.deepEqual(progress.collectedIds, ['cafe']);
    });

    it('prevents duplicate collections of the same fragment', () => {
      assert.equal(cvManager.collect('cafe'), true);
      // Second attempt to collect cafe must return false and not increment count
      assert.equal(cvManager.collect('cafe'), false);
      assert.equal(cvManager.collect('cafe'), false);

      const progress = cvManager.getProgress();
      assert.equal(progress.collectedCount, 1);
      assert.deepEqual(progress.collectedIds, ['cafe']);
    });

    it('allows reopening and retrieving previously collected fragments', () => {
      cvManager.collect('bookstore');
      const fragment = cvManager.getFragment('bookstore');
      assert.ok(fragment);
      assert.equal(fragment.id, 'bookstore');
      assert.equal(fragment.section, 'Education');
    });
  });

  describe('Completion Detection', () => {
    let cvManager;

    beforeEach(() => {
      cvManager = new CVManager(STOREFRONTS);
    });

    it('detects completion only when all five unique fragments are collected', () => {
      const allIds = ['cafe', 'bookstore', 'stationery', 'convenience', 'flower'];

      allIds.slice(0, 4).forEach(id => {
        cvManager.collect(id);
        assert.equal(cvManager.getProgress().isComplete, false);
      });

      assert.equal(cvManager.getProgress().collectedCount, 4);

      // Collect the 5th fragment
      const lastCollected = cvManager.collect('flower');
      assert.equal(lastCollected, true);

      const progress = cvManager.getProgress();
      assert.equal(progress.collectedCount, 5);
      assert.equal(progress.totalCount, 5);
      assert.equal(progress.isComplete, true);
    });
  });

  describe('Input Pause Behavior During Modal State', () => {
    it('returns zero vector when input manager is paused', () => {
      const input = new InputManager();
      try {
        // Simulate holding arrow right
        input.setKeyState('ArrowRight', true);
        assert.deepEqual(input.getDirection(), { x: 1, y: 0 });

        // Pause input (modal opened)
        input.pause();
        assert.equal(input.isPaused, true);
        assert.deepEqual(input.getDirection(), { x: 0, y: 0 });

        // Resume input (modal closed)
        input.resume();
        assert.equal(input.isPaused, false);
        // After resume, direction vector reflects active or reset state without stuck movement
      } finally {
        input.destroy();
      }
    });
  });
});
