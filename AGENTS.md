# Agent Instructions & Project Guidelines

Shared rules for AI pair programmers (Codex, Antigravity) working on this repository.

## 1. Project Context & Pre-requisites
- **Read First**: Always read `PROJECT_CONTEXT.md` before starting any implementation or refactor.
- **Understand Goal**: Keep the application static, lightweight, and deployable via GitHub Pages.
- **Pre-Check Git Status**: Always check the current `git status` before modifying files to understand existing uncommitted or staged work.

## 2. Guardrails & Permissions
- **Explicit Approval Required**: Never delete files, make breaking structural changes, or install third-party packages/dependencies without prior user confirmation.
- **Git Actions Require Approval**: Always obtain explicit user approval before committing or pushing changes to remote repositories.
- **Credential Protection**: Never write, log, or expose API keys, tokens, secrets, or personal credentials.
- **Preserve Production**: Keep `main` safe and clean. All experimental or new feature work must occur on dedicated feature branches.

## 3. Code Quality & Architecture
- **Vanilla First**: Prioritize clean, modular vanilla HTML5/CSS/JavaScript (ES6+) unless a library is explicitly approved.
- **Avoid Overengineering**: Keep solutions simple, direct, and readable. Avoid unnecessary abstractions, premature optimizations, or excessive dependencies.
- **Maintainability**: Use clear variable naming, avoid magic numbers, and structure code into small, single-purpose functions.
- **Responsive & Accessible**: Ensure UI scaling, readable contrast, and responsive layout across standard desktop and mobile screens.

## 4. Documentation & Communication
- **Explain Simply**: Plainly explain unfamiliar technical concepts or game development terms (e.g., delta time, collision boxes, sprite sheets, game loops).
- **Development Log**: Document significant implementations, setup procedures, shell commands, technical explanations, encountered problems, and their solutions in a designated development log.
- **Log Significant Decisions**: Document major architectural choices, technical decisions, or state structure changes in `PROJECT_CONTEXT.md`.

## 5. Verification & Testing
- **Evidence Before Claims**: Never claim that a test, check, or build passed without actually executing it and inspecting the command output.
- **Visual & Functional Checks**: Test player controls (4 directions), boundary collisions, interactive triggers, and responsive layout in a local preview environment before declaring work complete.

## 6. Git Workflow
- Work on descriptive feature branches (e.g., `feature/<name>`).
- Make atomic, logical commits with clear imperative commit messages.
- Never force push (`--force`) to remote branches.
