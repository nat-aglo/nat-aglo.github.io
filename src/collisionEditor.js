/**
 * Collision Geometry Editor Module.
 * Development-only interactive editor for defining, previewing, and exporting
 * custom collision rectangles directly on the 1280x720 neighborhood canvas.
 */

/**
 * Converts browser pointer coordinates (clientX, clientY) into logical canvas coordinates (1280x720),
 * properly accounting for CSS responsive scaling, letterboxing, and browser zoom.
 * 
 * @param {number} clientX Pointer event clientX
 * @param {number} clientY Pointer event clientY
 * @param {HTMLCanvasElement} canvas The target HTML canvas
 * @returns {{ x: number, y: number }} Logical coordinates clamped to canvas boundaries
 */
export function clientToCanvasCoords(clientX, clientY, canvas) {
  if (!canvas) return { x: 0, y: 0 };
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };

  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  const rawX = (clientX - rect.left) * scaleX;
  const rawY = (clientY - rect.top) * scaleY;

  return {
    x: Math.max(0, Math.min(canvas.width, Math.round(rawX))),
    y: Math.max(0, Math.min(canvas.height, Math.round(rawY)))
  };
}

/**
 * Generates the 8 resize handle coordinates for a given bounding rectangle.
 * 
 * @param {{ x: number, y: number, width: number, height: number }} rect 
 * @returns {Record<string, { x: number, y: number }>}
 */
export function getRectHandles(rect) {
  const { x, y, width, height } = rect;
  const midX = Math.round(x + width / 2);
  const midY = Math.round(y + height / 2);
  const right = x + width;
  const bottom = y + height;

  return {
    nw: { x, y },
    n:  { x: midX, y },
    ne: { x: right, y },
    e:  { x: right, y: midY },
    se: { x: right, y: bottom },
    s:  { x: midX, y: bottom },
    sw: { x, y: bottom },
    w:  { x, y: midY }
  };
}

/**
 * Checks whether coordinate (x, y) hits any resize handle of a rectangle.
 * 
 * @param {{ x: number, y: number, width: number, height: number }} rect 
 * @param {number} x 
 * @param {number} y 
 * @param {number} [radius=8] Hit radius in logical canvas pixels
 * @returns {string|null} Handle name ('nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w') or null
 */
export function hitTestHandle(rect, x, y, radius = 8) {
  const handles = getRectHandles(rect);
  const radiusSq = radius * radius;

  for (const [name, pos] of Object.entries(handles)) {
    const dx = x - pos.x;
    const dy = y - pos.y;
    if (dx * dx + dy * dy <= radiusSq) {
      return name;
    }
  }
  return null;
}

/**
 * Checks whether coordinate (x, y) is inside a rectangle.
 * 
 * @param {{ x: number, y: number, width: number, height: number }} rect 
 * @param {number} x 
 * @param {number} y 
 * @returns {boolean}
 */
export function hitTestRect(rect, x, y) {
  return (
    x >= rect.x &&
    x <= rect.x + rect.width &&
    y >= rect.y &&
    y <= rect.y + rect.height
  );
}

/**
 * Computes updated rectangle dimensions after dragging a resize handle.
 * Normalizes coordinates to guarantee non-negative width and height.
 * 
 * @param {{ x: number, y: number, width: number, height: number }} initialRect 
 * @param {string} handle Handle name
 * @param {number} currentX Current pointer X in canvas space
 * @param {number} currentY Current pointer Y in canvas space
 * @param {number} [minSize=4] Minimum width and height
 * @param {number} [canvasWidth=1280]
 * @param {number} [canvasHeight=720]
 * @returns {{ x: number, y: number, width: number, height: number }}
 */
export function applyResize(initialRect, handle, currentX, currentY, minSize = 4, canvasWidth = 1280, canvasHeight = 720) {
  let left = initialRect.x;
  let right = initialRect.x + initialRect.width;
  let top = initialRect.y;
  let bottom = initialRect.y + initialRect.height;

  if (handle.includes('w')) {
    left = Math.max(0, Math.min(right - minSize, currentX));
  }
  if (handle.includes('e')) {
    right = Math.min(canvasWidth, Math.max(left + minSize, currentX));
  }
  if (handle.includes('n')) {
    top = Math.max(0, Math.min(bottom - minSize, currentY));
  }
  if (handle.includes('s')) {
    bottom = Math.min(canvasHeight, Math.max(top + minSize, currentY));
  }

  return {
    x: left,
    y: top,
    width: Math.max(minSize, right - left),
    height: Math.max(minSize, bottom - top)
  };
}

export class CollisionEditor {
  /**
   * @param {object} options
   * @param {HTMLCanvasElement} [options.canvas]
   * @param {object} [options.collisionSystem]
   * @param {object} [options.inputManager]
   * @param {Array<object>} [options.storefronts]
   * @param {HTMLElement} [options.container]
   */
  constructor(options = {}) {
    this.canvas = options.canvas || null;
    this.collisionSystem = options.collisionSystem || null;
    this.inputManager = options.inputManager || null;
    this.storefronts = options.storefronts || [];
    this.container = options.container || (this.canvas ? this.canvas.parentElement : null);

    this.rectangles = [];
    this.selectedIndex = -1;
    this.idCounter = 1;

    // Modes: 'edit' (drawing, selecting, moving) | 'gameplay' (Miffy movement active to test obstacles)
    this.mode = 'edit';

    // Grid config
    this.showGrid = true;
    this.gridStep = 20;
    this.gridMajorStep = 100;

    // Pointer and interaction state
    this.mousePos = { x: null, y: null };
    this.dragState = null; // null | { type: 'draw' | 'move' | 'resize', ... }

    // UI elements
    this.panelElement = null;
    this.exportModalElement = null;
    this.listeners = [];

    // Bound listeners for clean removal
    this.handlePointerDown = this.onPointerDown.bind(this);
    this.handlePointerMove = this.onPointerMove.bind(this);
    this.handlePointerUp = this.onPointerUp.bind(this);
    this.handleKeyDown = this.onKeyDown.bind(this);
  }

  /**
   * Mounts the editor UI panel and attaches event listeners.
   */
  init() {
    this.createUI();
    this.attachEvents();
    this.syncCollisionSystem();
    this.updateModeState();
  }

  /**
   * Tears down UI and removes event listeners.
   */
  destroy() {
    this.detachEvents();
    if (this.panelElement && this.panelElement.parentElement) {
      this.panelElement.parentElement.removeChild(this.panelElement);
    }
    if (this.exportModalElement && this.exportModalElement.parentElement) {
      this.exportModalElement.parentElement.removeChild(this.exportModalElement);
    }
  }

  /**
   * Syncs custom obstacles with the collision system.
   */
  syncCollisionSystem() {
    if (this.collisionSystem && typeof this.collisionSystem.setCustomObstacles === 'function') {
      this.collisionSystem.setCustomObstacles(this.rectangles);
    }
  }

  /**
   * Sets mode: 'edit' (drawing/editing) or 'gameplay' (Miffy testing).
   * @param {'edit'|'gameplay'} mode 
   */
  setMode(mode) {
    this.mode = mode === 'gameplay' ? 'gameplay' : 'edit';
    this.updateModeState();
    this.updateUI();
  }

  /**
   * Toggles between edit and gameplay modes.
   */
  toggleMode() {
    this.setMode(this.mode === 'edit' ? 'gameplay' : 'edit');
  }

  /**
   * Updates inputManager and canvas cursor based on active mode.
   */
  updateModeState() {
    if (this.inputManager) {
      // In edit mode, pause player input so typing/drawing doesn't move Miffy
      if (this.mode === 'edit') {
        this.inputManager.pause();
      } else {
        this.inputManager.resume();
      }
    }
    if (this.canvas) {
      this.canvas.style.cursor = this.mode === 'edit' ? 'crosshair' : 'default';
    }
  }

  /**
   * Toggles coordinate grid visibility.
   * @param {boolean} [show]
   */
  toggleGrid(show) {
    this.showGrid = show !== undefined ? show : !this.showGrid;
    this.updateUI();
    return this.showGrid;
  }

  /**
   * Adds a new rectangle definition.
   * @param {{ x: number, y: number, width: number, height: number, id?: string, label?: string }} rect 
   * @returns {object} The created rectangle
   */
  addRectangle(rect) {
    const id = rect.id || `custom-${this.idCounter++}`;
    const newRect = {
      id,
      x: Math.max(0, Math.round(rect.x)),
      y: Math.max(0, Math.round(rect.y)),
      width: Math.max(4, Math.round(rect.width)),
      height: Math.max(4, Math.round(rect.height)),
      label: rect.label || `Obstacle ${this.rectangles.length + 1}`
    };

    this.rectangles.push(newRect);
    this.selectedIndex = this.rectangles.length - 1;
    this.syncCollisionSystem();
    this.notifyChange();
    this.updateUI();
    return newRect;
  }

  /**
   * Returns the currently selected rectangle or null.
   * @returns {object|null}
   */
  getSelectedRect() {
    if (this.selectedIndex >= 0 && this.selectedIndex < this.rectangles.length) {
      return this.rectangles[this.selectedIndex];
    }
    return null;
  }

  /**
   * Deletes the currently selected rectangle.
   * @returns {boolean} True if deleted, false otherwise
   */
  deleteSelected() {
    if (this.selectedIndex >= 0 && this.selectedIndex < this.rectangles.length) {
      this.rectangles.splice(this.selectedIndex, 1);
      this.selectedIndex = -1;
      this.syncCollisionSystem();
      this.notifyChange();
      this.updateUI();
      return true;
    }
    return false;
  }

  /**
   * Clears all custom rectangles.
   */
  clearAll() {
    this.rectangles = [];
    this.selectedIndex = -1;
    this.syncCollisionSystem();
    this.notifyChange();
    this.updateUI();
  }

  /**
   * Selects a rectangle by index.
   * @param {number} index 
   */
  selectIndex(index) {
    this.selectedIndex = index >= 0 && index < this.rectangles.length ? index : -1;
    this.updateUI();
  }

  /**
   * Updates properties of the selected rectangle.
   * @param {Partial<{ x: number, y: number, width: number, height: number, label: string }>} changes 
   */
  updateSelectedRect(changes) {
    const rect = this.getSelectedRect();
    if (!rect) return;

    if (changes.x !== undefined) rect.x = Math.max(0, Math.min(1280 - rect.width, Math.round(changes.x)));
    if (changes.y !== undefined) rect.y = Math.max(0, Math.min(720 - rect.height, Math.round(changes.y)));
    if (changes.width !== undefined) rect.width = Math.max(4, Math.min(1280 - rect.x, Math.round(changes.width)));
    if (changes.height !== undefined) rect.height = Math.max(4, Math.min(720 - rect.y, Math.round(changes.height)));
    if (changes.label !== undefined) rect.label = String(changes.label);

    this.syncCollisionSystem();
    this.notifyChange();
    this.updateUI();
  }

  /**
   * Nudges the selected rectangle by dx, dy (e.g., via keyboard arrow keys).
   * @param {number} dx 
   * @param {number} dy 
   */
  nudgeSelected(dx, dy) {
    const rect = this.getSelectedRect();
    if (!rect) return;

    rect.x = Math.max(0, Math.min(1280 - rect.width, rect.x + dx));
    rect.y = Math.max(0, Math.min(720 - rect.height, rect.y + dy));

    this.syncCollisionSystem();
    this.notifyChange();
    this.updateUI();
  }

  /**
   * Exports defined rectangles as formatted JavaScript-compatible JSON.
   * @returns {string}
   */
  exportJSON() {
    const cleanList = this.rectangles.map(r => ({
      id: r.id,
      x: r.x,
      y: r.y,
      width: r.width,
      height: r.height,
      label: r.label || r.id
    }));
    return JSON.stringify(cleanList, null, 2);
  }

  /**
   * Imports rectangles from an array or JSON string.
   * @param {Array<object>|string} data 
   */
  importRectangles(data) {
    const list = typeof data === 'string' ? JSON.parse(data) : data;
    if (!Array.isArray(list)) return;

    this.rectangles = list.map((item, index) => ({
      id: item.id || `custom-${index + 1}`,
      x: Math.round(item.x || 0),
      y: Math.round(item.y || 0),
      width: Math.max(4, Math.round(item.width || 20)),
      height: Math.max(4, Math.round(item.height || 20)),
      label: item.label || `Obstacle ${index + 1}`
    }));
    this.selectedIndex = this.rectangles.length > 0 ? 0 : -1;
    this.syncCollisionSystem();
    this.notifyChange();
    this.updateUI();
  }

  /**
   * Registers a change callback.
   * @param {Function} callback 
   */
  onChange(callback) {
    this.listeners.push(callback);
  }

  notifyChange() {
    for (const listener of this.listeners) {
      try {
        listener(this.rectangles);
      } catch (err) {
        console.error('CollisionEditor listener error:', err);
      }
    }
  }

  // ==========================================
  // EVENT HANDLING
  // ==========================================

  attachEvents() {
    if (!this.canvas) return;

    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('keydown', this.handleKeyDown);
  }

  detachEvents() {
    if (!this.canvas) return;

    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('keydown', this.handleKeyDown);
  }

  onPointerDown(e) {
    if (this.mode !== 'edit' || !this.canvas) return;

    const coords = clientToCanvasCoords(e.clientX, e.clientY, this.canvas);
    const selectedRect = this.getSelectedRect();

    // 1. Check if clicking on a resize handle of the currently selected rectangle
    if (selectedRect) {
      const handle = hitTestHandle(selectedRect, coords.x, coords.y, 10);
      if (handle) {
        this.dragState = {
          type: 'resize',
          handle,
          startCoords: coords,
          initialRect: { ...selectedRect }
        };
        return;
      }
    }

    // 2. Check if clicking on an existing custom rectangle (check top-most first)
    let clickedIndex = -1;
    for (let i = this.rectangles.length - 1; i >= 0; i--) {
      if (hitTestRect(this.rectangles[i], coords.x, coords.y)) {
        clickedIndex = i;
        break;
      }
    }

    if (clickedIndex !== -1) {
      this.selectedIndex = clickedIndex;
      const targetRect = this.rectangles[clickedIndex];
      this.dragState = {
        type: 'move',
        startCoords: coords,
        initialRectX: targetRect.x,
        initialRectY: targetRect.y
      };
      this.updateUI();
      return;
    }

    // 3. Clicked empty space: deselect and start drawing a new rectangle
    this.selectedIndex = -1;
    this.dragState = {
      type: 'draw',
      startX: coords.x,
      startY: coords.y,
      currentX: coords.x,
      currentY: coords.y
    };
    this.updateUI();
  }

  onPointerMove(e) {
    if (!this.canvas) return;

    const coords = clientToCanvasCoords(e.clientX, e.clientY, this.canvas);
    this.mousePos = coords;

    if (this.mode !== 'edit') return;

    // Update dynamic cursor if hovering over handles or rectangles
    if (!this.dragState) {
      const selectedRect = this.getSelectedRect();
      let cursor = 'crosshair';

      if (selectedRect) {
        const handle = hitTestHandle(selectedRect, coords.x, coords.y, 8);
        if (handle) {
          if (handle === 'nw' || handle === 'se') cursor = 'nwse-resize';
          else if (handle === 'ne' || handle === 'sw') cursor = 'nesw-resize';
          else if (handle === 'n' || handle === 's') cursor = 'ns-resize';
          else if (handle === 'e' || handle === 'w') cursor = 'ew-resize';
        } else if (hitTestRect(selectedRect, coords.x, coords.y)) {
          cursor = 'move';
        }
      }
      this.canvas.style.cursor = cursor;
      this.updateLiveCoordsDisplay();
      return;
    }

    // Active drag handling
    if (this.dragState.type === 'draw') {
      this.dragState.currentX = coords.x;
      this.dragState.currentY = coords.y;
    } else if (this.dragState.type === 'move') {
      const rect = this.getSelectedRect();
      if (rect) {
        const dx = coords.x - this.dragState.startCoords.x;
        const dy = coords.y - this.dragState.startCoords.y;
        rect.x = Math.max(0, Math.min(1280 - rect.width, this.dragState.initialRectX + dx));
        rect.y = Math.max(0, Math.min(720 - rect.height, this.dragState.initialRectY + dy));
        this.syncCollisionSystem();
        this.notifyChange();
        this.updateInspectorValues();
      }
    } else if (this.dragState.type === 'resize') {
      const rect = this.getSelectedRect();
      if (rect) {
        const updated = applyResize(
          this.dragState.initialRect,
          this.dragState.handle,
          coords.x,
          coords.y,
          4,
          1280,
          720
        );
        rect.x = updated.x;
        rect.y = updated.y;
        rect.width = updated.width;
        rect.height = updated.height;
        this.syncCollisionSystem();
        this.notifyChange();
        this.updateInspectorValues();
      }
    }

    this.updateLiveCoordsDisplay();
  }

  onPointerUp(e) {
    if (this.mode !== 'edit' || !this.dragState) return;

    if (this.dragState.type === 'draw') {
      const minX = Math.min(this.dragState.startX, this.dragState.currentX);
      const minY = Math.min(this.dragState.startY, this.dragState.currentY);
      const width = Math.abs(this.dragState.currentX - this.dragState.startX);
      const height = Math.abs(this.dragState.currentY - this.dragState.startY);

      // Only add if dragged box is at least 4x4 pixels (filters accidental clicks)
      if (width >= 4 && height >= 4) {
        this.addRectangle({
          x: minX,
          y: minY,
          width,
          height
        });
      }
    }

    this.dragState = null;
    this.updateUI();
  }

  onKeyDown(e) {
    // Ignore hotkeys if user is currently typing in an input or textarea
    const activeEl = document.activeElement;
    if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) {
      return;
    }

    // Tab key: Switch between Edit Mode and Gameplay Mode
    if (e.key === 'Tab') {
      e.preventDefault();
      this.toggleMode();
      return;
    }

    // Key 'G': Toggle grid
    if (e.code === 'KeyG' && !e.ctrlKey && !e.metaKey) {
      this.toggleGrid();
      return;
    }

    // Key 'Delete' or 'Backspace': Delete selected rectangle
    if ((e.key === 'Delete' || e.key === 'Backspace') && this.selectedIndex !== -1) {
      e.preventDefault();
      this.deleteSelected();
      return;
    }

    // Arrow keys: Nudge selected rectangle
    if (this.mode === 'edit' && this.selectedIndex !== -1) {
      const step = e.shiftKey ? 10 : 1;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.nudgeSelected(-step, 0);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.nudgeSelected(step, 0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.nudgeSelected(0, -step);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.nudgeSelected(0, step);
      }
    }

    // Escape: Deselect
    if (e.key === 'Escape' && this.selectedIndex !== -1) {
      this.selectedIndex = -1;
      this.updateUI();
    }
  }

  // ==========================================
  // RENDERING
  // ==========================================

  /**
   * Main editor rendering function. Called every frame by the game loop.
   * 
   * @param {CanvasRenderingContext2D} ctx 
   * @param {object} player 
   * @param {Array<object>} baseObstacles 
   */
  render(ctx, player, baseObstacles = []) {
    ctx.save();

    // 1. Render Coordinate Grid (lines every 20px, major labels every 100px)
    if (this.showGrid) {
      this.renderGrid(ctx);
    }

    // 2. Render Existing Base Obstacles (Semi-transparent Red/Pink)
    this.renderBaseObstacles(ctx, baseObstacles);

    // 3. Render Storefront Interaction Zones (Purple/Lavender)
    this.renderStorefrontZones(ctx);

    // 4. Render Newly Drawn Obstacles (Vibrant Cyan, Yellow when selected)
    this.renderCustomRectangles(ctx);

    // 5. Render In-Progress Drag-to-Draw Preview Box
    if (this.dragState && this.dragState.type === 'draw') {
      this.renderDrawingPreview(ctx);
    }

    // 6. Render Player Hitbox Outline (Bright Emerald Green)
    if (player) {
      this.renderPlayerHitbox(ctx, player);
    }

    // 7. Render Crosshair & Live Mouse Coordinates (In Edit Mode)
    if (this.mode === 'edit' && this.mousePos.x !== null && this.mousePos.y !== null) {
      this.renderCrosshair(ctx);
    }

    ctx.restore();
  }

  /**
   * Draws coordinate grid with lines every 20px and axis labels every 100px.
   */
  renderGrid(ctx) {
    const width = 1280;
    const height = 720;

    ctx.save();
    ctx.lineWidth = 1;

    // Vertical grid lines
    for (let x = 0; x <= width; x += this.gridStep) {
      const isMajor = (x % this.gridMajorStep === 0);
      ctx.strokeStyle = isMajor ? 'rgba(255, 255, 255, 0.24)' : 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
      ctx.stroke();

      // Top X-axis labels
      if (isMajor && x > 0 && x < width) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.font = '9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(String(x), x, 4);
      }
    }

    // Horizontal grid lines
    for (let y = 0; y <= height; y += this.gridStep) {
      const isMajor = (y % this.gridMajorStep === 0);
      ctx.strokeStyle = isMajor ? 'rgba(255, 255, 255, 0.24)' : 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
      ctx.stroke();

      // Left Y-axis labels
      if (isMajor && y > 0 && y < height) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.font = '9px monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(y), 4, y);
      }
    }

    ctx.restore();
  }

  /**
   * Draws existing permanent obstacles in red/salmon.
   */
  renderBaseObstacles(ctx, baseObstacles) {
    ctx.save();
    for (const obs of baseObstacles) {
      ctx.fillStyle = 'rgba(255, 65, 108, 0.22)';
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

      ctx.strokeStyle = '#ff416c';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);

      // Label
      ctx.fillStyle = 'rgba(255, 65, 108, 0.9)';
      ctx.font = '9px monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`${obs.label || obs.id}`, obs.x + 3, obs.y + 3);
    }
    ctx.restore();
  }

  /**
   * Draws storefront interaction trigger zones in purple/lavender.
   */
  renderStorefrontZones(ctx) {
    if (!this.storefronts || this.storefronts.length === 0) return;

    ctx.save();
    for (const sf of this.storefronts) {
      const entrance = sf.entrance;
      if (!entrance || !entrance.bounds) continue;

      const { minX, maxX, minY, maxY } = entrance.bounds;
      const w = maxX - minX;
      const h = maxY - minY;

      ctx.fillStyle = 'rgba(189, 147, 249, 0.20)';
      ctx.fillRect(minX, minY, w, h);

      ctx.strokeStyle = '#bd93f9';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(minX, minY, w, h);
      ctx.setLineDash([]);

      ctx.fillStyle = '#bd93f9';
      ctx.font = '10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(`🛍️ ${sf.name} Entrance`, minX + w / 2, minY + 3);
    }
    ctx.restore();
  }

  /**
   * Draws custom collision rectangles (Cyan, or Yellow when selected).
   */
  renderCustomRectangles(ctx) {
    ctx.save();

    this.rectangles.forEach((rect, index) => {
      const isSelected = (index === this.selectedIndex);

      if (isSelected) {
        // Selected style: Vibrant golden yellow with glowing border
        ctx.fillStyle = 'rgba(255, 234, 0, 0.35)';
        ctx.fillRect(rect.x, rect.y, rect.width, rect.height);

        ctx.strokeStyle = '#ffea00';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(rect.x, rect.y, rect.width, rect.height);

        // Draw resize handles
        this.renderHandles(ctx, rect);
      } else {
        // Unselected style: Vibrant sky cyan
        ctx.fillStyle = 'rgba(0, 210, 255, 0.30)';
        ctx.fillRect(rect.x, rect.y, rect.width, rect.height);

        ctx.strokeStyle = '#00d2ff';
        ctx.lineWidth = 2;
        ctx.strokeRect(rect.x, rect.y, rect.width, rect.height);
      }

      // Display rectangle x, y, width, and height badge (Requirement 7)
      this.renderRectDimensionsBadge(ctx, rect, isSelected);
    });

    ctx.restore();
  }

  /**
   * Renders coordinate & dimensions badge for a rectangle.
   */
  renderRectDimensionsBadge(ctx, rect, isSelected) {
    const text = `${rect.id}: ${rect.x}, ${rect.y} (${rect.width}×${rect.height})`;
    ctx.font = 'bold 10px monospace';
    const textWidth = ctx.measureText(text).width;

    const badgeX = rect.x;
    const badgeY = Math.max(16, rect.y - 18);

    // Pill background
    ctx.fillStyle = isSelected ? 'rgba(30, 25, 0, 0.88)' : 'rgba(10, 25, 40, 0.85)';
    ctx.strokeStyle = isSelected ? '#ffea00' : '#00d2ff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, textWidth + 8, 16, 3);
    ctx.fill();
    ctx.stroke();

    // Text
    ctx.fillStyle = isSelected ? '#ffea00' : '#e0f7ff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, badgeX + 4, badgeY + 8);
  }

  /**
   * Draws the 8 resize handles for the selected rectangle.
   */
  renderHandles(ctx, rect) {
    const handles = getRectHandles(rect);
    const size = 7;
    const half = size / 2;

    ctx.save();
    for (const [_, pos] of Object.entries(handles)) {
      ctx.fillStyle = '#ffea00';
      ctx.fillRect(pos.x - half, pos.y - half, size, size);

      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(pos.x - half, pos.y - half, size, size);
    }
    ctx.restore();
  }

  /**
   * Draws preview rectangle while clicking and dragging to draw.
   */
  renderDrawingPreview(ctx) {
    const minX = Math.min(this.dragState.startX, this.dragState.currentX);
    const minY = Math.min(this.dragState.startY, this.dragState.currentY);
    const width = Math.abs(this.dragState.currentX - this.dragState.startX);
    const height = Math.abs(this.dragState.currentY - this.dragState.startY);

    ctx.save();
    ctx.fillStyle = 'rgba(0, 210, 255, 0.20)';
    ctx.fillRect(minX, minY, width, height);

    ctx.strokeStyle = '#00d2ff';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(minX, minY, width, height);
    ctx.setLineDash([]);

    // Live dimensions tag
    const text = `Drawing: ${minX}, ${minY} (${width}×${height})`;
    ctx.font = 'bold 10px monospace';
    ctx.fillStyle = '#000000';
    ctx.fillRect(minX, Math.max(0, minY - 18), ctx.measureText(text).width + 8, 16);
    ctx.fillStyle = '#00d2ff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, minX + 4, Math.max(8, minY - 10));

    ctx.restore();
  }

  /**
   * Draws player hitbox in bright emerald green.
   */
  renderPlayerHitbox(ctx, player) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 255, 136, 0.18)';
    ctx.fillRect(player.x, player.y, player.width, player.height);

    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 2;
    ctx.strokeRect(player.x, player.y, player.width, player.height);

    // Hitbox tag
    ctx.fillStyle = '#00ff88';
    ctx.font = '10px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`Miffy Hitbox (${player.width}×${player.height})`, player.x, Math.max(0, player.y - 14));
    ctx.restore();
  }

  /**
   * Draws crosshair lines and coordinate tooltip at current mouse position.
   */
  renderCrosshair(ctx) {
    const { x, y } = this.mousePos;
    const width = 1280;
    const height = 720;

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);

    // Vertical line
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, height);
    ctx.stroke();

    // Horizontal line
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(width, y + 0.5);
    ctx.stroke();

    ctx.setLineDash([]);

    // Coordinate tag pill next to cursor
    const tag = `X: ${x} | Y: ${y}`;
    ctx.font = 'bold 11px monospace';
    const tagW = ctx.measureText(tag).width + 12;
    const tagH = 18;
    const tagX = (x + 12 + tagW > width) ? x - tagW - 12 : x + 12;
    const tagY = (y + 12 + tagH > height) ? y - tagH - 12 : y + 12;

    ctx.fillStyle = 'rgba(20, 24, 34, 0.9)';
    ctx.strokeStyle = '#ff79c6';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(tagX, tagY, tagW, tagH, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, tagX + 6, tagY + tagH / 2);

    ctx.restore();
  }

  // ==========================================
  // DOM UI CREATION & SYNCHRONIZATION
  // ==========================================

  createUI() {
    if (!this.container || document.getElementById('collisionEditorPanel')) return;

    // 1. Create main editor toolbar
    const panel = document.createElement('div');
    panel.id = 'collisionEditorPanel';
    panel.className = 'collision-editor-panel';
    panel.innerHTML = `
      <div class="ce-header">
        <span class="ce-title">🛠️ Collision Editor</span>
        <div class="ce-mode-group">
          <button id="ceToggleModeBtn" class="ce-btn ce-btn-mode ${this.mode === 'edit' ? 'active-edit' : 'active-play'}" type="button">
            ${this.mode === 'edit' ? '✏️ Mode: Editing (Tab)' : '🎮 Mode: Testing (Tab)'}
          </button>
          <button id="ceToggleGridBtn" class="ce-btn ${this.showGrid ? 'active' : ''}" type="button" title="Toggle Grid (Key: G)">
            Grid: ${this.showGrid ? 'ON' : 'OFF'}
          </button>
        </div>
        <div class="ce-coords-display" id="ceLiveCoords">Mouse: X: -- | Y: --</div>
      </div>

      <div class="ce-body">
        <div class="ce-inspector" id="ceInspector">
          <span class="ce-label">Selected Box:</span>
          <span class="ce-no-selection" id="ceNoSelection">None (click or drag on canvas)</span>
          <div class="ce-inputs hidden" id="ceInputs">
            <label>ID: <input type="text" id="ceInputId" readonly style="width: 80px;" /></label>
            <label>X: <input type="number" id="ceInputX" min="0" max="1280" style="width: 58px;" /></label>
            <label>Y: <input type="number" id="ceInputY" min="0" max="720" style="width: 58px;" /></label>
            <label>W: <input type="number" id="ceInputW" min="4" max="1280" style="width: 58px;" /></label>
            <label>H: <input type="number" id="ceInputH" min="4" max="720" style="width: 58px;" /></label>
            <button id="ceDeleteBtn" class="ce-btn ce-btn-danger" type="button" title="Delete selected (Del)">🗑️ Delete</button>
          </div>
        </div>

        <div class="ce-actions">
          <button id="ceClearBtn" class="ce-btn ce-btn-secondary" type="button">Clear All</button>
          <button id="ceExportBtn" class="ce-btn ce-btn-primary" type="button">📋 Export JSON</button>
        </div>
      </div>

      <div class="ce-legend">
        <span class="ce-legend-item"><span class="ce-dot dot-red"></span> Red: Base Obstacles</span>
        <span class="ce-legend-item"><span class="ce-dot dot-cyan"></span> Cyan: New Obstacles (Yellow: Selected)</span>
        <span class="ce-legend-item"><span class="ce-dot dot-purple"></span> Purple: Storefronts</span>
        <span class="ce-legend-item"><span class="ce-dot dot-green"></span> Green: Miffy Hitbox</span>
      </div>
    `;

    // Insert right before or above canvas
    if (this.canvas && this.canvas.parentElement) {
      this.canvas.parentElement.parentElement.insertBefore(panel, this.canvas.parentElement);
    } else {
      this.container.appendChild(panel);
    }
    this.panelElement = panel;

    // 2. Create export modal dialog
    const modal = document.createElement('div');
    modal.id = 'ceExportModal';
    modal.className = 'ce-modal-overlay hidden';
    modal.innerHTML = `
      <div class="ce-modal-card">
        <div class="ce-modal-header">
          <h3>📋 Exported Collision Rectangles (JSON)</h3>
          <button id="ceModalCloseBtn" class="ce-modal-close" type="button">&times;</button>
        </div>
        <p class="ce-modal-instructions">Copy and paste this JSON into your obstacle definitions:</p>
        <textarea id="ceExportTextarea" class="ce-json-textarea" readonly rows="12"></textarea>
        <div class="ce-modal-footer">
          <button id="ceCopyClipboardBtn" class="ce-btn ce-btn-primary" type="button">📋 Copy to Clipboard</button>
          <button id="ceModalCloseBtn2" class="ce-btn ce-btn-secondary" type="button">Close</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    this.exportModalElement = modal;

    // Attach UI button click handlers
    this.attachUIButtonHandlers();
    this.updateUI();
  }

  attachUIButtonHandlers() {
    if (!this.panelElement) return;

    // Toggle Mode
    const modeBtn = this.panelElement.querySelector('#ceToggleModeBtn');
    if (modeBtn) {
      modeBtn.addEventListener('click', () => this.toggleMode());
    }

    // Toggle Grid
    const gridBtn = this.panelElement.querySelector('#ceToggleGridBtn');
    if (gridBtn) {
      gridBtn.addEventListener('click', () => this.toggleGrid());
    }

    // Delete button
    const deleteBtn = this.panelElement.querySelector('#ceDeleteBtn');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', () => this.deleteSelected());
    }

    // Clear all button
    const clearBtn = this.panelElement.querySelector('#ceClearBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (this.rectangles.length === 0) return;
        if (window.confirm('Clear all custom collision rectangles?')) {
          this.clearAll();
        }
      });
    }

    // Export JSON button
    const exportBtn = this.panelElement.querySelector('#ceExportBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => this.openExportModal());
    }

    // Inspector input fields
    const bindNumericInput = (id, prop) => {
      const el = this.panelElement.querySelector(id);
      if (el) {
        el.addEventListener('input', (e) => {
          const val = parseInt(e.target.value, 10);
          if (!isNaN(val)) {
            this.updateSelectedRect({ [prop]: val });
          }
        });
      }
    };

    bindNumericInput('#ceInputX', 'x');
    bindNumericInput('#ceInputY', 'y');
    bindNumericInput('#ceInputW', 'width');
    bindNumericInput('#ceInputH', 'height');

    // Export Modal Buttons
    if (this.exportModalElement) {
      const close1 = this.exportModalElement.querySelector('#ceModalCloseBtn');
      const close2 = this.exportModalElement.querySelector('#ceModalCloseBtn2');
      const copyBtn = this.exportModalElement.querySelector('#ceCopyClipboardBtn');

      if (close1) close1.addEventListener('click', () => this.closeExportModal());
      if (close2) close2.addEventListener('click', () => this.closeExportModal());

      if (copyBtn) {
        copyBtn.addEventListener('click', () => {
          const textarea = this.exportModalElement.querySelector('#ceExportTextarea');
          if (textarea) {
            textarea.select();
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(textarea.value).then(() => {
                copyBtn.textContent = '✅ Copied!';
                setTimeout(() => { copyBtn.textContent = '📋 Copy to Clipboard'; }, 2000);
              });
            } else {
              document.execCommand('copy');
              copyBtn.textContent = '✅ Copied!';
              setTimeout(() => { copyBtn.textContent = '📋 Copy to Clipboard'; }, 2000);
            }
          }
        });
      }
    }
  }

  openExportModal() {
    if (!this.exportModalElement) return;
    const textarea = this.exportModalElement.querySelector('#ceExportTextarea');
    if (textarea) {
      textarea.value = this.exportJSON();
    }
    this.exportModalElement.classList.remove('hidden');
    console.log('Exported Collision Rectangles (JSON):\n', this.exportJSON());
  }

  closeExportModal() {
    if (this.exportModalElement) {
      this.exportModalElement.classList.add('hidden');
    }
  }

  updateLiveCoordsDisplay() {
    const el = document.getElementById('ceLiveCoords');
    if (!el) return;
    if (this.mousePos.x !== null && this.mousePos.y !== null) {
      el.textContent = `Mouse: X: ${this.mousePos.x} | Y: ${this.mousePos.y}`;
    } else {
      el.textContent = 'Mouse: X: -- | Y: --';
    }
  }

  updateInspectorValues() {
    const selectedRect = this.getSelectedRect();
    if (!selectedRect || !this.panelElement) return;

    const inputId = this.panelElement.querySelector('#ceInputId');
    const inputX = this.panelElement.querySelector('#ceInputX');
    const inputY = this.panelElement.querySelector('#ceInputY');
    const inputW = this.panelElement.querySelector('#ceInputW');
    const inputH = this.panelElement.querySelector('#ceInputH');

    if (inputId && document.activeElement !== inputId) inputId.value = selectedRect.id;
    if (inputX && document.activeElement !== inputX) inputX.value = selectedRect.x;
    if (inputY && document.activeElement !== inputY) inputY.value = selectedRect.y;
    if (inputW && document.activeElement !== inputW) inputW.value = selectedRect.width;
    if (inputH && document.activeElement !== inputH) inputH.value = selectedRect.height;
  }

  updateUI() {
    if (!this.panelElement) return;

    // Update Mode button
    const modeBtn = this.panelElement.querySelector('#ceToggleModeBtn');
    if (modeBtn) {
      modeBtn.className = `ce-btn ce-btn-mode ${this.mode === 'edit' ? 'active-edit' : 'active-play'}`;
      modeBtn.textContent = this.mode === 'edit' ? '✏️ Mode: Editing (Tab)' : '🎮 Mode: Testing (Tab)';
    }

    // Update Grid button
    const gridBtn = this.panelElement.querySelector('#ceToggleGridBtn');
    if (gridBtn) {
      gridBtn.className = `ce-btn ${this.showGrid ? 'active' : ''}`;
      gridBtn.textContent = `Grid: ${this.showGrid ? 'ON' : 'OFF'}`;
    }

    // Update Inspector
    const selectedRect = this.getSelectedRect();
    const noSel = this.panelElement.querySelector('#ceNoSelection');
    const inputs = this.panelElement.querySelector('#ceInputs');

    if (selectedRect) {
      if (noSel) noSel.classList.add('hidden');
      if (inputs) inputs.classList.remove('hidden');
      this.updateInspectorValues();
    } else {
      if (noSel) noSel.classList.remove('hidden');
      if (inputs) inputs.classList.add('hidden');
    }
  }
}
