# Development Log: 2D Interactive CV Game

## Entry: 2026-11-27 — Stage 2 Core Engine Prototype Implementation

### 1. Objectives & Summary
Implemented the modular ES6 core engine prototype for Stage 2 on branch `development`. This baseline proves 4-direction character movement, delta-time physics, vector normalization, and clean modular decoupling.

---

### 2. Student Contributions Integrated
- **Vector Normalization (`src/input.js`)**:
  - Successfully integrated the student's independently implemented `normalizeVector(x, y)` from `javascript-practice/practice.js`.
  - Solves the diagonal movement speed glitch ($1.414\times$ faster) by computing Euclidean magnitude and scaling to unit length ($1.0$).
  - Gracefully handles zero vectors `(0, 0)` without division by zero errors.

---

### 3. Preserved Student Tasks (Pending Implementation)
To preserve hands-on learning and ownership, two core logical tasks were scaffolded with explicit hooks and left intentionally unimplemented:
- **Task B: AABB Collision Detection (`src/collision.js`)**:
  - `checkAABBOverlap(rectA, rectB)` currently returns `false`.
  - The student will implement the 4-part axis overlap inequality:
    `(A.x < B.x + B.width) && (A.x + A.width > B.x) && (A.y < B.y + B.height) && (A.y + A.height > B.y)`.
- **Task C: Procedural Rabbit Directional Rendering (`src/renderer.js`)**:
  - `drawRabbit(ctx, player)` currently renders a placeholder hitbox and directional text label.
  - The student will draw Miffy's bunny ears and face orientation according to `player.facing` (`'down'`, `'up'`, `'left'`, `'right'`).

---

### 4. Technical Concepts & Architecture Decisions

#### A. Multi-File ES6 Modular Structure
- Decoupled modules: `engine.js` (loop), `input.js` (controls), `player.js` (entity state), `collision.js` (physics constraints), `renderer.js` (canvas draw calls), and `main.js` (bootstrap).
- Supported natively in modern browsers via `<script type="module">` and in Node.js via `"type": "module"` in `package.json`.

#### B. High-Precision Delta Time ($\Delta t$)
- Uses `performance.now()` in `requestAnimationFrame` to compute exact elapsed seconds:
  $$\Delta t = \frac{\text{currentTime} - \text{lastTime}}{1000}$$
- Guarantees constant movement speed ($220 \text{ px/sec}$) across 60 Hz, 120 Hz, or variable refresh displays.
- **Safety Cap**: Capped at `maxDeltaTime = 0.1s`.
  - *Technical Clarification*: Capping delta time reduces the risk of large position jumps (tunneling) when switching tabs or experiencing frame drops, but does not mathematically guarantee complete prevention of tunneling for high-speed or very small objects.

#### C. Floating-Point Tolerance in Automated Unit Testing
- Floating-point arithmetic in JavaScript uses IEEE 754 double-precision representation. Normalizing diagonal vectors produces irrational numbers (e.g. $1/\sqrt{2} \approx 0.7071067811865475$).
- Strict equality (`===`) fails due to rounding precision. The test suite uses an epsilon comparison tolerance:
  $$| \text{actual} - \text{expected} | \le 10^{-6}$$
- Executed using Node.js's native test runner (`node --test`), eliminating the need for third-party testing dependencies (Jest, Mocha, Vitest).

---

### 5. Verification Commands & Evidence
- **Automated Unit Tests**:
  - Command: `node --test test/vector.test.js`
  - Output: 4 passing tests, 0 failures (duration ~87 ms).
- **HTTP Server Verification**:
  - Command: `python3 -m http.server 8000`
  - Status: HTTP 200 OK, valid canvas element rendered, module entry point loaded.
- **Git Status**: Clean working tree on `development`, preserving `javascript-practice/`.


---

## Entry: 2026-11-27 — Student Task B: AABB Collision Detection Verification

### 1. Student Implementation Reviewed
The student independently derived and implemented Axis-Aligned Bounding Box (AABB) collision detection in `src/collision.js`:

```javascript
checkAABBOverlap(rectA, rectB) {
  const overlapX = (rectB.x < rectA.x + rectA.width) && (rectA.x < rectB.x + rectB.width);
  const overlapY = (rectB.y < rectA.y + rectA.height) && (rectA.y < rectB.y + rectB.height);
  return overlapX && overlapY;
}
```

### 2. Code Review & Mathematical Analysis
- **Correctness**: The implementation cleanly decomposes 2D intersection into independent 1D interval overlap tests on the X and Y axes.
- **Symmetry**: The condition is symmetric with respect to `rectA` and `rectB`.
- **Edge-Touching Behavior**: By using strict inequality (`<`), boxes that touch exactly at the boundary (e.g. `A.right === B.left`) evaluate to `false`. This is the exact desired behavior for continuous 2D games, allowing Miffy to slide flush along walls and obstacle borders without snagging.
- **Efficiency**: Pure primitive comparisons with zero allocations or complex math overhead.

### 3. Automated Test Suite (`test/collision.test.js`)
Created a comprehensive test suite using Node.js's native test runner (`node --test`), covering:
- Partial intersection between overlapping boxes.
- Horizontal and vertical clear separation.
- Complete enclosure (one box inside another).
- Edge-touching (flush borders) and diagonal corner-touching non-collision.
- Movement resolution: open space translation, canvas boundary clamping (all 4 walls: `x=0`, `x=800`, `y=0`, `y=600`).
- Obstacle stopping and multi-axis wall sliding.

### 4. Verification Evidence
- Command: `node --test test/**/*.test.js` (or `npm test`)
- Test Results: **16 individual test cases across 4 suites, 0 failures** (duration: ~125 ms).
  - 12 individual collision test cases (`test/collision.test.js`): 6 overlap geometry cases and 6 movement resolution/boundary/sliding cases.
  - 4 individual vector normalization test cases (`test/vector.test.js`).
  - *Note on Node Test Runner Metrics*: Node's summary reports 17 tests because it counts the root `describe` block (`Student Task B: AABB Collision Detection Tests`) as a test entity alongside the 16 leaf test cases.
- Git State: Verified on branch `feature/aabb-collision`.


---

## Entry: 2026-11-27 — Task C: Directional Sprite Extraction & Rendering

### 1. Objectives & Summary
Implemented Task C on branch `feature/directional-sprites`: extracted the 4 standing directional views from `assets/characters/miffy/references/miffy-turnaround.png`, removed the off-white background via edge-connected flood-fill while strictly preserving Miffy's ivory-white fur, delicate dark outlines, pink dress, and facial features, standardized their dimensions, preloaded them in `src/main.js`, and integrated directional sprite blitting with fallback support in `src/renderer.js`.

### 2. Extracted Sprite Inventory (`assets/characters/miffy/`)
- `miffy-down.png` (280×480 RGBA, centered, bottom-aligned): Front-facing view with eyes and mouth.
- `miffy-up.png` (280×480 RGBA, centered, bottom-aligned): Back-facing view showing pink dress back and round tail.
- `miffy-left.png` (280×480 RGBA, centered, bottom-aligned): Profile view facing left.
- `miffy-right.png` (280×480 RGBA, centered, bottom-aligned): Profile view facing right.
- *Preservation Note*: All original reference sheets in `assets/characters/miffy/references/` remain untouched.

### 3. Rendering & Preloading Architecture
- **Preloading (`src/main.js`)**: An asynchronous `preloadSprites()` helper loads all 4 images before starting `GameLoop`. If any image fails to load, it resolves gracefully with `null` so the game loop never crashes.
- **Directional Rendering & Fallback (`src/renderer.js`)**:
  - `drawRabbit(ctx, player)` checks if `this.sprites[player.facing]` is loaded and complete.
  - If loaded, it renders the sprite scaled into the player's physical hitbox dimensions (`32×40`).
  - If not loaded, it falls back to the high-contrast placeholder rectangle with directional text label (`DOWN`, `UP`, `LEFT`, `RIGHT`).
- **Hitbox & Physics Invariance**: The collision bounding box (`32×40`), player position coordinates (`player.x`, `player.y`), and AABB resolution logic remain 100% identical.
- **Design Decisions & Deferred Work**:
  - *Static Directional Sprites as an Intentional Design Choice*: Clean, recognizable static directional poses were chosen to establish immediate visual identity and maintain engine stability. Full walking cycle frames and limb animations are deferred to a later iteration.
  - *Sprite-to-Hitbox Aspect Ratio Difference*: The raw sprite canvas is $280 \times 480$ (aspect ratio $\approx 0.583$), whereas the physical collision hitbox is $32 \times 40$ (aspect ratio $0.800$). The current rendering slightly compresses the sprite horizontally to fit flush into the hitbox, which has been visually approved by the project owner. Refining this aspect ratio (e.g. tuning hitbox dimensions or rendering with an offset visual bounding box) is noted as a potential future refinement without altering the current approved appearance.

### 4. Verification Evidence
- **Automated Tests**: Executed `npm test`. All 16 individual test cases (12 collision, 4 vector normalization) passed with 0 failures.
- **HTTP Server**: Local server active at `http://localhost:8000`. All 4 sprite endpoints verified returning `HTTP 200 OK`.
- **Git State**: Feature work contained on `feature/directional-sprites`.


---

## Entry: 2026-11-28 — Stage 3: Neighborhood Integration Implementation

### 1. Objectives & Summary
Implemented Stage 3 neighborhood integration on branch `feature/neighborhood-integration`. Replaced the prototype grid and pink blocks with the full 16:9 Korean urban pedestrian street (`neighborhood-morning-v1.png`) rendered onto a fixed 1280×720 logical canvas with responsive CSS letterbox scaling. Miffy's proportions were adjusted to 42×72 logical pixels (height ~72px), preserving her approved appearance, physics, 4-direction controls, and wall sliding.

### 2. Architectural Updates
- **Fixed Single-Screen Viewport**: Clean 16:9 canvas ($1280 \times 720$), preventing letterbox bars inside the game area and displaying the entire 5-storefront neighborhood without cropping or distortion.
- **Asset Preloading (`src/main.js`)**: Asynchronous `preloadAssets()` preloads all 4 directional Miffy sprites and the 3.3MB `neighborhood-morning-v1.png` background before starting the game loop.
- **Proportional Scaling & Spawn**:
  - Miffy dimensions: `width = 42px`, `height = 72px` (matching storefront doorway scales).
  - Spawn position: Centered in front of the central Stationery & Toy Shop (`x: 620, y: 510`, facing `'down'`).
- **Environmental Collision System (`src/collision.js`)**:
  - Preserved the student's verified `checkAABBOverlap` logic.
  - Configured 1280×720 world bounds and mapped collision geometry directly to the artwork:
    - Upper facade and roofline solid barrier (`y < 425`).
    - Recessed doorway entrances for all 5 storefronts (allowing entry step-up to `y: 425..455`).
    - Lower pavement boundary (`y > 640`).
    - Ground planters / furniture props.
- **Collision Debug Overlay (`src/renderer.js` & `index.html`)**:
  - Added optional toggleable collision overlay (disabled by default) displaying environmental obstacle boundaries in semi-transparent red and Miffy's hitbox in green.
  - Toggleable via button in the HUD or keyboard shortcut (`KeyC`).

### 3. Automated Verification Evidence
- **Test Command**: `npm test` (`node --test test/**/*.test.js`)
- **Results**: 22 individual test cases passed (23 Node test entities across 5 suites), **0 failures** (duration: ~101 ms).
  - Retained all legacy tests to verify backwards-compatibility of the AABB overlap math.
  - Added 6 new neighborhood integration tests covering 1280×720 world bounds, open pedestrian street walking, facade blocking, shop door step-in, canvas clamping, and lower curb boundary.
- **HTTP Preview**: Verified active server on `http://localhost:8000`. Background image and sprites return `HTTP 200 OK`.

---

## Entry: 2026-11-29 — Stage 3 Upward Movement Regression Correction

### Root Cause and Correction
- **Observed issue**: `ArrowUp` and `KeyW` could not move Miffy toward the storefronts from open street positions.
- **Confirmed cause**: In `src/input.js`, the `keys.up` state was converted to `rawY += 1`, which is the canvas down-direction. This made Up input produce positive Y displacement and the `down` facing state.
- **Correction**: Restored the established Stage 2 convention, `rawY -= 1`, so Up input produces negative Y movement. No collision geometry, rendering, artwork, sprites, responsive CSS, or student algorithms were changed.

### Regression Coverage
- Added `test/input.test.js` using a lightweight window-event stub to exercise registered keyboard and blur handlers.
- Tests cover `ArrowUp`/`KeyW` negative Y, `ArrowDown`/`KeyS` positive Y, all four arrow cardinal directions, opposing-key cancellation, key-release reset, window-blur reset, and input-to-player negative-Y displacement with `facing === 'up'`.

### Verification Evidence
- Command: `npm test`
- Result: 3 test files passed (`collision`, `input`, and `vector`), 0 failures, 0 skipped, 0 cancelled; duration approximately 139 ms.
- Browser-level manual verification remains pending user review.

---

## Entry: 2026-11-29 — Stage 4: Five Interactive Storefronts & CV Collection System

### 1. Objectives & Summary
Implemented Stage 4 on feature branch `feature/cv-interactions` (baseline `733200c`). Created the five interactive storefront interaction zones along the Ikseon-dong pedestrian street, contextual interaction prompts, an accessible Korean stationery paper-style modal dialog, duplicate-safe fragment collection, an expandable "My CV · 0/5" progress panel, and celebration detection upon collecting all 5 fragments.

### 2. Storefront to CV Section Mapping
- **Café (☕)**: *About Me* — Natalia Agredo López's profile summary, institutional background in Data Science at ITAM, contact channels, and direct profile links (GitHub, LinkedIn, Full PDF CV).
- **Bookstore (📖)**: *Education* — B.S. in Data Science at ITAM, 7th semester, cumulative GPA 8.66/10, and Fondo Miguel Mancera (FMM) scholarship distinction.
- **Stationery & Toy Shop (🧸)**: *Projects* — 2D Interactive CV Game and software repository portfolio, with editable hooks for future project additions.
- **Convenience Store (🧺)**: *Technical Skills* — Programming languages (Python, Java), CRM & databases (Blackbaud eTapestry), data processing & quality control, languages (Spanish native, English B2), and professional strengths.
- **Flower Shop (🌸)**: *Experience & Achievements* — Career Services Assistant (ITAM), Fundraising Office Assistant (ITAM), and academic distinctions.

### 3. Architecture & Modular ES6 Design
- **Separate Editable CV Data Module (`src/cvData.js`)**:
  - Isolates all personal and professional credentials from engine logic.
  - Strictly derived from verified repository documents (`documents/cv.pdf`). Zero qualifications were fabricated.
  - Formatted for easy editing and extension by the student as new projects and achievements are added.
- **CV State & Proximity Manager (`src/cvManager.js`)**:
  - `checkProximity(player, storefront)`: Evaluates entrance bounding boxes and Euclidean distance for natural, forgiving doorway interaction triggers.
  - `findNearbyStorefront(player)`: Returns the currently approached storefront.
  - `collect(id)` & `isCollected(id)`: Maintains collection state using a `Set<string>`. Enforces duplicate prevention (re-collecting returns `false` and does not increment count).
  - `getProgress()`: Returns `{ collectedCount, totalCount, isComplete, collectedIds }`.
  - Observer pattern via `onChange(callback)` to synchronize UI state.
- **Stationery Paper UI & Overlays (`src/cvUI.js`)**:
  - Contextual floating prompt: Displays `[E] Visit <Shop> · <Section>` (or `[E] Read ... (✓ Collected)`) when Miffy is near an entrance. Accessible via keyboard `E` or click/touch.
  - Paper-Style Modal Dialog: Warm ivory cream paper (`#fdfbf7`), delicate washi tape top header, shop pictogram, section badges, structured typography, "✨ Collect Fragment" button, and "Close (Esc)" button.
  - Modal Navigation & Paused Movement: Pressing `Escape` or clicking the close button dismisses the modal. Character physics and input are automatically paused while a modal is open.
  - Collapsible Progress Panel (`#cvProgressPanel`): Displays `📋 My CV · X/5` with a pastel progress bar, individual storefront status indicators, reopen buttons for previously collected fragments, and direct shortcuts to external profiles and the PDF CV.
  - Completion Celebration Toast (`#completionBanner`): Prominently acknowledges 5/5 collection with full PDF CV access.
- **Input Manager Enhancements (`src/input.js`)**:
  - Added `pause()` and `resume()` methods to silence movement vectors (`{ x: 0, y: 0 }`) and clear sticky key states during modal display.
  - Added environment check (`typeof window !== 'undefined'`) to ensure clean execution in both browser and headless Node.js test runners.
  - Preserved all existing Stage 2 and Stage 3 directional mappings, opposing-key cancellations, and vector normalizations.
- **Visual Styling (`style.css`)**:
  - Styled with cozy Korean stationery planner aesthetics (warm ivory paper, dusty rose pink accents, sage green highlights, soft brown borders).
  - Preserved the fixed 1280×720 logical canvas, neighborhood artwork, and directional Miffy sprites.

### 4. Critical Regression Prevention
- Existing AABB collision detection in `src/collision.js` and all environmental boundaries were kept 100% intact.
- Character sprite rendering in `src/renderer.js` remains unchanged.
- All 29 existing unit tests across collision, input, and vector suites continue passing.

### 5. Automated & Browser Verification Evidence
- **Automated Unit Tests**:
  - Command: `npm test` (`node --test test/**/*.test.js`)
  - Results: **40 passing tests across 12 suites, 0 failures** (29 legacy + 11 new CV interaction tests).
  - Added `test/cvInteractions.test.js` covering storefront metadata, proximity detection at each doorway, out-of-range detection, 0/5 initialization, collection state updates, duplicate collection prevention, fragment reopening, completion detection (5/5), and input pause behavior.
- **Browser & Visual Preview**:
  - Local HTTP server active at `http://localhost:8000/`.
  - Tested in Firefox headless: captured and inspected full-resolution snapshots verifying doorway contextual prompts, paper-style modal popups, 2/5 progress panel expansion, and 5/5 completion banners.

### 6. Missing CV Content & Known Notes
- **Projects Section**: `documents/cv.pdf` does not contain a dedicated projects section. The verified 2D interactive CV game and general GitHub profile (`https://github.com/nat-aglo`) were added as verified baseline projects. Further course or personal data science projects can be populated in `src/cvData.js`.

---

## Entry: 2026-11-30 — Development-Only Collision Geometry Editor (?debug=1)

### 1. Objectives & Summary
Implemented a lightweight, modular development-only collision geometry editor for the 1280×720 neighborhood canvas on branch `experiment/collision-editor`. The editor empowers developers to manually define, select, move, resize, delete, preview, and export custom solid AABB collision rectangles corresponding to environmental outlines directly within the browser.

### 2. Implemented Features & Architecture
- **URL Parameter Activation (`?debug=1`)**:
  - The editor is completely disabled by default for end users and only mounts when the `?debug=1` query parameter is present in the URL.
  - Zero performance overhead or visual impact on standard portfolio gameplay.
- **Logical Coordinate Conversion (`src/collisionEditor.js`)**:
  - Function `clientToCanvasCoords(clientX, clientY, canvas)` converts browser pointer client coordinates into exact logical canvas coordinates (1280×720) using `canvas.getBoundingClientRect()`.
  - Resilient against responsive CSS scaling, viewport letterboxing, and browser zoom levels.
- **Dual Mode System (`Edit Mode` vs `Gameplay Mode`)**:
  - **Edit Mode (Default in Debug)**: Pauses player input movement (`InputManager.pause()`), enables crosshair, live mouse coordinates pill, drag-to-draw, click-to-select, drag-to-move, handle-drag-to-resize, nudge arrows, and delete.
  - **Gameplay Mode**: Unpauses player input movement (`InputManager.resume()`) to allow Miffy to stroll and test newly drawn solid obstacles with full AABB collision and wall-sliding.
  - Instant toggle via toolbar button or `[Tab]` shortcut.
- **Toggleable Coordinate Grid & Crosshair**:
  - Grid lines drawn every 20 logical pixels (subtle) with major lines every 100 logical pixels.
  - X and Y axis labels drawn every 100 pixels along canvas edges.
  - Toggleable via toolbar button or `[G]` hotkey.
  - Dynamic crosshair and coordinate badge following mouse in Edit Mode.
- **Distinct Visual Styling & Four-Color Legend**:
  - **Existing Base Obstacles**: Semi-transparent red/pink (`rgba(255, 65, 108, 0.22)`, stroke `#ff416c`).
  - **New Custom Obstacles**: Vibrant sky cyan (`rgba(0, 210, 255, 0.30)`, stroke `#00d2ff`), highlighted in golden yellow (`#ffea00`) with 8 resize handles when selected.
  - **Storefront Interaction Zones**: Lavender/purple (`rgba(189, 147, 249, 0.20)`, stroke `#bd93f9`).
  - **Player Hitbox**: Bright emerald green outline (`#00ff88`, `rgba(0, 255, 136, 0.18)`).
- **Interactive Rectangle Editing & Numerical Inspector**:
  - Click-and-drag drawing with live dashed preview.
  - Selection with 8 resize handles (`nw`, `n`, `ne`, `e`, `se`, `s`, `sw`, `w`).
  - Dimension badges rendered directly over each rectangle: `[id]: x, y (w×h)`.
  - Toolbar inspector panel providing live number inputs for X, Y, Width, and Height for fine-tuning.
  - Keyboard arrow key nudging (1px step, Shift+Arrow 10px step) and `[Delete]`/`[Backspace]` removal.
- **Solid AABB Previewing with Miffy**:
  - Synced to `CollisionSystem.setCustomObstacles()` and resolved in `CollisionSystem.resolveMovement()`.
  - Tested with full multi-axis wall sliding.
- **JavaScript-Compatible JSON Export**:
  - Toolbar button opens formatted modal dialog with ready-to-copy JSON array.
  - Copies to clipboard and logs to browser console.

### 3. Verification & Automated Test Suite
- Command: `npm test` (`node --test test/**/*.test.js`)
- Result: **62 passing tests across 17 suites, 0 failures** (41 legacy + 21 new collision editor tests in `test/collisionEditor.test.js`).
- Preserved existing collision geometry (including upper roofs, doorway recesses, and maximum player Y cap at 520).

---

## Entry: 2026-11-30 — Integration of Calibrated Facade Obstacles

### 1. Summary
Integrated the 6 user-calibrated obstacle rectangles exported from the collision editor into the permanent environment collision geometry in `src/collision.js`, replacing placeholder facade coordinates with pixel-perfect boundaries.

### 2. Geometry Details & Doorway Openings
- **Upper Roofs**: `x: 0, y: 0, width: 1280, height: 422` (solid barrier above door height).
- **Cafe Left Wall**: `x: 0, y: 424, w: 91, h: 29`
- **Cafe & Bookstore Wall**: `x: 146, y: 424, w: 212, h: 32` (Cafe Door opening: `X: 91..146`, width 55px, center 118)
- **Bookstore & Toy Shop Wall**: `x: 412, y: 422, w: 245, h: 33` (Bookstore Door opening: `X: 358..412`, width 54px, center 385)
- **Toy Shop & Convenience Wall**: `x: 708, y: 424, w: 140, h: 30` (Toy Shop Door opening: `X: 657..708`, width 51px, center 682)
- **Convenience & Flower Wall**: `x: 897, y: 423, w: 218, h: 32` (Convenience Door opening: `X: 848..897`, width 49px, center 872)
- **Flower Shop Right Wall**: `x: 1164, y: 422, w: 116, h: 33` (Flower Shop Door opening: `X: 1115..1164`, width 49px, center 1140)

### 3. Storefront Interaction Alignment
- Synchronized storefront entrance coordinates in `src/cvData.js` to match doorway centers:
  - Cafe: `X = 118` (bounds: `80..155`)
  - Bookstore: `X = 385` (bounds: `350..420`)
  - Stationery & Toy: `X = 682` (bounds: `650..715`)
  - Convenience: `X = 872` (bounds: `840..905`)
  - Flower: `X = 1140` (bounds: `1105..1175`)
- Aligned doorway traversal test in `test/collision.test.js` and proximity detection in `test/cvInteractions.test.js`.

### 4. Verification Evidence
- Command: `npm test`
- Result: **62 passing tests across 17 suites, 0 failures**.


