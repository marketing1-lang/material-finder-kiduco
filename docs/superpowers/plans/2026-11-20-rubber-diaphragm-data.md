# INEM and Garlock Rubber Diaphragm Research Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a complete, source-traceable `_incoming` research dataset for INEM and Garlock pump/technical diaphragms without promoting records into the catalog or app.

**Architecture:** Archive official PDFs under the existing ignored source tree, then maintain one UTF-8 JSON research ledger that separates commercial relationships, manufacturer-wide capabilities, product families, shared catalogue tables, compatibility evidence, images, omissions and conflicts. INEM is modeled by manufacturer-named geometry/family; Garlock is modeled by the five KIDUCO-listed product lines. Pump manufacturers remain compatibility values, never product brands.

**Tech Stack:** JSON, Node.js assertions, Python `pypdf`/PyMuPDF for PDF extraction and rendering, project database validator and Node test runner.

**Spec:** `docs/superpowers/specs/2026-11-20-rubber-diaphragm-data-design.md`

## Global Constraints

- Only modify the plan/spec coordination files, `database/sources/inem/`, `database/sources/garlock/` and `database/_incoming/rubber-diaphragm/inem-garlock-research.json`.
- Do not modify brand/category registries, `database/catalogs/`, `app/`, generated runtime files or `Material-Finder.html`.
- KIDUCO proves the commercial relationship; manufacturer PDFs/pages are the technical authority.
- Preserve literal catalogue strings, units and column labels. Do not convert compatible pump manufacturers into product brands.
- Keep material-sheet limits separate from formed-diaphragm operating limits and attach every de-rating/test-condition note.
- Every product family must be `needs-review`, have manufacturer sources, size-table status, image status/candidates and explicit omissions.
- Keep PDFs and rendered pages out of Git. Remove `tmp/pdfs/rubber-diaphragm/` before final verification.

## Review Focus

- **Manufacturer relationship:** assertions must prove only INEM and Garlock appear as researched manufacturers; pump makers occur only in compatibility fields.
- **Material versus finished part:** assertions must require `dataScope`/notes for every temperature, pressure or mechanical limit.
- **Catalogue completeness:** assertions must require a table object or an explicit no-table reason for every family and source page coverage for shared tables.
- **Custom versus standard products:** assertions must keep INEM customer-specific capabilities at manufacturer/catalogue level unless the source names a specific family.
- **Source fidelity:** assertions must require official technical sources, page numbers for PDF-derived values, image inventory and omission lists.

---

### Task 1: Archive official sources and create the research ledger

**Files:**
- Create: `database/sources/inem/inem-diaphragm-catalogue-en.pdf` (ignored)
- Create: `database/sources/inem/inem-company-catalogue-en.pdf` (ignored)
- Create: `database/sources/garlock/garlock-diaphragms-21202-en-eu.pdf` (ignored)
- Create: `database/sources/garlock/garlock-one-up-pump-diaphragm.pdf` (ignored)
- Create: `database/sources/garlock/garlock-gylon-3522-spec-2020.pdf` (ignored)
- Create: `database/_incoming/rubber-diaphragm/inem-garlock-research.json`

**Interfaces:**
- Consumes: approved design and official URLs listed below.
- Produces: stable source IDs, SHA-256 hashes, page counts and empty research sections used by Tasks 2-4.

- [x] **Step 1: Download the official/manufacturer-issued PDFs**

Use these source URLs, following redirects without changing the saved stable filenames:

- INEM diaphragm catalogue: `https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf`
- INEM company catalogue: `https://prokcssmedia.blob.core.windows.net/sys-master-images/h34/hce/9569553448990/INEM%20Catalogue%28English%29.pdf`
- Garlock diaphragms catalogue: `https://legacy.garlock.com/sites/default/files/documents/en/Garlock_Catalog_Diaphragms_21202_EN-EU_LR.pdf`
- Garlock ONE-UP: `https://legacy.garlock.com/sites/default/files/documents/en/Garlock%20One-Up%20Pump%20Diaphragm.pdf`
- Garlock GYLON 3522 specification: `https://legacy.garlock.com/sites/default/files/documents/en/Garlock%20GYLON%C2%AE%20Style%203522%20Spec%20Sheet%20-%20April%202020.pdf`

- [x] **Step 2: Inventory and visually review every PDF page**

Use `pypdf` to record page counts, revisions and SHA-256. Render all pages with PyMuPDF into `tmp/pdfs/rubber-diaphragm/<brand>/`; inspect pages containing tables, drawings, footnotes and product photographs. Record whether each document is text, scan or mixed.

- [x] **Step 3: Create the research ledger skeleton**

Create UTF-8 JSON with `schemaVersion`, dates, `scope`, `registryRecommendations`, `commercialRelationships`, `officialSources`, `archivedCatalogues`, `manufacturerCapabilities`, `sharedCatalogueTables`, `productFamilies`, `compatibilityEvidence`, `sourceConflicts`, `commercialContext` and `excluded`.

Commercial evidence must include:

- KIDUCO–INEM representative page.
- KIDUCO–Garlock representative page.
- KIDUCO rubber diaphragm category and relevant five product pages/category listings.

- [x] **Step 4: Verify the source ledger**

Run a Node assertion that parses the JSON and confirms five archived PDF entries, unique source IDs, positive page counts and 64-character SHA-256 values. Manufacturer/KIDUCO webpages must use their own domains; the two INEM brochures may retain their exact Korean exhibition archive host, with `dataAuthority: "manufacturer-issued brochure"` and the INEM identity/contact details recorded from the document.

Expected: exit 0 with a short source-count summary.

- [x] **Step 5: Commit the source inventory**

```powershell
git add -- database/_incoming/rubber-diaphragm/inem-garlock-research.json
git commit -m "[codex] Lưu nguồn nghiên cứu màng bơm INEM Garlock"
```

### Task 2: Extract all INEM diaphragm families and selection facts

**Files:**
- Modify: `database/_incoming/rubber-diaphragm/inem-garlock-research.json`

**Interfaces:**
- Consumes: `archivedCatalogues` source IDs and rendered INEM pages from Task 1.
- Produces: INEM manufacturer capabilities, named geometry/family entries, catalogue tables, images and omissions.

- [x] **Step 1: Map the complete INEM catalogue structure**

List every manufacturer-named diaphragm family/geometry and its exact source pages. Do not create a family from an unlabeled illustration. Keep general customization, material-development and certification claims at manufacturer/catalogue level.

- [x] **Step 2: Extract INEM technical content**

For each named family, capture only published values for geometry, mounting method, application, material, fabric reinforcement, standard/custom size, thickness/precision, pressure/frequency, temperature, fluid and life-cycle information. Store literal tables in `sharedCatalogueTables` or `catalogue_size_table`; add normalized ranges only where source semantics are unambiguous.

- [x] **Step 3: Record INEM images and omissions**

For every family add image candidates with PDF/page or official image URL and containing page. Add explicit omissions for unlabeled drawings, absent dimensions, customer-specific values and any table row that cannot be mapped safely.

- [x] **Step 4: Verify INEM scope and fidelity**

Run Node assertions that:

- all INEM families use `manufacturer: "INEM"` and `status: "needs-review"`;
- every family has sources, image status/candidates, omissions and table/table-note status;
- manufacturer-wide facts are not duplicated as family-specific limits without a family source;
- no ARO/Wilden/DEPA/Yamada-style pump manufacturer appears as a researched manufacturer.

Expected: exit 0 and print the INEM family count and catalogue-page coverage.

- [x] **Step 5: Commit INEM extraction**

```powershell
git add -- database/_incoming/rubber-diaphragm/inem-garlock-research.json
git commit -m "[codex] Bóc tách catalogue màng kỹ thuật INEM"
```

### Task 3: Extract Garlock diaphragm lines and pump compatibility

**Files:**
- Modify: `database/_incoming/rubber-diaphragm/inem-garlock-research.json`

**Interfaces:**
- Consumes: Garlock PDF source IDs, KIDUCO commercial pages and current official Garlock product pages.
- Produces: five Garlock product-family entries plus one canonical compatibility dataset referenced by ONE-UP lines.

- [x] **Step 1: Extract Style 7992, Style 8798 and GYLON Style 3522**

Capture construction, rubber/PTFE type, reinforcement, durometer, thickness and supply forms, temperature/pressure/mechanical properties, applications, media, certifications and manufacturer warnings. Distinguish sheet-material properties from formed diaphragm performance using `dataScope` and notes.

- [x] **Step 2: Extract ONE-UP and GYLON ONE-UP**

Capture wetted-face construction, backing variants, rib/one-piece construction, temperature range per backing, pH/media claims, flex-life and impact test values with exact test methods/conditions, sanitary restrictions and application scope.

- [x] **Step 3: Extract every published compatibility row**

Read all continuation pages of the ONE-UP compatibility table. Preserve manufacturer, pump model/size, Garlock ordering code/part number and backing/configuration columns exactly as printed. Store the table once under `compatibilityEvidence`; product families reference its ID. Do not promote pump manufacturers to `manufacturer` or registry recommendations.

- [x] **Step 4: Record Garlock images, conflicts and omissions**

Add an image candidate for each of five lines or a documented missing reason. Compare current Garlock pages, archived PDFs and KIDUCO values; preserve discrepancies such as product-level maximums versus warnings that actuated-diaphragm limits depend on geometry, displacement, speed and de-rating.

- [x] **Step 5: Verify Garlock completeness**

Run Node assertions that:

- exactly the approved five Garlock line names are present;
- every line has technical manufacturer sources and commercial KIDUCO evidence is not used as sole technical authority;
- compatibility rows use a shared table and every row has the original source page;
- temperature/pressure/flex/impact values retain `dataScope`, test method and warning fields when applicable;
- no compatible pump manufacturer appears in `registryRecommendations`.

Expected: exit 0 and print Garlock line count, compatibility row count and covered source pages.

- [x] **Step 6: Commit Garlock extraction**

```powershell
git add -- database/_incoming/rubber-diaphragm/inem-garlock-research.json
git commit -m "[codex] Bóc tách dữ liệu màng bơm Garlock"
```

### Task 4: Audit, verify and hand off the research batch

**Files:**
- Modify: `database/_incoming/rubber-diaphragm/inem-garlock-research.json`
- Modify: `docs/coordination/BANG-PHAN-VIEC.md`
- Modify: `docs/coordination/NHAT-KY-CODEX.md`
- Modify: `docs/superpowers/plans/2026-11-20-rubber-diaphragm-data.md`

**Interfaces:**
- Consumes: completed INEM and Garlock research sections.
- Produces: reviewed research batch and explicit Claude handoff.

- [x] **Step 1: Run the final structural audit**

Parse the research ledger and assert unique family IDs, only INEM/Garlock manufacturers, sources for every family, table-or-reason status, image-or-reason status, omissions arrays, original-page references and no registry/catalog/app changes in the task commits.

- [x] **Step 2: Run mandatory repository checks**

```powershell
node tools/validators/validate-database.js
node --test tools/tests/database-foundation.test.js
node --test tools/tests/*.test.js
```

Expected: all commands exit 0. Record current product/brand totals rather than pre-writing expected totals because other AI work may land concurrently.

- [x] **Step 3: Request one independent read-only review**

Use `superpowers:requesting-code-review`. Review the complete task range for source fidelity, missing table rows, material-versus-finished-part scoping, compatibility-brand leakage, image validity and explicit omissions. Fix all Critical/Important findings, then rerun Step 1 and Step 2.

- [x] **Step 4: Clean temporary files and update coordination**

Delete only the verified `tmp/pdfs/rubber-diaphragm/` render directory. Mark the board row `xong`; add a top Codex journal entry with source/page counts, family/compatibility-row counts, conflicts, omissions, commands/results and the request for Claude to register INEM and promote reviewed records.

- [x] **Step 5: Mark the plan complete and commit handoff**

```powershell
git add -- database/_incoming/rubber-diaphragm/inem-garlock-research.json docs/coordination/BANG-PHAN-VIEC.md docs/coordination/NHAT-KY-CODEX.md docs/superpowers/plans/2026-11-20-rubber-diaphragm-data.md
git commit -m "[codex] Bàn giao nghiên cứu màng bơm INEM Garlock"
```

- [ ] **Step 6: Apply verification-before-completion**

Run fresh validator, database foundation and full test commands after the final commit. Confirm the only remaining dirty files are pre-existing work owned by another task before reporting completion.
