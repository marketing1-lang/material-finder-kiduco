# Database Material Finder

`database/` là **nguồn dữ liệu chuẩn**. Các file dữ liệu trong `app/` (`*-data.js`, `*-data.json`) và `Material-Finder.html` đều được **sinh ra từ đây** — không sửa tay.

## Chỗ cần nhớ

- `_system`: danh sách nhóm, danh mục, hãng, đơn vị, schema, template và luật.
- `_incoming`: dữ liệu chưa được duyệt hoặc chưa chạy được trong app (vd. `_incoming/gasket-sheet/products.json`).
- `catalogs/<nhóm>/<danh mục>/products.json`: bản ghi sản phẩm. `specifications` giữ **nguyên văn** bản ghi runtime gốc.
- `catalogs/<nhóm>/<danh mục>/runtime/<BIẾN>.meta.json`: phần chung của biến dữ liệu runtime (không gồm danh sách sản phẩm).
- `kiduco/stock-policy.json`: danh mục tồn kho / ưu tiên do KIDUCO quy định.
- `sources`: catalogue, PDF, ảnh trang theo hãng (PDF và ảnh không đưa vào git).
- `legacy`: các file dữ liệu rời cũ được giữ để đối chiếu.
- `reports`: báo cáo; `reports/migration/runtime-baseline.json` là ảnh chuẩn dữ liệu app dùng cho test.

## Sau khi sửa database

```powershell
node tools/build/build-runtime-data.js --all       # sinh lại app/*-data.*
node tools/build/build-stock-policy.js             # sinh lại khối tồn kho trong app/app.js
node tools/build/build-standalone-html.js          # đồng bộ app/ -> Material-Finder.html
node tools/validators/validate-database.js
node --test tools/tests/database-foundation.test.js tools/tests/runtime-parity.test.js tools/tests/migration.test.js tools/tests/stock-policy.test.js tools/tests/standalone-html.test.js tools/tests/build-runtime.test.js tools/tests/check-links.test.js tools/tests/workspace-layout.test.js
```

Lưu ý: khi sửa thông số có chủ đích, test `runtime-parity` sẽ báo khác baseline. Khi đó cập nhật baseline bằng `node tools/migration/runtime-snapshot.js --write` sau khi đã kiểm tra thay đổi là đúng.

## Kiểm tra link chết

```powershell
node tools/validators/check-links.js
```

Kết quả ở `reports/verification/link-check.json`. Công cụ chỉ báo cáo, không chặn build.

## Không dùng

- `tools/rebuild-catalog-bundles.js`: chép ngược HTML → `app/`, sẽ ghi đè dữ liệu sinh từ database.
- `tools/build-single-file.js`: không còn khớp cấu trúc `Material-Finder.html` hiện tại.
- `tools/build-nozzle-data.py`: chỉ dùng để nhập lại từ PDF vào `_incoming`, không ghi đè `app/nozzle-data.*`.
