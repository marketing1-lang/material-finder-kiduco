# Quy ước dữ liệu

## Nhận dạng và chống trùng

- `id`: khóa nội bộ ổn định, ví dụ `valqua-2010-nbr`.
- `brand`: luôn là `VALQUA`, đúng theo nội dung tài liệu, không dùng tên file làm tên hãng.
- `model_code`: mã gốc; bỏ chữ `Series` nhưng giữ trong `is_series` và `catalogue_code_raw`.
- `variant_key`: NBR/CR/EPDM cho mã 2010. Khóa chống trùng nên dùng `brand + model_code + variant_key`, không chỉ `model_code`.
- `variants`: các cấu hình N/S/H của N7030, N7031, N7035. Chưa chọn lõi thì không có một giới hạn chung để kết luận.
- `additional_mentions`: chỉ nhắc tên; chưa đủ dữ liệu để tạo một cấp có thông số vận hành.

Ví dụ: chỉ mục ghi `(PS5)` trong khi trang chi tiết ghi `No.5`. `model_code` dùng `5`, và cả tên chỉ mục lẫn tên chi tiết được giữ để tra cứu.

## Phân nhóm

- `category`: nhóm lớn để tổ chức danh mục.
- `family`: dòng sản phẩm theo catalogue.
- `product_type`: loại cấu tạo; không dùng một quy tắc sàng lọc cho tất cả loại này.
- `import_scope`: `gasket_material`, `formed_seal`, `separate_product_type`, `outside_gasket_selector`, hoặc `accessory`.

Mục dệt/cách nhiệt, paste và dụng cụ không phải cấp gioăng tấm chịu áp. Metal Hollow O-ring là O-ring kim loại rỗng, không phải O-ring cao su.

## Giới hạn

- `temperature_min_c`, `temperature_max_c`: cận được catalogue liệt kê; đọc `basis`, ghi chú và nguồn trước khi sử dụng.
- `temperature_continuous_c`: để `null` nếu nguồn không xác nhận riêng giới hạn liên tục. Không tự đổi nhãn allowable range thành continuous rating.
- `pressure_max_mpa`: cận áp suất độc lập nếu nguồn có một giá trị chung rõ ràng.
- `pressure_max_bar`: `pressure_max_mpa × 10`. Không đổi nhầm MPa thành bar theo hệ số khác.
- `pressure_reference`: `not_stated` khi chưa rõ gauge/absolute trong nguồn. Không tự đổi sang bar-g.
- `pressure_by_fluid`: giới hạn riêng theo nước, dầu, khí hoặc chất lỏng. Ví dụ nhóm compressed fiber có 3 MPa cho nước/dầu và 1 MPa cho khí; không gộp thành 3 MPa cho mọi môi chất.
- `conditional_limits`: chỉ áp dụng khi điều kiện ghi trong `condition` được thỏa mãn. Ví dụ dải nhiệt TRYPACK trong bảng là cho vỏ nhôm; PSVO có ngoại lệ khí oxy 100 °C.
- `simultaneous_tp_verified: false`: không có nghĩa là không dùng được; có nghĩa các trần riêng chưa đủ để xác nhận nhiệt độ và áp suất đồng thời.

`null` nghĩa là chưa có dữ liệu chuẩn hóa đủ chắc chắn trong phạm vi chuyển đổi này, không phải 0 hoặc không giới hạn.

## p–T và tương thích môi chất

- `pt_envelope.status = chart_present_not_digitized`: có đồ thị trong nguồn, nhưng `points` rỗng vì chưa số hóa.
- `pt_envelope.status = not_identified`: chưa chỉ định được một đồ thị riêng đúng mã/biến thể.
- `chemical_compatibility`: giữ mô tả phù hợp/không phù hợp theo nguồn. Chưa tự tạo rating A/B/C hoặc bảng tương thích toàn bộ hóa chất.
- Chữ trên cùng trang là ngữ cảnh chung, không phải mọi câu đều áp dụng cho mọi mã sản phẩm cùng trang.

## Đo thử, tiêu chuẩn và chứng nhận

- `properties`: số liệu đo; luôn giữ `sample_thickness_mm`, `condition`, `test_method`, `raw_value` và `source_ref`.
- `value_type = measured_not_regulatory`: các số đo không phải giá trị giới hạn cam kết.
- `design_criteria`: hệ số m, ứng suất thiết kế y, ứng suất siết khuyến nghị; đơn vị MPa ở đây là ứng suất trên gioăng, không phải áp suất lưu chất.
- Không so sánh trực tiếp hai số đo nếu khác độ dày hoặc điều kiện thử.
- `certifications` rỗng vì gói này chưa xác minh chứng chỉ và hiệu lực. Các biểu tượng/công bố cũ vẫn có trong ảnh và chữ nguồn; không tự biến thành chứng chỉ hiện hành.

## Quy cách và hình ảnh

- `dimensions.options`: từng nhóm quy cách đi cùng nhau; không suy ra mọi khổ tấm đều có mọi độ dày.
- `product_images`: ảnh đã đối chiếu với mục sản phẩm rõ ràng.
- `source_page_images`: ảnh cả trang để đọc bảng và đồ thị; không dùng làm ảnh đại diện sản phẩm.
- `source_raster_image_ids`: ảnh có trên các trang liên quan, chưa nhất thiết là ảnh riêng của đúng mã. Đọc `assignment_status` và đối chiếu vị trí trước khi gán.
- Tọa độ `bbox_pdf_points_top_left` và `bbox` của bảng dùng điểm PDF, gốc ở góc trên trái; trang A4 khoảng 595 × 842 điểm.

## Nguồn

`source_ref` ghi cả `pdf_page` (trang thực trong tệp, bắt đầu từ 1) và `printed_page` (số trang in). Với phần nội dung: **trang PDF = trang in + 3**. Ví dụ trang in 16 là trang PDF 19.

`tables.json` giữ `null` của ô gộp và ô trống. Chỉ các giá trị đã được đối chiếu trong `valqua-catalog.json` mới được chuẩn hóa; không tự forward-fill mọi bảng.

`quality.automatic_acceptance_enabled = false` áp dụng cho toàn bộ gói. Có thể thêm vào danh mục và hiển thị dữ liệu, nhưng chưa được dùng phần giới hạn độc lập làm quy tắc tự động kết luận phù hợp cho ứng dụng.
