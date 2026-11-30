# Hệ thống kiểm tra & chỉnh sửa dữ liệu — kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thay nút bánh răng chỉ-trình-diễn bằng: sổ sửa bền vững + trình biên tập cục bộ (sửa / đánh dấu đã kiểm tra, lưu có kiểm tra và dựng lại) + phiếu đề xuất sửa trong app + nhãn "Đã kiểm tra".

**Architecture:** Mọi thay đổi tay ghi vào `database/corrections/<category>.json`; `tools/lib/corrections.js` áp lên bản ghi (thuần), được gọi bởi trình biên tập và 4 builder danh mục; validator chặn khi sửa tay bị ghi đè. Trình biên tập = máy chủ Node thuần ở `127.0.0.1:4317` + trang trong `tools/editor/`. App chỉ tạo phiếu (localStorage → xuất file).

**Tech Stack:** Node ≥ 20 (http, fs, child_process), JS thuần trong trình duyệt, `node --test`, Chrome CDP cho test giao diện.

**Spec:** `docs/superpowers/specs/2026-11-30-data-review-editor-design.md`

## Global Constraints
- Không thêm gói npm; máy chủ chỉ nghe `127.0.0.1`.
- `database/` là nguồn chuẩn; không sửa tay `*-data.js`, `Material-Finder.html`, `dist/`.
- Mỗi mục sổ sửa bắt buộc: `id`, `type` ∈ {set, review, note}, `productId`, `reason`, `by`, `at`; `set` bắt buộc `path`, `old`, `new`.
- Áp: hiện tại = `new` → bỏ qua; hiện tại = `old` → áp; khác cả hai → xung đột, không áp. `set` không tạo khóa mới.
- `review` → `status: "reviewed"` + `review: {by, at, note}`.
- Lưu trong trình biên tập: lỗi validator / database-foundation → hoàn tác sạch cả sổ sửa lẫn `products.json`.
- Commit tự động chỉ gồm đường dẫn của lần lưu, tiền tố `[chu-du-an]`.
- App: không mật khẩu, không gửi mạng; localStorage bọc try/catch.
- Nhận việc file dùng chung trên `docs/coordination/BANG-PHAN-VIEC.md` trước khi sửa.

## Review Focus
1. Builder danh mục dựng lại sau khi sửa → sửa vẫn còn (test builder giả + validator chặn khi mất).
2. Lưu giá trị khiến validator lỗi (vd. `status` sai) → `products.json` và sổ sửa trở lại y nguyên.
3. Đường dẫn trỏ vào phần tử mảng (`notes.0`, `sources.1.page`) → đọc / ghi đúng chỉ số, không tạo khóa chữ.
4. Phiếu từ dòng migrate cũ (id runtime `2`) → trình biên tập tìm đúng bản ghi `klinger-2` qua `legacy`.
5. localStorage bị chặn (chế độ riêng tư) → nút Đề xuất sửa vẫn mở, xuất file được, app không lỗi.

---

### Task 1: Sổ sửa + `tools/lib/corrections.js` + validator + móc builder

**Files:**
- Create: `tools/lib/corrections.js`, `tools/apply-corrections.js`, `database/corrections/README.md`, `tools/tests/corrections.test.js`
- Modify: `tools/validators/validate-database.js`, `tools/build-gear-motor-catalog.js`, `tools/build-heat-insulation-catalog.js`, `tools/build-rotary-joint-catalog.js`, `tools/build-valve-pump-catalog.js`

**Interfaces — Produces:**
- `getPath(obj, path) → value`, `hasPath(obj, path) → bool`, `setPath(obj, path, value)` (đường dẫn chấm, đoạn số = chỉ số mảng)
- `loadLedger(categoryId) → entry[]`, `appendEntries(categoryId, entries)`, `ledgerFile(categoryId) → string`
- `apply(categoryId, records, ledger?) → { records, applied:[id], skipped:[id], conflicts:[{id, productId, path, current, old, new}], missing:[{id, reason}] }` (thuần, sao chép sâu)
- `applyToCatalog(categoryId) → kết quả apply` (đọc, ghi `products.json`)
- `checkLedger(categoryId, records) → [lỗi chữ]` cho validator: mục `set` có hiện tại ≠ `new` (bị ghi đè / chưa áp), productId không tồn tại, thiếu trường bắt buộc.
- `node tools/apply-corrections.js [categoryId…]` áp sổ sửa cho danh mục (mặc định mọi danh mục có sổ).

- [ ] Test trước: `corrections.test.js` — set áp khi hiện tại = old; bỏ qua khi = new; xung đột khi khác cả hai; path mảng `notes.0`; path không tồn tại → missing; review đặt status + review; note thêm vào notes; checkLedger báo khi bản ghi bị builder ghi đè (records có giá trị old sau khi đã áp).
- [ ] Chạy thấy lỗi → viết `corrections.js` → chạy đạt.
- [ ] Validator gọi `checkLedger` cho danh mục có sổ; 4 builder danh mục gọi `apply(categoryId, records)` ngay trước `writeFileSync` và in số áp / xung đột.
- [ ] `node tools/validators/validate-database.js` + `node --test tools/tests/database-foundation.test.js tools/tests/corrections.test.js` đạt. Commit.

### Task 2: Trình biên tập cục bộ (máy chủ + API + lưu tuần tự có hoàn tác)

**Files:**
- Create: `tools/editor/serve.js`, `tools/editor/lines.js`, `tools/editor/save.js`, `tools/editor/labels.vi.json`, `tools/tests/editor-save.test.js`
- Modify: `.gitignore` (`/tools/editor/.local.json`)

**Interfaces — Consumes:** Task 1. **Produces:**
- `lines.js`: `categoryBuild(categoryId) → { catalog?: string, data: string[], migrated: bool }` (đọc `tools/migration/line-config.js` để biết dòng migrate; bản đồ tay cho builder dòng mới).
- `save.js`: `saveEntries({ root, categoryId, entries, build=true, commit=true, runner }) → { ok, steps:[{name, ok, output}], error? }` — ghi sổ → applyToCatalog → validator + foundation → (build) builder dữ liệu, migrate thì `runtime-snapshot --write`, `build-standalone-html`, `build-web-folder` → (commit) git add đường dẫn cụ thể + commit. Lỗi ở bước kiểm tra → khôi phục bản chụp sổ + products.json. `runner` tiêm được để test.
- `serve.js` API: `GET /api/categories`, `GET /api/products?category=&q=&status=`, `GET /api/product?category=&id=` (bản ghi + lịch sử sửa + nguồn), `POST /api/save` {categoryId, entries}, `GET /api/source?doc=&page=` (phục vụ PDF trong `database/sources/` — chặn đường dẫn ra ngoài), `POST /api/proposals/import`, `GET /api/board-claims?category=`, `GET/POST /api/settings`.
- [ ] Test trước `editor-save.test.js` trên bản sao database tạm (fixture nhỏ: 1 danh mục, 2 sản phẩm, validator thật được gọi qua runner giả trả lỗi): lưu hợp lệ → sổ + products.json đổi; runner báo validator lỗi → cả hai y nguyên; `GET /api/source` chặn `../`.
- [ ] Viết code → đạt. Commit.

### Task 3: Giao diện trình biên tập (`tools/editor/index.html`, `editor.js`, `editor.css`)

**Files:** Create `tools/editor/index.html`, `tools/editor/editor.js`, `tools/editor/editor.css`, `tools/test-editor-ui.js`; Modify `AGENTS.md` (ngoại lệ `.html` cho `tools/editor/index.html`, mô tả `database/corrections/`), `tools/tests/workspace-layout.test.js` (cho phép file html này), `database/README.md` (lệnh `node tools/editor/serve.js`).

- Danh sách bên trái (lọc dòng / tìm / trạng thái), bên phải bản ghi dạng cây với ô theo kiểu (số / chữ / danh sách / đúng-sai), nguồn [n] + "mở PDF" (qua `/api/source`), lịch sử sửa, bảng chỉ xem.
- Thay đổi tô màu; bảng "trước → sau"; Lý do* + Nguồn* bắt buộc; nút Đánh dấu Đã kiểm tra; Lưu hiện từng bước + kết quả; cảnh báo bảng phân việc; Cài đặt (tên người sửa, tự commit, tự dựng lại).
- Nhập phiếu: danh sách phiếu → mở bản ghi (tra `legacy` cho id runtime) → gợi ý trường có giá trị = "giá trị đang hiện" → Chấp nhận (mục set có proposalId) / Từ chối (`_rejected.json`).
- [ ] `test-editor-ui.js` (cổng 9356, máy chủ chạy trên bản sao database tạm, `build=false`, `commit=false`): tìm "MG", mở bản ghi, sửa `specifications.power_kw.max`, nhập lý do + nguồn, Lưu → sổ sửa có mục; Đánh dấu Đã kiểm tra → status reviewed; nhập phiếu mẫu (1 dòng mới + 1 dòng migrate) → mở đúng bản ghi.
- [ ] Đạt. Commit.

### Task 4: Phiếu đề xuất trong app + bỏ `initAdmin` + nhãn Đã kiểm tra

**Files:** Create `app/proposal.js`, `tools/test-proposal-ui.js`; Modify `app/app.js` (xóa `initAdmin`), `app/index.template` (xóa hộp mật khẩu / editor, thêm script `proposal.js`), `app/styles.css` (bỏ `admin-*` không dùng, thêm `proposal-*`), `app/spec-line-finder.js` (nút Đề xuất sửa + nhãn Đã kiểm tra), `tools/build-valve-pump-data.js`, `tools/build-gear-motor-data.js` (truyền `status`, `review`), `Material-Finder.html` (dựng lại).

**Interfaces — Produces:** `window.ProposalBox.open({ lineId, productId, productName, fields:[[nhãn, giá trị]] })`, `ProposalBox.list()`, `ProposalBox.exportFile()`; mọi dialog chi tiết có nút `[data-proposal-open]`. Với finder riêng, `proposal.js` tự gắn nút vào dialog chi tiết đang mở (MutationObserver trên `dialog[open]`), lấy nhãn / giá trị từ các hàng `th/td` của dialog.
- [ ] `test-proposal-ui.js` (cổng 9357): 3 dòng (gioăng tấm, động cơ & hộp số, béc phun) → Đề xuất sửa → phiếu vào danh sách bánh răng → xuất file có đủ trường; không còn `adminPassInput` và chuỗi mật khẩu; localStorage bị ném lỗi → vẫn xuất được.
- [ ] Thẻ / chi tiết dòng spec-line hiện "Đã kiểm tra · người · ngày" khi `status = reviewed` (test dữ liệu giả).
- [ ] `node tools/run-tests.js` đạt; dựng lại HTML + dist/web; commit; nhật ký + bảng.
