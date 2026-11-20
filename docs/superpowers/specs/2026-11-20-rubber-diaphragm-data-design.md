# Thiết kế dữ liệu màng bơm INEM và Garlock

## Ý định

Bổ sung một bộ hồ sơ nghiên cứu đủ sâu cho category `rubber-diaphragm`, phục vụ kỹ sư KIDUCO chọn vật liệu, kiểu màng và khả năng tương thích thiết bị. Phạm vi chỉ gồm hai hãng có bằng chứng KIDUCO làm việc trực tiếp: INEM (Hàn Quốc) và Garlock (Hoa Kỳ).

## Mục tiêu

- Xác nhận quan hệ thương mại bằng trang KIDUCO, nhưng lấy thông số kỹ thuật từ catalogue, datasheet hoặc trang hãng.
- Bóc tách đầy đủ catalogue INEM Diaphragm, gồm kiểu hình học, ứng dụng, vật liệu, dải cỡ và điều kiện đầu vào dùng để thiết kế.
- Bóc tách các dòng Garlock KIDUCO đang công bố: Style 7992, Style 8798, GYLON Style 3522, ONE-UP và GYLON ONE-UP.
- Giữ nguyên bảng mã/cỡ hoặc bảng tương thích bơm khi catalogue công bố; hãng bơm ARO, Wilden, DEPA, Yamada… chỉ là giá trị tương thích.
- Lưu nguồn PDF gốc trong `database/sources/<brand>/` và hồ sơ nghiên cứu trong `_incoming` để Claude kiểm tra, đưa vào catalog/app ở bước sau.

## Không thuộc phạm vi

- Không sửa `database/catalogs/industrial/rubber-diaphragm/products.json`, registry hãng, app, runtime hoặc `Material-Finder.html`.
- Không tạo bản ghi hãng riêng cho các hãng bơm chỉ xuất hiện trong danh sách tương thích.
- Không nhập màng van/bơm của hãng chưa có bằng chứng KIDUCO làm việc trực tiếp.
- Không coi dịch vụ “Gia Công Rubber Diaphragm Theo Yêu Cầu” của KIDUCO là một model hãng khi trang chưa xác định nhà sản xuất.
- Không biến từng cỡ catalogue thành một sản phẩm độc lập.

## Ràng buộc

- Dữ liệu mới chỉ vào `database/_incoming/rubber-diaphragm/inem-garlock-research.json`.
- Mọi số liệu phải có nguồn hãng và số trang PDF; dữ liệu KIDUCO chỉ xác nhận quan hệ thương mại hoặc danh mục KIDUCO đang bán.
- Các giới hạn của vật liệu tấm không tự động trở thành giới hạn vận hành của màng đã tạo hình. Nếu Garlock cảnh báo hiệu năng màng phụ thuộc hình học, hành trình hoặc tần suất, phải giữ cảnh báo đó cạnh giá trị.
- Chuỗi số, đơn vị, dấu thập phân và ký hiệu cột trong bảng catalogue được giữ nguyên.
- Trường không công bố để `null` và ghi lý do; mâu thuẫn nguồn giữ cả hai phía.
- PDF scan hoặc bảng dạng ảnh phải được render và kiểm tra trực quan, không chỉ dựa vào text extraction.

## Các cách tiếp cận đã cân nhắc

### 1. Chỉ INEM và Garlock, hãng bơm là dữ liệu tương thích — đã chọn

Phản ánh đúng quan hệ thương mại KIDUCO đã công bố. INEM được lưu theo các họ/kiểu màng do hãng sản xuất; Garlock được lưu theo dòng/model. Các tên ARO, Wilden, Yamada, DEPA… nằm trong `compatible_pump_manufacturers` hoặc bảng tương thích.

### 2. Đăng ký mọi hãng bơm tương thích thành hãng sản phẩm

Cho phép lọc theo hãng bơm nhanh hơn nhưng làm sai ý nghĩa registry: catalogue chỉ nói màng Garlock lắp được trên bơm của các hãng này, không chứng minh KIDUCO đại diện hoặc bán màng OEM của họ. Không chọn.

### 3. Thêm dịch vụ gia công KIDUCO như một sản phẩm

Gần với hoạt động thương mại hiện tại nhưng trang KIDUCO ghi nhà sản xuất “Đang cập nhật” và không có bảng model chuẩn. Chỉ giữ trang này trong `commercialContext`, không tạo sản phẩm. Không chọn.

## Cấu trúc dữ liệu nghiên cứu

File nghiên cứu có các khối sau:

- `scope`, `researchedAt`, `registryRecommendations`.
- `commercialRelationships`: dẫn chứng KIDUCO–INEM và KIDUCO–Garlock.
- `officialSources`: URL, tài liệu lưu trữ, revision, số trang và SHA-256.
- `productFamilies`: một mục cho mỗi họ/model hãng, gồm `manufacturer`, `model`, `productLevel`, `status`, `specifications`, `applications`, `sources`, `imageCandidates`, `omissions`.
- `compatibilityEvidence`: bảng hãng/model bơm nếu nguồn Garlock công bố.
- `sourceConflicts`: mọi khác biệt giữa trang hiện hành, catalogue và trang KIDUCO.
- `excluded`: sản phẩm ngoài phạm vi và lý do.

Thông số từ website hãng ghi URL và mục/tiêu đề chứa giá trị; `page` để `null`. Với PDF, ghi số trang PDF và số trang in nếu hai cách đánh số khác nhau. Một bảng catalogue dùng chung được lưu một lần ở cấp nguồn/bảng rồi tham chiếu từ mục sản phẩm và `compatibilityEvidence`, tránh chép hai bản có nguy cơ lệch nhau.

## Phân cấp bản ghi

### INEM

INEM là nhà sản xuất theo yêu cầu, không có mã SKU chuẩn công khai. Bản ghi nghiên cứu ở cấp họ/kiểu hình học được catalogue gọi tên, dự kiến gồm rolling diaphragm, compressor/axle-disc diaphragm, thread-pin diaphragm, brake-cylinder-unit diaphragm và flat/wheel-disc diaphragm. Chỉ giữ cách nhóm thực sự xuất hiện trong catalogue; nếu một hình chỉ là ví dụ không có tên riêng thì không tạo họ mới.

Thông tin chỉ được nguồn gắn cho toàn catalogue hoặc năng lực công ty INEM được lưu ở cấp `manufacturerCapabilities`/`catalogueNotes`, không tự sao chép xuống từng họ. Trong `registryRecommendations`, Garlock được đánh dấu đã có trong registry; INEM dùng tên hãng và đề xuất ID cho bước hoàn thiện, chưa tự thêm registry.

Thông số cần lấy khi nguồn công bố:

- Vật liệu cao su và lớp gia cường: NBR, EPDM, FKM, FFKM, silicone, fabric + rubber.
- Dải cỡ chuẩn hoặc tùy chỉnh.
- Độ dày tối thiểu/độ chính xác công bố.
- Kiểu hình học, cơ cấu lắp và ứng dụng thiết bị.
- Điều kiện đầu vào để chọn: áp suất/tần suất, nhiệt độ min/max/vận hành, lưu chất, tuổi thọ chu kỳ nếu có.
- Chứng nhận hoặc năng lực vật liệu chỉ gắn đúng cấp nguồn nêu.

### Garlock

Tạo mục nghiên cứu riêng cho Style 7992, Style 8798, GYLON Style 3522, ONE-UP và GYLON ONE-UP. Nếu catalogue tách backing Neoprene/EPDM/Viton thành cấu hình, lưu trong bảng cấu hình của ONE-UP thay vì tạo hãng hoặc sản phẩm mới.

Thông số cần lấy khi nguồn công bố:

- Cấu tạo, vật liệu mặt ướt, backing, loại và khối lượng bố vải.
- Độ cứng, độ dày, chiều rộng/cuộn hoặc dạng cung cấp đối với diaphragm sheet.
- Nhiệt độ, áp suất, pH, flex life, impact strength và tiêu chuẩn thử; giữ điều kiện/ghi chú de-rating.
- Ứng dụng, môi chất, chứng nhận.
- Toàn bộ bảng mã/cỡ và tương thích hãng/model bơm trong catalogue ONE-UP.
- Ảnh đúng dòng và URL trang chứa ảnh.

## Chuẩn “đủ” cho từng mục

- Có `catalogue_size_table` nếu catalogue có bảng; nếu không, có `catalogue_size_table: null` và lý do.
- Có tóm tắt dải số phục vụ lọc khi nguồn cho phép.
- Có vật liệu, kết cấu gia cường, ứng dụng và điều kiện lựa chọn công bố.
- Có nguồn hãng theo trang và ít nhất một ứng viên ảnh đúng dòng hoặc lý do không có.
- Có danh sách phần bỏ qua, bảng không đọc chắc chắn và giá trị cần hãng xác nhận.

## Kiểm tra

- Parse JSON và kiểm tra mọi mục có nguồn, trạng thái `needs-review`, ảnh/omission và trạng thái bảng cỡ.
- Đối chiếu trực quan toàn bộ trang catalogue có bảng hoặc hình kỹ thuật.
- Chạy `node tools/validators/validate-database.js` và `node --test tools/tests/database-foundation.test.js` để xác nhận nghiên cứu mới không phá nền database.
- Review độc lập tập trung vào việc không biến giới hạn vật liệu thành giới hạn màng, không biến hãng bơm tương thích thành hãng sản phẩm và không bỏ sót bảng mã/cỡ.

## Bàn giao

Codex bàn giao hồ sơ `_incoming`, PDF gốc, inventory ảnh, mâu thuẫn và phần bỏ qua. Claude quyết định thêm `inem` vào registry, kiểm tra cấu trúc bản ghi, đưa dữ liệu đạt yêu cầu vào catalog và xây app theo phân công mặc định.
