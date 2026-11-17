# Quy ước dữ liệu TOMBO

## Nhận dạng và phân loại

`brand=TOMBO`, `manufacturer=NICHIAS Corporation`. Dùng `brand + model_code` để đối chiếu trùng lặp; không gộp với hãng khác có cùng mã. `identity_basis` tách mục theo chỉ mục khỏi mã được nêu ở phần chi tiết. `is_series` không đồng nghĩa một cấu hình SKU hoàn chỉnh. `variants` là các biến thể/chiều cấu hình có trong tài liệu; không sinh mọi tổ hợp.

`category`, `family`, `product_type`, `import_scope` là phân loại phục vụ ứng dụng, không phải chứng nhận do hãng cấp. `separate_product_type` cần dữ liệu đầu vào riêng khi ứng dụng hỗ trợ; paste/grease/tape phụ kiện không được đánh giá như gioăng tấm.

## Nguồn và chất lượng

`pdf_page` đếm từ 1. `printed_page` là số in trên trang, không dùng một độ lệch chung cho cả file. Tọa độ bbox tính bằng PDF point, gốc trên trái. `source_refs` trỏ ảnh và nội dung gốc. Thông số chuẩn hóa từ các bảng đã xem ảnh có `extraction_method=visually_verified_table_transcription`; không có nghĩa mọi ô trong bảng thô đều đúng. Nếu ô trích tự động rỗng nhưng ảnh có số, bản chuẩn hóa dựa trên ảnh được ưu tiên cùng chú thích.

`null` là chưa có giá trị chuẩn hóa hoặc chưa được nêu; không phải 0, không giới hạn hoặc không áp dụng. `quality.missing_fields` giúp hiển thị 'Chưa có dữ liệu'. `current_status_verified=false` vì đây là chuyển đổi tài liệu người dùng cung cấp.

## Nhiệt độ, áp suất và cơ tính

Nhiệt độ C; áp suất MPa và bar, 1 MPa = 10 bar. `limits` là giới hạn được nêu rõ bằng chữ/bảng. `conditional_limits` chứa điều kiện môi trường, vật liệu, lớp phủ, dạng sản phẩm và cấm sử dụng. Điều kiện cấm có ưu tiên hơn kết quả thử thuận lợi. `pressure_by_fluid` không được thay bằng một cực đại chung.

`simultaneous_tp_verified=false`: không suy ra khả năng làm việc tại đồng thời Tmax và Pmax. `pt_envelope.points=[]`: chưa số hóa. Không lấy số nhãn trục, vùng màu, biểu đồ radar hoặc các số nhiệt độ của riêng filler làm đường bao hoạt động.

`properties` giữ điều kiện chiều dày, môi chất thử, nhiệt độ, thời gian và tải nếu nguồn có. `measured_not_guaranteed` là số đo mẫu, không phải giới hạn tối thiểu được bảo đảm. `specific_gravity` không thứ nguyên, khác `density`. Đơn vị in đáng ngờ được ghi vào known_issues, không tự sửa.

`design_criteria`: m không thứ nguyên; y, sigma3 và ứng suất ép cho phép theo N/mm2 (bằng MPa về đơn vị vật lý) nhưng là ứng suất ép lên gioăng, KHÔNG phải áp suất lưu chất. Các giá trị này phải đi cùng chiều dày và điều kiện thiết kế. Giá trị 450 N/mm2 của Kammprofile không phải áp suất làm việc 450 MPa.

`material_grades` tách O-ring và gioăng cắt. Ví dụ SI của gioăng cắt khác SI của O-ring về dải nhiệt độ trong bản in. Không gán 335 C của BNX cho tất cả O-ring. Quan hệ đặt hàng chính xác 2670/2675 và compound cần xác nhận; bảng chung không tự chứng minh mọi tổ hợp bán được.

## Tiêu chuẩn, hóa chất, kích thước và hình ảnh

`standards_claims` là tham chiếu/tuyên bố trong catalogue, không phải chứng chỉ mới. Phạm vi PTFE film chỉ áp dụng màng tiếp xúc lưu chất, không áp dụng cả sản phẩm nếu nguồn không nói vậy. JIS/AS/ISO về kích thước không tự chứng minh tương thích hóa chất.

`chemical_compatibility.test_results` giữ nồng độ, nhiệt độ, thời gian và chú giải A/B/C; phép ngâm 7 ngày không bảo đảm tuổi thọ ứng dụng. Với 1133, chú thích cấm axit phosphoric >=100 C phải được giữ mặc dù bảng thử có A ở điều kiện đó.

`dimensions.options` là tùy chọn kích thước vật liệu đã xác nhận, không phải yêu cầu thêm Size vào giao diện STAMP hiện tại. Phụ lục tách riêng ở `appendix-index.json`; hàng DN/NPS không phải sản phẩm.

`product_images` là ảnh được nhận diện theo tiêu đề/cột của trang. `scope=family_or_variant_representation` nghĩa ảnh đại diện chung hoặc biến thể, không khẳng định ảnh chính xác từng compound. `assets/pages` là ảnh trang, không phải ảnh sản phẩm cắt riêng. Ảnh chưa xác định giữ `unassigned`.
