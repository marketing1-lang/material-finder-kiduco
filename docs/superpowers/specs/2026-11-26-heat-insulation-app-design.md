# Thiết kế đưa vật liệu chịu nhiệt (nhóm Vật liệu cách nhiệt) lên app

Chủ dự án chốt 2026-11-26:
- "Bổ sung tất cả sản phẩm chịu nhiệt";
- nguồn là trang KIDUCO cùng tài liệu nội bộ (nếu có);
- bỏ bông gốm dạng tấm / chăn / giấy / khối;
- Claude làm toàn bộ (thiết kế, dữ liệu, code).

## 1. Ý định

Kỹ sư bán hàng cần tra nhanh vật liệu chịu nhiệt KIDUCO đang bán: chịu được bao nhiêu độ C làm việc liên tục, làm từ vật liệu gì (thủy tinh, silica, gốm, silicone), có lớp phủ gì, quy cách thế nào. Có vậy mới tư vấn được vải, băng, dây, ống bảo ôn, kính quan sát và áo cách nhiệt mà không phải mở từng trang web.

## 2. Phạm vi dữ liệu

- 27 trang sản phẩm trên kiduco.com.vn, đọc ngày 2026-11-26, phân vào 6 danh mục có sẵn trong registry:

  | Danh mục | Số mã |
  |---|---|
  | Vải | 9 |
  | Băng | 6 |
  | Dây / chỉ / vòng bện | 5 |
  | Ống bảo ôn | 5 |
  | Kính quan sát | 1 |
  | Áo cách nhiệt | 1 |

- **Hãng**: `kiduco` (hàng nhãn riêng Kiduco). Trang không ghi nhà sản xuất gốc.
  - Mọi bản ghi có `data_authority: kiduco`, `status: needs-review`, kèm ghi chú "cần nhà cung cấp xác nhận" (hướng dẫn nghiên cứu, mục 2.4).
- **Nhiệt độ**: tách ba loại, không quy đổi giữa các loại.
  - `continuous`: làm việc / tiếp xúc liên tục. Chỉ loại này dùng để lọc.
  - `peak`: môi trường xung quanh, tiếp xúc ngắn hạn, nóng chảy, thăng hoa.
  - `rating`: nhiệt độ phân loại hoặc "chịu nhiệt lên đến…" mà không rõ liên tục hay ngắn hạn.
  - Mỗi giá trị kèm câu trích nguyên văn; công cụ nhập kiểm tra câu trích có trên trang.
  - Sản phẩm có nhiều kiểu (vd. vải gốm 4400 gia cố thủy tinh 850 °C, 4400S gia cố thép 1050 °C) thì giữ từng kiểu.
- **Mâu thuẫn giữa các trang KIDUCO** (sợi thủy tinh 593 / 573 / 550 / 537 °C): giữ nguyên từng trang và ghi chú. Không chọn một số chung.
- **Bảng thông số**: chép nguyên văn, giữ ô gộp (`colspan`).
- **Đặc điểm / ứng dụng**: chép đoạn trên trang, bỏ phần quảng cáo / liên hệ / báo giá.
- **Ảnh**: ảnh sản phẩm trên chính trang KIDUCO (`url`).

## 3. App

- 6 dòng menu "Vật liệu cách nhiệt" chuyển từ "Chưa có dữ liệu" sang có dữ liệu.
- **Một finder dùng chung** `app/heat-insulation-finder.js`, một cặp vùng lọc / kết quả.
  - Đổi dòng thì finder đổi danh mục.
  - Dữ liệu `app/heat-insulation-data.js` sinh từ 6 `products.json`: `window.HEAT_INSULATION_DATA` và 6 biến theo dòng để menu đếm số mã.
- **Bộ lọc**:
  - Nhiệt độ làm việc liên tục cần (°C): giữ sản phẩm có ít nhất một kiểu đạt; sản phẩm không ghi nhiệt độ liên tục không qua.
  - Vật liệu nền: sợi thủy tinh / silica / gốm / kính / hỗn hợp.
  - Lớp phủ: không phủ / silicone / nhôm / vermiculite / keo dính / nhiều lựa chọn.
  - Ô tìm kiếm.
- **Thẻ**: ảnh, tên, vật liệu, lớp phủ, nhiệt độ liên tục cao nhất, nhãn "Nguồn KIDUCO".
- **Chi tiết** (khuôn chung, nguồn [n]):
  1. Nhận dạng.
  2. Giới hạn nhiệt độ theo kiểu (bảng: kiểu | liên tục | ngắn hạn / môi trường | phân loại, mỗi ô có nguyên văn).
  3. Bảng thông số trang (giữ ô gộp; bảng dài thu gọn như khớp nối xoay).
  4. Đặc điểm.
  5. Ứng dụng.
  6. Lưu ý dữ liệu (mâu thuẫn, ghi chú).
  7. Nguồn.
- **So sánh**: khuôn chung `UniversalProductCompare`.

## 4. Phương án đã cân nhắc

1. **6 finder riêng**: lặp mã 6 lần, trái mục tiêu dọn code đợt 3. Không chọn.
2. **Gộp thành một dòng "Vật liệu chịu nhiệt"**: phải đổi registry / menu mà chủ dự án chưa yêu cầu. Không chọn.
3. **Một finder dùng chung cho 6 dòng**, mỗi dòng vẫn là một mục menu. **Chọn.**

## 5. Tiêu chí hoàn tất

- Validator đạt. Test dữ liệu kiểm tra: 27 bản ghi, mọi nhiệt độ có câu trích nằm trên trang nguồn, bông gốm không có mặt.
- Test UI: 6 dòng có dữ liệu; lọc nhiệt độ liên tục; chi tiết có bảng nhiệt theo kiểu, nguồn [n]; so sánh; điện thoại không tràn ngang.
- `node tools/run-tests.js` đạt; `build-standalone-html.js --check` khớp.
