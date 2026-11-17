# Quy ước dữ liệu TaeHwa

## Định danh

`brand=TAEHWA`, tên hiển thị TaeHwa Kalpa Seal. Chuẩn hóa khoảng trắng trong mã: TH 3000 = TH3000; không bỏ hậu tố W, T, P, M, R, -I, -M. `brand_search_aliases` chứa cả Taewah để tìm kiếm, không tạo một hãng khác. Đối chiếu brand + model_code + variant_key nếu có. 62 mã trong chỉ mục; 1 mã TH4000M trong bảng chi tiết có xung đột với TH4000W nên cần kiểm tra trước nhập SKU chính thức.

## Phạm vi dữ liệu và nguồn

`product_type` và `import_scope` là phân loại phần mềm, không phải chứng nhận của hãng. Gland packing, insulation kit, metal RTJ và gioăng tấm cần cách đánh giá riêng. Không đưa packing vào bộ lọc gioăng tấm chỉ vì có T/P.

`pdf_page` tính từ 1. Các trang nội dung 4-53 có số in trùng trang PDF; bìa/certificate chưa gán số in. Tọa độ bbox là PDF point, gốc trên trái. Thông số có source_ref để mở ảnh/nội dung trang. `tables.json` giữ bảng thô, không phải toàn bộ số đã được kiểm chứng. 126 hàng hóa chất được phục hồi bằng tâm ký tự trong lưới cột, tránh các ô bị trích trống do đường kẻ thiếu; ô thực sự trống giữ null.

`null` là chưa có hoặc chưa chuẩn hóa, không phải 0, vô hạn hoặc phù hợp. Nhiều glyph chữ Hàn/tiêu đề Anh thiếu ánh xạ Unicode nên giữ `(cid:...)`; ảnh trang chứa chữ hiển thị gốc. Chưa OCR và chưa dịch toàn bộ phần Hàn. Ngày Rev.201805 là tháng 05/2018; ngày capture PDF 2026 không phải ngày phát hành.

## Giới hạn và đơn vị

`limits.peak_limits` là đỉnh ngắn hạn, KHÔNG là nhiệt độ/áp suất làm việc liên tục. `temperature_continuous_c` giữ null khi không có giá trị chữ xác nhận. Không gán `temperature_max_c` chung từ peak. `pt_envelope.points=[]`: chưa số hóa miền Normal / Maximum. Không coi nhãn trục là điểm đường cong.

Áp suất chuẩn hóa MPa/bar: 1 MPa=10 bar; 1 kgf/cm2=0.0980665 MPa; 1 psi=0.006894757293168 MPa. Nguồn đôi khi in Kg/cm2/Kgf/Cm2; trường pressure_as_printed giữ bản gốc. Với TH3000-TH3600W, dùng MPa được hãng in kèm (5.88/9.8) và giữ kgf/cm2 làm đối chiếu làm tròn, không sửa âm thầm. Các nơi chỉ có kg/cm2 được quy đổi theo kgf/cm2 và ghi giả định. Không lấy 150 lb/Class hay 2500LBS thành áp suất psi.

`simultaneous_tp_verified=false`: các cực đại độc lập không chứng minh làm việc đồng thời. `conditional_limits` phụ thuộc môi trường/ứng dụng. TH5012 có 350 bar cho static, không cho bơm động. TH5009 có 250/100/20 Kg/cm2 theo valve/piston/centrifugal pump; không gán 250 cho mọi loại. TH4029 soft và glass-filled có giới hạn khác, không gộp thành một bao lớn.

`design_criteria`: m không thứ nguyên; y là ứng suất ép kín theo đơn vị in. Các giá trị y/ứng suất ép, độ bền nén insulation kit hay nhiệt độ riêng của lõi/lớp phủ không phải áp suất/nhiệt độ định mức của cả gioăng.

`properties` giữ value hoặc khoảng [min,max], qualifier và điều kiện/thử nghiệm. `minimum_as_printed`, `maximum_as_printed`, `less_than`, `greater_than`, `typical_range` khác nhau; không bỏ qualifier. Dữ liệu bảng được gọi typical, không coi là bảo đảm/chứng nhận. Density g/cm2 và các cặp nhiệt độ C/F có nghi vấn chỉ giữ nguồn/lưu ý; không tự đổi thành g/cm3 hoặc sửa nhiệt độ.

## Hóa chất, chứng chỉ và ảnh

`chemical-compatibility.json`: A=Suitable for application theo bảng; B=Suitability depends on operating conditions; C=Not suitable. Ô trống=null, không phải A. Cột TH3600W không áp dụng tự động cho TH3600. Cột TH4000 Series là cấp dòng, không chứng minh tất cả reinforcement/compound. Công thức/tên lỗi chính tả giữ as_printed; không dùng làm định danh hóa chất đã xác thực. Điều kiện nhiệt độ/nồng độ không có thì để chưa biết; dải pH không chứng minh tương thích mọi hóa chất.

Đoạn cấm trên trang riêng ưu tiên hơn bảng tổng quát. Ví dụ TH3000W cấm steam mặc dù bảng steam cho B. Không bật tự động kết luận phù hợp chỉ từ A hoặc pH.

`standards_claims` giữ tham chiếu/tuyên bố catalogue và phạm vi. Certificate công ty trang 54-55 không chuyển thành chứng nhận cho mọi sản phẩm; không xác nhận ngày hiệu lực hiện tại. API607 ở ảnh fire test không tự chứng minh chứng chỉ hiện hành.

`image-index.json.product_photos` là ảnh cắt từ vùng trang đã nhận dạng hoặc ảnh raster đầy đủ đã xác nhận. `method` phân biệt hai cách; ảnh cắt giữ đúng bố cục composited, ảnh raster gốc tránh lẫn chữ/đường kẻ chồng từ trang. `scope=family_representation` hoặc `variant_representation` không phải ảnh chính xác từng grade/size. `embedded_assets` chủ yếu ảnh mảnh; giữ unassigned để tránh sai ảnh. Phụ lục kích thước là dữ liệu tham chiếu, không thêm Size hay bảng kích thước vào giao diện hiện tại.
