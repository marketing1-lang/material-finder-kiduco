# Thiết kế dữ liệu thiết bị đốt oxy BEDA

## Mục tiêu

Bổ sung lô dữ liệu đầu tiên cho danh mục `oxygen-burning-equipment`, phục vụ tra cứu thiết bị đốt oxy và thiết bị an toàn oxy trong nhà máy thép. Lô này bao phủ 21 sản phẩm/dòng thuộc trang chính hãng “Oxygen burning lance equipment” của BEDA.

## Phạm vi

- Thêm hãng `beda` với nhãn chính thức `BEDA Oxygentechnik` vào registry.
- Lưu inventory nghiên cứu trong `database/_incoming/oxygen-burning-equipment/beda-research.json`.
- Thêm 21 bản ghi mức dòng/model vào `database/catalogs/steel/oxygen-burning-equipment/products.json`.
- Chuyển metadata category từ `pending` sang `partial`.
- Tất cả bản ghi dùng `status: "needs-review"`, có ít nhất một URL chính hãng `beda.com` và ngày truy cập `2026-11-19`.
- Chỉ sửa database và test; không sinh runtime, không sửa app hoặc `Material-Finder.html`.

## Ngoài phạm vi

- Thiết bị phun oxy, phun bột carbon, bảo vệ đầu đốt EAF, khuấy argon và robot giữ ống thổi.
- Chi tiết từng mã đặt hàng hoặc cấu hình tùy biến chưa được trang hãng công bố.
- Ảnh sản phẩm và giao diện tra cứu.

## Cách tiếp cận

1. **Chỉ lưu inventory:** an toàn nhưng chưa đáp ứng yêu cầu đưa dữ liệu vào database chuẩn.
2. **Gộp toàn bộ danh mục BEDA:** rộng hơn nhưng trộn nhiều hệ thống khác nhau và làm mờ ranh giới category.
3. **Lô 21 sản phẩm đốt oxy — chọn:** khớp trực tiếp category hiện có, mỗi sản phẩm có trang kỹ thuật chính hãng và có thể kiểm thử độc lập.

## Mô hình dữ liệu

Mỗi bản ghi đại diện cho một dòng/model do BEDA đặt tên, không đại diện cho từng biến thể kích thước. `specifications` chỉ chứa dữ kiện xuất hiện trên trang chính hãng, gồm các trường phù hợp như `equipment_family`, `equipment_type`, `model`, `working_pressure_max_bar`, `burst_pressure_bar`, `lance_pipe_range`, `connections`, `materials`, `features` và các dải kích thước/công suất khi nguồn nêu rõ.

Không ghép hoặc suy ra giới hạn kỹ thuật giữa các biến thể. Trường không được hãng công bố sẽ bỏ trống. Ghi chú phải nói rõ dữ liệu ở mức dòng/model và cần xác nhận cấu hình trước khi chọn hàng.

## Kiểm thử

- Test chuyên biệt xác nhận đúng 21 bản ghi BEDA, ID duy nhất, đúng category/brand/status và URL nguồn chính hãng.
- Kiểm tra các giá trị đại diện có rủi ro nhập sai: 40 bar cho holder/safety device, 30/150 bar cho hose, DMX 40 bar đầu vào, 3–16 bar đầu ra và 400/2000 Nm³/h.
- Validator database và `database-foundation.test.js` phải đạt; tổng sản phẩm tăng từ 751 lên 772.

