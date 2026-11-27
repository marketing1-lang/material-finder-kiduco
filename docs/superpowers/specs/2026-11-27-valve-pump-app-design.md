# Thiết kế đưa Van công nghiệp và Bơm hóa chất lên app (khung finder dùng chung)

Chủ dự án 2026-11-27: "bổ sung 2 nhóm sản phẩm mới mà codex vừa tìm được". Dữ liệu nghiên cứu của Codex nằm ở `database/_incoming/industrial-valve/` (5 hồ sơ) và `database/_incoming/chemical-pump/` (1 hồ sơ), commit `17d93b4`…`5c75771`. Claude làm thiết kế, dữ liệu và code, theo tiền lệ khớp nối xoay.

## 1. Ý định

Kỹ sư bán hàng cần:
- **Van**: tra loại van, cỡ DN, áp suất / nhiệt độ làm việc, vật liệu thân / lót, kiểu nối, cách điều khiển; xem bảng kích thước, mã đặt hàng theo catalogue.
- **Bơm**: tra loại bơm, dải lưu lượng / cột áp, nhiệt độ môi chất, vật liệu phần tiếp xúc.

Không được trộn giới hạn của tài liệu chung hãng vào từng model (Reineke), giữa các vật liệu (SANKING) hay giữa các nguồn (Yamei hãng / KIDUCO).

## 2. Khung finder dùng chung `app/spec-line-finder.js`

Bước đầu của "dọn code đợt 3". Thay vì mỗi dòng một finder 250 dòng, builder xuất **dữ liệu đã dựng sẵn để hiển thị** và **cấu hình** cho từng dòng; khung lo bộ lọc, thẻ, chi tiết, so sánh.

- **Bộ lọc khai báo** (`filters`):
  - `select`: so khớp một trường (loại, hãng).
  - `set`: phần tử nằm trong danh sách (vật liệu, kiểu nối).
  - `range`: giá trị nhập nằm trong dải `{min, max}` của sản phẩm (DN, lưu lượng, cột áp).
  - `atLeast`: giá trị tối đa của sản phẩm ≥ giá trị nhập (áp suất).
  - `within`: giá trị nhập nằm trong dải nhiệt độ của sản phẩm. Dải theo từng vật liệu thì đạt khi ít nhất một vật liệu đạt.
  - Sản phẩm thiếu trường đó thì không qua bộ lọc (không suy đoán).
- **Dữ liệu một sản phẩm** (do builder dựng):
  - `facts`: các dòng của thẻ.
  - `sections`: các mục chi tiết, gồm bảng khóa–giá trị và bảng catalogue, mỗi giá trị có `cite`.
  - `compare`: các dòng so sánh.
  - `notes`: lưu ý dữ liệu.
  - `sources`: trích dẫn [n] dùng chung cách đánh số với các dòng khác.
- Thu gọn bảng dài, khuôn `material-card`, `detail-dialog`, `UniversalProductCompare` và nút PDF dùng lại như các dòng trước.

## 3. Van công nghiệp (`industrial-valve`)

- 44 họ:
  - KLINGER 4 van piston, kèm 8 cấu hình catalogue KVN 2024 gắn vào đúng họ theo mã vật liệu.
  - Garlock 3 van bướm lót PTFE.
  - Reineke 14 van điều khiển / an toàn cho nhà máy điện.
  - SANKING 23 van nhựa: bi, bướm, một chiều, chân, màng, lấy mẫu.
- **Chuẩn hóa**:
  - DN `{min, max}`. Garlock in theo inch (NPS) nên đổi sang DN theo bảng tương đương NPS–DN, ghi chú quy đổi.
  - Áp suất tối đa (bar): psi đổi ×0,0689476, ghi "quy đổi".
  - Cặp áp suất–nhiệt độ của KLINGER giữ từng cặp, không nội suy.
  - Áp suất của Garlock theo nhóm cỡ.
  - Nhiệt độ (°C): Garlock đổi từ °F; SANKING giữ theo từng vật liệu thân.
  - Vật liệu thân / lót / gioăng, kiểu nối, điều khiển, môi chất, Kv.
- **Reineke**: chỉ có DN và bản vẽ theo model. Dải chung của tài liệu kỹ thuật (PN 10–400, −10…550 °C) hiện trong mục "Dải chung của hãng, không phải giới hạn của model này", và **không** dùng để lọc model.
- **Bộ lọc**: loại van, DN, áp suất làm việc cần (bar), nhiệt độ làm việc (°C), vật liệu, kiểu nối, hãng.

## 4. Bơm hóa chất và bơm công nghiệp (`chemical-pump`)

- 34 họ Yamei: 6 loại (ly tâm hóa chất, truyền động từ, tự mồi, trục đứng nhúng chìm, khử lưu huỳnh, tuần hoàn hướng trục).
- **Tách nguồn**:
  - Thông số hãng (trang jsyamei.com) và thông số KIDUCO (đại lý, "cần hãng xác nhận") hiện ở hai bảng riêng.
  - Bộ lọc dùng giá trị hãng nếu có, không có thì dùng giá trị KIDUCO; thẻ ghi rõ nguồn của số đang lọc.
- Chưa có bảng chọn cỡ / đường cong Q–H công khai, nên **không** chọn bơm theo điểm làm việc. Chỉ lọc "điểm nằm trong dải công bố của họ", kèm lưu ý.
- **Bộ lọc**: loại bơm, lưu lượng cần (m³/h), cột áp cần (m), nhiệt độ môi chất (°C), vật liệu tiếp xúc, hãng.
- **Ảnh**: 34 ảnh chính hãng Codex đã lưu, chuyển sang webp và nhúng.

## 5. Phương án đã cân nhắc

1. **Hai finder riêng như các dòng trước**: nhanh, nhưng thêm khoảng 500 dòng lặp. Không chọn.
2. **Một finder "cứng" cho hai dòng**: không tái dùng được cho dòng sau. Không chọn.
3. **Khung cấu hình**: builder dựng sẵn phần hiển thị, khung chỉ biết lọc / vẽ. **Chọn.** Các dòng cũ chuyển dần sang khung ở đợt 3.

## 6. Tiêu chí hoàn tất

- Validator đạt. Test dữ liệu:
  - số họ theo hãng;
  - quy đổi psi / °F / NPS đúng;
  - Reineke không có giới hạn model lấy từ dải chung;
  - SANKING nhiệt độ theo vật liệu;
  - Yamei tách nguồn.
- Test UI: hai dòng có dữ liệu; lọc DN / áp suất / nhiệt độ van; lọc lưu lượng / cột áp bơm; chi tiết có nguồn [n]; so sánh; điện thoại không tràn ngang.
- `node tools/run-tests.js` đạt; `build-standalone-html.js --check` khớp.
