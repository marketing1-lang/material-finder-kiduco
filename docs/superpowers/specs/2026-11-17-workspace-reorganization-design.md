# Thiết kế sắp xếp toàn bộ workspace

## Mục tiêu

Thư mục gốc chỉ còn hai file điều phối/sử dụng và bốn thư mục chính:

```text
AGENTS.md
Material-Finder.html
app/
database/
docs/
tools/
```

## Ánh xạ

- `klinger-material-finder` → `app`
- Các gói `*-Antigravity` → `database/sources/<brand>/...`
- `garlock-review` → `database/sources/garlock/review`
- JSON dữ liệu rời ở root → `database/legacy/catalogs`
- JSON báo cáo → `database/reports/<loại>`
- Báo cáo Markdown → `docs/reports`

## An toàn

- Di chuyển, không xóa dữ liệu.
- Kiểm tra tổng số file và tổng byte trước/sau.
- Cập nhật các script dùng đường dẫn cứng.
- Giữ duy nhất `Material-Finder.html` là file HTML.
- Không thay đổi nội dung `Material-Finder.html` trong đợt sắp xếp.

## Ruling khi triển khai

Sau khi di chuyển, dữ liệu runtime còn 459 tham chiếu tới các thư mục nguồn cũ. Giữ nguyên HTML sẽ làm các liên kết truy vết bị hỏng, vì vậy chỉ các tiền tố đường dẫn nguồn trong `app/materials-data.json`, `app/materials-data.js` và `Material-Finder.html` được đổi sang `database/sources/...`. Giao diện, sản phẩm và logic không thay đổi; SHA-256 của HTML thay đổi do các chuỗi đường dẫn dài hơn.


