# Mã nguồn ứng dụng Material Finder

Thư mục này chứa giao diện, logic tính năng, dữ liệu runtime và tài sản đang được nhúng vào `Material-Finder.html`.

## Quy tắc

- Không đặt báo cáo hoặc catalogue nguồn mới vào đây.
- Dữ liệu chuẩn mới thuộc `database/catalogs`.
- Catalogue/PDF gốc thuộc `database/sources`.
- Không tạo thêm file `.html`; workspace chỉ giữ `Material-Finder.html` ở thư mục gốc.

## Build

- `node tools/build-single-file.js`: cập nhật dữ liệu và script trong file HTML duy nhất.
- `node tools/rebuild-catalog-bundles.js`: đồng bộ các bundle chuyên biệt và có thể sinh `app/index.template` phục vụ build modular.
- `python app/tools/build-material-finder-standalone.py`: build từ `app/index.template` khi template đã được sinh.

