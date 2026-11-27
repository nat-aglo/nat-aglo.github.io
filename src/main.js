import { GameLoop } from './engine.js';
import { InputManager } from './input.js';
import { Player } from './player.js';
import { CollisionSystem } from './collision.js';
import { CanvasRenderer } from './renderer.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) {
    console.error('Game canvas element not found.');
    return;
  }

  // Setup instances
  const input = new InputManager();
  const player = new Player(384, 280, 32, 40, 220); // Center start
  const collision = new CollisionSystem(canvas.width, canvas.height);
  const renderer = new CanvasRenderer(canvas);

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

  console.log('Stage 2 Prototype Game Loop started.');
});
