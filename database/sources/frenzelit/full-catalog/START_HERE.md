# Frenzelit — gói dữ liệu cho Antigravity

Giải nén toàn bộ thư mục và đưa cho Antigravity cùng `PROMPT_ANTIGRAVITY.md`.

Đây là tổng hợp **dữ liệu đã thu thập ngày 15.10.2026**, đóng gói ngày 28.10.2026. Không phải lần kiểm tra mới toàn bộ website/catalogue. Chưa đưa Frenzelit trở lại file HTML hoặc website.

- `frenzelit-catalog.json`: 25 vật liệu có TDS riêng, thuộc 7 dòng: novapress, novaone, novatec, novaphit, novaflon, novamica và novaform. Phạm vi này không bao gồm mọi sản phẩm Frenzelit trên toàn cầu.
- `products/`, `product-catalog.md`: JSON từng vật liệu và bản danh mục đọc nhanh. Có thành phần, giới hạn theo phạm vi, cơ tính theo chiều dày thử, tiêu chuẩn/tuyên bố và nguồn.
- `chemical-compatibility.json` / `.md`: 1.196 môi chất trong danh sách novaDISC; 1.195 môi chất có phản hồi đã lưu. **Ammonium carbamide, ID68, thiếu phản hồi**, không được hiểu là không tương thích.
- `pt-curves.json`, `pt-points.md`: 149 profile P–T số nguyên gốc từ novaDISC, đơn vị °C/bar. Có 26.552 liên kết grade–môi chất trong dữ liệu đã lưu. Đây không phải kết quả số hóa ảnh brochure.
- `native-grades.json`: 25 grade của novaDISC; không trùng hoàn toàn với 25 vật liệu có TDS. Có 21 vật liệu ánh xạ được. Không tự tạo sản phẩm từ các grade chỉ có trong selector.
- `image-index.json`, `assets/products/`: 18 ảnh cắt từ brochure, gắn cho 23 hồ sơ. Ảnh chung dòng có nhãn phạm vi. Không nhận ảnh nhóm là ảnh riêng đúng grade; STF và SSTC TRD401 chưa có ảnh riêng được xác định.
- `source/pdf/`: 36 PDF nguyên vẹn; `assets/pages/`, `source-pages/`, `source-pages.json`, `catalogue-text.md`: ảnh và chữ của toàn bộ 100 trang.
- `tables.json`: 283 vùng bảng thô; ô gộp/trích chữ có thể thiếu. Dùng ảnh trang để kiểm tra khi cần.
- `source/web/`, `source/novadisc/`: bản lưu trang hãng, danh sách môi chất, phản hồi JSON và bằng chứng cách selector xử lý số liệu.
- `DATA_DICTIONARY.md`, `appendix-index.json`, `validation-report.json`, `manifest.json`: quy ước, phụ lục và kiểm tra.

novaDISC trong bản lưu: database81, program1.15, quốc gia Viet Nam/group4, normal application range, TA Luft filter tắt, show-all-grades bật. Mã nhóm novaDISC không phải mức A/B/C về hóa chất. Một số profile có bất nhất nguồn đã được giữ và đánh dấu.

Thông số trong TDS là dữ liệu vật liệu ở trạng thái giao hàng. Các giá trị riêng lẻ Tmax/Pmax, ứng suất nén thử, giới hạn theo dòng hoặc chứng nhận được nêu không tự tạo thành kết luận phù hợp cho một ứng dụng.
