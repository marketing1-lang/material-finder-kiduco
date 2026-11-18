# Locking Assembly App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đưa toàn bộ catalog `locking-assembly` lên app và `Material-Finder.html` bằng pipeline sinh dữ liệu một chiều từ database.

**Architecture:** Một builder Node.js chuẩn hóa database thành global runtime, finder riêng thực hiện lọc/render/chi tiết/so sánh, còn `app/app.js` chỉ điều phối kích hoạt dòng. `app/index.template` là nguồn HTML và bộ build standalone nhúng các file app vào `Material-Finder.html`.

**Tech Stack:** JSON, JavaScript thuần, Node.js, Chrome DevTools Protocol, `node:assert`.

**Spec:** `docs/superpowers/specs/2026-11-18-locking-assembly-app-design.md`

## Global Constraints

- Chờ Claude commit và bàn giao dữ liệu MAV/REACH/ETP/Ringfeder trước khi sinh runtime cuối.
- Không sửa database hoặc test database thuộc việc Claude.
- Database là nguồn dữ liệu duy nhất; không sửa tay `app/locking-assembly-data.js` hay dữ liệu inline trong HTML.
- Không tạo thêm file `.html`.
- Bản ghi thiếu giới hạn kỹ thuật không vượt qua bộ lọc tương ứng.
- Không vẽ hình sản phẩm giả khi chưa có ảnh nguồn.

## Review Focus

- Sản phẩm thiếu mô-men tối đa không được lọt khi người dùng nhập mô-men yêu cầu.
- Sản phẩm thiếu đủ hai biên đường kính hoặc nhiệt độ không được lọt bộ lọc tương ứng.
- Giá trị đúng biên min/max vẫn phải được giữ.
- Chuyển dòng sản phẩm nhiều lần không được để finder/khay so sánh cũ chồng lên dòng khác.
- Runtime và standalone HTML phải chứa đúng toàn bộ ID database, không bỏ hoặc nhân đôi bản ghi.

---

### Task 1: Builder database → runtime

**Files:**
- Create: `tools/test-locking-assembly-build.js`
- Create: `tools/build-locking-assembly-data.js`
- Create (generated): `app/locking-assembly-data.js`

**Interfaces:**
- Consumes: `database/catalogs/industrial/locking-assembly/products.json`.
- Produces: `buildLockingAssemblyData({write})` và `window.LOCKING_ASSEMBLY_DATA` với các trường lựa chọn, nguồn, ảnh, ghi chú.

- [ ] Viết test thất bại: builder chưa tồn tại; runtime phải giữ đúng ID/thứ tự, brand, model, dải trục, mô-men, nhiệt độ, loại khóa, axial shift, nguồn và giá trị `null` khi chưa công bố.
- [ ] Chạy `node tools/test-locking-assembly-build.js`; xác nhận FAIL vì thiếu module.
- [ ] Viết builder tối thiểu và sinh file runtime.
- [ ] Chạy lại test; xác nhận PASS.
- [ ] Commit `[codex] Thêm runtime dữ liệu khóa trục côn` chỉ với builder, test và file sinh.

### Task 2: Finder và quy tắc lọc

**Files:**
- Create: `tools/test-locking-assembly-finder.js`
- Create: `app/locking-assembly-finder.js`

**Interfaces:**
- Consumes: `LOCKING_ASSEMBLY_DATA.products`.
- Produces: `window.LockingAssemblyFinder = {create, matchesProduct}`.

- [ ] Viết test thất bại cho tìm kiếm, loại khóa, hãng, axial shift, mô-men, đường kính và nhiệt độ; dùng fixture literal có cả giới hạn đầy đủ, đúng biên và giá trị thiếu.
- [ ] Chạy `node tools/test-locking-assembly-finder.js`; xác nhận FAIL vì finder chưa tồn tại.
- [ ] Viết `matchesProduct(product, state)` tối thiểu rồi phần render filter/card/detail/compare trong `create()`.
- [ ] Chạy lại test; xác nhận PASS.
- [ ] Commit `[codex] Thêm bộ tra cứu khóa trục côn`.

### Task 3: Tích hợp app và standalone HTML

**Files:**
- Create: `tools/test-locking-assembly-ui.js`
- Modify: `app/app.js`
- Modify: `app/index.template`
- Modify: `app/styles.css` nếu cần quy tắc riêng nhỏ nhất
- Modify: `tools/build/build-standalone-html.js` chỉ khi cần nhúng ảnh local
- Modify: `tools/test-compare-uniform-ui.js`
- Modify (generated): `Material-Finder.html`

**Interfaces:**
- Consumes: `window.LOCKING_ASSEMBLY_DATA`, `window.LockingAssemblyFinder.create()`.
- Produces: dòng `locking_assembly` active, vùng `lockingAssemblyFilters` / `lockingAssemblyResults`, chi tiết và so sánh trong app độc lập.

- [ ] Viết UI test thất bại: chọn dòng phải bỏ placeholder, hiện đủ số thẻ, filter đúng các trường, lọc/đặt lại hoạt động, chi tiết mở/đóng, mọi thẻ có nút so sánh.
- [ ] Chạy `node tools/test-locking-assembly-ui.js`; xác nhận FAIL vì dòng vẫn planned.
- [ ] Thêm script/vùng DOM và điều phối activate/deactivate/reset vào app.
- [ ] Sinh runtime rồi chạy `node tools/build/build-standalone-html.js`.
- [ ] Chạy UI test và test compare uniform; xác nhận PASS.
- [ ] Commit `[codex] Đưa khóa trục côn lên Material Finder`.

### Task 4: Xác minh và bàn giao

**Files:**
- Modify: `docs/coordination/BANG-PHAN-VIEC.md`

**Interfaces:**
- Consumes: app đã tích hợp và catalog database cuối.
- Produces: bằng chứng kiểm thử và nhật ký cho AI tiếp theo.

- [ ] Chạy validator database, test builder/finder/UI, toàn bộ `tools/tests`, test đồng bộ standalone và `git diff --check`.
- [ ] Kiểm tra `Material-Finder.html` là file HTML duy nhất và mọi ID runtime khớp database.
- [ ] Cập nhật trạng thái `xong`, ghi rõ số bản ghi/hãng, pipeline build và lệnh cần chạy khi database thay đổi.
- [ ] Commit `[codex] Bàn giao giao diện khóa trục côn`.

