/**
 * Canvas Renderer Module.
 * Responsible for visual output on the HTML5 Canvas context.
 * 
 * NOTE FOR STUDENT (Task C):
 * The procedural rabbit directional drawing is preserved for your implementation!
 */
export class CanvasRenderer {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {Record<string, HTMLImageElement>} [sprites=null] Preloaded directional sprites
   */
  constructor(canvas, sprites = null) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sprites = sprites || {};
  }

  /**
   * Sets or updates preloaded directional sprites.
   * @param {Record<string, HTMLImageElement>} sprites
   */
  setSprites(sprites) {
    this.sprites = sprites;
  }

  /**
   * Clears canvas and renders all game elements.
   * @param {object} player
   * @param {Array<object>} obstacles
   */
  render(player, obstacles) {
    const { ctx, canvas } = this;

    // 1. Clear background
    ctx.fillStyle = '#161922';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Draw subtle grid background
    this.drawBackgroundGrid(ctx, canvas.width, canvas.height);

    // 3. Draw static obstacles
    this.drawObstacles(ctx, obstacles);

    // 4. Draw character
    this.drawRabbit(ctx, player);
  }

  drawBackgroundGrid(ctx, width, height) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    const step = 40;

    ctx.beginPath();
    for (let x = 0; x <= width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = 0; y <= height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
  }

  drawObstacles(ctx, obstacles) {
    obstacles.forEach(obs => {
      // Body
      ctx.fillStyle = '#ff79c6';
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

      // Border
      ctx.strokeStyle = '#f8f8f2';
      ctx.lineWidth = 2;
      ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);

      // Label
      ctx.fillStyle = '#282a36';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(obs.label, obs.x + obs.width / 2, obs.y + obs.height / 2);
    });
  }

  /**
   * Renders Miffy using the directional sprite if available,
   * with automatic fallback to placeholder if not loaded.
   * 
   * Hitbox coordinates (player.x, player.y, player.width, player.height)
   * are preserved identically.
   * 
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} player
   */
  drawRabbit(ctx, player) {
    const sprite = this.sprites ? this.sprites[player.facing] : null;

    if (sprite && sprite.complete && sprite.naturalWidth > 0) {
      // Scale sprite to fit the player's physical dimensions (width=32, height=40)
      // Enable crisp pixel/clean scaling
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(sprite, player.x, player.y, player.width, player.height);
    } else {
      // Fallback placeholder renderer (bounding box with direction label)
      ctx.fillStyle = '#f8f8f2';
      ctx.fillRect(player.x, player.y, player.width, player.height);

      ctx.strokeStyle = '#bd93f9';
      ctx.lineWidth = 2;
      ctx.strokeRect(player.x, player.y, player.width, player.height);

      ctx.fillStyle = '#282a36';
      ctx.font = '10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(player.facing.toUpperCase(), player.x + player.width / 2, player.y + player.height / 2);
    }
  }
}
