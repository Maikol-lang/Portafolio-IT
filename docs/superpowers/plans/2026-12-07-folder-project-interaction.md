# Folder Project Interaction Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current stacked-cards project browser with a "folder" metaphor: a CSS-only folder with a frosted/translucent front; on open, 6 project cards slide up/out from behind the front in chronological order (01-06) with subtle staggered offsets and slight rotation, collecting behind the front; clicking a card makes it jump cleanly to a focused detail panel beside (desktop) or below (mobile) with language percentages and GitHub/live demo buttons.

**Architecture:** Minimal MVC extension. Model unchanged (data already complete). View adds folder rendering, fan layout, detail panel placement, and open/close animations. Controller adds folder open/close, project selection, keyboard navigation, and sound triggers. No new dependencies.

**Tech Stack:** Vanilla HTML/CSS/JS (ES modules via defer). GSAP not required — CSS transitions + `requestAnimationFrame` suffice. Existing `assets/sfx/select.mp3` for audio.

**Spec:** This plan implements the user requirements captured in the pasted conversation (folder visual, opening animation, staggered peek layout, chronological order, jump-to-detail, reuse detail panel, close/return, mobile responsive, no extra assets, select.mp3 sound).

---

## Global Constraints

- **No build step** — pure HTML/CSS/JS, ES modules via `<script defer>`
- **Red/dark theme** — CSS variables from `:root` (`--base`, `--surface`, `--elevated`, `--red`, `--red-bright`, `--ivory`, `--ivory-dim`, `--border`, `--focus`)
- **Typography** — `Special Elite` for display/mono, system UI for body
- **Reduced motion** — `@media (prefers-reduced-motion: reduce)` disables all transitions/animations
- **Accessibility** — Keyboard navigable (Tab, Arrows, Enter, Esc), ARIA roles/labels, focus-visible outlines
- **Existing data** — `Model.archivoProjects` (6 items, index 1-6) is the single source of truth
- **Existing detail panel** — `.project-detail` + `.detail-btn.primary/.secondary` styling must be reused
- **Existing sound** — `View.playSelect()` wraps `assets/sfx/select.mp3`

---

## Review Focus

| Input / Condition | Expected Behavior | Owner Task |
|-------------------|-------------------|------------|
| `prefers-reduced-motion: reduce` | All folder/open/close/jump animations instant; no transitions | Task 2 (CSS) |
| Mobile viewport (<700px) | Folder + detail fit without horizontal scroll; thumbnails touch-target ≥44px | Task 3 (CSS responsive) |
| Rapid click on folder/projects | No double-open, no orphan animations, state stays consistent | Task 4 (Controller guards) |
| ESC key anywhere in projects screen | Returns to folder view (if detail open) or goes home (if folder open) | Task 4 (Keyboard) |
| Missing project thumbnail (onerror) | Graceful fallback (alt text visible, no broken image icon) | Task 1 (View render) |

---

### Task 1: View — Folder & Fanned Projects Rendering

**Files:**
- Modify: `js/view.js:93-206` (replace `renderStackProjects` + `setStackSelection` + `renderDetail`)
- Modify: `js/view.js:7-28` (add folder/detail element refs to `els`)

**Interfaces:**
- Consumes: `Model.getArchivoProjects()` → `ArchivoProject[]`
- Produces: `View.renderFolder(projects)`, `View.renderFannedProjects(projects)`, `View.renderFocusedDetail(project)`, `View.closeFolder()`, `View.setFocusedProject(index)`

- [ ] **Step 1: Write failing test** — Create `tests/view-folder.test.js` with:
  - `renderFolder` creates `#folder` with `.folder-tab` (label "ARCHIVO 027") and `.folder-body`
  - `renderFannedProjects` creates 6 `.project-peek` items with correct `data-index`, background-image from `thumbnail`, staggered `transform: translateY(var(--i)) rotate(var(--r))`
  - `renderFocusedDetail` produces same structure as current `renderDetail` but inside `#focused-detail`
  - `closeFolder` hides folder + focused detail, shows home screen

- [ ] **Step 2: Run test** — `node --test tests/view-folder.test.js` → FAIL (functions not defined)

- [ ] **Step 3: Implement in `js/view.js`**
  - Add `els.folder`, `els.folderBody`, `els.focusedDetail` to `els` object
  - `renderFolder(projects)` — builds folder HTML: tab (Special Elite, "ARCHIVO 027"), body (container for peeks)
  - `renderFannedProjects(projects)` — 6 `.project-peek` divs, each: `background-image: url(thumbnail)`, `data-index`, `style="--i: calc(var(--peek-offset) * N); --r: var(--peek-rotate)"`; clickable, keyboard focusable
  - `renderFocusedDetail(project)` — reuses `renderDetail` logic but targets `#focused-detail` container
  - `setFocusedProject(index)` — updates aria-selected on peeks, calls `renderFocusedDetail`
  - `closeFolder()` — hides folder, clears focused detail, restores home screen visibility

- [ ] **Step 4: Run test** — PASS

- [ ] **Step 5: Commit** — `git add js/view.js tests/view-folder.test.js && git commit -m "feat(view): folder + fanned projects rendering"`

---

### Task 2: CSS — Folder Visual, Opening Animation, Peek Layout, Focused Detail

**Files:**
- Modify: `css/style.css` (append new section after line 543, before `@media` queries)

**Interfaces:**
- Consumes: HTML from Task 1 (`#folder`, `.folder-tab`, `.folder-body`, `.project-peek`, `#focused-detail`)
- Produces: Visual folder (glass/frosted red/dark), open animation (400-500ms elastic), peek stagger (controlled offsets), focused detail panel (reusing `.project-detail` look), reduced-motion overrides

- [ ] **Step 1: Write failing test** — Create `tests/css-folder.test.js` (or visual regression placeholder) checking:
  - `#folder` has glassmorphism: `backdrop-filter: blur(12px)`, `background: linear-gradient(...)`, border `--red` accent
  - `.folder-front` (frosted front) displays "ARCHIVO 027" in Special Elite, red accent, covers cards when closed
  - Open animation: `#folder.open .folder-front` → `transform: translateY(-100%)` (slides up), `#folder.open .project-card` → slide up from behind front with stagger
  - `.project-card` items: absolute positioned behind front, `transform: translateY(var(--card-offset)) rotate(var(--card-rotate))`, `transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)`
  - `#focused-detail` mirrors `.project-detail` styling (segmented bar, legend, buttons)
  - `@media (prefers-reduced-motion)` disables all folder/peek transitions

- [ ] **Step 2: Run test** — FAIL (styles not exist)

- [ ] **Step 3: Implement in `css/style.css`**
  - `#folder` fixed/absolute centered, `width: clamp(320px, 60vw, 560px)`, `aspect-ratio: 4/3`, glass surface, `--red` border highlight
  - `.folder-front`: frosted glass front cover, full width/height of folder, `backdrop-filter: blur(16px)`, `background: linear-gradient(180deg, rgba(11,11,11,.85) 0%, rgba(11,11,11,.45) 100%)`, border `--red` top accent, Special Elite "ARCHIVO 027" centered, `z-index: 20`, `transform-origin: bottom`, `transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)`
  - `.folder-cards`: container behind front, `position: absolute`, `inset: 0`, `display: flex`, `flex-direction: column`, `align-items: center`, `justify-content: flex-end`, `padding-bottom: 12%`, `pointer-events: none` (when closed), `z-index: 10`
  - `.project-card`: `width: 85%`, `aspect-ratio: 16/9`, `border-radius: 6px`, `background-size: cover`, `background-position: center`, `box-shadow: 0 12px 40px rgba(0,0,0,.6)`, `transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s, opacity 0.35s`, `opacity: 0` (closed), `pointer-events: auto` (when folder open)
  - Z-index stacking: card 01 (index 1) highest z-index (closest to front), card 06 lowest — so 01 visually on top when fanned
  - Stagger via CSS vars: `--card-y: 14px`, `--card-r: 1.2deg`; card N (1-based): `transform: translateY(calc(var(--card-y) * (N-1))) rotate(calc(var(--card-r) * (N-1)))`
  - `#folder.open .folder-front` → `transform: translateY(-100%)` (slides up and out of view)
  - `#folder.open .project-card` → `opacity: 1`, `transform: translateY(calc(var(--card-y) * (N-1))) rotate(calc(var(--card-r) * (N-1)))` (slide up into staggered positions)
  - Staggered entrance: each card gets `transition-delay: calc(60ms * (N-1))` for sequential feel
  - `.project-card:hover` / `:focus-visible` → `z-index: 30`, `transform: translateY(calc(var(--card-y) * (N-1))) rotate(0) scale(1.03)`, `box-shadow: 0 20px 56px rgba(181,18,27,.35)`
  - `#focused-detail`: positioned beside folder (desktop, `position: absolute`, `left: calc(100% + 24px)`, `top: 0`, `height: 100%`, `width: clamp(300px, 35vw, 420px)`) or below (mobile, `position: static`, `width: 100%`, `margin-top: 16px`), `.project-detail` inner styling reused
  - `#focused-detail .detail-header`, `.detail-title`, `.detail-desc`, `.lang-composition`, `.detail-actions`, `.detail-btn` — copy existing `.project-detail` rules with `#focused-detail` scope
  - Card jump animation: on select, `.project-card.selected` → `transform: translateX(var(--jump-x)) translateY(var(--jump-y)) scale(0.92)`, `opacity: 0`, `transition: transform 0.4s cubic-bezier(0.7, 0, 0.3, 1), opacity 0.3s`; simultaneously `#focused-detail` fades in with `animation: detailIn 0.4s cubic-bezier(0.22, 1, 0.36, 1)`
  - Reduced motion: `#folder`, `.folder-front`, `.project-card`, `#focused-detail` → `transition: none !important; animation: none !important;`

- [ ] **Step 4: Run test** — PASS

- [ ] **Step 5: Commit** — `git add css/style.css tests/css-folder.test.js && git commit -m "feat(css): folder glass visual, open animation, peek stagger, focused detail"`

---

### Task 3: CSS — Responsive (Mobile ≤700px, Tablet ≤1024px)

**Files:**
- Modify: `css/style.css` (add `@media` blocks to Task 2 styles)

**Interfaces:**
- Consumes: Folder/fan/detail HTML from Tasks 1-2
- Produces: Mobile layout (folder full-width, peeks vertically scrollable, detail below folder), tablet adjustments

- [ ] **Step 1: Write failing test** — Check:
  - `@media (max-width: 700px)`: `#folder` → `width: 92vw`, `max-width: 100%`, `margin: 4vh auto`, `.folder-front` text smaller, `.project-card` → `width: 90%`, `margin: 8px auto`, `transform: none` (stacked vertically, no rotation), `#focused-detail` → `position: static`, `width: 100%`, `margin-top: 16px`
  - `@media (max-width: 1024px)`: `#folder` max-width 520px, card offsets reduced 20%
  - Touch targets: `.project-card` min-height 70px on mobile
  - Card jump on mobile: `--jump-x: 0`, `--jump-y: -120px` (slides up into detail)

- [ ] **Step 2: Run test** — FAIL

- [ ] **Step 3: Implement in `css/style.css`** (extend Task 2 media queries)
  - Mobile: folder becomes vertical list, peeks lose absolute positioning, become block cards with subtle shadow
  - Detail panel stacks below folder, full width
  - Tablet: reduce peek stagger offsets, keep fan layout

- [ ] **Step 4: Run test** — PASS

- [ ] **Step 5: Commit** — `git add css/style.css && git commit -m "feat(css): folder responsive mobile/tablet"`

---

### Task 4: Controller — Folder Open/Close, Project Selection, Keyboard, Sound

**Files:**
- Modify: `js/controller.js:7-10` (add state: `folderOpen`, `focusedProjectIndex`)
- Modify: `js/controller.js:75-138` (replace `renderProjects`, `bindStackNavigation`, `updateStackView`, `navigateStack`)
- Modify: `js/controller.js:307-368` (extend `bindKeyboard` for folder context)

**Interfaces:**
- Consumes: `View.renderFolder`, `View.renderFannedProjects`, `View.renderFocusedDetail`, `View.setFocusedProject`, `View.closeFolder`, `Model.getArchivoProjects`, `View.playSelect()`
- Produces: `Controller.openFolder()`, `Controller.closeFolder()`, `Controller.selectProject(index)`, `Controller.navigatePeek(dir)`, keyboard handlers for folder context

- [ ] **Step 1: Write failing test** — Create `tests/controller-folder.test.js`:
  - `openFolder()` sets `folderOpen=true`, calls `View.renderFolder` + `View.renderFannedProjects`, plays sound
  - `closeFolder()` sets `folderOpen=false`, calls `View.closeFolder()`, plays sound
  - `selectProject(i)` sets `focusedProjectIndex=i`, calls `View.renderFocusedDetail`, plays sound
  - `navigatePeek(+1/-1)` cycles 1→6→1, updates focused detail
  - Keyboard: Enter/Space on peek → select; ArrowUp/Down → navigatePeek; Esc → closeFolder or goHome
  - Guard: `transitioning` blocks rapid calls

- [ ] **Step 2: Run test** — FAIL

- [ ] **Step 3: Implement in `js/controller.js`**
  - Add `folderOpen: false`, `focusedProjectIndex: 1` to controller state
  - `renderProjects()` → now calls `openFolder()` (entry point from nav)
  - `openFolder()`: `transitioning=true`, `View.wipe` to show folder, `View.renderFolder(projects)`, `View.renderFannedProjects(projects)`, `folderOpen=true`, `focusedProjectIndex=1`, `View.renderFocusedDetail(project1)`, `transitioning=false`
  - `closeFolder()`: if `focusedProjectIndex` set → `View.closeFolder()`, `folderOpen=false`, `focusedProjectIndex=null`, `goTo("home")` (or just hide folder)
  - `selectProject(index)`: `focusedProjectIndex=index`, `View.setFocusedProject(index)`, `View.renderFocusedDetail(project)`
  - `navigatePeek(dir)`: wrap 1-6, call `selectProject`
  - `bindKeyboard()`: when `folderOpen`:
    - ArrowUp/Down → `navigatePeek(∓1)`
    - Enter/Space → `selectProject(focusedProjectIndex)`
    - Esc → if detail focused → blur back to peeks; else → `closeFolder()`
  - Click handlers on `.project-peek` (delegated on `#folder`) → `selectProject(parseInt(dataset.index))`
  - Sound: `this.play()` on each user action (open, select, navigate, close)

- [ ] **Step 4: Run test** — PASS

- [ ] **Step 5: Commit** — `git add js/controller.js tests/controller-folder.test.js && git commit -m "feat(controller): folder open/close, selection, keyboard, sound"`

---

### Task 5: Integration — Wire Folder into Navigation Flow

**Files:**
- Modify: `js/controller.js:48-64` (`goTo` screen switch)
- Modify: `js/controller.js:293-298` (top nav click)
- Modify: `index.html:95-122` (remove old `.projects-stack` + `.project-detail` HTML, keep `#screen-projects` as folder mount point)

**Interfaces:**
- Consumes: `Controller.openFolder()`, `Controller.closeFolder()`
- Produces: Projects screen shows folder on entry; back/ESC returns home

- [ ] **Step 1: Write failing test** — Check:
  - Clicking "PROYECTOS" in top nav → `goTo("projects")` → `openFolder()`
  - ESC in folder → `closeFolder()` → `goTo("home")`
  - Back button (`.back-hint`) in projects screen → `closeFolder()` → `goTo("home")`
  - Old stack HTML removed from `index.html`

- [ ] **Step 2: Run test** — FAIL

- [ ] **Step 3: Implement**
  - `index.html`: Replace `#screen-projects` inner HTML with empty mount `<div id="folder-mount"></div>` (View appends folder here)
  - `goTo("projects")`: calls `this.openFolder()` instead of `renderProjects()`
  - `goTo("home")` from projects: calls `this.closeFolder()` then wipe
  - `.back-hint` click in projects screen → `closeFolder()` + `goTo("home")`
  - `nextSection` from projects → `closeFolder()` + `goTo("about")`

- [ ] **Step 4: Run test** — PASS

- [ ] **Step 5: Commit** — `git add index.html js/controller.js && git commit -m "feat: integrate folder into navigation flow"`

---

### Task 6: Polish — Accessibility, Edge Cases, Reduced Motion, Cleanup

**Files:**
- Modify: `js/view.js` (ARIA attributes on folder/peeks/detail)
- Modify: `js/controller.js` (focus management)
- Modify: `css/style.css` (focus-visible styles for peeks, detail buttons)

**Interfaces:**
- Consumes: All prior tasks
- Produces: Full a11y compliance, no console errors, clean reduced-motion

- [ ] **Step 1: Write failing test** — Check:
  - `#folder` has `role="region" aria-label="Proyectos - ARCHIVO 027"`
  - `.project-peek` has `role="button" tabindex="0" aria-label="{project name}" aria-selected`
  - `#focused-detail` has `role="region" aria-label="Detalle de {project name}"`
  - Focus trap: Tab cycles within folder when open; Esc exits
  - `prefers-reduced-motion` → all transitions <5ms
  - No duplicate IDs, no console warnings

- [ ] **Step 2: Run test** — FAIL

- [ ] **Step 3: Implement**
  - Add ARIA roles/labels in View render functions
  - Controller: on `openFolder()`, focus first peek; on `selectProject()`, focus detail close button; on `closeFolder()`, focus top nav "PROYECTOS"
  - CSS: `.project-peek:focus-visible` → outline `--focus`, offset 2px
  - Reduced motion: verify all new transitions covered

- [ ] **Step 4: Run test** — PASS

- [ ] **Step 5: Commit** — `git add js/view.js js/controller.js css/style.css && git commit -m "feat: folder a11y, focus management, reduced motion polish"`

---

## Execution Recommendation

**Plan complete and saved to `docs/superpowers/plans/2026-12-07-folder-project-interaction.md`.**

**Recommended approach: Native (single-session implementation).**

Reason: Only 6 tightly-coupled tasks with clear sequential dependencies (View → CSS → CSS-responsive → Controller → Integration → Polish). The interfaces are fully specified in this plan. A fresh subagent per task would add context-switching overhead without independent review value — the final polish task (Task 6) serves as the whole-feature review gate.

**Please review the plan. Does it capture what you want?**