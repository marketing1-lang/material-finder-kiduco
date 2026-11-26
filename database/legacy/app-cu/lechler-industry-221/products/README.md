# Lechler Industry 221 - product import

Đây là bộ dữ liệu theo từng sản phẩm nozzle, không phải dữ liệu theo từng trang
PDF. Mỗi record có `code`, `series`, nhóm tia phun, vật liệu, kết nối, điểm lưu
lượng đọc được và trang catalogue nguồn.

## Tệp nên dùng

- `nozzle-data-merged.json`: dữ liệu hiện tại cộng thêm các mã Lechler mới; phù
  hợp để Antigravity kiểm tra và thay vào luồng dữ liệu của ứng dụng.
- `nozzle-data-merged.js`: cùng dữ liệu trên dưới dạng
  `window.NOZZLE_DATA=...`; có thể nạp trực tiếp bằng thẻ `<script>` khi chạy
  website tĩnh.
- `lechler-products.json`: chỉ chứa các sản phẩm trích từ catalogue Industry
  221, với metadata nguồn và quy tắc nhập.
- `lechler-products.jsonl`: một sản phẩm trên mỗi dòng, phù hợp để xử lý tuần tự.
- `lechler-products.csv`: bản phẳng dùng để KIDUCO rà soát nhanh.
- `import-report.json`: số lượng, phạm vi trang, kết quả đối chiếu và các prefix
  phụ kiện đã loại.

## Quy tắc nhập

1. Giữ nguyên 227 record hiện tại. Nếu mã Lechler đã tồn tại, ưu tiên record cũ
   vì dữ liệu đó đã được nhập từ PDF riêng của từng series.
2. Chỉ thêm các record mới trong `nozzle-data-merged.json`; báo cáo hiện đã bỏ
   trùng theo `brand + code`.
3. `flow_points` chỉ được sinh khi hàng sản phẩm khớp tọa độ với cột áp suất và
   bảng ghi đơn vị l/min.
4. `review_required: true` là bắt buộc cho dữ liệu mới. Chỉ đổi sang trạng thái
   đã duyệt sau khi kiểm tra `source_page` và `source_row` với PDF.
5. Mã có `x`, `xx` hoặc `xxx` là template đặt hàng, không phải một cấu hình vật
   lý hoàn chỉnh.
6. Các prefix phụ kiện `013`, `014`, `017`, `067`, `090`, `092`, `095` đã bị
   loại khỏi danh sách nozzle.
7. Không dùng dải áp suất tra lưu lượng làm giới hạn áp suất thiết kế.

## Prompt cho Antigravity

```text
Đọc data/lechler-industry-221/products/import-report.json và
data/lechler-industry-221/products/nozzle-data-merged.json. Giữ nguyên toàn bộ
record hiện có; chỉ thêm record mới theo khóa brand + code. Dùng source_page và
source_row để truy vết PDF. Không bỏ review_required hoặc quality_flags. Nạp các
pattern mới pneumatic_atomizing, solid_stream, compressed_air, tank_cleaning và
nozzle_valve_combination bằng nhãn đã có trong nozzle-catalog.js. Khi chạy tĩnh,
có thể dùng nozzle-data-merged.js thay cho nozzle-data.js.
```

## Tái tạo dữ liệu

Trình tách có thể chạy lại tại `tools/extract-lechler-products.py`. Công cụ cần
`pymupdf==1.26.5` và nhận ba tham số: PDF nguồn, `nozzle-data.json` hiện tại và
thư mục đầu ra.
