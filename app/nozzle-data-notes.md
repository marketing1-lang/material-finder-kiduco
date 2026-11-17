# Dữ liệu béc phun – 29/10/2026

Phạm vi hiện tại: 250 hồ sơ catalogue, 1.757 điểm lưu lượng, 8 PDF nguồn.

| Hãng | Phạm vi đã nhập | Số hồ sơ |
| --- | --- | ---: |
| Lechler | 490/491: 67 Type; 460/461: 35 Type; 468/494: 12 Type | 114 |
| PNR Italia | BA/BC nón đặc tròn: 64 mã cơ sở; BB/BD nón đặc vuông: 18 mã cơ sở | 82 |
| CYCO / Changyuan | BB: 11 hàng dung lượng; AF: 12 hàng dung lượng; CC 110°: 8 mã; SPJT Spiral: 23 mã | 54 |

Đây là các Type/mã cơ sở hoặc hàng dung lượng trong tài liệu, chưa phải toàn bộ mã đặt hàng của ba hãng, danh sách đang sử dụng hay dữ liệu tồn kho KIDUCO. Các cấu hình vật liệu và đầu nối không được nhân lên để tăng số lượng hồ sơ.

## Nguồn và khả năng kiểm tra

- `nozzle-data.json`: dữ liệu để tái sử dụng, với `source_id`, trang PDF, bản lưu nội bộ và SHA-256.
- `nozzle-data.js`: cùng dữ liệu, nạp trực tiếp khi mở HTML; không cần gọi API ngoài.
- `sources/nozzles/`: bản PDF tải từ Lechler, PNR và các liên kết do trang Document Download của CYCO công bố.
- `assets/nozzles/`: ảnh đại diện theo dòng sản phẩm; CYCO và PNR được ánh xạ bằng `image-index.json` của từng gói nguồn.
- `nozzle-import-report.json`: số hồ sơ, điểm lưu lượng và các hàng có bất thường.
- Lechler/PNR: trích các hàng theo vị trí chữ trong bảng PDF, giữ cột vật liệu và chú thích cấu hình.
- CYCO: 4 PDF nguồn cho BB, AF, CC và SPJT Spiral; nhập các hàng đã đối chiếu từ bản render, không suy diễn các trường tài liệu không công bố.

## Quy tắc tra cứu

1. Luôn giữ lưu lượng cùng áp suất. Giá trị gốc trong bảng được ưu tiên; không dùng lưu lượng không ghi điều kiện áp suất để kết luận tương đương.
2. Lechler: chỉ dùng công thức Q2 = Q1 × (P2/P1)^0,4 do chính tài liệu công bố, trong dải 0,5–10 bar đã có bảng. Nếu các điểm của một hàng không khớp công thức, tắt quy đổi và giữ các điểm gốc.
3. PNR/CYCO: chưa quy đổi lưu lượng giữa hai điểm khi chưa nhập một quy tắc chính hãng cụ thể cho dòng đó.
4. Các góc thực thay đổi theo áp suất được lưu thành `angle_points`. Góc danh định trong mã không thay thế góc thực ở một áp suất khác. AF có nắp 120°/150°/180° tại 0,7 bar.
5. Dải áp suất tra lưu lượng không được gán thành giới hạn áp suất thiết kế. Nhiệt độ, kích thước giọt, khả năng kháng hóa chất và chứng nhận chưa ghi trong các bảng này không được suy đoán.
6. Giữ rõ chuẩn ren, chiều ren và cỡ ren. Lechler 490.603/490.643: đầu CE chỉ có vật liệu 30 theo chú thích trang 1. Lechler 461.048 dùng PP (53), không gán PVDF (5E).
7. CYCO BB chưa gán mác vật liệu/chuẩn ren/chiều ren cho từng hàng dung lượng. AF chỉ ghi SS, chưa đồng nhất với 304 hay 316. CC lưu đường kính lỗ tương đương riêng, không coi là đường kính lỗ thực. SPJT được lưu với kiểu tia `spiral` vì tài liệu mô tả cả nón đặc và nón rỗng nhưng không tách mã; xung đột mô tả vật liệu PP/PVC được giữ trong ghi chú, không tự chọn một giá trị.
8. Với PNR, góc Q=60°/W=120° là danh định; các điểm góc thực theo áp suất và số liệu khác với phiên bản web được giữ theo đúng PDF đã lưu.
9. So sánh là đối chiếu thông số đã ghi, chưa xác nhận thay thế trực tiếp giữa hai hãng. Bộ lọc cho phép giữ các mã thiếu dữ liệu và gắn nhãn “Cần đối chiếu thêm”.

Ba hàng Lechler `460.724`, `461.086`, `460.368` được giữ nguyên dù lưu lượng không khớp công thức 0,4 của dòng; không tự sửa số liệu.

## Kích thước bao

- Đã nhập kích thước dài × rộng cho 208/250 hồ sơ: Lechler 114, PNR Italia 82 và CYCO AF 12.
- Chiều dài dùng kích thước tổng thể do hãng công bố (L1, H hoặc C tùy bảng). Chiều rộng dùng kích thước bao lớn nhất được công bố: đường kính ngoài hoặc bề rộng qua hai mặt phẳng.
- Một hồ sơ có nhiều đầu nối hoặc phương án thân béc sẽ giữ từng `dimension_options`; không gộp thành một số đo giả định.
- 42 hồ sơ CYCO BB, CC và SPJT Spiral chưa có bảng dài × rộng trong tài liệu đã nhập nên tiếp tục hiển thị “Chưa có dữ liệu”.
- Bộ lọc kích thước dùng giới hạn tối đa. Nếu chỉ một phần cấu hình của mã đáp ứng, kết quả được gắn “Cần đối chiếu thêm” thay vì tự động xác nhận phù hợp.

## Mã nguồn và kiểm tra

- `nozzle-catalog.js`: bộ lọc, kiểm tra dữ liệu đầu vào, quy đổi có nguồn và trạng thái thiếu dữ liệu.
- `nozzle-ui.js` / `nozzles.css`: bộ lọc, tìm mã, lưới/bảng, chi tiết và đối chiếu tối đa 4 béc.
- `tools/inspect-nozzle-pdfs.py`: trích chữ/tọa độ và render trang nguồn; cần PyMuPDF.
- `tools/build-nozzle-data.py`: sinh hai bản JSON/JS và báo cáo từ bản trích.
- `node tools/test-nozzles.js`: kiểm tra nguồn, dữ liệu và quy tắc lọc.
- `node tools/test-nozzles.js --dom`: thêm kiểm tra giao diện DOM và chuyển dòng sản phẩm; cần jsdom ở `tmp/nozzle-validation`.

Mã nguồn modular nằm trong `app/`; bản sử dụng cuối cùng là `Material-Finder.html` ở thư mục gốc. Workspace chỉ giữ một file có đuôi `.html`.
