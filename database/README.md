# Database Material Finder

`database/` là **nguồn dữ liệu chuẩn**. Các file dữ liệu trong `app/` (`*-data.js`) và `Material-Finder.html` đều được **sinh ra từ đây** — không sửa tay.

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
node tools/build/build-standalone-html.js          # dựng Material-Finder.html hoàn toàn từ app/index.template + app/ (--check: chỉ kiểm tra)
node tools/editor/serve.js                         # trình biên tập dữ liệu cục bộ http://127.0.0.1:4317: tìm, sửa có lý do + nguồn, đánh dấu Đã kiểm tra, nhập phiếu đề xuất
node tools/apply-corrections.js                    # áp lại sổ sửa tay database/corrections khi validator báo sửa tay bị ghi đè
npx wrangler deploy --config tools/cloud/wrangler.toml   # đưa dist/web + kho phiếu phản hồi lên Cloudflare (hướng dẫn: docs/huong-dan/trien-khai-cloudflare.md)
node tools/cloud/local-server.js                    # chạy thử app + kho phiếu tại chỗ http://127.0.0.1:8787
node tools/build/build-web-folder.js               # dựng dist/web/ (web nhiều file, mỗi file ≤ 25 MB) để kéo thả lên Cloudflare Pages; không đưa vào git
node tools/run-tests.js                            # validator + toàn bộ tools/tests + mọi tools/test-*.js (lần lượt)
node tools/run-tests.js --nhanh                   # bỏ bài giao diện chạy Chrome; thêm tên dòng để lọc, vd. `node tools/run-tests.js cardan`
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

- Mọi file trong `tools/legacy/` (xem `tools/legacy/README.md`): công cụ nhập một lần và bộ dựng cũ, ghi thẳng vào `app/` / HTML, sẽ ghi đè dữ liệu sinh từ database.
- `tools/build-nozzle-data.py`: chỉ dùng để nhập lại từ PDF vào `_incoming`, không ghi đè `app/nozzle-data.*`.
