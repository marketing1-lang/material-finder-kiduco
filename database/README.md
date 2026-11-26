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

Có hai loại dòng sản phẩm, build khác nhau:

- **Dòng đã migrate** (`migrationStatus: complete`: gioăng tấm, gioăng xoắn, béc phun, đệm khớp nối, khớp nối trục, motor giảm tốc, CinchSeal, bạc chắn ổ bi): sinh bằng `build-runtime-data.js` và được test `runtime-parity` so với baseline.
- **Dòng mới** (`partial`: cáp xích, Cardan, khóa trục côn, màng cao su, phớt, Evertz, BEDA, VUHŽ…): mỗi dòng có builder riêng `tools/build-<dòng>-data.js` → `app/<dòng>-data.js`, kèm `tools/test-<dòng>-build.js` / `-ui.js`. Dây tết chèn cũng có builder riêng (`build-gland-packing-data.js`).

Bản dịch hiển thị tiếng Việt: `catalogs/<nhóm>/<danh mục>/translations.vi.json`, giữ `products.json` nguyên văn.

- Dòng mới: builder áp bản dịch khi xuất dữ liệu (`tools/lib/display-translations.js`).
- Dòng đã migrate: `"mode": "display"` — dịch ở bước hiển thị (`app/display-translator.js`), **không** dịch trong dữ liệu vì `app.js` dùng chữ tiếng Anh cho bộ lọc, STAMP, bảng hóa chất.

```powershell
node tools/build/build-runtime-data.js --all       # dòng đã migrate: sinh lại app/*-data.*
node tools/build-<dòng>-data.js                    # dòng mới: chạy builder của dòng vừa sửa
node tools/build-display-translations.js           # nếu sửa translations.vi.json chế độ display
node tools/build/build-stock-policy.js             # sinh lại khối tồn kho trong app/app.js
node tools/build/build-standalone-html.js          # đồng bộ app/ -> Material-Finder.html (giữ đúng thứ tự script theo index.template)
node tools/validators/validate-database.js
node --test tools/tests/database-foundation.test.js tools/tests/runtime-parity.test.js tools/tests/migration.test.js tools/tests/stock-policy.test.js tools/tests/standalone-html.test.js tools/tests/build-runtime.test.js tools/tests/check-links.test.js tools/tests/workspace-layout.test.js
```

Lưu ý: khi sửa thông số có chủ đích, test `runtime-parity` sẽ báo khác baseline. Khi đó cập nhật baseline bằng `node tools/migration/runtime-snapshot.js --write` sau khi đã kiểm tra thay đổi là đúng.

## Kiểm tra link chết

```powershell
node tools/validators/check-links.js
```

Kết quả ở `reports/verification/link-check.json`. Công cụ chỉ báo cáo, không chặn build.

## Nguồn tài liệu cho web (giai đoạn 2)

Web mới phải hiển thị **`sources` của bản ghi database** (đã thay link ổ đĩa bằng link web). **Không** hiển thị `specifications.sources` hay các link trong `specifications`: đó là dữ liệu runtime cũ, còn 246 đường dẫn `C:/Users/...` (TOMBO, Valqua, TAEHWA, JEIL) chỉ mở được trên máy chủ dự án và lộ đường dẫn thư mục máy tính.

## Không dùng

- `tools/migration/migrate-runtime.js` cho danh mục đã `complete`: công cụ sẽ từ chối; `--force` chỉ dùng khi thật sự cần dựng lại từ baseline (giữ lại `status`, `applications`, `notes` và bản ghi thêm tay).

- `tools/rebuild-catalog-bundles.js`: chép ngược HTML → `app/`, sẽ ghi đè dữ liệu sinh từ database.
- `tools/build-single-file.js`: không còn khớp cấu trúc `Material-Finder.html` hiện tại.
- `tools/build-nozzle-data.py`: chỉ dùng để nhập lại từ PDF vào `_incoming`, không ghi đè `app/nozzle-data.*`.
