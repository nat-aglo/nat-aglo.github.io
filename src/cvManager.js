import { STOREFRONTS } from './cvData.js';

/**
 * CV Manager.
 * Orchestrates proximity checks, CV collection state, duplicate prevention, and completion detection.
 */
export class CVManager {
  /**
   * @param {Array<object>} [storefronts=STOREFRONTS] Array of storefront definitions
   */
  constructor(storefronts = STOREFRONTS) {
    this.storefronts = storefronts;
    this.collectedIds = new Set();
    this.listeners = [];
  }

  /**
   * Checks whether the player is inside the entrance interaction zone of a storefront.
   * Uses both axis-aligned bounds and Euclidean radius for forgiving, natural interaction.
   * 
   * @param {{ x: number, y: number, width?: number, height?: number }} player 
   * @param {object} storefront 
   * @returns {boolean}
   */
  checkProximity(player, storefront) {
    if (!storefront || !storefront.entrance) return false;

    const playerWidth = player.width || 42;
    const playerHeight = player.height || 72;
    const playerCenterX = player.x + playerWidth / 2;
    const entrance = storefront.entrance;

    // Check bounds if defined
    if (entrance.bounds) {
      const inX = playerCenterX >= entrance.bounds.minX && playerCenterX <= entrance.bounds.maxX;
      const inY = player.y >= entrance.bounds.minY && player.y <= entrance.bounds.maxY;
      if (inX && inY) return true;
    }

    // Secondary Euclidean distance check from entrance center point
    const dx = playerCenterX - entrance.x;
    const dy = (player.y + playerHeight / 2) - entrance.y;
    const distSq = dx * dx + dy * dy;
    const radius = entrance.radius || 65;

    return distSq <= radius * radius;
  }

  /**
   * Finds the first storefront the player is currently near.
   * 
   * @param {{ x: number, y: number, width?: number, height?: number }} player 
   * @returns {object|null} Storefront object or null
   */
  findNearbyStorefront(player) {
    for (const sf of this.storefronts) {
      if (this.checkProximity(player, sf)) {
        return sf;
      }
    }
    return null;
  }

  /**
   * Checks if a fragment has been collected.
   * @param {string} id Storefront ID
   * @returns {boolean}
   */
  isCollected(id) {
    return this.collectedIds.has(id);
  }

  /**
   * Collects a CV fragment. Prevents duplicate collections.
   * 
   * @param {string} id Storefront ID
   * @returns {boolean} True if newly collected, false if already collected or invalid
   */
  collect(id) {
    if (this.collectedIds.has(id)) {
      return false; // Prevent duplicate collection
    }

    const fragment = this.getFragment(id);
    if (!fragment) return false;

    this.collectedIds.add(id);
    this.notifyChange();
    return true;
  }

  /**
   * Retrieves a storefront/fragment definition by ID.
   * @param {string} id Storefront ID
   * @returns {object|null}
   */
  getFragment(id) {
    return this.storefronts.find(sf => sf.id === id) || null;
  }

  /**
   * Returns current collection progress and completion status.
   * @returns {{ collectedCount: number, totalCount: number, isComplete: boolean, collectedIds: string[] }}
   */
  getProgress() {
    const collectedCount = this.collectedIds.size;
    const totalCount = this.storefronts.length;
    return {
      collectedCount,
      totalCount,
      isComplete: totalCount > 0 && collectedCount === totalCount,
      collectedIds: Array.from(this.collectedIds)
    };
  }

  /**
   * Resets collection state.
   */
  reset() {
    this.collectedIds.clear();
    this.notifyChange();
  }

  /**
   * Registers a change listener callback.
   * @param {function(object): void} callback 
   */
  onChange(callback) {
    this.listeners.push(callback);
  }

  /**
   * Notifies all registered listeners of a progress change.
   */
  notifyChange() {
    const progress = this.getProgress();
    for (const listener of this.listeners) {
      try {
        listener(progress);
      } catch (err) {
        console.error('Error in CVManager change listener:', err);
      }
    }
  }
}
