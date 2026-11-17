# TOMBO: gói dữ liệu cho Antigravity

Giải nén toàn bộ thư mục. Đưa thư mục cho Antigravity và dùng `PROMPT_ANTIGRAVITY.md`.

- `tombo-catalog.json`: dữ liệu chính, thông số đã chuẩn hóa có nguồn; 67 mã/dòng sản phẩm.
- `products/`: một JSON cho mỗi mã; không cần đọc hết catalogue để tìm một sản phẩm.
- `product-catalog.md`: danh mục đọc nhanh và thông số mẫu.
- `material-grades.json`: 19 cấp vật liệu theo đúng phạm vi gioăng cắt hoặc O-ring.
- `source-pages/`, `source-pages.json`, `catalogue-text.md`: toàn bộ chữ trích xuất theo trang.
- `tables.json`: 418 vùng bảng tự động trích xuất, giữ ô và tọa độ; có cả vùng bị nhận nhầm và ô bị mất.
- `assets/pages/`: ảnh của đủ 121 trang, dùng để đọc bảng gộp ô, ký hiệu, chú thích và đồ thị.
- `assets/extracted/`, `image-index.json`: ảnh raster gốc và ánh xạ ảnh nhận diện được; không coi mọi ảnh là ảnh sản phẩm.
- `source/TOMBO-Gaskets-English.pdf`: bản gốc nguyên vẹn, có SHA-256 trong manifest.
- `appendix-index.json`: bảng kích thước/tham chiếu thiết kế, tách khỏi danh mục sản phẩm.
- `DATA_DICTIONARY.md`, `validation-report.json`: cách hiểu dữ liệu và kết quả kiểm tra.

60 mã theo chỉ mục, 7 mã bổ sung nêu rõ trong phần chi tiết: 1120-LN, 1995-W, 1210-A, 1215-A, 2675, 9082, 9094. Các hậu tố khác giữ trong variants thay vì tạo mọi tổ hợp mã. Bốn cấu hình có dấu gạch ngang trong cột mã giữ ở custom_configurations.

Ngày phát hành chưa được xác nhận; mã bìa sau giữ nguyên. Ngày tạo file PDF không được dùng làm năm catalogue. Trang in 66 không có trong file được cung cấp; từ PDF 67 số trang in trùng số trang PDF.

Giới hạn nhiệt độ/áp suất độc lập không tạo thành miền p-T; đồ thị chưa số hóa. Thông số đo mẫu không phải giá trị bảo đảm. Các tuyên bố tiêu chuẩn giữ phạm vi như bản in và chưa xác minh hiệu lực hiện tại. Tất cả sản phẩm đều tắt tự động chấp nhận ứng dụng.
