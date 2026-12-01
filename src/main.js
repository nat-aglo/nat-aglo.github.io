import { GameLoop } from './engine.js';
import { InputManager } from './input.js';
import { Player } from './player.js';
import { CollisionSystem } from './collision.js';
import { CanvasRenderer } from './renderer.js';
import { CVManager } from './cvManager.js';
import { CVUI } from './cvUI.js';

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

  // Screen containers and navigation buttons
  const welcomeScreen = document.getElementById('welcomeScreen');
  const introScreen = document.getElementById('introScreen');
  const directCvScreen = document.getElementById('directCvScreen');
  const adventureScreen = document.getElementById('adventureScreen');

  const btnExplore = document.getElementById('btnExplore');
  const btnStartAdventure = document.getElementById('btnStartAdventure');
  const btnBackFromIntro = document.getElementById('btnBackFromIntro');
  const btnDirectCV = document.getElementById('btnDirectCV');
  const btnBackFromDirect = document.getElementById('btnBackFromDirect');
  const btnExploreFromDirect = document.getElementById('btnExploreFromDirect');
  const btnBackToWelcome = document.getElementById('btnBackToWelcome');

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

  /**
   * Switches between the main screens: 'welcome', 'intro', 'direct', and 'adventure'.
   * Pauses player movement when the visitor is not on the adventure screen.
   * @param {'welcome'|'intro'|'direct'|'adventure'} screenName
   */
  function showScreen(screenName) {
    welcomeScreen?.classList.toggle('hidden', screenName !== 'welcome');
    introScreen?.classList.toggle('hidden', screenName !== 'intro');
    directCvScreen?.classList.toggle('hidden', screenName !== 'direct');
    adventureScreen?.classList.toggle('hidden', screenName !== 'adventure');

    if (screenName === 'adventure') {
      if (!cvUI.isOpen) {
        input.resume();
      }
    } else {
      if (cvUI.isOpen) {
        cvUI.closeModal();
      }
      input.pause();
    }
  }

  // Navigation event listeners
  btnExplore?.addEventListener('click', () => showScreen('intro'));
  btnStartAdventure?.addEventListener('click', () => showScreen('adventure'));
  btnBackFromIntro?.addEventListener('click', () => showScreen('welcome'));
  btnDirectCV?.addEventListener('click', () => showScreen('direct'));
  btnBackFromDirect?.addEventListener('click', () => showScreen('welcome'));
  btnExploreFromDirect?.addEventListener('click', () => showScreen('intro'));
  btnBackToWelcome?.addEventListener('click', () => showScreen('welcome'));

  // Update logic
  const update = (dt) => {
    const nearby = cvManager.findNearbyStorefront(player);
    cvUI.setNearbyStorefront(nearby);

    const dir = input.getDirection();
    player.update(dir, dt, collision);
  };

  // Render logic
  const render = () => {
    renderer.render(player, collision.obstacles);
  };

  // Start on the welcome screen and launch the game loop
  showScreen('welcome');
  const loop = new GameLoop(update, render);
  loop.start();
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
