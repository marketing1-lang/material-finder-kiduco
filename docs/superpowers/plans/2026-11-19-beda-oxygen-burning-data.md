# BEDA Oxygen Burning Data Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add 21 sourced BEDA oxygen-burning-lance product records to the steel database.

**Architecture:** Keep the official BEDA product-list inventory in `_incoming`, then promote one line/model record per official product page into the existing `oxygen-burning-equipment` catalog. Extend only the brand registry and category metadata needed for these records.

**Tech Stack:** JSON, Node.js `node:test`, existing database validator.

**Spec:** `docs/superpowers/specs/2026-11-19-beda-oxygen-burning-data-design.md`

## Global Constraints

- Do not edit runtime files, `app/`, generated files or `Material-Finder.html`.
- Do not infer technical values absent from BEDA's official pages.
- Every catalog record uses `status: "needs-review"` and at least one `beda.com` source.
- Preserve the four unrelated uncommitted locking-assembly files.

## Review Focus

- Product-list completeness: all and only the 21 official oxygen-burning entries are present.
- Model identity: similar supply-line valves remain separate records with their exact models.
- Unit fidelity: bar, millimetres, metres and Nm³/h are not converted or conflated.
- Source fidelity: no distributor or search-result URL becomes a catalog source.
- Category isolation: injection-lance, EAF and argon equipment do not enter this batch.

---

### Task 1: Define the BEDA catalog contract with failing tests

**Files:**
- Create: `tools/tests/beda-oxygen-burning-data.test.js`
- Modify: `tools/tests/database-foundation.test.js`

**Interfaces:**
- Consumes: existing JSON catalog conventions and database validator.
- Produces: assertions for 21 records, source/status/category integrity and representative technical values.

- [ ] **Step 1: Write the failing BEDA data test**

Assert the `beda` brand exists, the category contains 21 unique records, all records use `brandId: "beda"`, `categoryId: "oxygen-burning-equipment"`, `status: "needs-review"`, and every source URL has hostname `beda.com`. Assert representative values for B, RB, LM and DMX.

- [ ] **Step 2: Update the expected database total**

Change the foundation validator expectation from 751 to 772 products.

- [ ] **Step 3: Run the tests and confirm RED**

Run: `node --test tools/tests/beda-oxygen-burning-data.test.js tools/tests/database-foundation.test.js`

Expected: FAIL because brand `beda` and the 21 products do not exist.

### Task 2: Add source inventory and catalog records

**Files:**
- Create: `database/_incoming/oxygen-burning-equipment/beda-research.json`
- Modify: `database/_system/brands.json`
- Modify: `database/catalogs/steel/oxygen-burning-equipment/category.json`
- Modify: `database/catalogs/steel/oxygen-burning-equipment/products.json`

**Interfaces:**
- Consumes: the 21 official BEDA product-detail URLs and fields fixed by Task 1.
- Produces: registry brand `beda`, traceable incoming inventory, and 21 schema-valid catalog records.

- [ ] **Step 1: Add `beda` to the brand registry**

Use ID `beda`, label `BEDA Oxygentechnik`, status `known`.

- [ ] **Step 2: Add the incoming research inventory**

Record the official product-list URL, steel-industry context URL, 21 discovered models/pages, access date and promotion decision.

- [ ] **Step 3: Promote 21 line/model records**

Use stable IDs prefixed `beda-`, exact manufacturer models and only source-stated specifications. Keep all records `needs-review` and document line/model granularity.

- [ ] **Step 4: Mark category metadata partial**

Set `migrationStatus` in the category metadata file to `partial`; leave the registry category unchanged, following the existing database convention.

- [ ] **Step 5: Run targeted tests and confirm GREEN**

Run: `node --test tools/tests/beda-oxygen-burning-data.test.js tools/tests/database-foundation.test.js`

Expected: PASS.

### Task 3: Verify and hand off the database batch

**Files:**
- Modify: `docs/coordination/BANG-PHAN-VIEC.md`

**Interfaces:**
- Consumes: the completed database batch.
- Produces: verified commit and coordination handoff.

- [ ] **Step 1: Run mandatory database verification**

Run: `node tools/validators/validate-database.js`

Expected: exit 0 with 772 products.

- [ ] **Step 2: Run the mandatory foundation test**

Run: `node --test tools/tests/database-foundation.test.js`

Expected: PASS.

- [ ] **Step 3: Run the full database test directory**

Run: `node --test tools/tests/*.test.js`

Expected: all tests PASS; if unrelated uncommitted locking work affects non-database UI tests, do not include or modify those files.

- [ ] **Step 4: Update coordination and commit only BEDA files**

Mark the task `xong`, add a handoff entry with record count, scope exclusions and verification evidence, then stage explicit BEDA/database/document paths only.

