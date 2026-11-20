# VUHŽ Catalogue Extraction Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bóc tách toàn bộ thông số kỹ thuật công khai, ánh xạ rõ ràng từ catalogue và trang sản phẩm chính hãng VUHŽ vào 10 bản ghi `steel-equipment` hiện có.

**Architecture:** Giữ nguyên một bản ghi cho mỗi dòng/hệ thống; model con và bảng kích thước được lồng trong `specifications`. Dữ liệu cấp xưởng hoặc công nghệ được đặt trong khối có tên phạm vi rõ ràng, không biến thành giới hạn riêng của sản phẩm. PDF gốc lưu tại `database/sources/vuhz/`, còn `sources` của bản ghi giữ URL web, số trang và revision.

**Tech Stack:** JSON database, Node.js `node:test`, validator hiện hành, PyMuPDF/render PNG để kiểm tra PDF.

**Spec:** `docs/superpowers/specs/2026-11-19-vuhz-steel-equipment-data-design.md` và yêu cầu người dùng ngày 2026-11-19 “bóc tách hết”.

## Global Constraints

- Không sửa app, file sinh tự động hoặc `Material-Finder.html`.
- Không tạo thêm sản phẩm cho từng biến thể; bảng model con nằm trong `specifications.catalogue_size_table`, giữ chuỗi và đơn vị nguyên văn catalogue.
- Không suy luận nhãn cho kích thước hình vẽ nếu catalogue không gắn nhãn rõ.
- Giữ nguyên ba giá trị strand theo đúng phạm vi nguồn: foundry web 1–2, steelworks web 2–6, brochure 1–6.
- Giữ nguyên xung đột khối lượng một chi tiết profile: web 250 kg, brochure 350 kg.
- Trường không được hãng công bố phải ghi rõ là không có dải công khai, không điền số ước lượng.
- Mỗi dòng không có bảng theo cỡ phải có `catalogue_size_table: null` và lý do; mỗi dòng phải có ứng viên ảnh đúng nguồn hoặc lý do không có ảnh đúng.

## Review Focus

- Bảng bốn model VUN4 phải giữ đúng từng giá trị và đơn vị, không lệch cột.
- Thông số SH-D không được gán cho 3SH-D khi brochure chỉ đặt dưới tiêu đề SH-D.
- Giới hạn đúc ly tâm chung phải được đặt trong phạm vi `centrifugal_casting_capabilities`, không coi là giới hạn riêng của reduction roll.
- Giá trị strand và khối lượng profile mâu thuẫn phải tồn tại song song cùng nguồn.
- Roller Conveyors, Cooling Beds và Purging Plug Testing không được nhận các thông số catalogue không công bố riêng cho chúng.

---

### Task 1: Khóa contract thông số catalogue

**Files:**
- Modify: `tools/tests/vuhz-steel-equipment-data.test.js`

**Interfaces:**
- Consumes: 10 bản ghi VUHŽ hiện tại.
- Produces: Contract cho cấu trúc thông số chi tiết mà Task 2 phải đáp ứng.

- [ ] **Step 1: Viết test RED cho MLM và Stopper Rod Drive**

Khóa `catalogue_size_table` cho các điều kiện khuôn MLM và toàn bộ 17 thông số nguyên văn của bốn model VUN4; khóa tóm tắt dải, sensor, SH-D, cấu hình caster, feature/component và kích thước hình vẽ ánh xạ rõ.

- [ ] **Step 2: Viết test RED cho tám dòng còn lại**

Khóa ba phạm vi strand; accessory/service của feeder; quy trình MAWIS; porous-plug permeability; gas flow/control architecture; thiết kế theo tài liệu cho conveyor/cooling bed; giới hạn profile; năng lực đúc và bảo đảm chất lượng của reduction roll; lý do không có bảng theo cỡ và inventory ảnh.

- [ ] **Step 3: Chạy test để xác nhận RED**

Run: `node --test tools/tests/vuhz-steel-equipment-data.test.js`

Expected: FAIL vì các trường catalogue chi tiết chưa tồn tại.

- [ ] **Step 4: Commit contract RED**

Commit: `[codex] Khóa contract bóc tách catalogue VUHŽ`

### Task 2: Nhập toàn bộ thông số ánh xạ chắc chắn

**Files:**
- Modify: `database/_incoming/steel-equipment/vuhz-research.json`
- Modify: `database/catalogs/steel/steel-equipment/products.json`
- Local source archive: `database/sources/vuhz/*.pdf` (git-ignored)

**Interfaces:**
- Consumes: Contract Task 1 và PDF đã render/kiểm tra trực quan.
- Produces: 10 bản ghi có thông số công khai đầy đủ theo nguồn hiện có.

- [ ] **Step 1: Mở rộng MLM và Stopper Rod Drive**

Nhập toàn bộ bảng trang 11 của MLM; feature/diagnostic/condition trang 2–4; cấu hình trang 6–10. Nhập feature, component, kích thước rõ nghĩa trang 2 và toàn bộ bảng bốn VUN4 trang 3.

- [ ] **Step 2: Mở rộng Wire Feeders, MAWIS, Purging Plug và Gas Regulation**

Nhập đầy đủ accessory, service, application, ba phạm vi strand, xử lý khói/lọc của MAWIS, mục tiêu thử permeability và toàn bộ kiến trúc điều tiết khí công khai.

- [ ] **Step 3: Mở rộng Roller Conveyors, Cooling Beds, Special Rolled Sections và Reduction Rolls**

Nhập đầy đủ phạm vi thiết kế theo đơn hàng; surface/batch/circumscribed rectangle/diagram metadata của profile; vật liệu, finalization, giới hạn đúc, lợi ích và quality checks của reduction rolls với phạm vi rõ ràng.

- [ ] **Step 4: Chạy contract và validator để xác nhận GREEN**

Run: `node --test tools/tests/vuhz-steel-equipment-data.test.js && node tools/validators/validate-database.js`

Expected: PASS; validator báo 912 sản phẩm, 36 hãng sau lô Cardan mới nhất của Claude.

- [ ] **Step 5: Commit dữ liệu**

Commit: `[codex] Bóc tách đầy đủ catalogue VUHŽ`

### Task 3: Xác minh và bàn giao

**Files:**
- Modify: `docs/coordination/BANG-PHAN-VIEC.md`

**Interfaces:**
- Consumes: Dữ liệu Task 2 đã GREEN.
- Produces: Bàn giao có phạm vi nguồn, giới hạn công bố và kết quả kiểm tra.

- [ ] **Step 1: Chạy kiểm tra bắt buộc và toàn bộ test database**

Run: `node tools/validators/validate-database.js`

Run: `node --test tools/tests/database-foundation.test.js`

Run: `node --test tools/tests/*.test.js`

- [ ] **Step 2: Cập nhật bảng phân việc và nhật ký bàn giao**

Ghi số PDF đã lưu, những dòng không có dải tiêu chuẩn công khai, xung đột nguồn và tổng test.

- [ ] **Step 3: Commit bàn giao**

Commit: `[codex] Bàn giao bóc tách catalogue VUHŽ`
