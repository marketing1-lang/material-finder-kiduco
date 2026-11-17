# Frenzelit — chỉ tấm nguyên liệu để cắt gioăng

Gói này thay gói Frenzelit đầy đủ trong bước nhập liệu. Phạm vi: **22 vật liệu có dạng tấm được ghi rõ trong TDS để gia công/cắt gioăng**.

Bao gồm tấm sợi, PTFE, graphite, mica và tấm chuyên dụng cho khí xả. Tấm graphite/mica có lõi, lá hoặc lưới kim loại gia cường vẫn được giữ vì được cung cấp dưới dạng tấm nguyên liệu cắt được. Đây không phải danh mục gioăng bán kim loại thành phẩm.

Đã loại khỏi danh mục: **novaphit M, novaphit M REEL, novamica 100 REEL** — các vật liệu/dạng chuyên làm facing/filler cho gioăng khác. Không đưa tape, băng REEL hoặc gioăng bán kim loại thành phẩm vào danh mục. Với novaform SK/STF có cả sheet và roll trong nguồn, gói này chỉ giữ lựa chọn sheet. SSTC TRD401 chỉ nhập tấm tiêu chuẩn 2 mm; 4/6 mm của gioăng thành phẩm trong nguồn không phải lựa chọn tấm trong gói.

Giải nén toàn bộ thư mục và đưa cho Antigravity cùng `PROMPT_ANTIGRAVITY.md`.

- `frenzelit-catalog.json`: danh mục chính gồm đúng22 tấm. `products/` có JSON từng mã; `product-catalog.md` có bảng đọc nhanh.
- `chemical-compatibility.json`:1.196 môi chất;1.195 phản hồi được lưu, thiếu Ammonium carbamide/ID68. Chỉ giữ mapping tới21 grade đã được ánh xạ với tấm trong danh mục.
- `pt-curves.json`, `pt-points.md`:125 đường P–T số từ novaDISC sau lọc,22.343 liên kết grade–môi chất. Không lấy đường của grade ngoài phạm vi.
- `native-grades.json`:21 grade đã ánh xạ, không dùng để sinh sản phẩm mới.
- `image-index.json`, `assets/products/`:18 ảnh, gắn cho20 hồ sơ; ảnh dùng chung có phạm vi rõ. STF và SSTC TRD401 chưa có ảnh riêng.
- `source/pdf/`:33 tài liệu PDF; ảnh/chữ của97 trang ở `assets/pages/`, `source-pages/`, `source-pages.json`, `catalogue-text.md`.
- `tables.json`:262 vùng bảng thô; có thể thiếu ô gộp, cần đối chiếu ảnh khi dùng.
- `DATA_DICTIONARY.md`, `validation-report.json`, `manifest.json`: quy ước và kiểm tra.

Các brochure chung dòng và phản hồi JSON gốc là bằng chứng được giữ nguyên nên có thể nhắc tới sản phẩm ngoài phạm vi. **Chỉ products[] trong frenzelit-catalog.json được dùng làm danh sách nhập**, không tự tìm thêm mã từ source/.

Dữ liệu đã thu thập15.10.2026, không phải lần xác minh hiện hành mới. Giữ các thông số chưa rõ và bất nhất nguồn; automatic_acceptance_enabled=false. Chưa chỉnh file HTML hoặc website.
