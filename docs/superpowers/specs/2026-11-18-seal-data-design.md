# Thiết kế dữ liệu phớt làm kín

## Mục tiêu

Bổ sung dữ liệu nền cho danh mục `seal` để lần sau có thể xây giao diện tra cứu phớt dầu, phớt cơ khí, phớt thủy lực và phớt khí nén mà không phải nghiên cứu lại từ đầu.

## Phạm vi

- Dữ liệu được tổng hợp theo dòng/model hoặc profile kỹ thuật, không nhập từng SKU kích thước.
- Dùng đúng category `seal` và các brand đã có trong registry: `garlock`, `kiduco`.
- Nguồn chính: website/catalogue Garlock và các trang sản phẩm KIDUCO; mỗi bản ghi có ít nhất một URL đối chiếu.
- Mọi bản ghi mới để `needs-review`, ngoại trừ sản phẩm được hãng xác nhận ngừng bán thì dùng `deprecated` và ghi rõ ngày.
- Chỉ sửa database và test dữ liệu; không sinh runtime, không sửa `app/`, không đưa lên `Material-Finder.html`.

## Cách tổ chức dữ liệu

`database/_incoming/seal/research.json` giữ danh sách nguồn và inventory model đã thu thập. Dữ liệu chuẩn được biên soạn vào `database/catalogs/sealing/seal/products.json` theo schema hiện hành.

Các trường kỹ thuật dùng chung trong `specifications` khi nguồn có nêu: `seal_family`, `seal_type`, `series`, `model`, `configuration`, `materials`, `shaft_min_mm`, `shaft_max_mm`, `temp_min_c`, `temp_max_c`, `pressure_max_bar`, `surface_speed_max_m_s`, `speed_max_rpm`, `runout_max_mm`, `axial_motion_mm`, `applications`, `media`, `features`, `official_url`, `kiduco_url`. Không có nguồn thì bỏ trường, không điền giá trị suy đoán.

## Các phương án đã cân nhắc

1. Nhập từng SKU: đầy đủ kích thước nhưng hàng nghìn bản ghi, không phù hợp giai đoạn chưa có giao diện.
2. Chỉ nhập 6–10 sản phẩm tiêu biểu: nhanh nhưng thiếu nền cho bộ lọc sau này.
3. Nhập theo dòng/model hoặc profile: đủ chi tiết kỹ thuật, số bản ghi vừa phải, có thể mở rộng SKU sau. Chọn phương án này.

## Tiêu chí hoàn tất

- Có dữ liệu cho cả bốn nhóm người dùng yêu cầu.
- Ít nhất 20 dòng/model phớt dầu Garlock, 10 dòng phớt cơ khí và 6 dòng/profile thủy lực/khí nén.
- Mỗi bản ghi có ID ổn định, category/brand hợp lệ, nguồn HTTPS, trạng thái phù hợp và không có giá trị kỹ thuật không được dẫn nguồn.
- Validator database và toàn bộ test nền tảng đạt; runtime/app không thay đổi.
