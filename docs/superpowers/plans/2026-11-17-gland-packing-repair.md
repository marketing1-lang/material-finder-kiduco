# Gland Packing Repair Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Repair the gland-packing catalogue UI, filtering safety, provenance, and standalone build.

**Architecture:** Store reviewed catalogue rows in the database and generate the runtime data module. Keep selection logic as exported pure helpers so real behavior can be tested without browser mocks, and style the feature with dedicated `gland-*` selectors.

**Tech Stack:** JavaScript, Node.js tests, JSON database, CSS, standalone HTML build.

**Spec:** `docs/superpowers/specs/2026-11-17-gland-packing-repair-design.md`

## Global Constraints

- Keep one root HTML file only.
- Never invent an unsupported technical value or stock state.
- Edit database source, not generated runtime data by hand.
- Use equipment-specific limits for pressure and speed.

## Review Focus

- Pump pressure must never fall back to valve/static pressure.
- Unknown values must not pass numeric filters.
- Cards must form a real grid on desktop and a single column on mobile.
- The mobile filter panel must be collapsible and must not cause horizontal overflow.
- Inline standalone data, finder code and CSS must match modular sources.

---

### Task 1: Correct data source and generator

**Files:**
- Modify: `database/catalogs/sealing/gland-packing/products.json`
- Modify: `database/catalogs/sealing/gland-packing/category.json`
- Create: `tools/build-gland-packing-data.js`
- Test: `tools/test-gland-packing.js`

**Interfaces:**
- Produces: `window.GLAND_PACKING_DATA` with nullable limits, `status`, per-product sources, and equipment-specific pressure/speed.

- [ ] Write official-value and unknown-stock assertions and observe failure.
- [ ] Populate database records with reviewed values and `needs-review` where required.
- [ ] Add generator and build `app/gland-packing-data.js`.
- [ ] Run validator and data tests to green.

### Task 2: Safe filtering and dedicated markup

**Files:**
- Modify: `app/gland-packing-finder.js`
- Test: `tools/test-gland-packing.js`

**Interfaces:**
- Produces: `GlandPackingFinder.matchesProduct(product, criteria)` and dedicated `gland-*` markup.

- [ ] Add tests for pump/static separation and unknown numeric limits; observe failure.
- [ ] Implement equipment-aware matching and null-safe labels.
- [ ] Replace missing `nozzle-*` presentation classes with `gland-*` markup.
- [ ] Run finder tests to green.

### Task 3: Responsive presentation

**Files:**
- Modify: `app/styles.css`
- Test: `tools/test-gland-packing-ui.js`

**Interfaces:**
- Consumes: dedicated `gland-*` markup from Task 2.
- Produces: desktop grid, card styling and collapsible mobile filter behavior.

- [ ] Add a browser integration test for computed desktop/mobile layout; observe failure.
- [ ] Add dedicated styles and mobile behavior.
- [ ] Run browser integration test to green.

### Task 4: Standalone build and full verification

**Files:**
- Modify: `Material-Finder.html` through build scripts only.

- [ ] Rebuild generated runtime data.
- [ ] Rebuild the single HTML from modular sources.
- [ ] Verify inline source parity and one-HTML rule.
- [ ] Run database validation, all gland tests, foundation tests and browser smoke tests.

