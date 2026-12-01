# Project Context & Specifications: 2D Interactive CV Game

## 1. Project Overview & Identity
- **Project Identity**: An interactive professional personal portfolio and Curriculum Vitae (CV) presented through a small, explorable 2D environment.
- **Scope & Focus**: This project is **not** intended to become a full-scale video game. The development strictly prioritizes:
  - Artistic coherence and atmosphere.
  - Usability and clear accessibility of professional credentials.
  - Code maintainability and manageable technical complexity.
  - Initial scope remains strictly focused on the professional CV content (experience, education, technical skills, projects, contact).
- **Dual-Mode Access**: Unrestricted direct access to view the full traditional CV, download the PDF CV (`documents/cv.pdf`), and open GitHub and LinkedIn profiles without requiring gameplay or full exploration.

---

## 2. Artistic & Visual Direction

### Atmosphere & Aesthetic
- **Visual Style**: Cozy Korean-inspired pixel-art aesthetic.
- **Architectural Reference**: Inspired by historic and contemporary Seoul neighborhoods, specifically **Ikseon-dong**, **Seochon**, and **Yeonnam-dong** (harmonious blend of traditional Korean *hanok* elements and modern storefronts).
- **Mood & Lighting**: Peaceful spring morning atmosphere with soft, natural sunlight and gentle directional shadows.
- **Color Palette**: Muted pastel tones with delicate, refined pixel outlines.
- **Visual Harmony**: Strict visual consistency across background artwork, character sprites, and HTML/CSS user interface overlays.
- **Stylistic Constraints**:
  - No nighttime lighting, heavy cyber/neon glows, or complex dynamic weather/environmental particle systems.
  - The environment artwork is static; lighting and shadows are baked directly into the background art.
  - Storefront identification is achieved through **illustrated pictograms** rather than AI-generated or written signage.

### Playable Character: Miffy (Nijntje)
- **Visual Design**:
  - Ivory-white fur.
  - Pastel pink dress.
  - Soft blush.
  - Delicate dark outlines.
  - Small round tail visible from back and side perspectives.
- **Movement States**:
  - Four directional standing views (`down`, `up`, `left`, `right`).
  - Four directional walking animation poses.
- **Asset Status Note**: Character concept frames and walk poses have been generated using Dreamina. Because alignment, transparency extraction, animation frame consistency, and engine scaling have not yet been evaluated in-engine, these images are classified as **design concepts / reference assets** and are **not yet production-ready**.

---

## 3. Neighborhood & World Environment

### Spatial Layout & Perspective
- **Perspective**: Fixed, slightly elevated 2D RPG perspective.
- **Terrain & Navigation**: Flat pedestrian street with clear walking paths, accessible storefront entrances, and zero confusing vertical elevation shifts.
- **Constraints**: Avoid additional residential blocks, sprawling decorative gardens, unnecessary dead-end alleys, complex elevation layers, or overlapping occluding architecture.

### The Five Storefronts
Arranged along a simple horizontal pedestrian street, identified by clear pictograms:
1. **Café** — Coffee cup pictogram.
2. **Bookstore** — Open book pictogram.
3. **Stationery & Toy Shop** (Korean-inspired) — Teddy bear pictogram.
4. **Convenience Store** — Shopping basket pictogram.
5. **Flower Shop** — Flower pictogram.

### Environment Asset Selection Decision
- **Selected Artwork**: The original **Dreamina environment** (`assets/environments/neighborhood/neighborhood-morning-v1.png`) is the artistically preferred background over the ChatGPT-corrected variant.
  - *Justification*: Softer pixel texture, delicate outlines, and muted spring morning palette harmonize much more naturally with the Miffy character sprites. While the ChatGPT-corrected variant improved entrance alignment, it introduced unwanted harsh stylistic changes.
  - *Decision*: Minor entrance alignment imperfections are fully acceptable for the initial playable release. Any precision touch-ups will be handled via selective manual editing later rather than full-image regeneration.

---

## 4. Interaction Scope & Functional Specifications

### Interaction Principles
- **Purposeful & Restrained**: Keep interactions strictly focused on CV discovery.
- **Building Interior Policy**: Explorable building interiors are an explicit **anti-goal**. Instead, approaching a designated storefront triggers an accessible, reusable modal information panel.
- **CV Section Mapping**: Not every building must be interactive; final assignment of specific CV sections (Education, Experience, Skills, Projects) to individual storefronts is **pending confirmation**.
- **No Extraneous Mechanics**: No non-player characters (NPCs), environmental particle animations, quest inventories, combat, or unrelated game systems.

### User Interface Direction (Stationery Aesthetic)
- **Aesthetic Concept**: Inspired by contemporary Korean paper stationery and planners:
  - Warm ivory backgrounds.
  - Dusty pink accents.
  - Muted sage green highlights.
  - Soft brown borders.
  - Subtle drop shadows and crisp, readable typography.
  - Restrained, delicate decorative details.
- **Implementation Strategy**: Implemented entirely via semantic **HTML5 and CSS3 overlays** positioned over the canvas (never permanently burned into the background pixel art).
- **Interface Components**:
  - **Welcome / Landing Panel**: Title, theme introduction, controls guide, and immediate direct links (PDF, GitHub, LinkedIn).
  - **Movement Instructions / HUD**: Non-intrusive control indicator.
  - **Quick Navigation Bar**: Direct shortcuts to external profiles and CV download.
  - **Proximity Interaction Indicator**: Contextual prompt (e.g., `[Space] View Experience`) when Miffy is near a storefront entrance.
  - **Reusable CV Information Modal**: Formatted card displaying relevant portfolio content with close/escape functionality.
  - **CV Collection Tracker**: Visual milestone/progress indicator tracking unlocked sections.

---

## 5. Technical Stack & Academic Requirements

### Core Technology Stack
- **HTML5**: Semantic document layout, modal dialog overlays, HUD widgets, and `<canvas>` element for 2D rendering.
- **CSS3**: Responsive styling, stationery aesthetic, pixel art rendering rules (`image-rendering: pixelated`), and layout centering.
- **Vanilla JavaScript (ES6+)**: Modular architecture (`src/`), game loop, delta-time physics, input handling, and collision resolution without third-party game engines.

### Academic & Technical Course Requirements
- **Continuous Documentation Mandate**: Systematic logging of setups, shell commands, architectural choices, and solutions in `DEVELOPMENT_LOG.md`.
- **Regular Expressions (Regex)**: Integration for search filtering, input validation, or text processing within CV components.
- **Git & GitHub**: Feature branch isolation, atomic commits, pull requests, and automated GitHub Pages deployment.
- **Bash Shell**: Automation scripts, build/preview utilities, and project maintenance commands.
- **APIs**: Integration of external or internal APIs (e.g., GitHub API for live repository stats or dynamic content fetching).
- **Python**: Utility scripts for data validation, asset processing, or local development servers (`python3 -m http.server`).
- **Web Workers**: Offloading background processing or game logic computations to maintain a smooth UI thread and explore web concurrency.
- **PC Architecture**: Practical application of concepts such as memory layout, event loops, CPU cycles in animation frames, and hardware rendering principles.
- **Docker**: Containerization of the local development/preview environment (scheduled near the end of development).
- **Harness & AI Agent Pairing**: Systematic usage and documentation of AI assistant capabilities (Codex, Antigravity) following repository guidelines.
  - *Verification Note*: Automatic loading of `AGENTS.md` rules has been successfully tested and confirmed in both harnesses (Codex and Antigravity).

---

## 6. Deployment & Production Target
- **Platform**: GitHub Pages.
- **URL Preservation**: Must strictly preserve the existing production URL (`https://nat-aglo.github.io/`).
- **Deployment Strategy**: Production branch remains `main`, served from `/`. All feature work takes place on isolated feature branches.

---

## 7. Asset Management & Inventory

Assets are organized under `assets/` to distinguish raw references from processed game files. Existing assets must be preserved in their original form without unauthorized resizing, compression, renaming, or deletion.

### Current Asset Catalog (Verified on Disk)
- **Environments (`assets/environments/neighborhood/`)**:
  - `neighborhood-morning-v1.png`: Original Dreamina background concept (1920×1080 PNG). Selected visual asset for the horizontal pedestrian street.
- **Character References (`assets/characters/miffy/references/`)**:
  - `miffy-turnaround.png`: 4-directional turnaround reference sheet (1920×1080 PNG).
  - `miffy-walk-v1.png`: Preliminary walk cycle reference (2048×2048 PNG).
  - `miffy-walk-left-v2.png`: Directional side walk reference (1536×1536 PNG).

### Asset Classification Definitions
1. **Original Reference Images**: External visual inspirations, style sheets, and mood boards.
2. **Generated Design Concepts**: Raw image generations from tools like Dreamina (currently in `assets/`).
3. **Selected Visual Assets**: Approved concept images chosen for the project (e.g., `neighborhood-morning-v1.png`).
4. **Processed Game-Ready Assets**: Spritesheets with transparent backgrounds, uniform frame grids, and scaled dimensions ready for `<canvas>` `drawImage` rendering (**none produced yet**).

---

## 8. Architectural & Design Decisions

### Confirmed Decisions
1. **Identity & Scope**: Small interactive portfolio; not a game with quests or inventories.
2. **Artistic Baseline**: Cozy Ikseon-dong/Seochon spring morning aesthetic with muted pastels, delicate outlines, and pictograms.
3. **Environment Selection**: Original Dreamina background (`neighborhood-morning-v1.png`) is selected over the ChatGPT version.
4. **UI Decoupling**: Interface and CV modals are built with semantic HTML/CSS, not burned into the canvas background.
5. **Core Engine**: Vanilla HTML5 Canvas with modular ES6 JavaScript, delta-time physics, and normalized vector movement.
6. **Dual-Mode Access**: Direct access to PDF CV, GitHub, and LinkedIn without needing to explore the map.
7. **Timing of Docker Integration**: Containerization is deferred to Stage 6 near development completion.

### Pending Decisions & Proposals
1. **CV Section to Storefront Mapping**: Confirming which CV topic (Education, Experience, Skills, Projects, Contact) maps to each of the 5 storefronts.
2. **Interface Layout & Typography**: Selecting specific Korean-inspired web fonts, panel dimensions, and modal animation curves.
3. **Sprite Sheet Extraction & Grid Dimensions**: Slicing the Dreamina character references into uniform transparent PNG frames with verified anchor points.
4. **Tilemap / Static Plate Collision Boundary**: Defining whether collision against the 1920×1080 background plate will use coordinate bounding boxes or a separate binary collision mask.
5. **Web Worker Scope**: Defining the specific calculation offloaded to the Web Worker (e.g., CV search indexing or collision path calculations).

---

## 9. Development Stages

1. **Stage 1: Repository & Environment Setup (Complete)**
   - Audit repository, establish `AGENTS.md`, clean Git branches, create baseline on `development`.
2. **Stage 2: Core Engine & Player Movement (Current)**
   - Implement canvas loop, delta time ($\Delta t$), normalized WASD/Arrow input, player entity, and testing harness.
   - *Hands-on Student Tasks*: Task B (AABB collision logic in `src/collision.js`) and Task C (procedural rabbit rendering in `src/renderer.js`).
3. **Stage 3: Environment Integration & Character Sprite Validation**
   - Integrate `neighborhood-morning-v1.png` background into canvas rendering pipeline.
   - Slice, align, and validate 4-direction Miffy walk sprites; test character scale against storefront entrances.
   - Establish collision barriers for street borders and storefront facades.
4. **Stage 4: Stationery UI, Interaction System & CV Modals**
   - Implement Korean stationery aesthetic HTML/CSS UI (welcome screen, HUD, interaction indicator).
   - Wire proximity triggers at storefront entrances to launch reusable CV modal cards.
   - Implement persistent CV progress/collection indicator.
5. **Stage 5: Academic Integrations**
   - Integrate Web Workers for concurrency, Regex-based search/filter, and API connections (e.g., GitHub stats).
   - Document PC architecture principles reflected in game loop and resource management.
6. **Stage 6: Dockerization & Tooling**
   - Create Dockerfile and Docker Compose configuration for containerized local execution.
   - Write Bash and Python automation scripts.
7. **Stage 7: Verification, Documentation & Final Deployment**
   - Comprehensive cross-device and accessibility testing.
   - Final development log entries and code review.
   - Merge approved feature branch into `main` and verify live GitHub Pages deployment.

---

## 10. Current Project Status
- **Status**: Stage 2 Prototype Complete (Core Engine, AABB Collision, and Directional Miffy Sprites Verified).
- **Active Branch**: `feature/directional-sprites` (merging into `development`).
- **Verified Asset State**:
  - 1 selected environment concept (`neighborhood-morning-v1.png`).
  - 3 character turnaround and walk reference concepts in `assets/characters/miffy/references/` (preserved untouched).
  - 4 processed, standardized game-ready directional sprites in `assets/characters/miffy/` (`miffy-down.png`, `miffy-up.png`, `miffy-left.png`, `miffy-right.png`).
- **Design Decisions & Deferred Items**:
  - *Static Directional Sprites*: Intentional design baseline for visual clarity; multi-frame walking cycles and limb animations are deferred.
  - *Sprite-to-Hitbox Aspect Ratio*: The sprite source ratio ($280 \times 480$) and collision hitbox ($32 \times 40$) are noted as a potential future tuning refinement; current appearance is approved.
- **Code State**:
  - Core modular engine running on `http://localhost:8000`.
  - Student Task B (AABB overlap & wall sliding in `src/collision.js`) complete and verified with 12 unit tests.
  - Student Task C (Directional Miffy sprite rendering with graceful placeholder fallback) complete and verified visually and through automated tests.
- **Git State**: Task C assets, code, and documentation staged on `feature/directional-sprites`.

---

## 11. Development Workflow & AI Preferences
- ChatGPT as central coordinator and tutor.
- Antigravity as the primary development agent.
- Codex as the secondary agent.
- Flash 3.8 Low as the default AGY configuration.
- Explicit model, reasoning effort and estimated token consumption for each AI assignment.
- Sequential instructions with verification before advancing.
- Independent implementation of designated student exercises.

