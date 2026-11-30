import { GameLoop } from './engine.js';
import { InputManager } from './input.js';
import { Player } from './player.js';
import { CollisionSystem } from './collision.js';
import { CanvasRenderer } from './renderer.js';
import { CVManager } from './cvManager.js';
import { CVUI } from './cvUI.js';
import { CollisionEditor } from './collisionEditor.js';

/**
 * Preloads all 4 directional sprites and the neighborhood background image.
 * Returns a promise resolving to { sprites, background }.
 */
function preloadAssets() {
  const directions = ['down', 'up', 'left', 'right'];
  const sprites = {};
  
  const spritePromises = directions.map(dir => {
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
        resolve();
      };
    });
  });

  const backgroundPromise = new Promise(resolve => {
    const bg = new Image();
    bg.src = 'assets/environments/neighborhood/neighborhood-morning-v1.png';
    bg.onload = () => resolve(bg);
    bg.onerror = (err) => {
      console.warn('Failed to load neighborhood background, fallback color will be used:', err);
      resolve(null);
    };
  });

  return Promise.all([...spritePromises, backgroundPromise]).then(results => {
    const background = results[results.length - 1];
    return { sprites, background };
  });
}

async function bootstrap() {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) {
    console.error('Game canvas element not found.');
    return;
  }

  // Preload sprites and background before starting loop
  const { sprites, background } = await preloadAssets();

  // Setup instances
  const input = new InputManager();

  // Miffy scale: 42x72 px (~72 logical pixels height, proportional to storefronts)
  // Spawn position: In front of central Stationery & Toy Shop (X: 620, Y: 510)
  const player = new Player(620, 510, 42, 72, 220);
  const collision = new CollisionSystem(canvas.width, canvas.height);
  const renderer = new CanvasRenderer(canvas, sprites, background);

  // Initialize CV system and UI overlays
  const cvManager = new CVManager();
  const cvUI = new CVUI({
    container: canvas.parentElement,
    cvManager,
    inputManager: input
  });

  // Optional collision debug toggle listener (press 'C' or click button)
  const debugToggleBtn = document.getElementById('toggleCollisionDebug');
  const updateDebugBtnUI = () => {
    if (debugToggleBtn) {
      debugToggleBtn.textContent = renderer.showCollisionDebug ? 'Collisions: Visible' : 'Collisions: Hidden';
      debugToggleBtn.classList.toggle('active', renderer.showCollisionDebug);
    }
  };

  if (debugToggleBtn) {
    debugToggleBtn.addEventListener('click', () => {
      renderer.toggleCollisionDebug();
      updateDebugBtnUI();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyC' && !cvUI.isOpen) {
      renderer.toggleCollisionDebug();
      updateDebugBtnUI();
    }
  });

  // Update logic
  const update = (dt) => {
    // 1. Proximity check for storefront interaction
    const nearby = cvManager.findNearbyStorefront(player);
    cvUI.setNearbyStorefront(nearby);

    // 2. Movement update (paused automatically if modal is open)
    const dir = input.getDirection();
    player.update(dir, dt, collision);

    // 3. Update debug HUD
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

  // Support direct URL query parameters for deep-linking, testing, and dev tools
  // e.g. ?debug=1 (Collision Editor), ?open=stationery, ?expand=progress, ?collected=cafe,flower
  const urlParams = new URLSearchParams(window.location.search);

  // Initialize development-only Collision Geometry Editor if ?debug=1 is set
  let collisionEditor = null;
  if (urlParams.get('debug') === '1') {
    collisionEditor = new CollisionEditor({
      canvas,
      collisionSystem: collision,
      inputManager: input,
      storefronts: cvManager.storefronts,
      container: canvas.parentElement
    });
    collisionEditor.init();
    renderer.setEditor(collisionEditor);
    console.log('🛠️ Collision Geometry Editor enabled (?debug=1). Press Tab to switch between Edit and Gameplay modes.');
  }

  const collectedParam = urlParams.get('collected');
  if (collectedParam) {
    collectedParam.split(',').forEach(id => cvManager.collect(id.trim()));
  }
  const expandParam = urlParams.get('expand');
  if (expandParam === 'progress' || expandParam === 'true') {
    cvUI.isProgressExpanded = true;
    cvUI.renderProgress(cvManager.getProgress());
  }
  const openParam = urlParams.get('open');
  if (openParam) {
    const targetSf = cvManager.getFragment(openParam);
    if (targetSf) {
      cvUI.openModal(targetSf);
    }
  }

  console.log('Stage 3 Neighborhood Integration active. Canvas: 1280x720.');
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
