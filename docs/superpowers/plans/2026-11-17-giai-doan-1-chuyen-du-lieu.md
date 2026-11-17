# Giai đoạn 1 — Chuyển dữ liệu sang database: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mọi sản phẩm đang chạy trong `app/` có bản ghi chuẩn trong `database/`, và các file dữ liệu runtime của `app/` được **sinh lại từ database** mà app vẫn chạy y như cũ.

**Architecture:** Chụp "ảnh chuẩn" (baseline) trạng thái cuối của mọi biến dữ liệu toàn cục (`window.KLINGER_DATA`, `window.NOZZLE_DATA`…) như app đang chạy. Một công cụ chuyển đổi tách mỗi biến thành phần chung (meta) + từng bản ghi sản phẩm vào `database/catalogs/...`, giữ nguyên bản ghi gốc trong `specifications`. Một công cụ build ghép ngược database → file runtime trong `app/`; test "parity" bắt buộc kết quả ghép ngược trùng khớp baseline. Theo đúng mẫu đã có ở `tools/build-gland-packing-data.js` (database → app).

**Tech Stack:** Node.js 24 (`node:fs`, `node:vm`, `node:test`, `node:http`), JSON thuần, không thêm dependency.

**Spec:** `docs/superpowers/specs/2026-11-17-web-tra-cuu-online-design.md` (mục 7.2, 7.4, 8 "Giai đoạn 1 — chi tiết", 9)

## Global Constraints

- Tuân thủ `AGENTS.md` (gồm mục "Phối hợp giữa các AI"), `database/_system/rules/AI-DATA-RULES.md`, `DATA-WORKFLOW.md`.
- Không bịa/suy diễn thông số. `specifications` = **bản ghi runtime gốc, nguyên văn**, không chuẩn hóa.
- **Mọi bản ghi chuyển sang có `status: "needs-review"`** (quyết định chủ dự án), kể cả 16 bản ghi dây tết chèn đang `reviewed`.
- Chỉ thêm đúng 3 hãng: `champion` (Champion), `kukil-innot` (KUKIL INNOT), `ningbo-sunwell` (Ningbo Sunwell). Không thêm hãng nào khác; nhãn hãng lạ → dừng và báo lỗi, không đoán.
- Không xóa dữ liệu cũ, không sửa tay `Material-Finder.html` hay `*-data.js` (chỉ được sinh lại bằng công cụ).
- ID sản phẩm database: chữ thường, số, gạch ngang (`^[a-z0-9]+(?:-[a-z0-9]+)*$`), ổn định giữa các lần chạy. ID runtime gốc giữ trong `legacy.id` và được phát lại y nguyên ra runtime (link `#material/<id>` cũ vẫn chạy).
- Nguồn: `url` (http/https) **hoặc** `document` (đường dẫn tương đối, dấu `/`, bắt đầu bằng `database/sources/`). Không còn đường dẫn ổ đĩa `C:/...` trong `sources` của bản ghi database.
- Không dependency ngoài. Mọi file JSON ghi UTF-8, `JSON.stringify(v, null, 2) + "\n"`.
- Sau mỗi task: `node tools/validators/validate-database.js` và `node --test tools/tests/` đều đạt (chạy từng file nếu Windows không nhận thư mục: `node --test tools/tests/*.test.js`).
- Mỗi task: cập nhật `docs/coordination/BANG-PHAN-VIEC.md` (trạng thái + nhật ký), commit riêng, message bắt đầu `[claude]`, kết thúc bằng `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Ánh xạ biến runtime → danh mục

| Biến runtime | File đọc làm baseline | File runtime được sinh lại | categoryId | Số sp |
|---|---|---|---|---:|
| `KLINGER_DATA` | `app/klinger-data.json` | `app/klinger-data.json` + `app/data.js` | `gasket-sheet` | 25 |
| `GARLOCK_DATA` | `app/garlock-data.json` | `app/garlock-data.json` + `app/garlock-data.js` | `gasket-sheet` | 23 |
| `ADDITIONAL_MATERIALS` | `app/materials-data.json` | `app/materials-data.json` + `app/materials-data.js` | `gasket-sheet` | 174 |
| `CHESTERTON_DATA` | `app/chesterton-data.json` | `app/chesterton-data.json` + `app/chesterton-data.js` | `gasket-sheet` | 11 |
| `NOZZLE_DATA` | `app/nozzle-data.js` | `app/nozzle-data.json` + `app/nozzle-data.js` | `nozzle` | 250 |
| `KTR_SPIDER_DATA` (sau cả `ktr-spider-data.js` và `jac-coupling-data.js`) | 2 file js đó | `app/ktr-spider-data.js` + `app/jac-coupling-data.js` | `coupling-insert` | 64 (KTR 51, JAC 13) |
| `NARA_SAMYANG_DATA` | `app/nara-samyang-data.js` | cùng file | `gear-motor` | 6 |
| `CINCHSEAL_DATA` | `app/cinchseal-data.js` | cùng file | `cinchseal` | 10 |
| `BEARING_ISOLATOR_DATA` | `app/bearing-isolator-data.js` | cùng file | `bearing-isolator` | 5 |
| `SHAFT_COUPLING_DATA` | `app/shaft-coupling-data.js` | cùng file | `shaft-coupling` | 17 |
| `SPIRAL_WOUND_DATA` | `app/spiral-wound-data.js` | cùng file | `spiral-wound-gasket` | 36 |
| `GLAND_PACKING_DATA` | — (đã sinh từ database) | `app/gland-packing-data.js` qua `tools/build-gland-packing-data.js` | `gland-packing` | 17 |

Bốn biến gioăng tấm lấy baseline từ **file JSON** vì `tools/build-single-file.js` dựng `Material-Finder.html` từ JSON. Hiện `materials-data.json` có 174 sản phẩm còn `materials-data.js` chỉ có 172 (thiếu `k-c-4243`, `k-c-4433`); JSON là chuẩn, và sau giai đoạn 1 file `.js` sẽ khớp JSON.

Thứ tự nạp script lấy từ `app/index.template` (các thẻ `<script src>`). Chỉ các file dữ liệu trong bảng trên được chạy khi chụp baseline.

## Cấu trúc file

```text
tools/migration/
  line-config.js          Bảng ánh xạ ở trên + bảng nhãn hãng → brandId + link thay thế cho 4 catalogue PDF
  runtime-snapshot.js     Chụp trạng thái cuối các biến dữ liệu
  migrate-runtime.js      Runtime → database (meta + bản ghi)
  legacy-stock-match.js   Bản sao nguyên văn luật ghép tồn kho cũ trong app.js (chỉ dùng để kiểm chứng)
tools/build/
  build-runtime-data.js   Database → file runtime trong app/
  build-stock-policy.js   database/kiduco/stock-policy.json → khối INVENTORY_DB trong app/app.js
tools/validators/
  validate-database.js    (sửa) thêm kiểm tra stock-policy, legacy, nguồn không phải ổ đĩa
  check-links.js          Kiểm tra link chết, chỉ báo cáo
tools/tests/
  migration.test.js, runtime-parity.test.js, stock-policy.test.js, check-links.test.js
database/
  catalogs/<group>/<category>/products.json         bản ghi chuẩn
  catalogs/<group>/<category>/runtime/<GLOBAL>.meta.json   phần chung của biến runtime (biến bỏ mảng products)
  _incoming/<category>/products.json                bản ghi không truy được nguồn (vẫn phát ra runtime cũ để không mất sản phẩm)
  kiduco/stock-policy.json                          danh mục tồn kho / ưu tiên
  reports/migration/runtime-baseline.json           baseline
  reports/migration/phase1-migration-report.json    báo cáo chuyển đổi
  reports/verification/link-check.json              báo cáo link
```

Định dạng bản ghi database (bổ sung vào schema hiện có, `additionalProperties: true` đã cho phép):

```json
{
  "schemaVersion": 1,
  "id": "klinger-c-4300",
  "categoryId": "gasket-sheet",
  "brandId": "klinger",
  "name": "KLINGERSIL® C-4300",
  "model": "",
  "status": "needs-review",
  "specifications": { "...": "bản ghi runtime gốc, nguyên văn" },
  "applications": [],
  "sources": [{ "title": "...", "url": "https://..." }],
  "legacy": { "global": "KLINGER_DATA", "id": "36", "order": 0 },
  "notes": [],
  "updatedAt": "YYYY-MM-DD"
}
```

## Review Focus

1. **Hai bản ghi khác nhau ra cùng một ID database** (vd. `KLINGER-36` và `klinger 36`, hoặc cùng mã ở hai biến) → công cụ phải dừng với lỗi nêu rõ cả hai `legacy.id`, không tự thêm hậu tố. *Test ở Task 3: `makeId rejects collisions`.*
2. **Nhãn hãng viết khác nhau** (`VALQUA`/`Valqua`, `DONIT TESNIT`, `PNR Italia`, `Kyushu Hasec`, hãng nằm ở `brand`, `manufacturer`, hoặc ở cấp biến như `NARA_SAMYANG_DATA.brand`, `KTR_SPIDER_DATA.brand.id`) → khớp không phân biệt hoa thường/khoảng trắng; nhãn lạ → lỗi, không mặc định. *Test ở Task 3: `resolveBrand`.*
3. **Lệch JSON/JS của `materials-data`** → `k-c-4243` và `k-c-4433` phải có trong database và trong `materials-data.js` sinh lại. *Test ở Task 4.*
4. **Dữ liệu đi qua vòng database → runtime bị biến dạng** (số thực như `78.45`, `null`, chữ tiếng Việt/Hàn, thứ tự sản phẩm, trường `undefined`) → parity so sánh sau khi chuẩn hóa bằng `JSON.parse(JSON.stringify(x))`, thứ tự mảng giữ theo `legacy.order`; snapshot phải báo lỗi nếu biến dữ liệu chứa hàm. *Test ở Task 2 và Task 4.*
5. **Chạy chuyển đổi hai lần** → không nhân đôi bản ghi, file đầu ra giống hệt byte. *Test ở Task 3: `migration is idempotent`.*

---

### Task 1: Hãng mới, trạng thái tết chèn, nhận việc

**Files:**
- Modify: `database/_system/brands.json` (thêm 3 hãng)
- Modify: `database/catalogs/sealing/gland-packing/products.json` (16 bản ghi `reviewed` → `needs-review`)
- Modify: `app/gland-packing-data.js` (chỉ sinh lại bằng `node tools/build-gland-packing-data.js`)
- Modify: `tools/tests/database-foundation.test.js`, `docs/coordination/BANG-PHAN-VIEC.md`

**Interfaces:**
- Produces: brandId `champion`, `kukil-innot`, `ningbo-sunwell` với `status: "known"` theo mẫu `brands.json`.

- [ ] **Step 1:** Cập nhật bảng phân việc: dòng "Giai đoạn 1 — chuyển dữ liệu" · Claude · `đang làm` · `database/`, `tools/`, `app/*-data.*`, `app/app.js` (khối INVENTORY_DB). Dòng ChatGPT "chặn ổ trục" → `tạm dừng (giao lại cho Claude theo chủ dự án)`.
- [ ] **Step 2: Test thất bại** — trong `database-foundation.test.js` thêm `test('registry contains the three approved new brands', ...)`: `brands.json` có đúng 23 hãng, gồm 3 id trên; và `test('every gland packing record is needs-review', ...)`.
- [ ] **Step 3:** Chạy `node --test tools/tests/database-foundation.test.js` → FAIL ở 2 test mới.
- [ ] **Step 4:** Thêm 3 hãng; đổi status; chạy `node tools/build-gland-packing-data.js`; sửa `tools/test-gland-packing-build.js` nếu nó kiểm `reviewed`.
- [ ] **Step 5:** `node tools/validators/validate-database.js` → `OK: 4 groups, 37 categories, 23 brands, 17 products validated.`; `node --test tools/tests/*.test.js` → PASS; `node tools/test-gland-packing-build.js` → `PASS ...`.
- [ ] **Step 6:** Commit `[claude] Thêm 3 hãng đã duyệt, đưa tết chèn về needs-review`.

### Task 2: Chụp baseline runtime

**Files:**
- Create: `tools/migration/line-config.js`, `tools/migration/runtime-snapshot.js`
- Create: `database/reports/migration/runtime-baseline.json`
- Test: `tools/tests/runtime-parity.test.js`

**Interfaces:**
- Produces: `LINES` (mảng theo bảng ánh xạ: `{ global, categoryId, baselineFrom: 'json'|'scripts', jsonFile?, scripts: string[], outputs: {...} }`), `BRAND_ALIASES` (`{ [normalizedLabel]: brandId }`) trong `line-config.js`.
- Produces: `captureRuntime(appDir: string) -> Record<string, object>` — chạy các script dữ liệu trong `vm` theo thứ tự `index.template`, với 4 biến gioăng tấm thì đọc JSON; trả về object đã chuẩn hóa JSON; ném lỗi nếu gặp giá trị kiểu `function`.
- Produces: `writeBaseline(path)`; CLI `node tools/migration/runtime-snapshot.js --write`.

- [ ] **Step 1: Test thất bại** — `runtime-parity.test.js`: `test('current app runtime matches the committed baseline', ...)`: `assert.deepEqual(captureRuntime(APP), readJson(BASELINE))`; và `test('baseline has the expected product counts', ...)` với đúng các số ở bảng ánh xạ (ADDITIONAL_MATERIALS 174, KTR_SPIDER_DATA 64, NOZZLE_DATA 250…); và `test('snapshot rejects function values', ...)` dùng script giả `root.X={products:[],f(){}}`.
- [ ] **Step 2:** Chạy test → FAIL (module chưa có).
- [ ] **Step 3:** Viết `line-config.js`, `runtime-snapshot.js`; chạy `node tools/migration/runtime-snapshot.js --write`.
- [ ] **Step 4:** `node --test tools/tests/runtime-parity.test.js` → PASS.
- [ ] **Step 5:** Commit `[claude] Chụp baseline dữ liệu runtime của app`.

### Task 3: Công cụ chuyển runtime → database

**Files:**
- Create: `tools/migration/migrate-runtime.js`
- Test: `tools/tests/migration.test.js`

**Interfaces:**
- Consumes: `LINES`, `BRAND_ALIASES`, `LOCAL_CATALOGUE_LINKS` (Task 7 điền nội dung; ở task này là `{}`) từ `line-config.js`.
- Produces:
  - `resolveBrand(product, meta, line) -> brandId` — thứ tự: `product.brand` → `product.manufacturer` → `meta.brand` (chuỗi, hoặc `.id`/`.label` nếu là object); chuẩn hóa `toLowerCase().replace(/\s+/g,' ').trim()`; không có trong `BRAND_ALIASES` → throw `Unknown brand label "<x>" in <global> product <id>`.
  - `makeId(brandId, legacyId) -> string` — slug `${brandId}-${legacyId}` (bỏ dấu, chữ thường, ký tự khác `[a-z0-9]` → `-`, gộp `-`), bỏ tiền tố trùng (`klinger-klinger-...` → `klinger-...`).
  - `collectSources(product, meta) -> Array<{title, url?, document?, page?, notes?}>` — gom từ: `product.sources[]` (object có `url`/`title`), `product.source_url`, `product.official_url`, `product.source_ids` / `product.source_id` / `product.dimension_source_id` → tra `meta.sources[]` theo `id`, các link `pdf`/`document_urls` của KLINGER, `meta.source` (chuỗi). URL `http(s)` → `url`; đường dẫn ổ đĩa chứa `/database/sources/` → `document` tương đối từ `database/sources/...` (thay `\` bằng `/`) và tra `LOCAL_CATALOGUE_LINKS` để thêm `url`/`revision`/`notes`; bỏ trùng theo (`url`||`document`, `page`). Tiêu đề lấy từ nguồn, nếu không có thì `"<Hãng> — <tên sp>"`.
  - `migrateLine(line, runtimeValue, { today }) -> { meta, records, held }` — `meta` = biến bỏ mảng sản phẩm (và với KTR bỏ cả `jac_products`, ghi `meta.__derived = ['jac_products']`); `records` theo định dạng ở trên; bản ghi `collectSources` rỗng → `held`.
  - `writeCategory(categoryId, results[])` — ghi `products.json` (sắp theo `legacy.global`, rồi `legacy.order`), `runtime/<GLOBAL>.meta.json`, `_incoming/<categoryId>/products.json`; ghi đè, không nối thêm.
  - CLI: `node tools/migration/migrate-runtime.js --category <categoryId>`; cập nhật `phase1-migration-report.json` (theo biến: số trước/sau, số bị giữ + lý do, bảng nhãn hãng → brandId).

- [ ] **Step 1: Test thất bại** (fixture nhỏ, thư mục tạm):
  - `resolveBrand` — `'VALQUA'`, `'Valqua '` → `valqua`; `NARA_SAMYANG_DATA.brand='Nara Samyang'` → `nara-samyang`; `{id:'KTR'}` → `ktr`; `'Acme'` → throws `/Unknown brand label "Acme"/`.
  - `makeId` — `('klinger','36')` → `'klinger-36'`; `('champion','c-af120')` → `'champion-c-af120'`; `('klinger','k-c-4243')` → `'klinger-k-c-4243'`.
  - `makeId rejects collisions` — `migrateLine` với hai sản phẩm `id:'A 1'` và `id:'a-1'` cùng hãng → throws, thông báo chứa cả `A 1` và `a-1`.
  - `collectSources` — `source_ids:['s1']` + `meta.sources=[{id:'s1',title:'T',url:'https://x'}]` → `[{title:'T',url:'https://x'}]`; `url:'C:/Users/u/outputs/database/sources/jeil/catalogue/source/JEIL-JES-SEAL.pdf'` → `{document:'database/sources/jeil/catalogue/source/JEIL-JES-SEAL.pdf'}` và không có `url`.
  - `held` — sản phẩm không có nguồn nào → nằm trong `held`, không trong `records`.
  - `migration is idempotent` — chạy `writeCategory` hai lần → nội dung file giống hệt.
  - Mọi bản ghi sinh ra qua `validateDatabase` của validator (dùng `createMinimalDatabase` kiểu test hiện có) → `ok: true`.
- [ ] **Step 2:** `node --test tools/tests/migration.test.js` → FAIL.
- [ ] **Step 3:** Viết `migrate-runtime.js`.
- [ ] **Step 4:** Test → PASS.
- [ ] **Step 5:** Commit `[claude] Công cụ chuyển dữ liệu runtime sang database`.

### Task 4: Công cụ build database → runtime, và chuyển 4 biến gioăng tấm

**Files:**
- Create: `tools/build/build-runtime-data.js`
- Modify (sinh lại): `app/klinger-data.json`, `app/data.js`, `app/garlock-data.json`, `app/garlock-data.js`, `app/materials-data.json`, `app/materials-data.js`, `app/chesterton-data.json`, `app/chesterton-data.js`
- Create: `database/catalogs/sealing/gasket-sheet/products.json`, `.../runtime/*.meta.json`
- Modify: `database/catalogs/sealing/gasket-sheet/category.json`, `database/_system/categories.json` (`migrationStatus: "complete"`)
- Modify: `tools/tests/runtime-parity.test.js`, `tools/tests/database-foundation.test.js`

**Interfaces:**
- Consumes: `LINES`, file database của Task 3.
- Produces: `assembleGlobal(global) -> object` — `{...meta}` + mảng sản phẩm = `specifications` của các bản ghi (`products.json` + `_incoming`) thuộc biến đó, sắp theo `legacy.order`, đặt lại đúng vị trí khóa `products` như baseline; với KTR tính lại `jac_products`.
- Produces: `writeRuntime(global)` — ghi file theo `line.outputs`; khung file `.js` giữ đúng dạng hiện có của từng file (đọc dòng đầu/cuối file hiện tại, vd. `window.NOZZLE_DATA = ...;` hay `(function(root){...root.X=...})(...)`); CLI `node tools/build/build-runtime-data.js [--global X | --all]`.

- [ ] **Step 1: Test thất bại** — `runtime-parity.test.js`: `test('assembled globals equal the baseline', ...)` lặp qua các biến có `migrationStatus` complete: `assert.deepEqual(normalize(assembleGlobal(g)), baseline[g])`; `test('materials-data.js matches materials-data.json', ...)` và `ADDITIONAL_MATERIALS` có `k-c-4243`, `k-c-4433`. `database-foundation.test.js`: số sản phẩm validator = 17 + 233.
- [ ] **Step 2:** Test → FAIL.
- [ ] **Step 3:** Viết `build-runtime-data.js`; chạy `node tools/migration/migrate-runtime.js --category gasket-sheet` rồi `node tools/build/build-runtime-data.js --global KLINGER_DATA` (và 3 biến còn lại). Đặt `migrationStatus: "complete"` cho `gasket-sheet`.
- [ ] **Step 4:** `node --test tools/tests/*.test.js` → PASS; validator → `... 250 products validated.` (17 + 233, trừ số bị giữ nếu có — số bị giữ phải khớp báo cáo); `node tools/build-single-file.js` chạy không lỗi và `git status` cho thấy chỉ các file trong danh sách trên thay đổi.
- [ ] **Step 5:** Commit `[claude] Chuyển 233 gioăng tấm sang database, sinh lại dữ liệu runtime`.

### Task 5: Chuyển các dòng còn lại

**Files:**
- Create: `database/catalogs/industrial/{nozzle,coupling-insert,gear-motor,shaft-coupling}/products.json` + `runtime/`, `database/catalogs/sealing/{cinchseal,bearing-isolator,spiral-wound-gasket}/products.json` + `runtime/`
- Modify (sinh lại): `app/nozzle-data.json`, `app/nozzle-data.js`, `app/ktr-spider-data.js`, `app/jac-coupling-data.js`, `app/nara-samyang-data.js`, `app/cinchseal-data.js`, `app/bearing-isolator-data.js`, `app/shaft-coupling-data.js`, `app/spiral-wound-data.js`
- Modify: `category.json` từng danh mục, `categories.json`, `tools/build-nozzle-data.py` (chỉ thêm ghi chú đầu file: đã thay bằng database, không chạy lại để ghi đè `app/nozzle-data.*`)

**Interfaces:**
- Consumes: `migrateLine`, `writeCategory`, `assembleGlobal`, `writeRuntime`.
- Với `coupling-insert`: `app/ktr-spider-data.js` sinh ra chỉ chứa 51 sản phẩm KTR; `app/jac-coupling-data.js` sinh ra chứa 13 sản phẩm JAC dưới dạng hằng số và giữ nguyên tác dụng hiện tại (`data.products.push(...jacProducts); data.jac_products = jacProducts;` cùng mọi thay đổi khác file hiện tại làm lên `KTR_SPIDER_DATA`). Parity của `KTR_SPIDER_DATA` được đo **sau khi chạy cả hai file**.

Làm theo thứ tự, **mỗi dòng một commit**: `spiral-wound-gasket` (36) → `shaft-coupling` (17) → `cinchseal` (10) → `gear-motor` (6) → `bearing-isolator` (5) → `coupling-insert` (64) → `nozzle` (250). Với mỗi dòng:

- [ ] **Step 1:** Thêm số sản phẩm của dòng vào test đếm trong `database-foundation.test.js` → FAIL.
- [ ] **Step 2:** `node tools/migration/migrate-runtime.js --category <id>`; `node tools/build/build-runtime-data.js --global <GLOBAL>`; đặt `migrationStatus: "complete"`.
- [ ] **Step 3:** `node --test tools/tests/*.test.js` → PASS (parity của biến đó khớp baseline); validator OK; các test riêng hiện có của dòng (vd. `node tools/test-nozzles.js`, `node tools/test-spiral-images.js`) → PASS.
- [ ] **Step 4:** Commit `[claude] Chuyển <dòng> (<n> sản phẩm) sang database`; cập nhật nhật ký.

Nếu một dòng có bản ghi không đúng danh mục (vd. biến gioăng xoắn chứa sản phẩm không phải gioăng xoắn), **dừng và hỏi chủ dự án**, không tự chuyển danh mục.

### Task 6: Danh mục tồn kho / ưu tiên

**Files:**
- Create: `database/kiduco/stock-policy.json`, `tools/migration/legacy-stock-match.js`, `tools/build/build-stock-policy.js`
- Modify: `app/app.js` — khối `INVENTORY_DB` (khoảng dòng 508–523) đặt giữa hai dấu `/* BEGIN GENERATED: stock-policy */` … `/* END GENERATED: stock-policy */`; `getStockInfo()` (khoảng dòng 525–553) bỏ luật ghép tên, chỉ tra `INVENTORY_DB[String(p.id)]`
- Modify: `tools/validators/validate-database.js`
- Test: `tools/tests/stock-policy.test.js`

**Interfaces:**
- `stock-policy.json`: `{ "schemaVersion": 1, "entries": [ { "productId": "<id database>", "labels": ["ton-kho"|"uu-tien"], "thicknessesMm": [number], "effectiveFrom": "YYYY-MM-DD", "notes": "" } ] }`.
- `legacyStockMatch(product) -> { inStock: boolean, thicknesses: number[] }` — sao chép **nguyên văn** `INVENTORY_DB` và `getStockInfo()` hiện tại (trước khi sửa) để so sánh.
- `buildStockPolicy() -> string` — sinh khối `INVENTORY_DB` khóa theo `legacy.id` runtime của từng sản phẩm có nhãn `ton-kho`, giá trị `{ brand, code, name, thicknesses }` như hiện tại.

- [ ] **Step 1: Test thất bại** — `stock-policy.test.js`: với **mọi** sản phẩm của 4 biến gioăng tấm trong baseline, `legacyStockMatch(p)` bằng kết quả tra mới (`inStock`, `thicknesses`); `stock-policy.json` có đúng 11 mục, mỗi mục một `productId`, `labels: ["ton-kho"]`; validator báo lỗi khi `productId` không tồn tại, nhãn ngoài `ton-kho`/`uu-tien`, chiều dày không phải số dương.
- [ ] **Step 2:** Test → FAIL.
- [ ] **Step 3:** Chạy `legacyStockMatch` qua baseline để ra danh sách sản phẩm khớp (nếu một mục cũ khớp nhiều sản phẩm, mỗi sản phẩm một entry và ghi rõ trong báo cáo — số entry khi đó có thể > 11; cập nhật test theo đúng kết quả và ghi lý do trong nhật ký). Ghi `stock-policy.json`, viết `build-stock-policy.js`, sửa `app.js`, thêm kiểm tra vào validator.
- [ ] **Step 4:** Test → PASS; validator OK; `node tools/build-single-file.js` chạy không lỗi.
- [ ] **Step 5:** Commit `[claude] Tách danh mục tồn kho ra database/kiduco/stock-policy.json`.

### Task 7: Thay link ổ đĩa của 4 catalogue bằng link web

**Files:**
- Modify: `tools/migration/line-config.js` (`LOCAL_CATALOGUE_LINKS`)
- Modify (sinh lại bằng công cụ): `products.json` của các danh mục có bản ghi JEIL/TAEHWA/TOMBO/Valqua; `phase1-migration-report.json`
- Modify: `tools/validators/validate-database.js`

**Interfaces:**
- `LOCAL_CATALOGUE_LINKS`: `{ "<đường dẫn document>": { url?: string, revision?: string, notes: string, sameEdition: boolean } }` cho 4 file: `database/sources/jeil/catalogue/source/JEIL-JES-SEAL.pdf`, `database/sources/taehwa/catalogue/source/TAEHWA-Catalogue-Rev201805.pdf`, `database/sources/tombo/catalogue/source/TOMBO-Gaskets-English.pdf`, `database/sources/valqua/catalogue/source/Valwa.pdf`.

- [ ] **Step 1: Test thất bại** — validator: bản ghi có `sources[].url` hoặc `document` dạng ổ đĩa (`/^[A-Za-z]:[\\/]/` hoặc `file:`) → lỗi `must not point to a local drive`; test fixture xác nhận.
- [ ] **Step 2:** Tra link theo thứ tự ưu tiên của spec (trang hãng → trang hãng đăng trên sàn như DirectIndustry → bản nhà phân phối, ghi `notes: "bản của nhà phân phối"` → không có thì chỉ để `document` + `notes: "catalogue do hãng cung cấp trực tiếp"`). Đối chiếu năm/phiên bản ghi trên bìa với file trong `database/sources`; khác bản → `sameEdition: false`, `revision` của bản web, `notes` nêu "phiên bản khác bản đã trích". Không sửa thông số.
- [ ] **Step 3:** Điền `LOCAL_CATALOGUE_LINKS`; chạy lại `migrate-runtime.js` cho các danh mục liên quan và `build-runtime-data.js --all`.
- [ ] **Step 4:** Test → PASS; parity vẫn PASS (runtime gốc giữ nguyên, chỉ `sources` của bản ghi database thay đổi); validator OK.
- [ ] **Step 5:** Commit `[claude] Thay link ổ đĩa của 4 catalogue bằng link web`; ghi vào nhật ký bảng link đã chọn cho từng catalogue.

### Task 8: Kiểm tra link chết

**Files:**
- Create: `tools/validators/check-links.js`
- Test: `tools/tests/check-links.test.js`

**Interfaces:**
- `checkLinks(urls: string[], { timeoutMs = 15000, concurrency = 5 }) -> Promise<Array<{ url, ok: boolean, status: number|null, error?: string }>>` — `HEAD`, nếu 405/403 thì thử `GET`; theo redirect tối đa 5 lần.
- CLI `node tools/validators/check-links.js` — gom mọi `sources[].url` trong `database/catalogs`, ghi `database/reports/verification/link-check.json` (`checkedAt`, tổng, số lỗi, danh sách lỗi kèm `productId`), in tóm tắt; **luôn exit 0** (không chặn build).

- [ ] **Step 1: Test thất bại** — dựng `node:http` server cục bộ: `/ok` → 200, `/gone` → 404, `/redirect` → 301 tới `/ok`, `/slow` không trả lời; kỳ vọng `ok` lần lượt `true,false,true,false` (với `timeoutMs: 200`), `/gone` có `status: 404`.
- [ ] **Step 2:** Test → FAIL. **Step 3:** Viết `check-links.js`. **Step 4:** Test → PASS; chạy CLI thật một lần, commit báo cáo.
- [ ] **Step 5:** Commit `[claude] Công cụ kiểm tra link chết`.

### Task 9: Hoàn tất giai đoạn 1

**Files:**
- Modify: `database/README.md` (thêm: database là nguồn, cách sinh lại runtime, cách sửa tồn kho, cách chạy kiểm tra link), `docs/maintenance/database-guide-vi.md` (mục tương tự, lời thường)
- Modify: `docs/coordination/BANG-PHAN-VIEC.md`
- Regenerate: `Material-Finder.html` (không commit — đã ignore)

- [ ] **Step 1:** `node tools/build/build-runtime-data.js --all` → `git status` không có thay đổi (database và runtime đã đồng bộ).
- [ ] **Step 2:** `node tools/validators/validate-database.js` → `OK: 4 groups, 37 categories, 23 brands, <N> products validated.` với `N` = 17 + 233 + 36 + 17 + 10 + 6 + 5 + 64 + 250 = 638 trừ số bản ghi bị giữ (khớp `phase1-migration-report.json`); `node --test tools/tests/*.test.js` → PASS; các test rời `tools/test-*.js` → PASS.
- [ ] **Step 3:** `node tools/build-single-file.js`, mở `Material-Finder.html` trên trình duyệt: mỗi dòng sản phẩm hiện đủ số sản phẩm, gioăng tấm lọc STAMP ra kết quả với một điều kiện mẫu (vd. hơi nước 250 °C, 40 bar), nhãn tồn kho hiện đúng trên 11 mã.
- [ ] **Step 4:** Cập nhật tài liệu, bảng phân việc (giai đoạn 1 `xong`, liệt kê bản ghi bị giữ cần chủ dự án xem). Commit `[claude] Hoàn tất giai đoạn 1: database là nguồn dữ liệu`.
