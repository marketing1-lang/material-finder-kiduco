# Dữ liệu KLINGER Material Finder

Ngày lấy dữ liệu: 2026-10-14 (giờ Việt Nam).
Nguồn: https://www.klinger.co.at/en/material-selector
Phạm vi: 25 vật liệu gioăng mềm đang có trong Material Finder của KLINGER Austria. Đây không phải toàn bộ sản phẩm của Tập đoàn KLINGER.

## Đã lấy được

| Nội dung | Số lượng |
|---|---:|
| Sản phẩm | 25 |
| Môi chất/hóa chất (ID phân biệt) | 316 |
| Nhãn chứng nhận/tiêu chuẩn | 19 |
| Ngành ứng dụng | 10 |
| Thành phần/cấu trúc | 23 |
| Quan hệ sản phẩm–môi chất | 5629 |
| Điểm áp suất–nhiệt độ, tất cả mảng gốc | 5334 |
| Điểm áp suất–nhiệt độ riêng theo môi chất | 5090 |
| Lựa chọn nhiệt độ | 39 |
| Lựa chọn áp suất | 20 |

Mỗi sản phẩm có ID gốc, tên, thứ tự ưu tiên, mã hiệu suất, mã sealing, danh sách môi chất/chứng nhận/ngành/thành phần, các mảng điểm áp suất–nhiệt độ, liên kết datasheet/tài liệu an toàn/lắp đặt/lưu kho khi có, cùng đường dẫn hình và đồ thị. Kích thước tấm, độ dày và dung sai được lấy từ những mục có nhãn rõ trong mô tả. Văn bản quảng bá không được chép vào bản dữ liệu kỹ thuật.

## Các file

- `klinger-data.json`: toàn bộ dữ liệu kỹ thuật đã trích xuất, danh mục tra cứu và lựa chọn nhập liệu. Có nguồn và mã kiểm tra SHA-256.
- `klinger-data.sqlite`: cùng dữ liệu ở dạng cơ sở dữ liệu, sẵn để nhập vào phần mềm.
- `kiem-tra-du-lieu.json`: kết quả kiểm tra trích xuất và các điểm trùng/bất thường vốn có trong nguồn.

## Quy tắc bộ lọc đang có trên KLINGER

Đối chiếu trực tiếp từ chương trình công khai tại https://www.klinger.co.at/system/modules/material_selector/assets/KDT/dist/js/app.aeb948c3.js.

1. Màn hình có 5 đầu vào: Medium, Temperature, Pressure, Certificates (chọn nhiều), Performance. Không có trường nồng độ riêng; một số tên môi chất đã bao gồm nồng độ. Có mã `sealing` trong dữ liệu và bộ lọc, nhưng không có ô chọn tương ứng trên biểu mẫu đã lấy.
2. Khi chưa nhập gì, hiển thị toàn bộ vật liệu theo `favorite` tăng dần. Đây là thứ tự có sẵn của KLINGER, không phải điểm phù hợp được tính mới.
3. Khi nhập nhiệt độ hoặc áp suất, dùng nhiệt độ 20 °C nếu bỏ trống nhiệt độ; dùng áp suất 10 bar nếu bỏ trống áp suất.
4. Đường áp suất–nhiệt độ mặc định lấy từ `pt2mm`. Nếu chọn môi chất và có các điểm cho ID đó trong `pt1mm2`, dùng toàn bộ những điểm riêng này thay đường mặc định.
5. Sắp điểm theo nhiệt độ tăng dần. Tìm điểm đầu tiên có nhiệt độ lớn hơn hoặc bằng nhiệt độ nhập. Nếu không tìm được, loại sản phẩm. Nếu có điểm đứng trước, nội suy tuyến tính áp suất giữa hai điểm; nếu chưa có điểm đứng trước, lấy áp suất của điểm đầu. Sản phẩm vượt giới hạn áp suất tính được thì bị loại. Giữ cả cách xử lý nhiệt độ dưới điểm đầu như chương trình gốc; không tự thêm điều kiện mới.
6. Môi chất phải có ID trong danh sách `chemicals` của sản phẩm. Nếu chọn nhiều chứng nhận, sản phẩm phải có tất cả ID chứng nhận đã chọn.
7. Performance dùng `tightness`: số của sản phẩm phải nhỏ hơn hoặc bằng mức chọn. Ba mức hiện có là 1 tốt nhất, 2 hoặc tốt hơn, 3 hoặc tốt hơn. Chưa có cơ sở để diễn giải các mã này thành cấp rò rỉ theo tiêu chuẩn khác.
8. Mã `sealing`, nếu có trong form lưu trước, được so sánh bằng đúng mã. Kết quả cuối cùng sắp theo `favorite` tăng dần.

## Những điểm cần giữ nguyên và đối chiếu

- Trường `ms_mpa` có tên dễ gây nhầm, nhưng chương trình hiện tại so sánh trực tiếp với đầu vào ghi đơn vị bar. Bản trích xuất giữ số gốc và không nhân/chia hệ số chuyển đổi.
- Không suy ra chức năng chọn độ dày chỉ từ các tên `pt1mm`, `pt2mm`, `pt3mm`. Biểu mẫu hiện tại không có ô chọn độ dày.
- Có 46 bản ghi kiểm tra về điểm trùng nhiệt độ, giá trị không phải số hoặc ID môi chất chưa có trong danh mục chung; các điểm gốc được giữ nguyên. Chi tiết nằm trong `kiem-tra-du-lieu.json`.
- Nhãn chứng nhận là dữ liệu mà Material Finder công bố; chưa đối chiếu thời hạn hoặc phạm vi chứng nhận trên tài liệu chứng nhận gốc. Một số trường upload nguồn chứa đường dẫn mẫu như `files/Dok1.docx`; không coi chúng là chứng chỉ đã kiểm chứng.
- Các liên kết PDF/hình được giữ để truy về nguồn; chưa tải hay xác minh từng liên kết. Chưa trích bảng thử nghiệm chi tiết trong PDF.
- Kiểm tra hiện tại xác nhận độ trung thực của dữ liệu trích xuất và cấu trúc cơ sở dữ liệu. Chưa chạy đối chiếu kết quả lọc trên giao diện KLINGER.

## Danh mục 25 sản phẩm

- KLINGERSIL® C-4240
- KLINGERSIL® C-4300
- KLINGERSIL® C-4324
- KLINGERSIL® C-4400
- KLINGERSIL® C-4408
- KLINGERSIL® C-4409
- KLINGERSIL® C-4430
- KLINGERSIL® C-4430plus
- KLINGERSIL® C-4500
- KLINGERSIL® C-4509
- KLINGERSIL® C-8200
- KLINGER®Quantum
- KLINGER®top-sil ML1
- KLINGER®top-graph 2000
- KLINGER® CompenSil
- KLINGER® Gaja
- KLINGER®top-chem 2000
- KLINGER®top-chem 2003
- KLINGER®top-chem 2005
- KLINGER®top-chem 2006
- KLINGER®top-chem 2000soft
- KLINGER®Graphite Laminate SLS
- KLINGER®Graphite Laminate PSM
- KLINGER®Graphite Laminate XSM
- KLINGER®milam PSS

## Danh mục 19 nhãn chứng nhận/tiêu chuẩn

- ACS France
- DIN 16421 / W 270
- DIN 30653 / VP401
- DNV
- DVGW DIN 3535-6
- DVGW H2-ready - ZP 5123
- EU 1935/2004
- Elastomer-Guideline - Cold water
- FDA
- Fire Safe
- KTW
- KTW-BWGL - Cold water
- KTW-BWGL - Hot water
- Oxygen-tested
- SVGW
- TA-Luft - Clean air
- VDI 2200 blowout
- WRAS
- ÖVGW
