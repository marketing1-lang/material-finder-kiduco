# Locking Assembly Data Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bổ sung 14 dòng KTR CLAMPEX có nguồn vào database `locking-assembly` mà chưa đưa lên giao diện.

**Architecture:** Lưu inventory nghiên cứu trong `_incoming`, sau đó biên soạn bản ghi model-family vào catalog. Test riêng kiểm tra phạm vi, registry, trạng thái, nguồn và giới hạn kỹ thuật; validator hiện hành kiểm tra schema chung.

**Tech Stack:** JSON, Node.js `node:test`, validator database hiện hành.

**Spec:** `docs/superpowers/specs/2026-11-18-locking-assembly-data-design.md`

## Global Constraints

- Không sửa registry, runtime, `app/` hoặc `Material-Finder.html`.
- Chỉ dùng brand `ktr` và category `locking-assembly` đã có.
- Không suy luận thông số; trường thiếu nguồn phải bỏ.
- Mọi bản ghi là `needs-review` và có ít nhất một nguồn HTTPS chính thức.
- Không đưa KTR 700 vào catalog `locking-assembly`.

## Review Focus

- Thiếu hoặc thừa model phải bị test phát hiện bằng tập 14 ID cố định.
- Internal/external bị phân loại sai phải bị test phát hiện qua `assembly_type`.
- Brand/category ngoài registry phải bị validator chặn.
- Nguồn không phải HTTPS hoặc không thuộc inventory phải bị test chặn.
- Mô-men âm, không hữu hạn hoặc min lớn hơn max phải bị test chặn.

---

### Task 1: Inventory nghiên cứu

**Files:**
- Create: `database/_incoming/locking-assembly/research.json`
- Create: `tools/tests/locking-assembly-data.test.js`

**Interfaces:**
- Consumes: registry `locking-assembly`/`ktr` và nguồn chính thức KTR.
- Produces: 14 ID, kiểu khóa và URL nguồn để Task 2 biên soạn catalog.

- [ ] Viết test inventory: đúng 14 ID, 12 internal, 2 external, brand/category đúng và mọi URL là HTTPS.
- [ ] Chạy `node --test tools/tests/locking-assembly-data.test.js`; xác nhận FAIL vì chưa có inventory.
- [ ] Tạo `research.json` với 14 dòng KTR CLAMPEX và URL đối chiếu.
- [ ] Chạy lại test; xác nhận phần inventory PASS.
- [ ] Commit `[codex] Nghiên cứu dữ liệu khóa trục côn KTR CLAMPEX`.

### Task 2: Catalog model-family

**Files:**
- Modify: `database/catalogs/industrial/locking-assembly/category.json`
- Modify: `database/catalogs/industrial/locking-assembly/products.json`
- Modify: `tools/tests/locking-assembly-data.test.js`
- Modify: `tools/tests/database-foundation.test.js`

**Interfaces:**
- Consumes: inventory Task 1.
- Produces: 14 bản ghi `needs-review`; metadata category `partial`; tổng database 698 sản phẩm.

- [ ] Thêm test catalog: mọi inventory được promote đúng một lần, trường kỹ thuật hợp lệ, không có `legacy`, KTR 700 bị loại.
- [ ] Chạy test; xác nhận FAIL vì catalog đang rỗng.
- [ ] Biên soạn 14 bản ghi, chuyển metadata sang `partial`, cập nhật tổng sản phẩm nền tảng lên 698.
- [ ] Chạy test dữ liệu, validator và `database-foundation.test.js`; xác nhận PASS.
- [ ] Commit `[codex] Bổ sung catalog khóa trục côn KTR CLAMPEX`.

### Task 3: Xác minh và bàn giao

**Files:**
- Modify: `docs/coordination/BANG-PHAN-VIEC.md`

**Interfaces:**
- Consumes: catalog đã kiểm tra từ Task 2.
- Produces: nhật ký bàn giao và bằng chứng test.

- [ ] Chạy toàn bộ test trong `tools/tests` và validator database.
- [ ] Xác nhận diff nhiệm vụ không chứa `app/`, runtime hay `Material-Finder.html`.
- [ ] Cập nhật bảng phân việc thành `xong` và thêm nhật ký nguồn/phạm vi/số bản ghi.
- [ ] Commit `[codex] Bàn giao dữ liệu khóa trục côn`.
