# VUHŽ Steel Equipment Data Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add 10 sourced VUHŽ steel-equipment product-family records to the database.

**Architecture:** Preserve research and source conflicts in `_incoming`, then promote one reviewable record per named VUHŽ family/system into the existing `steel-equipment` catalog. Keep technical values source-scoped and do not create per-size products.

**Tech Stack:** JSON, Node.js `node:test`, existing database validator.

**Spec:** `docs/superpowers/specs/2026-11-19-vuhz-steel-equipment-data-design.md`

## Global Constraints

- Do not edit runtime files, `app/`, generated files or `Material-Finder.html`.
- Do not infer technical values absent from a cited VUHŽ source.
- Use brand ID `vuhz`; every new record remains `needs-review`.
- Preserve conflicting current-web and 11/2023 brochure values instead of selecting one silently.
- Preserve unrelated dirty locking-assembly files.

## Review Focus

- Company scope: VUHŽ steel-equipment records do not absorb coating, laboratory or automotive-only services.
- Product boundary: named systems remain families, while sizes/material grades stay specifications.
- Conflict fidelity: wire-feeder strand counts and rolled-section maximum piece mass retain both source values.
- Unit fidelity: millimetres, kilograms, seconds, milliamperes and tonnes are not converted or conflated.
- Source authority: technical claims use `vuhz.cz`; KIDUCO only supports Vietnam-representative context.

---

### Task 1: Define the VUHŽ data contract with failing tests

**Files:**
- Create: `tools/tests/vuhz-steel-equipment-data.test.js`
- Modify: `tools/tests/database-foundation.test.js`

**Interfaces:**
- Consumes: existing registry/catalog conventions.
- Produces: assertions for brand identity, 10 records, source authority, conflicts and representative technical fields.

- [ ] **Step 1: Write the failing VUHŽ data test**

Assert the exact ten models, unique IDs, category/brand/status, official sources, incoming inventory and representative values.

- [ ] **Step 2: Update foundation expectations**

Change totals from 897 to 907 products and from 35 to 36 brands, including `vuhz`.

- [ ] **Step 3: Run targeted tests and confirm RED**

Run: `node --test tools/tests/vuhz-steel-equipment-data.test.js tools/tests/database-foundation.test.js`

Expected: FAIL because the brand and ten products do not exist.

### Task 2: Add VUHŽ research and catalog records

**Files:**
- Create: `database/_incoming/steel-equipment/vuhz-research.json`
- Modify: `database/_system/brands.json`
- Modify: `database/catalogs/steel/steel-equipment/category.json`
- Modify: `database/catalogs/steel/steel-equipment/products.json`

**Interfaces:**
- Consumes: Task 1 contract and official VUHŽ sources.
- Produces: one brand, traceable incoming research, ten schema-valid products and partial category metadata.

- [ ] **Step 1: Register VUHŽ and add incoming research**

Record source URLs, access date, ten promoted families, excluded divisions and the two source conflicts.

- [ ] **Step 2: Add continuous-casting and secondary-metallurgy systems**

Promote Mold Level Measuring System, Stopper Rod Drive, Wire Feeders, MAWIS, Purging Plug Testing and Gas Regulation records.

- [ ] **Step 3: Add rolling and centrifugal-casting families**

Promote Roller Conveyors, Cooling Beds, Special Rolled Sections and Reduction/Sizing Rolls at family level.

- [ ] **Step 4: Mark category partial and confirm GREEN**

Run: `node --test tools/tests/vuhz-steel-equipment-data.test.js tools/tests/database-foundation.test.js`

Expected: PASS.

### Task 3: Verify and hand off

**Files:**
- Modify: `docs/coordination/BANG-PHAN-VIEC.md`

**Interfaces:**
- Consumes: completed VUHŽ database batch.
- Produces: verified commits and handoff notes.

- [ ] **Step 1: Run mandatory verification**

Run `node tools/validators/validate-database.js`, `node --test tools/tests/database-foundation.test.js`, then `node --test tools/tests/*.test.js`.

Expected: validator reports 907 products/36 brands and all tests pass.

- [ ] **Step 2: Update coordination and commit only VUHŽ files**

Mark the task `xong`, document source conflicts and verification evidence, and keep unrelated work out of the commit.
