# KJC, Tengzhou Daxuan and Deublin Rotary Joint Research Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a complete, source-traceable `_incoming` research dataset for current KJC, Tengzhou Daxuan and Deublin fluid rotary joints/unions without promoting records into the catalog or app.

**Architecture:** Maintain one index ledger and one focused ledger per manufacturer. Archive manufacturer-issued documents under the ignored source tree, inventory every in-scope catalogue/listing before extraction, preserve literal model/configuration tables, and add normalized selection ranges only as a derived layer with explicit provenance. KIDUCO sources establish commercial context; manufacturer sources are the technical authority.

**Tech Stack:** JSON, PowerShell/web downloads, Node.js assertions, Python `pypdf`/PyMuPDF for PDF extraction and rendering, project database validator and Node test runner.

**Spec:** `docs/superpowers/specs/2026-11-20-rotary-joint-data-design.md`

## Global Constraints

- Only modify this plan, `database/_incoming/rotary-joint/`, `database/sources/kjc/`, `database/sources/tengzhou-daxuan/`, `database/sources/deublin/`, `docs/coordination/BANG-PHAN-VIEC.md` and `docs/coordination/NHAT-KY-CODEX.md`.
- Do not modify brand/category registries, `database/catalogs/`, `app/`, generated runtime files or `Material-Finder.html`.
- KIDUCO establishes commercial context; KJC/Kwang Jin, Tengzhou Daxuan and Deublin sources establish technical values.
- Every product family must use `status: "needs-review"`; unpublished fields remain `null` with a Vietnamese omission reason.
- Preserve literal strings, units, column labels, footnotes, merged-cell meaning and page/section references. Never combine maximum pressure, temperature and speed into an unstated operating point.
- Store notes and research judgments in professional Vietnamese; preserve manufacturer wording in literal data fields.
- Save source archives and rendered pages outside Git. Every successfully archived source needs a positive byte count and SHA-256; every failed archive needs an explicit reason and live URL.
- Keep Daxuan and Tengxuan Technology identities separate. Keep electrical slip rings, quick couplings, expansion joints and hose-only swivel joints out of the product-family dataset.
- Commit only files owned by this task; the existing dirty app/catalog/translation files belong to other work.

## File Structure

- `database/_incoming/rotary-joint/index.json`: batch scope, cross-brand commercial evidence, registry recommendations, source/family coverage matrix, counts and unresolved items; no duplicated technical tables.
- `database/_incoming/rotary-joint/kjc-research.json`: KJC/Kwang Jin document inventory, all current rotary-joint families, literal tables, shared engineering guidance, images, conflicts and exclusions.
- `database/_incoming/rotary-joint/tengzhou-daxuan-research.json`: complete official-store listing inventory, identity evidence, de-duplication map, stable families, generic/custom listings, images and omissions.
- `database/_incoming/rotary-joint/deublin-research.json`: official document inventory, current rotary-union families across General Industry and specialist catalogues, literal tables, warnings and source conflicts.
- `database/sources/<brand>/`: ignored manufacturer-issued PDFs and archived official pages used for verification.

## Review Focus

- **Operating-envelope leakage:** assertions must prove pressure/temperature/speed values retain model, medium, configuration, conditions and non-simultaneous-maximum warnings.
- **False completeness:** assertions must require every inventoried catalogue page/document/listing to resolve to a family, shared guidance, duplicate, generic/custom item, exclusion or explicit omission.
- **Family boundaries and duplicates:** assertions must prevent KJC 3000/3200 ambiguity, Daxuan duplicate listings and Deublin cross-catalogue repeats from creating conflicting duplicate families.
- **Authority and identity:** assertions must reject KIDUCO/third-party technical values where manufacturer data exists and must reject Tengxuan data from the Daxuan ledger.
- **Table fidelity:** assertions and visual review must cover every model/size row, merged cells, footnotes, original units, page references and derived-range provenance.

---

### Task 1: Inventory sources and create the four-ledger skeleton

**Files:**
- Create: `database/_incoming/rotary-joint/index.json`
- Create: `database/_incoming/rotary-joint/kjc-research.json`
- Create: `database/_incoming/rotary-joint/tengzhou-daxuan-research.json`
- Create: `database/_incoming/rotary-joint/deublin-research.json`
- Create: `database/sources/kjc/` archives (ignored)
- Create: `database/sources/tengzhou-daxuan/` archives (ignored)
- Create: `database/sources/deublin/` archives (ignored)

**Interfaces:**
- Consumes: approved design, registries and official/KIDUCO pages.
- Produces: stable source IDs, document/listing inventories and empty family sections used by Tasks 2–5.

- [ ] **Step 1: Reconfirm manufacturer identity and commercial evidence**

Record access date, page title and exact claim for:

- KIDUCO category: `https://www.kiduco.com.vn/khop-noi-xoay`
- KIDUCO KJC category: `https://www.kiduco.com.vn/khop-noi-xoay-rotary-joint-kjc`
- KIDUCO Daxuan representative page: `https://www.kiduco.com.vn/kiduco-kien-dung-dai-dien-thuong-hieu-tengzhou-daxuan-machinery-tai-viet-nam`
- Daxuan manufacturer storefront: `https://rotaryunion.en.made-in-china.com/`
- Deublin official site/download area: `https://www.deublin.com/en`
- KJC manufacturer identity/domain stated in its catalogue: `www.kwangjin.com`

Do not strengthen KIDUCO’s wording: record Daxuan as representative only if the page still states it, and record Deublin/KJC at the commercial level actually shown.

- [ ] **Step 2: Build complete source inventories before extracting values**

For KJC, inventory both known manufacturer-issued catalogue copies and select the newest identifiable revision as primary:

- `https://www.proxymotion.eu/pdf/kjc.pdf` or its live canonical equivalent.
- `https://www.pne.co.th/images/download/KJC_catalogue.pdf` as an older comparison copy.

For Deublin, start with `https://www.deublin.eu/tl_files/pdf/catalog/main_catalog/GI254_GB.pdf`, then enumerate every current official download/catalogue/datasheet containing fluid rotary unions. For Daxuan, enumerate every storefront product whose category/title/description identifies a rotary joint, rotary union or fluid rotary swivel. Record inaccessible items rather than silently dropping them.

- [ ] **Step 3: Archive and fingerprint available sources**

Save stable filenames under each brand source directory. For every PDF or archived official page record `sourceId`, original URL, final URL, title, publisher, revision/date if printed, page count/type, archive path, byte count, SHA-256, retrieval date and authority classification. Render every PDF page into `tmp/pdfs/rotary-joint/<brand>/` for visual review; record text/scan/mixed status.

- [ ] **Step 4: Create the four UTF-8 ledger skeletons**

Each manufacturer ledger must contain `schemaVersion`, `scope`, `manufacturerIdentity`, `researchedAt`, `status`, `commercialRelationships`, `officialSources`, source/document/listing inventory, `productFamilies`, `sharedTablesAndGuidance`, `genericOrCustomListings`, `sourceConflicts`, `identityNotes`, `excluded`, `unresolved` and `coverage`. `index.json` must contain `scope`, `ledgers`, `registryRecommendations`, `commercialRelationships`, `coverageMatrix`, `counts`, `sourceConflicts`, `excluded` and `unresolved`.

- [ ] **Step 5: Verify the source skeleton**

Run a Node assertion that parses all four files and confirms:

- exactly three manufacturer ledger links in `index.json`;
- unique non-empty source IDs and URLs;
- every archived file has positive bytes and a 64-character SHA-256;
- every failed/inaccessible source has `archiveStatus`, `reason` and live URL;
- Daxuan identity explicitly excludes Tengxuan Technology;
- no catalog/app/registry file is staged.

Expected: exit 0 and print source/document/listing inventory counts per brand.

- [ ] **Step 6: Commit the source inventories**

```powershell
git add -- database/_incoming/rotary-joint/index.json database/_incoming/rotary-joint/kjc-research.json database/_incoming/rotary-joint/tengzhou-daxuan-research.json database/_incoming/rotary-joint/deublin-research.json
git commit -m "[codex] Lưu nguồn nghiên cứu khớp nối xoay"
```

### Task 2: Extract the complete current KJC rotary-joint catalogue

**Files:**
- Modify: `database/_incoming/rotary-joint/kjc-research.json`
- Modify: `database/_incoming/rotary-joint/index.json`

**Interfaces:**
- Consumes: KJC source IDs, full page inventory and rendered catalogue pages from Task 1.
- Produces: one canonical KJC family set, shared engineering tables and exact KIDUCO commercial flags used by Task 5.

- [ ] **Step 1: Map every catalogue page and family boundary**

Create a page-coverage inventory for all rotary-joint sections, expected to include 1000, 2200, 2400, 3000, 3200, 3700, 4000, 5000, 6000, 7200 and 8000 series plus accessories, flow/PV/torque guidance, cautions and order sheet. Resolve 3000/3200 into two families only if the catalogue gives distinct series identity/table/construction; otherwise retain one `3000/3200` family with `familyBoundaryNotes`.

- [ ] **Step 2: Extract every literal model/configuration row**

For each family capture manufacturer, series/model, subtype, media, mono/duo/passage and syphon configuration, connection/thread/flange, dimensional columns, pressure, temperature, speed, materials, mounting/construction, applications, order code and all footnotes. Store source strings and units unchanged; preserve merged-cell meaning with `mergedCellNotes`.

- [ ] **Step 3: Extract shared selection and installation guidance**

Store flow, PV, torque, installation/caution, accessory and order-form content once in `sharedTablesAndGuidance`. Link families to shared IDs rather than duplicating values. Do not apply a catalogue-wide capability to each family unless the source explicitly does so.

- [ ] **Step 4: Add derived selection ranges, images and omissions**

Derive min/max only from extracted rows and record contributing table/row IDs. Add at least one correct image candidate per family with source page/region or an explicit missing reason. Put non-fluid/hose-only swivel products in `excluded`; keep ambiguous pages in `unresolved`.

- [ ] **Step 5: Verify KJC completeness and fidelity**

Run Node assertions that require:

- every catalogue page maps to a family, shared guidance, exclusion or omission;
- every family is `needs-review`, has technical sources, table-or-reason, image-or-reason and omissions;
- the six KIDUCO commercial entries are represented without treating the combined 3000/3200 menu entry as one series by assumption;
- all expected current catalogue series are either present or explicitly explained;
- normalized ranges cite literal row IDs and do not exceed their source values;
- no technical value relies solely on KIDUCO.

Expected: exit 0 and print family count, literal table count, row count and covered catalogue pages.

- [ ] **Step 6: Commit KJC extraction**

```powershell
git add -- database/_incoming/rotary-joint/kjc-research.json database/_incoming/rotary-joint/index.json
git commit -m "[codex] Bóc tách catalogue khớp nối xoay KJC"
```

### Task 3: Inventory and extract all current Tengzhou Daxuan listings

**Files:**
- Modify: `database/_incoming/rotary-joint/tengzhou-daxuan-research.json`
- Modify: `database/_incoming/rotary-joint/index.json`

**Interfaces:**
- Consumes: full official-store listing inventory and source IDs from Task 1.
- Produces: canonical Daxuan families, duplicate/variant mapping, generic/custom entries and unresolved-listing report used by Task 5.

- [ ] **Step 1: Resolve every inventoried listing**

Classify each storefront product ID/URL as `family-source`, `duplicate-or-variant`, `generic-or-custom`, `excluded` or `inaccessible`. Include steam/hot-oil/hot-water, water/coolant, air, hydraulic-oil, one-passage, multi-passage, high-speed and low-speed/flanged listings when present. A changed title or duplicated marketing page must remain traceable to its product ID.

- [ ] **Step 2: Establish stable family boundaries**

Create a family only when the official page publishes a stable series/model or a technically distinct construction. Use `duplicateOrVariantListings` for multiple listings of the same family. Keep unnamed/custom products in `genericOrCustomListings`; never invent a Daxuan series name from an application phrase or another brand’s replacement name.

- [ ] **Step 3: Extract exact page-specific specifications**

Capture only values on that listing or an official Daxuan document: media, passage count, nominal size/connection/flange, pressure, temperature, speed, material, seal/bearing/construction, mounting, flow direction, applications, model/order designation and literal specification tables. Do not copy a value between similar listings without a shared official table.

- [ ] **Step 4: Record images, identity evidence, unavailable data and duplicates**

For every family add image URL plus containing page and exact model evidence, or a missing reason. If a page is blocked/missing, use only an archive of that exact official URL or another official Daxuan document; otherwise retain `needs-review` and an omission. Record exclusions for Tengxuan, third-party replacements, electrical slip rings and non-fluid swivels.

- [ ] **Step 5: Verify Daxuan inventory closure**

Run Node assertions that require:

- every inventoried listing has exactly one resolution classification;
- every family has at least one Daxuan storefront/official technical source;
- no source host/company identity belongs to Tengxuan Technology;
- no duplicate product ID creates two canonical families;
- every specification value cites its exact listing/source section;
- inaccessible listings are not counted as fully extracted.

Expected: exit 0 and print inventoried listing count, canonical family count, duplicate/generic/excluded/inaccessible counts and literal row count.

- [ ] **Step 6: Commit Daxuan extraction**

```powershell
git add -- database/_incoming/rotary-joint/tengzhou-daxuan-research.json database/_incoming/rotary-joint/index.json
git commit -m "[codex] Bóc tách dữ liệu khớp nối xoay Tengzhou Daxuan"
```

### Task 4: Extract all current official Deublin fluid rotary-union families

**Files:**
- Modify: `database/_incoming/rotary-joint/deublin-research.json`
- Modify: `database/_incoming/rotary-joint/index.json`

**Interfaces:**
- Consumes: official Deublin document inventory, General Industry Catalogue and specialist documents from Task 1.
- Produces: de-duplicated Deublin family records, full literal model tables and safety/selection warnings used by Task 5.

- [ ] **Step 1: Close the official document inventory**

Classify every discovered official current document as `in-scope`, `duplicate-or-superseded` or `excluded`. General Industry Catalogue is mandatory. Machine-tool, paper, steel and other specialist documents are also mandatory when they contain a fluid rotary-union family not fully represented in the main catalogue. Record discontinued/archive documents without treating them as current products.

- [ ] **Step 2: Map catalogue sections to canonical families**

Create one family per manufacturer-defined family/section, not one product per SKU. Cross-reference repeated families across catalogues and select the newest/current table as canonical; retain differing values in `sourceConflicts`. Map every in-scope document page to a family, shared guidance, exclusion or omission.

- [ ] **Step 3: Extract all literal model, dimension and configuration rows**

Capture model/order number, medium, DN/connection/thread/flange, passage/flow configuration, dimensions, pressure, temperature, speed, materials, seal/bearing/construction, mounting/orientation, flow/Cv and accessories wherever published. Preserve all rows, unit systems, footnotes and configuration-specific cells.

- [ ] **Step 4: Attach operating conditions and safety warnings at the correct level**

Keep pressure, temperature and speed tied to the exact medium/model/configuration. Attach warnings that maxima may not be simultaneous. Include Deublin’s approval restrictions for hydrocarbons, flammable, exotic or corrosive media only at the scope stated by the official warranty/support source; do not transform them into model approvals.

- [ ] **Step 5: Add derived ranges, images, conflicts and omissions**

Derive selection ranges only from canonical literal rows with row IDs. Add correct family images with official containing pages or missing reasons. Record conflicts between current catalogues/pages and record specialist families/documents that remain inaccessible as unresolved rather than complete.

- [ ] **Step 6: Verify Deublin completeness and safety fidelity**

Run Node assertions that require:

- every official document and every in-scope page has a resolution;
- every canonical family is `needs-review`, has official technical sources, table-or-reason, image-or-reason and omissions;
- no family duplicates a model/table without an explicit cross-reference;
- each pressure/temperature/speed value retains medium/configuration/conditions and page source;
- non-simultaneous-maximum and restricted-media warnings are present wherever their source applies;
- electrical slip rings are absent from product families.

Expected: exit 0 and print document, family, literal table/row, conflict, image and omission counts.

- [ ] **Step 7: Commit Deublin extraction**

```powershell
git add -- database/_incoming/rotary-joint/deublin-research.json database/_incoming/rotary-joint/index.json
git commit -m "[codex] Bóc tách catalogue khớp nối xoay Deublin"
```

### Task 5: Reconcile the batch, review and hand off

**Files:**
- Modify: `database/_incoming/rotary-joint/index.json`
- Modify: `database/_incoming/rotary-joint/kjc-research.json`
- Modify: `database/_incoming/rotary-joint/tengzhou-daxuan-research.json`
- Modify: `database/_incoming/rotary-joint/deublin-research.json`
- Modify: `docs/coordination/BANG-PHAN-VIEC.md`
- Modify: `docs/coordination/NHAT-KY-CODEX.md`
- Modify: `docs/superpowers/plans/2026-11-20-rotary-joint-data.md`

**Interfaces:**
- Consumes: three completed manufacturer ledgers.
- Produces: reconciled index, verified research batch and explicit Claude handoff.

- [ ] **Step 1: Rebuild the cross-brand coverage matrix and counts**

Calculate from the manufacturer ledgers: source/document/listing counts, family counts, literal table/row counts, image counts, conflicts, omissions, exclusions and unresolved items. Each `coverageMatrix` entry must point to a ledger family/source ID; do not copy technical tables into the index.

- [ ] **Step 2: Add registry recommendations without editing registries**

For KJC, Tengzhou Daxuan and Deublin record proposed brand ID, display name, aliases, country, official website and evidence. Mark each as a recommendation only; do not assert representative/distributor status beyond the KIDUCO evidence.

- [ ] **Step 3: Run the final structural/source audit**

Parse all four files and assert unique source/family/table IDs, valid cross-ledger references, `needs-review` status, manufacturer technical sources, table-or-reason, image-or-reason, omissions arrays, original page/section references, row-derived normalized ranges and closed inventories. Fail if any unresolved item is incorrectly counted as complete.

- [ ] **Step 4: Run mandatory repository checks**

```powershell
node tools/validators/validate-database.js
node --test tools/tests/database-foundation.test.js
node --test tools/tests/*.test.js
```

Expected: all commands exit 0. Record actual product/brand/test totals because other AI work may land concurrently.

- [ ] **Step 5: Request one independent read-only review**

Use `superpowers:requesting-code-review` on the complete task range. The reviewer must check source authority, source/document/listing closure, missing table rows, merged cells/footnotes, operating-envelope leakage, Daxuan identity, duplicate family boundaries, image validity and explicit omissions. Fix all Critical/Important findings and rerun Steps 3–4.

- [ ] **Step 6: Clean temporary files and update coordination**

Delete only the verified `tmp/pdfs/rotary-joint/` render directory. Mark the board row `xong`; add a top Codex journal entry with source/document/listing/family/table/row counts, conflicts, omissions, inaccessible sources, commands/results and the request for Claude to register brands and promote reviewed families.

- [ ] **Step 7: Mark the plan complete and commit the handoff**

```powershell
git add -- database/_incoming/rotary-joint/index.json database/_incoming/rotary-joint/kjc-research.json database/_incoming/rotary-joint/tengzhou-daxuan-research.json database/_incoming/rotary-joint/deublin-research.json docs/coordination/BANG-PHAN-VIEC.md docs/coordination/NHAT-KY-CODEX.md docs/superpowers/plans/2026-11-20-rotary-joint-data.md
git commit -m "[codex] Bàn giao nghiên cứu khớp nối xoay"
```

- [ ] **Step 8: Apply verification-before-completion**

Run the validator, foundation test and full test suite again after the final commit. Confirm `git status --short` contains only pre-existing files owned by other work before reporting completion.
