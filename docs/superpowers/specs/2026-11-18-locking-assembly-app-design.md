# Thiết kế giao diện khóa trục côn

## Mục tiêu

Đưa category `locking-assembly` từ database lên ứng dụng và file độc lập `Material-Finder.html`, để người dùng tra cứu, lọc, xem chi tiết và so sánh các dòng khóa trục côn mà không sao chép dữ liệu thủ công vào HTML.

## Phạm vi

- Database là nguồn chuẩn: `database/catalogs/industrial/locking-assembly/products.json`.
- Script build một chiều sinh `app/locking-assembly-data.js` với global `window.LOCKING_ASSEMBLY_DATA`.
- Finder riêng trong `app/locking-assembly-finder.js` dùng khuôn `material-card`, `detail-dialog` và `UniversalProductCompare` hiện có.
- Kích hoạt dòng `locking_assembly` trong `app/app.js`; thêm vùng filter/result và script vào `app/index.template`.
- Đồng bộ `app/` sang `Material-Finder.html` bằng `tools/build/build-standalone-html.js`; không sửa tay khối dữ liệu trong HTML.
- Không sửa database hoặc test database thuộc việc Claude đang làm.

## Hành vi lựa chọn

Nhóm điều kiện kỹ thuật gồm đường kính trục, mô-men yêu cầu, nhiệt độ, kiểu khóa và dịch chuyển dọc trục khi lắp. Nhóm thương mại gồm hãng và trạng thái tồn kho. Thanh tìm kiếm tra tên, model, series, cấu hình, mô tả và đặc điểm.

- Mô-men yêu cầu chỉ giữ dòng có `torque_max_nm` đã công bố và đủ lớn.
- Đường kính trục chỉ giữ dòng có đủ dải `shaft_min_mm` / `shaft_max_mm` đã công bố và chứa giá trị nhập.
- Nhiệt độ chỉ giữ dòng có đủ dải `temp_min_c` / `temp_max_c` đã công bố và chứa giá trị nhập.
- Bộ lọc kiểu khóa, dịch chuyển dọc trục, hãng và tồn kho so khớp chính xác.
- Bản ghi thiếu giới hạn kỹ thuật không được dùng để vượt qua bộ lọc tương ứng; khi không nhập điều kiện đó, bản ghi vẫn hiện để tra cứu.
- Nút đặt lại xóa toàn bộ trạng thái của finder.

## Trình bày

- Thẻ hiển thị hãng, loại khóa, tên/model, mô-men, dải trục và nhiệt độ.
- Không có ảnh hãng thì để vùng ảnh trống, không tạo hình minh họa giả.
- Hộp chi tiết gồm nhận dạng, thông số lựa chọn, đặc điểm/ứng dụng và nguồn dữ liệu.
- Bảng so sánh dùng khuôn chung, có phần nhận dạng, thông số lựa chọn và thông tin bổ sung.
- Mọi bản ghi vẫn mang trạng thái dữ liệu và liên kết nguồn để người dùng biết cần đối chiếu catalogue trước khi chọn SKU kích thước.

## Các phương án đã cân nhắc

1. Ghi dữ liệu trực tiếp vào HTML: nhanh nhưng vi phạm nguồn chuẩn và dễ lệch database.
2. Dùng placeholder planned hiện tại: không đáp ứng yêu cầu tra cứu sản phẩm.
3. Dùng pipeline database → runtime → standalone HTML như dòng `seal`: đồng bộ, kiểm thử được và phù hợp kiến trúc hiện hành. Chọn phương án này.

## Tiêu chí hoàn tất

- Số bản ghi runtime bằng số bản ghi database sau khi Claude bàn giao dữ liệu 4 hãng.
- Dòng khóa trục côn chuyển từ planned sang active và hiện thẻ thay vì placeholder.
- Bộ lọc kỹ thuật tuân thủ quy tắc không suy đoán dữ liệu thiếu.
- Chi tiết, so sánh, đặt lại và tìm kiếm hoạt động trên Chrome headless.
- `Material-Finder.html` đồng bộ với `app/`; không có file HTML mới.
- Validator database, test build/finder/UI và toàn bộ test nền tảng đều đạt.

