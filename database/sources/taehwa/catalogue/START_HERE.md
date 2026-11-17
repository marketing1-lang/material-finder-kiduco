# TAEHWA - gói dữ liệu cho Antigravity

Tên trong nguồn: TaeHwa Kalpa Seal Co., Ltd.; người dùng gọi Taewah. Dùng TAEHWA làm brand chuẩn và các cách viết khác làm từ khóa tìm kiếm để tránh tạo hai hãng.

Giải nén toàn bộ thư mục và đưa cho Antigravity cùng PROMPT_ANTIGRAVITY.md.

- `taehwa-catalog.json`: dữ liệu chính, 63 bản ghi mã, điều kiện giới hạn và nguồn thông số.
- `products/`: JSON riêng từng mã; `product-catalog.md`: danh mục đọc nhanh.
- `chemical-compatibility.json` và `.md`: 126 môi chất, 7 cột sản phẩm/dòng, giữ A/B/C và ô trống.
- `image-index.json`, `assets/products/`: 45 ảnh sản phẩm được xác định theo vùng trang hoặc ảnh gốc đầy đủ; ảnh chung/biến thể có nhãn phạm vi.
- `source-pages/`, `source-pages.json`, `catalogue-text.md`: toàn bộ chữ trích xuất của 56 trang.
- `assets/pages/`: ảnh đầy đủ từng trang, gồm cả bảng/chữ Hàn/certificates khó trích chữ.
- `tables.json`: 106 vùng bảng thô, chưa kiểm chứng toàn bộ ô; có bảng gộp ô bị trích thiếu.
- `assets/extracted/`: 1786 đối tượng raster nguyên gốc; nhiều đối tượng chỉ là mảnh ảnh, không dùng trực tiếp làm ảnh sản phẩm.
- `source/TAEHWA-Catalogue-Rev201805.pdf`: PDF nguyên vẹn, SHA-256 trong manifest.
- `DATA_DICTIONARY.md`, `appendix-index.json`, `validation-report.json`: quy ước, phụ lục và kiểm tra.

62 mã theo chỉ mục. Mã bổ sung TH4000M xuất hiện ở bảng chi tiết nhưng chỉ mục dùng TH4000W cho loại wire-mesh. Hai bản ghi giữ xung đột nguồn; KHÔNG khẳng định hai SKU riêng hoặc tự gộp chúng. Biến thể TH4029 soft/glass-filled và TH4039 A/B giữ riêng trong variants.

Nguồn ghi Rev. 201805 (tháng 05/2018). Không dùng ngày tạo PDF 2026 làm phiên bản catalogue. Chưa kiểm tra hiệu lực chứng chỉ, tình trạng bán hàng hay thông số hiện hành.

Giới hạn đỉnh ngắn hạn của các gioăng sợi tách khỏi giới hạn liên tục. Đồ thị p-T giữ ảnh, chưa số hóa. Một số chữ Hàn và tiêu đề Anh trích ra CID lỗi font: giữ nguyên để đối chiếu, không tự đoán lại chữ hoặc dịch thành dữ liệu kỹ thuật. Thông tin chuẩn hóa tập trung phần tiếng Anh đọc được và bảng đã xem ảnh.
