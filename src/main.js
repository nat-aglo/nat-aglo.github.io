import { GameLoop } from './engine.js';
import { InputManager } from './input.js';
import { Player } from './player.js';
import { CollisionSystem } from './collision.js';
import { CanvasRenderer } from './renderer.js';

/**
 * Preloads all 4 directional sprites.
 * Returns a promise resolving to a dictionary of HTMLImageElements.
 */
function preloadSprites() {
  const directions = ['down', 'up', 'left', 'right'];
  const sprites = {};
  
  const promises = directions.map(dir => {
    return new Promise(resolve => {
      const img = new Image();
      img.src = `assets/characters/miffy/miffy-${dir}.png`;
      img.onload = () => {
        sprites[dir] = img;
        resolve();
      };
      img.onerror = (err) => {
        console.warn(`Failed to load sprite for ${dir}, fallback will be used:`, err);
        sprites[dir] = null;
        resolve(); // Resolve anyway so game loop still starts with fallback
      };
    });
  });

  return Promise.all(promises).then(() => sprites);
}

window.addEventListener('DOMContentLoaded', async () => {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) {
    console.error('Game canvas element not found.');
    return;
  }

  // Preload sprites before starting loop
  const sprites = await preloadSprites();

  // Setup instances
  const input = new InputManager();
  const player = new Player(384, 280, 32, 40, 220); // Center start
  const collision = new CollisionSystem(canvas.width, canvas.height);
  const renderer = new CanvasRenderer(canvas, sprites);

  // Update logic
  const update = (dt) => {
    const dir = input.getDirection();
    player.update(dir, dt, collision);

    // Update debug HUD
    const debugCoord = document.getElementById('debugCoords');
    if (debugCoord) {
      debugCoord.textContent = `X: ${Math.round(player.x)} | Y: ${Math.round(player.y)} | Facing: ${player.facing}`;
    }
  };

  // Render logic
  const render = () => {
    renderer.render(player, collision.obstacles);
  };

  // Launch Game Loop
  const loop = new GameLoop(update, render);
  loop.start();

  console.log('Stage 2 Prototype Game Loop started with directional sprites.');
});
