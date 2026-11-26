# Mã nguồn ứng dụng Material Finder

Thư mục này chỉ chứa những gì `Material-Finder.html` dùng khi chạy: giao diện (`index.template`, `*.css`), logic (`app.js`, `*-finder.js`, …), dữ liệu sinh từ database (`*-data.js`) và ảnh (`assets/`).

## Quy tắc

- Không đặt báo cáo, ghi chú, file thử hoặc catalogue nguồn vào đây.
- Dữ liệu chuẩn thuộc `database/catalogs`; catalogue/PDF gốc thuộc `database/sources`.
- File `*-data.js` là file sinh — không sửa tay. Mỗi biến dữ liệu chỉ có một bản `.js` (bản `.json` trùng đã bỏ 2026-11-26).
- Ảnh của các dòng cũ (béc phun, gioăng tấm…) được nhúng vào HTML theo danh sách `tools/build/embedded-assets.json`; thêm ảnh mới cho các dòng này thì thêm đường dẫn vào danh sách.
- Không tạo thêm file `.html`; workspace chỉ giữ `Material-Finder.html` ở thư mục gốc.

## Build và kiểm tra

Xem `database/README.md`, mục "Sau khi sửa database". Chạy toàn bộ kiểm tra:

```powershell
node tools/run-tests.js            # đầy đủ, gồm bài giao diện chạy Chrome
node tools/run-tests.js --nhanh    # bỏ bài giao diện
```

Các file cũ không còn dùng (bản sao lưu `app.js`, công cụ Python nhập béc phun, dữ liệu Lechler trung gian…) đã chuyển sang `tools/legacy/` và `database/legacy/app-cu/`.
