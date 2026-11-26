# Công cụ cũ — không dùng

Giữ lại để đối chiếu lịch sử. **Không chạy** các công cụ này: chúng ghi thẳng vào `app/` và `Material-Finder.html`, bỏ qua database, sẽ ghi đè dữ liệu sinh từ `database/catalogs`.

| File | Việc từng làm |
|---|---|
| `build-single-file.js` | Dựng HTML từ JSON trong `app/` (thay bằng `tools/build/build-standalone-html.js`) |
| `rebuild-catalog-bundles.js` | Chép ngược HTML → `app/` |
| `jeil-*.js`, `frenzelit-*.js`, `jp-kr-*.js` | Nhập một lần gioăng tấm JEIL, Frenzelit, TOMBO/VALQUA/TAEHWA (báo cáo ở `docs/reports/`) |
| `prune-non-sheet.js`, `drop-products.js` | Dọn bản ghi gioăng tấm một lần (báo cáo ở `database/reports/maintenance/`) |
| `to-webp.py` | Chuyển ảnh sang WebP cho các lần nhập trên |
| `app-tools/*.py` | Dựng HTML và nhập dữ liệu béc phun Lechler/CYCO đời đầu (từng nằm ở `app/tools/`; đường dẫn bên trong chưa sửa theo vị trí mới) |
| `app-cu/` | File từng nằm trong `app/` nhưng không được nạp: bản sao lưu `app.pre-catalog-restructure.js`, `index.css`, `manifest.webmanifest`, `favicon.svg`, `test-profile.js` |

Dữ liệu trung gian đi kèm (ghi chú, SQLite Klinger, dữ liệu Lechler) nằm ở `database/legacy/app-cu/`.
