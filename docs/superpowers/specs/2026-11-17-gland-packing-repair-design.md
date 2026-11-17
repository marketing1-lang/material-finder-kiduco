# Thiết kế sửa mục Dây tết chèn

## Mục tiêu

Khôi phục giao diện Dây tết chèn trên máy tính và điện thoại, sửa bộ lọc để không trộn giới hạn van/bơm/tịnh tiến, và thay dữ liệu suy đoán bằng dữ liệu có nguồn hãng hoặc trạng thái cần xác minh.

## Phạm vi

- Giữ đúng một file HTML phát hành là `Material-Finder.html`.
- Giao diện Dây tết chèn có lớp CSS riêng, lưới thẻ riêng và responsive riêng.
- Bộ lọc áp suất/tốc độ bắt buộc xét theo loại thiết bị đã chọn.
- Tồn kho không được mặc định là có hàng; hiển thị `Chưa xác nhận tồn kho`.
- Dữ liệu chuẩn nằm trong `database/catalogs/sealing/gland-packing/products.json`; `app/gland-packing-data.js` là file sinh tự động.
- Thông số không có bằng chứng được để trống và bản ghi dùng `needs-review`.

## Phương án

1. Chỉ thêm CSS vào mã hiện tại: nhanh nhưng tiếp tục giữ dữ liệu và kiến trúc sai.
2. Sửa trực tiếp file `*-data.js`: chạy được nhưng vi phạm quy tắc database của workspace.
3. Tạo nguồn dữ liệu chuẩn trong database, sinh runtime, sửa finder và CSS, rồi dựng lại HTML: được chọn vì giải quyết cả nguyên nhân giao diện lẫn dữ liệu và giữ cấu trúc lâu dài.

## Kiến trúc

`products.json` lưu bản ghi có nguồn và thông số theo từng chế độ thiết bị. Script build chuyển các bản ghi đó thành `window.GLAND_PACKING_DATA`. Finder chỉ dùng trường tương ứng với loại thiết bị. CSS `gland-*` chịu trách nhiệm toàn bộ bộ lọc, thẻ và responsive, không dùng các selector `nozzle-*` không tồn tại.

## Tiêu chí hoàn tất

- 17 bản ghi hợp lệ, trong đó mã chưa xác minh không có thông số giả.
- Các giá trị đã đối chiếu cho KLINGER, Chesterton, TEADIT và VALQUA khớp tài liệu hãng.
- Bài kiểm thử chứng minh bộ lọc bơm không dùng áp suất van.
- Trên desktop có lưới thẻ có khung; trên mobile không tràn ngang và bộ lọc có thể thu gọn.
- Database validator, toàn bộ test liên quan và bản HTML độc lập đều đạt.

