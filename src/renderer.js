/**
 * Canvas Renderer Module.
 * Responsible for visual output on the HTML5 Canvas context.
 */
export class CanvasRenderer {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {Record<string, HTMLImageElement>} [sprites=null] Preloaded directional sprites
   * @param {HTMLImageElement} [background=null] Preloaded neighborhood background image
   */
  constructor(canvas, sprites = null, background = null) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sprites = sprites || {};
    this.background = background || null;
    this.showCollisionDebug = false; // Optional collision debug overlay, disabled by default
    this.editor = null; // Optional CollisionEditor instance
  }

  /**
   * Attaches or detaches the collision editor.
   * @param {object|null} editor
   */
  setEditor(editor) {
    this.editor = editor;
  }

  /**
   * Toggles or sets collision debug overlay visibility.
   * @param {boolean} [show]
   */
  toggleCollisionDebug(show) {
    this.showCollisionDebug = show !== undefined ? show : !this.showCollisionDebug;
    return this.showCollisionDebug;
  }

  /**
   * Sets or updates preloaded directional sprites.
   * @param {Record<string, HTMLImageElement>} sprites
   */
  setSprites(sprites) {
    this.sprites = sprites;
  }

  /**
   * Sets or updates preloaded background.
   * @param {HTMLImageElement} background
   */
  setBackground(background) {
    this.background = background;
  }

  /**
   * Clears canvas and renders all game elements.
   * @param {object} player
   * @param {Array<object>} obstacles
   */
  render(player, obstacles) {
    const { ctx, canvas } = this;

    // 1. Render neighborhood background without cropping or distortion
    if (this.background && this.background.complete && this.background.naturalWidth > 0) {
      ctx.drawImage(this.background, 0, 0, canvas.width, canvas.height);
    } else {
      // Fallback background color if image not ready
      ctx.fillStyle = '#f6f0e6';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // 2. Base collision-debug overlay (when editor is not active)
    if (!this.editor && this.showCollisionDebug) {
      this.drawCollisionDebug(ctx, obstacles, player);
    }

    // 3. Draw character with approved appearance
    this.drawRabbit(ctx, player);

    // 4. Collision editor overlay (when active via ?debug=1)
    if (this.editor) {
      this.editor.render(ctx, player, obstacles);
    }
  }

  /**
   * Draws collision boundaries for debugging purposes when enabled.
   * @param {CanvasRenderingContext2D} ctx
   * @param {Array<object>} obstacles
   * @param {object} player
   */
  drawCollisionDebug(ctx, obstacles, player) {
    // Draw obstacles in semi-transparent red/pink
    ctx.save();
    obstacles.forEach(obs => {
      ctx.fillStyle = 'rgba(255, 65, 108, 0.28)';
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

      ctx.strokeStyle = '#ff416c';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);

      ctx.fillStyle = '#ffffff';
      ctx.font = '10px monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(obs.label || obs.id, obs.x + 4, obs.y + 4);
    });

    // Draw player hitbox outline in bright green
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 2;
    ctx.strokeRect(player.x, player.y, player.width, player.height);
    ctx.restore();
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
