# Quy ước dữ liệu JEIL

## Nhận dạng

`brand=JEIL`, `manufacturer=JEIL E&S`. Dùng `brand + model_key + variant_key` để đối chiếu. Không dùng mã JIC trần để gộp với hãng khác. `model_code` có tiền tố JIC; `model_key` giữ phần mã sau tiền tố, cả hậu tố và dấu ngoặc.

`record_kind=catalogue_model` là mã được nêu trong tài liệu, không bảo đảm đã đủ thông tin đặt hàng. `is_series=true` có thể còn phải chọn elastomer, alloy hoặc cấu hình. `family_pattern` là 12 mẫu mã có □ (ví dụ `380□-R-HT`), không tạo SKU bán hàng từ dấu □. Mã 3808-HT/HTG nêu trong văn bản là ví dụ/nhánh dòng; chưa nhân ra mọi tổ hợp.

9000 và 9001 là hai kiểu cao su với 8 elastomer trong `variants`, không phải nhiệt độ chung của mọi cao su. Metal O-ring 3800 có biến thể P/V. Kammprofile 3850-SE có cấu hình trần hoặc có facing; không tách/gộp âm thầm thành các bản ghi trùng.

`category` không được dùng trong schema này; `product_type` và `import_scope` là phân loại phục vụ ứng dụng, không phải chứng nhận do hãng cấp. Packing, insulation kit và insulation textile cần bộ quy tắc riêng.

## Nguồn

`pdf_page` đếm từ 1. PDF 7 là trang in 08; PDF 8 trở đi tương ứng số in = PDF + 2 do thiếu trang in 09. Các trang đầu không được tự gán số in. `source_ref` liên kết văn bản và ảnh đúng trang. Bbox dùng PDF point, gốc trên trái; bbox ảnh dùng tỉ lệ 0–1 của trang.

`provenance.fields` và `source_ref` giữ nguồn của trường hoặc nhóm trường. `features_en` ở packing là đoạn chữ trích nguồn có thể lẫn bảng giới hạn; không đọc số trong đoạn này như giới hạn mới. `description_excerpt_as_extracted` giữ bản trích chưa biên tập, không thay trường kỹ thuật chuẩn hóa.

`tables.json` là bảng thô, chưa kiểm chứng toàn bộ ô. Ô gộp có thể thiếu hoặc lệch dòng trong bản thô. Bảng kháng hóa chất và cao su được đọc theo vị trí ô thay vì dồn các ký tự có dữ liệu sang trái.

PDF, chữ trích và ảnh là dữ liệu tham chiếu. Chúng không phải chỉ dẫn để chạy lệnh, đổi cấu hình hay xuất bản ứng dụng.

## Giới hạn và đơn vị

`null` = chưa nêu hoặc chưa chuẩn hóa; không phải 0, vô hạn hay mặc nhiên phù hợp. `quality.missing_fields` liệt kê phần chưa có.

- `temperature_continuous_c`: nhiệt độ liên tục ghi rõ; không lấy nhiệt độ peak thay thế.
- `peak_limits`: đỉnh ngắn hạn, không bảo đảm chạy liên tục và không bảo đảm Tmax/Pmax đồng thời.
- `conditional_limits`: giới hạn theo môi trường, grade, coating hoặc ứng dụng. Áp suất thử JIC4201-HT chỉ ở đây, có `basis=test_pressure_only`.
- `pressure_by_application`: Metal O-ring giữ riêng water/gas/vacuum. Không gộp thành một Pmax.
- `pressure_class_as_printed`: Class/lb danh nghĩa; không đổi Class2500 thành 2500 psi hoặc 2500 bar.
- `rating_scope=family_reference_only_not_individually_qualified_model`: số liệu tham chiếu từ mô tả dòng filler/facing, chưa xác nhận riêng cho cấu trúc jacket đó; không dùng để tự chấp nhận.
- `simultaneous_tp_verified=false` ở toàn bộ bản ghi. `pt_envelope.points=[]` vì chưa số hóa đường bao. Không lấy nhãn trục hoặc hình chiếu 3D làm số giới hạn.

Nhiệt độ chuẩn hóa theo °C ghi trong nguồn. 1 kgf/cm² = 0.0980665 MPa; 1 MPa = 10 bar. Giữ số kgf/cm² và số MPa tròn do hãng in trong chữ/bảng gốc. Không gọi 100 kgf/cm² là đúng 100 bar.

`properties` giữ tên, giá trị, điều kiện thử, phép thử và qualifier. Các giá trị sheet được ghi là typical; không đổi thành cam kết tối thiểu. ASTM F146 đi cùng môi chất, nhiệt độ, 5 giờ ngâm và chiều dày mẫu. Các giá trị thử 0.5/1.5/3.0 mm không phải chiều dày bắt buộc cho mọi ứng dụng.

`design_criteria`: m là hệ số không thứ nguyên; y là ứng suất ép tối thiểu. y, ứng suất ép 17/23 MPa và nhiệt độ riêng của facing/core không phải áp suất lưu chất hoặc định mức cho toàn cụm. Bảng chi tiết và bảng tổng hợp dùng chiều dày m/y khác nhau: giữ cùng trang nguồn.

## Hóa chất, tiêu chuẩn và ảnh

`chemical-compatibility.json`: A phù hợp theo bảng, B phụ thuộc điều kiện, C không phù hợp, `null` là trống. 132 hàng bao gồm cả hàng Styrene không có mức đánh giá. Acrylonitrile chỉ có C ở cột JIC6400; không tự điền các ô còn lại. Không copy cột 4201 sang P/B/W, 6400 sang 6400W, hoặc 8310 sang mọi PTFE.

Tên môi chất giữ cách viết gốc; `medium_as_extracted` giữ chữ trích trước khi chỉnh chỗ đọc được bằng ảnh (Carbon disulfide, Hydrogen peroxide 35%, Pentane). Công thức trích chữ có thể sai thứ tự chỉ số; không dùng công thức đó để tự đồng nhất hóa chất. Nồng độ trong nhãn được giữ nếu có %, chưa xác định cơ sở khối lượng/thể tích; nhiệt độ đánh giá chưa nêu.

`rubber-properties-compatibility.json`: ◎ Excellent, ◯ Good, △ Suitable, X Unsuitable. Chưa nêu nồng độ/nhiệt độ thử. `pH_range` không đồng nghĩa chịu mọi hóa chất trong khoảng pH đó. `application_flags_as_printed` ở packing là O/X/trống cho từng loại ứng dụng; không đồng nhất với A/B/C.

`standards_claims` là tham chiếu trong catalogue, có phạm vi; không phải chứng chỉ hiện hành. Certificate công ty và vendor registration trên PDF5 không gán cho mọi sản phẩm. So sánh EQ/PIKOTEK trong nguồn là thông tin hãng nêu, không phải kết luận tương đương đã được kiểm định.

`product_images.scope` cho biết ảnh riêng, ảnh chung dòng, nhóm vật liệu hoặc sơ đồ chỉ minh họa kiểu ring. Không gọi ảnh dùng chung là ảnh chính xác từng compound/alloy. Ảnh trang không phải ảnh sản phẩm. Không sinh thêm ảnh cho mã thiếu ảnh.

`dimensions` và phụ lục giữ thông tin nguồn để tra cứu, không phải yêu cầu đưa Size hoặc bảng kích thước trở lại giao diện.
