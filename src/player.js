/**
 * Player character entity representing Miffy.
 * Manages position, dimensions, velocity, and facing direction.
 */
export class Player {
  /**
   * @param {number} x Initial horizontal position
   * @param {number} y Initial vertical position
   * @param {number} [width=32] Hitbox width
   * @param {number} [height=40] Hitbox height
   * @param {number} [speed=220] Movement speed in pixels per second
   */
  constructor(x, y, width = 32, height = 40, speed = 220) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.speed = speed;
    this.facing = 'down'; // 'down' | 'up' | 'left' | 'right'
  }

  /**
   * Updates player position and facing state based on normalized direction vector and delta time.
   * @param {{ x: number, y: number }} dir Normalized direction vector
   * @param {number} dt Delta time in seconds
   * @param {object} [collisionSystem] Optional collision system for movement constraint
   */
  update(dir, dt, collisionSystem = null) {
    // Update facing direction based on primary input axis
    if (dir.y > 0) this.facing = 'down';
    else if (dir.y < 0) this.facing = 'up';
    else if (dir.x > 0) this.facing = 'right';
    else if (dir.x < 0) this.facing = 'left';

    const dx = dir.x * this.speed * dt;
    const dy = dir.y * this.speed * dt;

    if (collisionSystem) {
      // Delegate actual movement application to collision resolution
      collisionSystem.resolveMovement(this, dx, dy);
    } else {
      this.x += dx;
      this.y += dy;
    }
  }

  /**
   * Returns current bounding box for collision detection.
   * @returns {{ x: number, y: number, width: number, height: number }}
   */
  getBoundingBox() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height
    };
  }
}
