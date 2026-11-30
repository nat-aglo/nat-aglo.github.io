/**
 * Collision System.
 * Manages world boundaries and static environmental obstacles.
 */
export class CollisionSystem {
  /**
   * @param {number} [worldWidth=1280] World/canvas width
   * @param {number} [worldHeight=720] World/canvas height
   * @param {Array<object>} [obstacles=null] Optional custom obstacle array
   */
  constructor(worldWidth = 1280, worldHeight = 720, obstacles = null) {
    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;
    this.customObstacles = [];

    if (obstacles !== null) {
      this.obstacles = obstacles;
    } else {
      // Default Stage 3 Neighborhood Obstacles for 1280x720 environment
      this.obstacles = this.createNeighborhoodObstacles(worldWidth, worldHeight);
    }
  }

  /**
   * Sets or clears additional custom obstacles (e.g., from collision editor).
   * @param {Array<object>} obstacles
   */
  setCustomObstacles(obstacles) {
    this.customObstacles = Array.isArray(obstacles) ? obstacles : [];
  }

  /**
   * Returns all active obstacles combining base and custom obstacles.
   * @returns {Array<object>}
   */
  getAllObstacles() {
    return [...this.obstacles, ...this.customObstacles];
  }

  /**
   * Constructs solid environmental collision rectangles based on the neighborhood artwork.
   * In 1280x720 logical coordinates:
   * - Upper facades and roofline form a solid barrier (y < 422)
   * - 5 calibrated doorway recesses allow natural step-up access to each shop (y ~422..456)
   * - Lower boundary begins at y = 592, limiting Miffy's 72px hitbox to y = 520
   * 
   * @param {number} width 
   * @param {number} height 
   * @returns {Array<object>}
   */
  createNeighborhoodObstacles(width, height) {
    const doorY = 422;

    return [
      // 1. Sky & Roofs / Upper Facades (solid top block above door level)
      { id: 'upper-roofs', x: 0, y: 0, width: width, height: doorY, label: 'Upper Facades' },

      // 2. Calibrated facade segments between the 5 shop doorways (manually defined via collision editor)
      // Left border to Cafe door (x: 0..91)
      { id: 'wall-cafe-left', x: 0, y: 424, width: 91, height: 29, label: 'Cafe Wall Left' },
      // Cafe door opening: x = 91..146 (width = 55px, open up to doorY)
      // Between Cafe and Bookstore (x: 146..358)
      { id: 'wall-cafe-bookstore', x: 146, y: 424, width: 212, height: 32, label: 'Cafe-Bookstore Wall' },
      // Bookstore door opening: x = 358..412 (width = 54px, open up to doorY)
      // Between Bookstore and Stationery/Toy Shop (x: 412..657)
      { id: 'wall-bookstore-toy', x: 412, y: 422, width: 245, height: 33, label: 'Bookstore-Toy Wall' },
      // Stationery & Toy Shop door opening: x = 657..708 (width = 51px, open up to doorY)
      // Between Stationery/Toy Shop and Convenience Store (x: 708..848)
      { id: 'wall-toy-convenience', x: 708, y: 424, width: 140, height: 30, label: 'Toy-Convenience Wall' },
      // Convenience Store door opening: x = 848..897 (width = 49px, open up to doorY)
      // Between Convenience Store and Flower Shop (x: 897..1115)
      { id: 'wall-convenience-flower', x: 897, y: 423, width: 218, height: 32, label: 'Convenience-Flower Wall' },
      // Flower Shop door opening: x = 1115..1164 (width = 49px, open up to doorY)
      // Flower Shop right border (x: 1164..1280)
      { id: 'wall-flower-right', x: 1164, y: 422, width: 116, height: 33, label: 'Flower Wall Right' },

      // 3. Lower street curb boundary. At y=592, it caps a 72px-tall player at y=520.
      { id: 'street-bottom', x: 0, y: 592, width: width, height: height - 592, label: 'Street Bottom' }
    ];
  }

  /**
   * Axis-Aligned Bounding Box (AABB) Overlap Check.
   * Derived and implemented in Student Task B.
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
    const allObstacles = this.getAllObstacles();

    // 1. Propose X movement
    const proposedX = player.x + dx;
    const boxX = { x: proposedX, y: player.y, width: player.width, height: player.height };

    // Check canvas boundaries for X
    const outOfBoundsX = proposedX < 0 || (proposedX + player.width) > this.worldWidth;
    const collideObsX = allObstacles.some(obs => this.checkAABBOverlap(boxX, obs));

    if (!outOfBoundsX && !collideObsX) {
      player.x = proposedX;
    }

    // 2. Propose Y movement
    const proposedY = player.y + dy;
    const boxY = { x: player.x, y: proposedY, width: player.width, height: player.height };

    // Check canvas boundaries for Y
    const outOfBoundsY = proposedY < 0 || (proposedY + player.height) > this.worldHeight;
    const collideObsY = allObstacles.some(obs => this.checkAABBOverlap(boxY, obs));

    if (!outOfBoundsY && !collideObsY) {
      player.y = proposedY;
    }
  }
}
