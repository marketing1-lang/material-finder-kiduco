# Quy ước dữ liệu Frenzelit

## Nhận dạng và nguồn

`brand=FRENZELIT`, `manufacturer=Frenzelit GmbH`. Dùng brand + model_key + variant_key để đối chiếu trùng. `legacy_id` giữ mã cũ f-… để đối chiếu với ứng dụng; không tạo hai sản phẩm chỉ vì ID mới khác ID cũ. Giữ đầy đủ tên novaphit SSTC TA-L, SSTC TRD401, novapress MULTI II và hậu tố REEL.

25 sản phẩm có TDS riêng; 25 native grade là tập khác. Bốn sản phẩm không có ánh xạ novaDISC không được nhận đường cong từ vật liệu gần giống. Grade có trong selector nhưng thiếu hồ sơ/TDS riêng trong gói chỉ là dữ liệu tham chiếu, không xác nhận tình trạng bán hay ngừng bán.

`source_collection_date=2026-10-15`; `packaged_on=2026-10-28`. Ngày đóng gói không phải ngày hãng cập nhật dữ liệu. `tds_revision` giữ ngày hiệu lực, số và version của đúng TDS; tài liệu khác có thể khác phiên bản. Không áp một ngày phát hành cho cả gói.

`source_ref.pdf_page` đếm từ1 trong đúng PDF. `page_image`, `page_text`, `pdf_file` trỏ file cục bộ. Số in không được tự suy đoán. Bbox PDF tính theo point, gốc trên trái; bbox ảnh là tỉ lệ 0–1 của trang. Các liên kết chứng chỉ chưa tải có `local_file=null`, `downloaded_in_package=false`; không gọi là đã kiểm tra file chứng chỉ đó.

## Cơ tính và giới hạn

`null` là chưa nêu/chưa chuẩn hóa/chưa rõ, không phải0, vô hạn hoặc mặc nhiên phù hợp. `raw_properties` và `physical_properties_raw` giữ chữ nguồn. `properties` là các ô chuẩn hóa từ dòng TDS: đơn vị, qualifier, phép thử, chiều dày mẫu và nguồn. `column_mapping_status=matched_to_thickness_header` khi số ô khớp cột chiều dày; trường hợp khác không tự gán cho một chiều dày cụ thể.

Giữ dấu <, >, ≤, ≥ bằng qualifier. Giá trị dạng “0,7 / 1,0” còn `value=null` và chuỗi gốc vì là lựa chọn, không phải0.7/1.0 bị tính thành phân số hay một khoảng liên tục. Cơ tính được hãng mô tả là typical/modal values, không đổi thành giá trị tối thiểu bảo đảm.

`conditions.sample_thickness_mm` là chiều dày mẫu thử; không phải mọi chiều dày sản phẩm có cùng kết quả. Với tensile, giữ hướng longitudinal/transverse nếu nêu. Với oxidation, XP là điều kiện công nghệ riêng, không sao chép sang base. Một số điều kiện ô gộp vẫn yêu cầu đọc nhãn trong TDS; việc không gán số điều kiện không có nghĩa thử ở nhiệt độ phòng.

Residual stress, seating stress, cold/hot compressibility và áp lực ép trong Temp-Test không phải áp suất lưu chất. N/mm² bằng MPa về đơn vị vật lý nhưng không được chuyển bản chất phép thử thành Pmax của gioăng.

`limits` giữ các giới hạn tham chiếu từ bộ nghiên cứu cũ. `application_bounds`/`conditional_limits` giữ loại tuyên bố, phạm vi và nguồn. Các trường riêng lẻ không tạo đường bao vận hành hình chữ nhật. `simultaneous_tp_verified=false` và automatic_acceptance_enabled=false.

Đặc biệt: novaform600°C là phạm vi exhaust; novamica1000°C là tuyên bố theo vật liệu/ứng dụng, không bảo đảm cả hệ gioăng ở áp suất bất kỳ. Thông tin novatec250/300°C, novaone260/300°C hoặc dải novaphit khác nhau phải giữ theo nguồn trong source_conflicts; không giải quyết bằng lấy số lớn nhất.

## novaDISC và P–T

Mỗi `media` có ID gốc, tên, công thức, ghi chú/nồng độ/điều kiện và `grade_profiles` trỏ profile theo grade. `documented_product_profiles` trỏ theo ID sản phẩm đã có TDS. `source_group` của môi chất và `effective_group` của profile có thể khác nhau; không tự gán một profile cho mọi vật liệu cùng môi chất.

`query_status`:

- `profiles_returned`: phản hồi có profile; chưa phải kết luận phù hợp.
- `source_no_data`: đã lưu phản hồi nhưng không có profile; không tự dịch thành không tương thích.
- `missing_response`: chưa có phản hồi; ID68 là trường hợp này.

`pt-curves.profiles` giữ `points` đầy đủ nguyên gốc, gồm padding(0,0), cùng `source_values` và metadata. `points_without_native_zero_padding` chỉ bỏ các điểm metric(0,0) theo cách bộ lọc nguồn đã ghi. Nhiệt độ°C, áp suất bar. Không tự bỏ hay sửa điểm khác, không sắp xếp profile có thứ tự nhiệt độ bất thường.

`source_pmax_metadata_bar`, `curve_peak_pressure_bar`, `max_temperature_c` và điểm cuối đường có thể khác nhau. Những khác biệt được đánh dấu, không hợp nhất thành một số “đúng”. `pt-points.md` là bảng các điểm đã có trong JSON, không phải giới hạn P tại mọi nhiệt độ chưa nêu.

Theo bản mã nguồn đã lưu: selector dùng nội suy tuyến tính ở hai đầu khoảng nhiệt độ; parseInt cho nhiệt độ và tọa độ, parseFloat cho áp suất. Điểm(0,0) được bỏ trong kiểm tra metric. Equality được chấp nhận trong phép so sánh nguồn; pressure0 bỏ qua kiểm tra đường trong bản gốc. Gói này KHÔNG cho phép coi đầu vào thiếu/0 là đạt. Luồng dùng một nhiệt độ là điều chỉnh so với novaDISC vốn dùng khoảng nhiệt độ, không phải sao chép toàn bộ công cụ.

Profile `p_0491829bd26db429` có nhiệt độ không đơn điệu; không sort để nội suy. Profile `p_0ad0e0b22e1dbc7d` và `p_af348ce19f1f093a` có đỉnh đường lớn hơn pmax metadata. Giữ cả hai nguồn và yêu cầu thẩm định thay vì tự chọn một bên.

Đường bổ sung mg99 trong dữ liệu đồ thị steam là dữ liệu hiển thị riêng; không tự thêm thành quy tắc lọc thứ hai. Bảng điểm native khác đồ thị brochure: các ảnh brochure vẫn `digitized=false`, có điều kiện chiều dày/mặt bích và phạm vi ước lượng riêng.

Nồng độ và điều kiện có thể nằm trong ghi chú nguồn; không bỏ chúng khi rút gọn tên môi chất. Fluorine có yêu cầu liên hệ kỹ thuật, oxygen có lưu ý BAM. Không dùng pH hoặc số nhóm làm thang A/B/C và không biến kiểm tra đường P–T thành đánh giá hoàn chỉnh mối ghép mặt bích.

## Chứng nhận, ảnh và giao diện

`standards_claims`/`certification_labels` là tuyên bố trong tài liệu có phạm vi, chưa xác minh hiệu lực chứng chỉ. Giữ planned/coming soon riêng khỏi manufacturer claim. Không gán chứng chỉ công ty cho mọi grade hoặc mọi biến thể XP.

`product_images.scope` phân biệt ảnh mã riêng với ảnh nhóm/dòng. 18 ảnh dùng cho23 hồ sơ không có nghĩa23 ảnh riêng. Phần novaphit VS/M/REEL chỉ có ảnh nhóm novaphit, không khẳng định ảnh chính xác từng dạng.

Kích thước tấm, độ dày, roll/reel và bảng thô được giữ để tra nguồn, không phải yêu cầu khôi phục Size hoặc bảng kích thước trong UI. Các file HTML/JavaScript gốc trong source/ là bằng chứng tham chiếu, không tự chạy hoặc nhúng vào ứng dụng.
