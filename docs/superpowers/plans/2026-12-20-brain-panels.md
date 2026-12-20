# Brain panels Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pointing at a region of the home page's brain lights that region and opens a panel for one of the pages.
**Architecture:** The brain's shaders take a light level per region. A small id picture of the turned mesh, kept on the CPU, says which region is under the pointer. Panels are HTML rendered at build with figures from the content files; one module (`src/stage/explore.js`) owns opening, waiting and dissolving.
**Tech Stack:** Astro 7, raw WebGL2, vitest, Playwright.
**Spec:** docs/superpowers/specs/2026-12-20-brain-panels-design.md

## Global Constraints
- Grace 1.4 s; a second region must be rested on for 0.24 s before it replaces an open panel.
- No figure typed into a panel. Reduced motion: fade only. Anatomy never altered. No frame-time cost while no panel is open.

## Review Focus
- The brain turns while the pointer is still: the region under it must be read again. - The pointer leaves the window. - A touch opens a panel, then a second touch on the same region. - The WebGL context is lost with a panel open. - The page is scrolled with a panel open.

### Task 1: region light (`src/stage/brain.js`, `tests/unit/lobes.test.js`)
Produces `PAGES_BY_REGION`, `B.light(levels: Float32Array(10), dim: 0..1)`, `B.regionMap(yaw): Uint8Array(SDF_W*SDF_H)`, `regionAt(map, geom, x, y): 0..9`.
- [ ] Tests for `regionAt` (inside, outside, a one-texel gap takes its neighbour). - [ ] Shader: mesh by vertex region, fibres by a half-size screen mask, cord as region 9.
### Task 2: figures (`src/lib/panels.js`, `tests/unit/panels.test.js`)
Produces `timeline(posts)`, `tally(research)`, `progress(start, end, now)`, `referenceCount(htmls)`.
### Task 3: panels (`src/components/Panels.astro`, `src/stage/explore.js`, `src/stage/panel-fx.js`, css)
Produces `createTimer({grace, dwell, open, close})` with `over(id)`, `out()`, `hold()`, `shut()`; tested with fake timers.
### Task 4: phone sheet, menu focus, Escape, reduced motion
### Task 5: e2e `tests/e2e/panels.spec.js`, frame times, new brain reference pictures
