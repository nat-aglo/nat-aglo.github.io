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

    if (obstacles !== null) {
      this.obstacles = obstacles;
    } else {
      // Default Stage 3 Neighborhood Obstacles for 1280x720 environment
      this.obstacles = this.createNeighborhoodObstacles(worldWidth, worldHeight);
    }
  }

  /**
   * Constructs solid environmental collision rectangles based on the neighborhood artwork.
   * In 1280x720 logical coordinates:
   * - Upper facades and roofline form a solid barrier (y < 425)
   * - 5 generous doorway recesses (width ~90px) allow natural step-up access to each shop (y ~425..455)
   * - Lower boundary begins at y = 592, limiting Miffy's 72px hitbox to y = 520
   * - Planters sit flush under window facades without obstructing horizontal pedestrian traversal
   * 
   * @param {number} width 
   * @param {number} height 
   * @returns {Array<object>}
   */
  createNeighborhoodObstacles(width, height) {
    const wallY = 455;
    const doorY = 425;

    return [
      // 1. Sky & Roofs / Upper Facades (solid top block above door level)
      { id: 'upper-roofs', x: 0, y: 0, width: width, height: doorY, label: 'Upper Facades' },

      // 2. Facade segments between the 5 shop doorways (y: doorY to wallY)
      // Left border to Cafe door (x: 0..85)
      { id: 'wall-cafe-left', x: 0, y: doorY, width: 85, height: wallY - doorY, label: 'Cafe Wall Left' },
      // Cafe door: x = 85..175 (width = 90px, open up to doorY)
      // Between Cafe and Bookstore (x: 175..340)
      { id: 'wall-cafe-bookstore', x: 175, y: doorY, width: 165, height: wallY - doorY, label: 'Cafe-Bookstore Wall' },
      // Bookstore door: x = 340..430 (width = 90px, open up to doorY)
      // Between Bookstore and Stationery/Toy Shop (x: 430..595)
      { id: 'wall-bookstore-toy', x: 430, y: doorY, width: 165, height: wallY - doorY, label: 'Bookstore-Toy Wall' },
      // Stationery & Toy Shop door: x = 595..685 (width = 90px, open up to doorY)
      // Between Stationery/Toy Shop and Convenience Store (x: 685..850)
      { id: 'wall-toy-convenience', x: 685, y: doorY, width: 165, height: wallY - doorY, label: 'Toy-Convenience Wall' },
      // Convenience Store door: x = 850..940 (width = 90px, open up to doorY)
      // Between Convenience Store and Flower Shop (x: 940..1105)
      { id: 'wall-convenience-flower', x: 940, y: doorY, width: 165, height: wallY - doorY, label: 'Convenience-Flower Wall' },
      // Flower Shop door: x = 1105..1195 (width = 90px, open up to doorY)
      // Flower Shop right border (x: 1195..1280)
      { id: 'wall-flower-right', x: 1195, y: doorY, width: 85, height: wallY - doorY, label: 'Flower Wall Right' },

      // 3. Lower street curb boundary. At y=592, it caps a 72px-tall player at y=520.
      { id: 'street-bottom', x: 0, y: 592, width: width, height: height - 592, label: 'Street Bottom' },

      // 4. Ground decorative street props (flush against building facades under windows)
      { id: 'planter-cafe', x: 200, y: 440, width: 45, height: 16, label: 'Cafe Planter' },
      { id: 'planter-flower', x: 1040, y: 440, width: 55, height: 16, label: 'Flower Cart' }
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
