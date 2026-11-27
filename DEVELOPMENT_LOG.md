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
