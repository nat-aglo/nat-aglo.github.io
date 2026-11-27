# Project Context & Specifications: 2D Interactive CV Game

## 1. Project Overview & Objective
- **Objective**: An interactive professional Curriculum Vitae (CV) presented as a 2D top-down exploration web game.
- **Visual Direction**: Anime-inspired Korean urban environment (cityscape, street elements, cozy aesthetic).
- **Playable Character**: Miffy (Nijntje) featuring 4-direction movement (Up, Down, Left, Right) and walking animations (subject to asset availability and intellectual property / usage rights).
- **Core Gameplay Mechanic**: The player explores urban locations/interactable points to discover and unlock CV sections, advancing a visible CV progress indicator toward completion.
- **Accessibility & Direct Access**: Immediate direct access to download the PDF CV, visit GitHub, and visit LinkedIn without requiring gameplay or completion.
- **Initial Scope**: Strictly focused on the professional CV content for the first version (experience, education, technical skills, projects, contact).

---

## 2. Functional & UI Specifications
- **Welcome / Landing Screen**:
  - Initial screen presenting the game title, theme, and immediate options:
    - Launch interactive 2D exploration mode.
    - Direct access links/buttons (PDF CV download, GitHub profile, LinkedIn).
    - Brief controls tutorial (Arrow keys / WASD, interaction key like Space or E).
- **Persistent CV Collection Widget**:
  - Always-visible UI HUD element showing unlocked CV sections (e.g., Education, Experience, Skills, Projects).
  - Visual progress bar / completion percentage tracker.
  - Quick-toggle drawer or modal allowing review of collected CV milestones at any moment.
- **Dialogue & Interaction System**:
  - Proximity-based interactive triggers around urban landmarks (café, library, tech hub, subway entrance).
  - Accessible modal dialogs displaying detailed CV content when an interaction is triggered.

---

## 3. Technical Stack & Academic Requirements

### Core Technology Stack
- **HTML5**: Semantic layout, UI dialog overlays, HUD widgets, and `<canvas>` element for 2D rendering.
- **CSS3**: Responsive styling, pixel/anime aesthetics, progress bar indicators, and modal layouts.
- **Vanilla JavaScript (ES6+)**: Clean, modular game loop, state management, input handling, and collision detection without heavy external game frameworks.

### Academic & Technical Course Requirements
- **Continuous Documentation Mandate**: Systematic, continuous documentation across every development stage (logging setups, shell commands, architectural choices, problems, and solutions in a dedicated development log).
- **Regular Expressions (Regex)**: Integration for search filtering, input validation, or text processing within CV components.
- **Git & GitHub**: Version control, feature branches, atomic commits, pull requests, and GitHub Pages deployment.
- **Bash Shell**: Automation scripts, build/preview utilities, and project maintenance commands.
- **APIs**: Integration of external or internal APIs (e.g., GitHub API for live repository stats or dynamic content fetching).
- **Python**: Utility scripts for data validation, asset processing, or local development servers.
- **Web Workers**: Offloading background processing or game logic computations to maintain a smooth UI thread and explore web concurrency.
- **PC Architecture**: Practical application of concepts such as memory layout, event loops, CPU cycles in animation frames, and hardware rendering principles.
- **Docker**: Containerization of the local development/preview environment (scheduled near the end of development).
- **Harness & AI Agent Pairing**: Systematic usage and documentation of AI assistant capabilities (Codex, Antigravity) following repository guidelines.
  - *Verification Note*: Automatic loading of `AGENTS.md` rules has been successfully tested and confirmed in both harnesses (Codex and Antigravity).

---

## 4. Deployment & Production Target
- **Platform**: GitHub Pages.
- **URL Preservation**: Must strictly preserve the existing production URL (`https://nat-aglo.github.io/`).
- **Deployment Strategy**: Production branch remains `main`, served from `/`. All feature work takes place on isolated feature branches.

---

## 5. Architectural & Design Decisions

### Confirmed Decisions
1. **Dual-Mode Access**: Ensure viewers who do not want to play can immediately access the full traditional CV, PDF download, GitHub, and LinkedIn links via dedicated UI controls.
2. **Branch-Isolated Development**: Feature work is strictly isolated on dedicated Git branches; `main` is kept clean and deployable.
3. **Timing of Docker Integration**: Dockerization will be implemented toward the final stages of the project to keep initial front-end game development lightweight and fast.
4. **Harness Rule File**: A single root `AGENTS.md` is verified as working for both Antigravity and Codex.

### Pending Prototype Validation / Open Decisions
1. **Rendering Approach (Canvas)**:
   - **HTML5 `<canvas>` is the preferred rendering approach**, pending prototype validation for performance, asset scaling, and crisp pixel art presentation.
2. **Asset Sourcing & Rights for Miffy/Nijntje**:
   - Verify usage rights and evaluate whether to use official/fan-created Miffy pixel sprites, custom-drawn inspired sprites, or an open-licensed alternative if copyright constraints arise.
3. **Tilemap & World Format**:
   - Determine whether to use a lightweight 2D array matrix in pure JavaScript or export map data using the Tiled Map Editor (JSON format).
4. **Web Worker Scope**:
   - Define the exact workload delegated to the Web Worker (e.g., pathfinding, complex state indexing, or CV search parsing).

---

## 6. Development Stages

1. **Stage 1: Repository & Environment Setup (Current)**
   - Audit repository, establish agent guidelines (`AGENTS.md`), define project specifications (`PROJECT_CONTEXT.md`), clean Git branches, and set up feature branch workflow.
2. **Stage 2: Core Engine & Player Movement**
   - Implement the canvas game loop, 4-direction input handler (Arrow keys & WASD), player character entity with directional states, and collision boundaries.
3. **Stage 3: World & Environment Design**
   - Build the anime-style Korean urban map (streets, shop facades, crosswalks, urban props) and define collision layers.
4. **Stage 4: CV Interaction System & UI Overlays**
   - Create interaction zones (kiosks, bulletin boards, buildings) mapping to CV sections (Education, Experience, Skills, Projects).
   - Implement the welcome screen, CV collection widget, progress indicator, and direct-access navigation bar (PDF, GitHub, LinkedIn).
5. **Stage 5: Academic Integrations**
   - Integrate Web Workers for concurrency, Regex-based search/filter, and API connections (e.g., GitHub stats).
   - Document PC architecture principles reflected in game loop and resource management.
6. **Stage 6: Dockerization & Tooling**
   - Create Dockerfile and Docker Compose configuration for containerized local execution.
   - Write Bash and Python automation scripts.
7. **Stage 7: Verification, Documentation & Final Deployment**
   - Comprehensive testing across desktop and mobile viewports.
   - Complete technical documentation and development log.
   - Merge approved feature branch into `main` and verify live GitHub Pages deployment.

---

## 7. Current Project Status
- **Status**: Stage 2 Prototype Scaffolding Complete (Awaiting Student Tasks B & C).
- **Active Branch**: `development`
- **Implemented Architecture**:
  - Modular ES6 structure (`src/main.js`, `src/engine.js`, `src/input.js`, `src/player.js`, `src/collision.js`, `src/renderer.js`).
  - Integrated student's `normalizeVector` function with 100% automated test coverage (`test/vector.test.js`).
  - Delta-time game loop (`requestAnimationFrame`) with frame-rate-independent physics and capped delta time.
  - Centered HTML5 canvas (800×600) with responsive CSS letterbox styling and live debug coordinates HUD.
- **Pending Student Tasks**:
  - **Task B**: Inner AABB boolean overlap check in `src/collision.js`.
  - **Task C**: Procedural directional Miffy facial rendering in `src/renderer.js`.
- **Git State**: Clean working tree on `development`, uncommitted pending user approval.
