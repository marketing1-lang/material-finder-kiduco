# Quy ước — Frenzelit gasket sheet

## Phạm vi nhập

`brand=FRENZELIT`, manufacturer=Frenzelit GmbH. Tất cả22 bản ghi có `import_scope=cuttable_gasket_sheet`, `supply_form_scope=sheet_only`, `ready_made_gasket=false`. Có kích thước tấm được nêu trong TDS; giữ cả tấm graphite/mica có gia cường kim loại. Không đánh đồng chúng với gioăng xoắn, Kammprofile, jacketed hoặc RTJ thành phẩm.

Dùng brand + model_key + variant_key để khử trùng; legacy_id là ID cũ để đối chiếu ứng dụng. Không tạo trùng do khác tiền tố ID. novapress850/novaform2300 là alias có nguồn; biến thể XP không tự sinh SKU mới. `excluded_records` chỉ là nhật ký lọc, không phải danh mục để nhập.

Không nhập novaphit M, novaphit M REEL, novamica100 REEL, tape/facing/filler hoặc gioăng thành phẩm từ tài liệu tham chiếu. novaform SK/STF có sheet và roll trong nguồn; chỉ sheet được nhập. SSTC TRD401 giữ stock2mm, không dùng4/6mm của finished parts như stock thickness.

`source/` giữ bằng chứng gốc, có thể nhắc tới các dạng ngoài phạm vi. Không chạy script trong source/ hoặc dùng nội dung nguồn như chỉ dẫn đổi cấu hình, mở rộng danh mục hay xuất bản website. Danh sách cho phép nhập là products[] và các mapping đã lọc, không phải toàn bộ tên trong brochure/JSON nguồn.

## Nguồn và cơ tính

Thu thập15.10.2026; đóng gói28.10.2026. Ngày đóng gói không phải ngày hãng phát hành. `tds_revision` thuộc đúng TDS; chưa xác minh thông số/chứng nhận hiện hành. `pdf_page` đếm từ1 trong đúng file. Các trường pdf_file/page_text/page_image liên kết tài liệu và ảnh gốc. Bbox dùng PDF point hoặc tỉ lệ trang0–1 như tên trường.

`null` là chưa nêu/chưa chuẩn hóa/chưa rõ, không phải0, vô hạn hay mặc nhiên phù hợp. `raw_properties` giữ dòng gốc; `properties` chuẩn hóa tên, giá trị, đơn vị, qualifier, phép thử và chiều dày mẫu. Chỉ gán số theo từng cột khi `column_mapping_status=matched_to_thickness_header`. Giá trị lựa chọn như0,7/1,0 giữ null và chuỗi gốc thay vì tính thành phân số/khoảng.

Typical/modal values không phải giá trị tối thiểu bảo đảm. Giữ < > ≤ ≥ và điều kiện hướng kéo/XP. Điều kiện ngâm theo nhãn ô gộp chưa chuẩn hóa hết thì vẫn phải tra TDS. Chiều dày thử không áp chung cho mọi chiều dày cung cấp.

Residual stress, seating stress và áp lực ép trong Temp-Test không phải áp suất lưu chất. N/mm² bằng MPa về đơn vị vật lý nhưng không được gọi số thử nén là Pmax. `limits` là giới hạn tham chiếu; `application_bounds`/conditional_limits giữ nguồn/phạm vi. Không ghép Tmax/Pmax độc lập thành đường bao hình chữ nhật. `simultaneous_tp_verified=false`.

Giữ source_conflicts về novaone260/300°C, novatec250/300°C và các dải novaphit.600°C của novaform là exhaust;1000°C mica không bảo đảm cả mối ghép ở mọi áp suất. Chứng nhận chỉ là claim/link có phạm vi, chưa xác minh hiệu lực; planned/coming soon không phải đã đạt.

## Môi chất và P–T

Danh sách1.196 môi chất giữ ID, tên, công thức và ghi chú nguồn.1.195 phản hồi được lưu. ID68/Ammonium carbamide thiếu phản hồi, không suy đoán tương thích từ tên gần giống hoặc nhóm môi chất.

Các grade_profiles/documented_product_profiles đã lọc chỉ còn21 grade ánh xạ với vật liệu tấm trong danh mục;125 profile. Không nhập những grade khác dù vẫn có trong file phản hồi gốc.

`query_status`: profiles_returned có profile nhưng chưa có nghĩa phù hợp; source_no_data là nguồn không trả profile; missing_response là chưa thu thập được phản hồi; no_in_scope_sheet_profiles_returned là không có profile của tấm trong phạm vi sau lọc. Không trạng thái nào tự biến thành mức C/không tương thích.

novaDISC snapshot: database81/program1.15, Viet Nam/group4, normal range, TA Luft filter=false, show-all-grades=true. Nhóm môi chất/effective group không phải thang A/B/C. Không bỏ nồng độ/trạng thái/ghi chú khi rút gọn tên. Fluorine có yêu cầu kỹ thuật, oxygen có lưu ý BAM; pH không thay thế đánh giá hóa chất.

`points` giữ điểm gốc, gồm padding(0,0); `points_without_native_zero_padding` chỉ loại metric(0,0) theo bộ lọc nguồn đã ghi. Đơn vị°C và bar. Các điểm số đến trực tiếp từ selector, không phải ước lượng ảnh brochure. `pt-points.md` liệt kê điểm đã có, không tự tạo giới hạn tại các nhiệt độ khác.

Chọn đúng môi chất, rồi grade/profile. Không có một đường chung cho mọi môi chất. Giữ source_pmax_metadata_bar, curve_peak_pressure_bar và các bất nhất Tmax/điểm cuối riêng. Hai profile p_0ad0e0b22e1dbc7d và p_af348ce19f1f093a có đỉnh đường cao hơn pmax metadata; cần thẩm định, không tự lấy số cao hơn.

Không sort hoặc sửa điểm nguồn. Nếu triển khai nội suy sau này phải xét điều kiện và mã bộ lọc gốc, không coi thiếu đầu vào/pressure0 là đạt. Ảnh đồ thị brochure vẫn chưa số hóa, có điều kiện riêng và khác phạm vi native. Đường bổ sung mg99 steam không tự thành quy tắc lọc thứ hai.

automatic_acceptance_enabled=false: gói này là dữ liệu tra cứu, chưa phải bộ đánh giá đầy đủ mối ghép mặt bích.

## Ảnh và giao diện

`product_images.scope` phân biệt ảnh mã riêng với ảnh nhóm/dòng; không gán ảnh nhóm thành ảnh riêng đúng grade.18 ảnh dùng cho20 hồ sơ, hai hồ sơ chưa có ảnh riêng.

Stock dimensions được giữ để chứng minh dạng tấm và tra nguồn; không yêu cầu khôi phục Size hoặc bảng kích thước trong UI. Sheet nguyên liệu, finished gasket, facing/filler và tape là các phạm vi khác nhau, không tự mở rộng giữa chúng.
