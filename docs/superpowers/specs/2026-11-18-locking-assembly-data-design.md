# Thiết kế dữ liệu khóa trục côn

## Mục tiêu

Bổ sung dữ liệu nền có nguồn cho category `locking-assembly`, để lần sau có thể xây bộ tra cứu theo đường kính, mô-men và kiểu khóa mà không phải nghiên cứu lại dòng KTR CLAMPEX.

## Phạm vi

- Tổng hợp theo dòng/model, không nhập hàng trăm SKU kích thước.
- Bao gồm 12 dòng khóa trong CLAMPEX KTR 100, 105, 130, 131, 150, 200, 201, 203, 206, 225, 250, 400 và 2 shrink disc ngoài KTR 603, 620.
- Không đưa KTR 700 vào category này vì đó là khớp nối trục cứng shaft-to-shaft.
- Chỉ dùng category `locking-assembly` và brand `ktr` đã có trong registry.
- Nguồn chính là trang sản phẩm, catalogue và tài liệu lắp ráp chính thức của KTR.
- Mọi bản ghi mới dùng `status: "needs-review"`.
- Chỉ sửa database và test; không sinh runtime, không sửa `app/` hay `Material-Finder.html`.

## Mô hình dữ liệu

`database/_incoming/locking-assembly/research.json` giữ inventory dòng/model và URL nguồn. Catalog chuẩn nằm tại `database/catalogs/industrial/locking-assembly/products.json`.

Các trường kỹ thuật dùng khi nguồn nêu rõ: `assembly_family`, `assembly_type`, `series`, `model`, `centering`, `connection_type`, `torque_min_nm`, `torque_max_nm`, `temp_min_c`, `temp_max_c`, `axial_hub_shift`, `features`. Trường không có dữ liệu rõ ràng phải bỏ, không suy luận từ dòng khác.

Category metadata chuyển từ `pending` sang `partial`: database có dữ liệu nhưng không tham gia build runtime.

## Các phương án

1. Nhập từng SKU kích thước: đầy đủ nhưng tạo hàng trăm bản ghi và khó kiểm duyệt ở giai đoạn chưa có giao diện.
2. Chỉ nhập các dòng khóa trong: gọn nhưng bỏ sót hai shrink disc KTR 603/620 thuộc cùng danh mục CLAMPEX.
3. Nhập 14 dòng/model khóa trong và khóa ngoài: bao phủ danh mục chính, vẫn giữ dữ liệu ở mức quản lý được. Đây là phương án được chọn.

## Tiêu chí hoàn tất

- Có đúng 14 dòng/model, gồm 12 internal và 2 external.
- Mỗi bản ghi có ID ổn định, category/brand hợp lệ, ít nhất một URL HTTPS chính thức và trạng thái `needs-review`.
- Mọi dòng có `torque_max_nm`; chỉ ghi `torque_min_nm` và giới hạn nhiệt độ khi nguồn công bố.
- Validator và toàn bộ test nền tảng đạt; không thay đổi app/runtime.
