# Cardan Shaft Data Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add 17 sourced Cardan product-family records across UJ Tech, MAUD, MAINA and Green Gear.

**Architecture:** Preserve the research inventory in `_incoming`, then promote one record per named product family into the existing `cardan-shaft` catalog. Keep every record `needs-review`, preserve source authority, and avoid manufacturing model/size records from catalogue tables.

**Tech Stack:** JSON, Node.js `node:test`, existing database validator.

**Spec:** `docs/superpowers/specs/2026-11-19-cardan-shaft-data-design.md`

## Global Constraints

- Do not edit runtime files, `app/`, generated files or `Material-Finder.html`.
- Do not infer technical values absent from the cited source.
- Use only registered brand/category IDs and mark all new records `needs-review`.
- Do not promote gear spindles, gear couplings or diaphragm couplings as Cardan shafts.
- Preserve all unrelated uncommitted locking-assembly and cable-drag-chain files.

## Review Focus

- Product boundary: KIDUCO's broad `cardan` tag does not pull non-Cardan couplings/spindles into this category.
- Family identity: UJ Tech UB/UP/UD/UC/UE/UH/UK/UT/UL remain nine distinct families.
- Unit fidelity: kN·m, mm and degrees remain in the units and ranges stated by each manufacturer.
- Source authority: UJ Tech distributor facts and manufacturer-origin facts remain distinguishable.
- Granularity: catalogue sizes are specifications of a family, not standalone products without explicit product identity.

---

### Task 1: Define the Cardan data contract with failing tests

**Files:**
- Create: `tools/tests/cardan-shaft-data.test.js`
- Modify: `tools/tests/database-foundation.test.js`

**Interfaces:**
- Consumes: existing database JSON conventions and validator.
- Produces: assertions for four brands, 17 records, family identity, source integrity and representative technical values.

- [ ] **Step 1: Write the failing Cardan data test**

Assert four new brands, 17 unique IDs, category/brand/status integrity, exact UJ Tech models, the MAUD ranges, the four MAINA families, Green Gear steel application and source authority.

- [ ] **Step 2: Update foundation expectations**

Change the checked-in database total from 880 to 897 products and approved brand count from 31 to 35, including the four new IDs.

- [ ] **Step 3: Run targeted tests and confirm RED**

Run: `node --test tools/tests/cardan-shaft-data.test.js tools/tests/database-foundation.test.js`

Expected: FAIL because the brands and 17 products do not exist.

### Task 2: Add research inventory and Cardan catalog records

**Files:**
- Create: `database/_incoming/cardan-shaft/cardan-research.json`
- Modify: `database/_system/brands.json`
- Modify: `database/catalogs/industrial/cardan-shaft/category.json`
- Modify: `database/catalogs/industrial/cardan-shaft/products.json`

**Interfaces:**
- Consumes: source inventory and contract from Task 1.
- Produces: four registered brands, traceable research, 17 schema-valid catalog records and partial category metadata.

- [ ] **Step 1: Add four manufacturers to the registry**

Add `uj-tech`, `maud`, `maina` and `green-gear` with their verified labels and `known` status.

- [ ] **Step 2: Add the incoming research inventory**

Record source URLs, access date, promotion decision, exclusions and the 17 chosen product families.

- [ ] **Step 3: Promote nine UJ Tech families**

Use exact model codes and family types; cite KIDUCO plus the public brochure context without inventing per-size specifications.

- [ ] **Step 4: Promote three MAUD families**

Use official product names and only technical ranges stated on each official page.

- [ ] **Step 5: Promote four MAINA families and one Green Gear family**

Keep family-level dimensional ranges and manufacturer-stated steel applications; do not split catalogue sizes.

- [ ] **Step 6: Mark category metadata partial**

Set `migrationStatus` to `partial`; leave the category registry unchanged.

- [ ] **Step 7: Run targeted tests and confirm GREEN**

Run: `node --test tools/tests/cardan-shaft-data.test.js tools/tests/database-foundation.test.js`

Expected: PASS.

### Task 3: Verify and hand off the database batch

**Files:**
- Modify: `docs/coordination/BANG-PHAN-VIEC.md`

**Interfaces:**
- Consumes: completed Cardan database batch.
- Produces: verified commits and coordination handoff.

- [ ] **Step 1: Run mandatory validator**

Run: `node tools/validators/validate-database.js`

Expected: exit 0 with 897 products.

- [ ] **Step 2: Run mandatory foundation test**

Run: `node --test tools/tests/database-foundation.test.js`

Expected: PASS.

- [ ] **Step 3: Run all database tests**

Run: `node --test tools/tests/*.test.js`

Expected: all tests PASS.

- [ ] **Step 4: Update coordination and commit only Cardan files**

Mark the task `xong`, add a handoff entry with record count, source limitations and verification evidence, and stage only explicit Cardan/database/document paths.
