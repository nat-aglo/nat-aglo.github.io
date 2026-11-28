/**
 * Collision System Scaffolding.
 * Manages world boundaries and static obstacles.
 * 
 * NOTE FOR STUDENT (Task B):
 * The inner AABB overlap check is preserved for your implementation!
 */
export class CollisionSystem {
  /**
   * @param {number} worldWidth World/canvas width
   * @param {number} worldHeight World/canvas height
   */
  constructor(worldWidth = 800, worldHeight = 600) {
    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;

    // Two distinct test obstacle blocks
    this.obstacles = [
      { id: 'obs-left', x: 220, y: 200, width: 90, height: 90, label: 'Obstacle A' },
      { id: 'obs-right', x: 500, y: 320, width: 120, height: 80, label: 'Obstacle B' }
    ];
  }

  /**
   * =========================================================================
   * STUDENT TASK B: Axis-Aligned Bounding Box (AABB) Overlap Check
   * =========================================================================
   * Determine if two rectangles rectA and rectB overlap.
   * 
   * A rectangle has: { x, y, width, height }
   * 
   * Formula reference:
   * Two boxes overlap if they intersect on BOTH the X-axis and Y-axis:
   * (A.x < B.x + B.width) && (A.x + A.width > B.x) &&
   * (A.y < B.y + B.height) && (A.y + A.height > B.y)
   * 
   * @param {{ x: number, y: number, width: number, height: number }} rectA
   * @param {{ x: number, y: number, width: number, height: number }} rectB
   * @returns {boolean} True if overlapping, false otherwise
   */

  checkAABBOverlap(rectA, rectB) {
    const overlapX = (rectB.x < rectA.x + rectA.width) && (rectA.x < rectB.x + rectB.width);
    const overlapY = (rectB.y < rectA.y + rectA.height) && (rectA.y < rectB.y + rectB.height);
    return overlapX && overlapY;
  }

  /**
   * Resolves proposed movement against world boundaries and obstacles.
   * Resolves X and Y axes independently to permit smooth wall sliding.
   * 
   * @param {object} player Player entity with x, y, width, height
   * @param {number} dx Proposed horizontal translation
   * @param {number} dy Proposed vertical translation
   */
  resolveMovement(player, dx, dy) {
    // 1. Propose X movement
    const proposedX = player.x + dx;
    const boxX = { x: proposedX, y: player.y, width: player.width, height: player.height };

    // Check canvas boundaries for X
    const outOfBoundsX = proposedX < 0 || (proposedX + player.width) > this.worldWidth;
    const collideObsX = this.obstacles.some(obs => this.checkAABBOverlap(boxX, obs));

    if (!outOfBoundsX && !collideObsX) {
      player.x = proposedX;
    }

    // 2. Propose Y movement
    const proposedY = player.y + dy;
    const boxY = { x: player.x, y: proposedY, width: player.width, height: player.height };

    // Check canvas boundaries for Y
    const outOfBoundsY = proposedY < 0 || (proposedY + player.height) > this.worldHeight;
    const collideObsY = this.obstacles.some(obs => this.checkAABBOverlap(boxY, obs));

    if (!outOfBoundsY && !collideObsY) {
      player.y = proposedY;
    }
  }
}
