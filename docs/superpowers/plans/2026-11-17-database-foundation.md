# Database Foundation Implementation Plan

**Spec:** `docs/superpowers/specs/2026-11-17-database-foundation-design.md`

**Goal:** Dựng khung database 37 danh mục cùng quy tắc AI và validator, không tác động dữ liệu/application hiện hành.

**Global constraints:** Không xóa hoặc di chuyển file cũ; không sửa `Material-Finder.html`; không nhập dữ liệu sản phẩm thật trong đợt này; mọi code validator phải theo TDD.

## Task 1: Khóa yêu cầu bằng kiểm thử

**Files:**
- Create: `tools/tests/database-foundation.test.js`

1. Viết test yêu cầu registry có 4 nhóm, 37 danh mục và ID duy nhất.
2. Viết test yêu cầu mỗi danh mục có `category.json` và `products.json` rỗng.
3. Viết test gọi validator trên database thật.
4. Viết test fixture sai để chứng minh validator từ chối sản phẩm thiếu nguồn và sai danh mục.
5. Chạy `node --test tools/tests/database-foundation.test.js`.

Expected: FAIL vì cấu trúc và validator chưa tồn tại.

## Task 2: Tạo registry, schema, template và khung danh mục

**Files:**
- Create: `database/README.md`
- Create: `database/_system/groups.json`
- Create: `database/_system/categories.json`
- Create: `database/_system/brands.json`
- Create: `database/_system/units.json`
- Create: `database/_system/schemas/*.schema.json`
- Create: `database/_system/templates/*.template.json`
- Create: `database/_system/rules/*.md`
- Create: `database/_incoming/README.md`
- Create: `database/catalogs/<group>/<category>/category.json`
- Create: `database/catalogs/<group>/<category>/products.json`

1. Tạo 4 nhóm và 37 danh mục theo app hiện tại.
2. Tạo schema và template sản phẩm có nguồn bắt buộc.
3. Tạo các file danh mục rỗng.
4. Chạy lại test cấu trúc.

Expected: Các test cấu trúc đạt; test validator vẫn FAIL vì validator chưa tồn tại.

## Task 3: Viết validator không dependency

**Files:**
- Create: `tools/validators/validate-database.js`

1. Đọc và parse toàn bộ registry.
2. Kiểm tra ID, quan hệ group/category, đường dẫn và file bắt buộc.
3. Kiểm tra sản phẩm, nguồn, brand, trạng thái và ID trùng.
4. Hỗ trợ `--root <database-path>` để test fixture hoặc database thật.
5. Chạy `node --test tools/tests/database-foundation.test.js`.

Expected: PASS toàn bộ.

## Task 4: Hướng dẫn AI và người dùng

**Files:**
- Create: `AGENTS.md`
- Update: `database/README.md`
- Create: `docs/maintenance/database-guide-vi.md`

1. Cấm AI sửa HTML/generated hoặc tự bịa dữ liệu.
2. Quy định luồng `_incoming` → kiểm tra → catalog.
3. Giải thích cách thêm danh mục, hãng và sản phẩm bằng tiếng Việt đơn giản.
4. Chạy validator và test đầy đủ.

Expected: Validator exit 0; test exit 0.

## Task 5: Kiểm chứng không ảnh hưởng ứng dụng cũ

1. Xác nhận `Material-Finder.html` vẫn là HTML duy nhất.
2. Xác nhận SHA-256 của HTML không thay đổi so với mốc trước triển khai.
3. Parse toàn bộ JSON mới.
4. Chạy `node tools/validators/validate-database.js`.
5. Chạy `node --test tools/tests/database-foundation.test.js`.

Expected: 1 HTML; SHA-256 `72337D5D3FAC1758DE3355219122BF53A86F0EA436B8965DE4C81CAEE7FE4C8F`; mọi kiểm tra exit 0.

