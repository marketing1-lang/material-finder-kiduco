# JEIL E&S — dữ liệu cho Antigravity

Giải nén toàn bộ gói, đưa thư mục này cho Antigravity và dùng `PROMPT_ANTIGRAVITY.md` làm yêu cầu nhập dữ liệu.

Nguồn duy nhất: file người dùng cung cấp `JES-SEAL (1).pdf`, 73 trang. Brand chuẩn là **JEIL**, nhà sản xuất ghi trong nguồn là **JEIL E&S**. JES-SEAL là tên tài liệu, không tạo thêm hãng riêng.

Gói gồm:

- `jeil-catalog.json`: 152 bản ghi, gồm 140 mã/bản ghi theo danh mục và 12 mẫu mã dòng có ký tự □. Một số mã còn phải chọn vật liệu/cấu hình; **152 không đồng nghĩa 152 SKU hoàn chỉnh**.
- `products/`: JSON riêng từng bản ghi; `product-catalog.md`: danh mục đọc nhanh.
- `chemical-compatibility.json` / `.md`: 132 môi chất, 7 cột mã, 867 ô A/B/C có dữ liệu; ô trống giữ `null`.
- `rubber-properties-compatibility.json`: cơ tính và bảng định tính riêng cho 8 elastomer; không trộn thang ◎/◯/△/X với A/B/C.
- `image-index.json`, `assets/products/`: 55 ảnh/sơ đồ (34 vùng cắt trang và 21 ảnh packing gốc), gắn cho 136 bản ghi. Ảnh dùng chung có phạm vi; không phải mỗi mã có ảnh riêng.
- `assets/pages/`, `source-pages/`, `source-pages.json`, `catalogue-text.md`: ảnh và chữ của toàn bộ 73 trang để kiểm tra lại nội dung, bảng và đồ thị.
- `tables.json`: 209 vùng bảng trích tự động. Đây là dữ liệu thô, có ô gộp/trích thiếu; ưu tiên trường chuẩn hóa có nguồn và ảnh trang.
- `source/JEIL-JES-SEAL.pdf`: PDF gốc không sửa đổi.
- `DATA_DICTIONARY.md`, `appendix-index.json`, `validation-report.json`, `manifest.json`: quy ước, phụ lục, kết quả kiểm tra và mã kiểm tra file.

Điểm cần biết:

- Thiếu trang in 09 về JIC 6000W trong PDF đã cung cấp. Mã và cơ tính lấy từ chỉ mục/bảng tổng hợp; không suy đoán T/P từ mã khác.
- Tách nhiệt độ liên tục, nhiệt độ/áp suất đỉnh ngắn hạn, áp suất thử và giới hạn theo điều kiện. Đồ thị P–T chưa số hóa.
- Không xác định được ngày phát hành của cả catalogue. “04 March 2014” chỉ in tại trang JIC 4201-HT; ngày chỉnh sửa PDF 2022 không phải phiên bản catalogue.
- Một số phần tiếng Anh bị cắt hoặc trích chữ không đầy đủ. Toàn bộ ảnh trang và PDF gốc được giữ để đối chiếu; không có tuyên bố đã OCR/chuẩn hóa mọi dòng.
- Chưa xác minh thông số/chứng chỉ hiện hành. Các trường chưa rõ được giữ `null` và có ghi chú.

Đây là gói bàn giao dữ liệu. File Material-Finder.html và website chưa được chỉnh từ yêu cầu này.
