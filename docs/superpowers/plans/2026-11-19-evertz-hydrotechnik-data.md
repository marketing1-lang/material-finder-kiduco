# Evertz Hydrotechnik Data Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add 27 sourced Evertz Hydrotechnik product-family and part-number records to the steel hydraulics/metallurgy database.

**Architecture:** Preserve a two-layer research inventory in `_incoming`, then promote 17 official Evertz technologies/systems and 10 KIDUCO-listed part numbers into the existing `steel-hydraulics-metallurgy` catalog. Mark every record `needs-review` and keep source authority explicit per layer.

**Tech Stack:** JSON, Node.js `node:test`, existing database validator.

**Spec:** `docs/superpowers/specs/2026-11-19-evertz-hydrotechnik-data-design.md`

## Global Constraints

- Do not edit runtime files, `app/`, generated files or `Material-Finder.html`.
- Do not infer technical values absent from the cited source.
- Use brand ID `evertz-hydrotechnik`; every catalog record remains `needs-review`.
- Part-number specifications from KIDUCO must not be presented as official Evertz datasheet values.
- Preserve all unrelated uncommitted locking-assembly files.

## Review Focus

- Company identity: Evertz Hydrotechnik records do not absorb unrelated Evertz Group product lines.
- Layer separation: official product-family records and KIDUCO part-number records remain distinguishable.
- Variant identity: similar HE nozzle-head part numbers remain separate with their exact angles.
- Unit fidelity: DN, PN, bar, L/min, hertz and watts are not converted or conflated.
- Source fidelity: every exact part-number value is traceable to KIDUCO and every official family is traceable to `evertz-hydro.com`.

---

### Task 1: Define the Evertz catalog contract with failing tests

**Files:**
- Create: `tools/tests/evertz-hydrotechnik-data.test.js`
- Modify: `tools/tests/database-foundation.test.js`

**Interfaces:**
- Consumes: existing database JSON conventions and validator.
- Produces: assertions for registry identity, 27 records, source-layer integrity and representative technical values.

- [ ] **Step 1: Write the failing Evertz data test**

Assert the new brand, 17 official model names, 10 part numbers, 27 unique IDs, category/brand/status integrity, source authority and representative fields.

- [ ] **Step 2: Update foundation expectations**

Change the checked-in database total from 772 to 799 products and the approved brand count from 28 to 29, including `evertz-hydrotechnik`.

- [ ] **Step 3: Run targeted tests and confirm RED**

Run: `node --test tools/tests/evertz-hydrotechnik-data.test.js tools/tests/database-foundation.test.js`

Expected: FAIL because the brand and 27 products do not exist.

### Task 2: Add research inventory and catalog records

**Files:**
- Create: `database/_incoming/steel-hydraulics-metallurgy/evertz-hydrotechnik-research.json`
- Modify: `database/_system/brands.json`
- Modify: `database/catalogs/steel/steel-hydraulics-metallurgy/category.json`
- Modify: `database/catalogs/steel/steel-hydraulics-metallurgy/products.json`

**Interfaces:**
- Consumes: the source inventory and contract fixed by Task 1.
- Produces: registry brand, traceable incoming research, 27 schema-valid catalog records and partial category metadata.

- [ ] **Step 1: Add the manufacturer to the registry**

Add `{ "id": "evertz-hydrotechnik", "label": "Evertz Hydrotechnik", "status": "known" }`.

- [ ] **Step 2: Add the incoming research inventory**

Record official URLs, KIDUCO URLs, access date, promotion decision, 17 official entries and 10 part-number entries.

- [ ] **Step 3: Promote the 17 official records**

Use stable IDs prefixed `evertz-hydrotechnik-`, exact manufacturer names and only officially stated specifications.

- [ ] **Step 4: Promote the 10 KIDUCO part-number records**

Keep exact part numbers and KIDUCO-stated values, attach official context where applicable, and add explicit verification notes.

- [ ] **Step 5: Mark category metadata partial**

Set `migrationStatus` to `partial`; leave the category registry unchanged.

- [ ] **Step 6: Run targeted tests and confirm GREEN**

Run: `node --test tools/tests/evertz-hydrotechnik-data.test.js tools/tests/database-foundation.test.js`

Expected: PASS.

### Task 3: Verify and hand off the database batch

**Files:**
- Modify: `docs/coordination/BANG-PHAN-VIEC.md`

**Interfaces:**
- Consumes: the completed Evertz database batch.
- Produces: verified commits and coordination handoff.

- [ ] **Step 1: Run mandatory database verification**

Run: `node tools/validators/validate-database.js`

Expected: exit 0 with 799 products.

- [ ] **Step 2: Run the mandatory foundation test**

Run: `node --test tools/tests/database-foundation.test.js`

Expected: PASS.

- [ ] **Step 3: Run all test files under `tools/tests`**

Run: `node --test tools/tests/*.test.js`

Expected: all tests PASS.

- [ ] **Step 4: Update coordination and commit only Evertz files**

Mark the task `xong`, add a handoff entry with record count, source limitations and verification evidence, and stage only explicit Evertz/database/document paths.

