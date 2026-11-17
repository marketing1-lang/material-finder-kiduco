# Thiết kế web tra cứu sản phẩm online (Material Finder online)

Ngày: 2026-11-17 · Trạng thái: bản nháp chờ duyệt

## 1. Mục đích và lý do

KIDUCO cần một công cụ tra cứu online cho **sales engineer**, dùng được ở mọi nơi, để:

1. **Đề xuất sản phẩm** từ điều kiện làm việc khách đưa ra.
2. **Thay thế mã khách đang dùng** bằng mã tương đương của hãng khác.
3. **Phòng rủi ro nguồn cung**: nếu một hãng ngừng hợp tác, có sẵn thông tin để chuyển sang hàng tương đương của hãng khác.

KIDUCO là đơn vị thương mại. Không có khái niệm "hãng của mình / hãng đối thủ": mọi hãng đều là nguồn hàng có thể bán (Garlock là ngoại lệ về khả năng tiếp cận, xem mục 9). "Thay thế" là **tra chéo tương đương giữa các hãng**, không theo chiều cố định.

Hiện tại công cụ đang **phát triển và thử nghiệm, chỉ một người dùng** (người phụ trách dự án, cũng là admin).

## 2. Hiện trạng

- `Material-Finder.html` (~21 MB, một file, nhúng toàn bộ dữ liệu + ảnh) được dựng từ `app/` bằng `tools/build-single-file.js`. Đã có:
  - Bộ lọc theo điều kiện cho ~8 dòng: gioăng tấm (khung STAMP: nhiệt độ, môi chất, áp suất được đánh giá; ứng dụng chỉ ghi nhận; thêm chứng nhận, độ kín, chiều dày, hãng/phân khúc), béc phun, đệm khớp nối KTR/JAC, khớp nối trục, tết chèn, gioăng xoắn, Cinchseal, motor giảm tốc Nara-Samyang.
  - Trang chi tiết, so sánh, đồ thị áp suất–nhiệt độ, ảnh, link datasheet.
  - Màn hình admin mật khẩu cứng `KIDUCO`, chỉ lưu trong phiên.
- Dữ liệu đang chạy nằm trong `app/*-data.json` / `app/*-data.js` (vd. gioăng tấm: KLINGER 25, Garlock 23, bổ sung 174, Chesterton 11; béc phun 250).
- `database/` là khung database mới (4 nhóm, 37 danh mục, 20 hãng, schema, template, luật, validator) — **chưa có sản phẩm nào** (`products.json` đều `[]`).
- `database/sources/` chứa ~286 MB tài liệu gốc (catalogue, trang trích, ảnh, ~75 PDF).
- Thư mục chưa phải git repo.

## 3. Mục tiêu

- Web online, có đăng nhập, mở được trên laptop và điện thoại.
- Mỗi loại sản phẩm có **bộ điều kiện đầu vào riêng** (gioăng/bìa theo STAMP; các dòng khác theo bộ đầu vào đã khai báo trong `PRODUCT_LINES` của `app/app.js`).
- Nhập điều kiện → danh sách sản phẩm đạt của mọi hãng.
- Tra chéo: nhập mã bất kỳ hãng nào → ra mã tương đương của hãng khác.
- So sánh nhiều sản phẩm cạnh nhau.
- Nhãn **tồn kho** và **ưu tiên** theo danh mục KIDUCO quy định.
- Tìm nhanh tài liệu gốc của hãng.
- Xuất **PDF so sánh kỹ thuật** để trình.
- `database/` là nguồn dữ liệu chuẩn duy nhất; web là sản phẩm được dựng ra từ đó.

## 4. Không làm (non-goals)

- Không quản lý số lượng tồn kho, không kết nối phần mềm kho. Số lượng do bộ phận khác quản lý.
- Không có link chia sẻ kết quả tra cứu (PDF là cách chia sẻ).
- Không phân loại "tương đương đã xác nhận / theo thông số": phần mềm luôn tự tính, kỹ thuật tự chọn.
- Không có bảng rủi ro nguồn cung, không có thống kê tra cứu.
- Không có màn hình admin sửa dữ liệu trực tiếp trên web; mọi sửa đổi đi qua `database/` theo `DATA-WORKFLOW.md`.
- Không làm phần mềm cài đặt/offline.

## 5. Điều coi là thất bại (anti-goals)

- Đề xuất một mã **không thật sự đạt** điều kiện vì dữ liệu bị suy diễn hoặc ghép sai (vd. ghép nhiệt độ tối đa với áp suất tối đa thành một điểm vận hành). Luật trong `database/_system/rules` áp dụng nguyên vẹn.
- Web mới kém hơn bản hiện tại ở các dòng đã có bộ lọc (mất quy tắc STAMP, mất nội suy p–T…).
- Sales không phân biệt được dữ liệu đã duyệt và dữ liệu `needs-review`.

## 6. Cách làm đã chọn

### Các hướng đã cân nhắc

| Hướng | Mô tả | Đánh đổi |
|---|---|---|
| **A. Web tĩnh dựng từ database + cổng đăng nhập** (đã chọn) | Mỗi lần cập nhật, dựng lại thư mục web tĩnh (HTML/JS/JSON/PDF/chỉ mục tìm kiếm) từ `database/`, đưa lên hosting | Dùng lại logic lọc đã có, chi phí thấp, không có máy chủ ứng dụng phải canh. Đổi dữ liệu = sửa file + dựng lại (tự động được) |
| B. Web app có máy chủ + CSDL | Tài khoản, phân quyền, admin sửa dữ liệu trên web | Viết lại gần như từ đầu, tốn chi phí và người bảo trì |
| C. No-code (Airtable, Notion…) | Dựng nhanh | Không làm tốt quy tắc kỹ thuật (STAMP, nội suy p–T), phụ thuộc nhà cung cấp |

Chọn **A** vì giữ được logic kỹ thuật, nhẹ, và có thể nâng lên B sau này trên cùng `database/`.

### Hạ tầng (đã quyết)

- **Hosting:** hosting sẵn có của KIDUCO, có người IT quản lý. Đầu ra build là **một thư mục web tĩnh** chạy được trên bất kỳ hosting nào (không phụ thuộc nhà cung cấp cụ thể).
- **Đăng nhập:** chỉ là **một lớp đăng nhập đơn giản** ở cửa vào (do IT cấu hình trên hosting). Dữ liệu và tài liệu của hãng vốn công khai nên không cần bảo vệ chặt từng file; sau khi đăng nhập thì mọi thứ mở hết, không phân quyền.
- **Mã nguồn và database:** GitHub **repo riêng tư** để có lịch sử thay đổi. Việc build có thể tự động khi đẩy thay đổi (lựa chọn của người làm).
- **Tài liệu gốc trên web = link tới trang/datasheet của nhà sản xuất.** Nội dung PDF đã được chuyển thành JSON trong database; web **không lưu và không phục vụ file PDF**. `database/sources` (~286 MB) chỉ là kho lưu trữ cục bộ để đối chiếu khi nhập liệu, không đưa vào git và không đưa lên hosting (không xóa, theo `AGENTS.md`).
- Ảnh sản phẩm/đồ thị đang dùng trong `app/assets` vẫn được đưa lên web như hiện nay.
- Có công cụ **kiểm tra link chết** (chạy tay hoặc định kỳ), xuất báo cáo các URL không còn truy cập được; không làm hỏng build.
- Ngoại lệ: 4 catalogue PDF do người dùng cung cấp đang được dữ liệu trỏ tới bằng **đường dẫn ổ đĩa máy tính** (`C:/Users/...`), không mở được khi online: JEIL JES-SEAL (11 MB), TAEHWA Rev201805 (4,7 MB), TOMBO Gaskets English (3,8 MB), Valqua (1,2 MB). Xử lý (quyết định của chủ dự án): **thay bằng link trên web**, làm trong giai đoạn 1, theo thứ tự ưu tiên:
  1. Trang/PDF chính thức của hãng.
  2. Trang catalogue do hãng đăng trên sàn công nghiệp (vd. DirectIndustry).
  3. Bản PDF do nhà phân phối đăng, ghi rõ trong `sources.notes` là "bản của nhà phân phối".
  4. Không tìm được → giữ tên catalogue + số trang + ghi chú "catalogue do hãng cung cấp trực tiếp", không có link bấm được.
  - Link phải trỏ tới **cùng phiên bản** catalogue đã dùng để trích dữ liệu. Nếu chỉ có phiên bản khác (mới hơn), vẫn gắn link nhưng ghi `revision` và ghi chú "phiên bản khác bản đã trích"; không tự sửa thông số theo bản mới.
  - Khảo sát nhanh ngày 2026-11-17 (chưa đối chiếu phiên bản):
    - **TOMBO:** NICHIAS có bản chính thức E03 "TOMBO BRAND GASKETS" (3/2025) tại trang tải catalogue của nichias.co.jp.
    - **Valqua:** chưa thấy trên trang hãng; có bản tiếng Anh ZY03 (2016) do nhà phân phối justin.jp đăng.
    - **TAEHWA:** web chính thức là taehwa1.com (lúc kiểm tra không truy cập được); Komachine có mục tải catalogue.
    - **JEIL:** chưa thấy web chính thức; DirectIndustry có trích đoạn catalogue theo từng mã (vd. JIC 8305, JIC 4201-HT, JIC 4201B).
- Loại máy chủ, kiểu đăng nhập và cách đưa bản build lên hosting sẽ hỏi IT ở giai đoạn 2; không ảnh hưởng giai đoạn 1.

## 7. Tính năng đã chốt

### 7.1 Tra cứu theo điều kiện
- Giữ nguyên hành vi lọc hiện có cho các dòng đã có bộ lọc (bản hiện tại là chuẩn so sánh để kiểm tra không bị hồi quy).
- Thông số **không đạt** điều kiện: **tô đỏ hoặc dấu ⚠ ngay trong ô thông số** (không cần câu giải thích).

### 7.2 Nhãn độ tin cậy dữ liệu
- Lấy từ trường `status` trong database. **Toàn bộ dữ liệu chuyển sang đều là `needs-review`** (quyết định của chủ dự án). Vì vậy web làm ngược lại: mặc định không gắn nhãn cảnh báo cho từng sản phẩm, mà có một dòng chú thích chung "dữ liệu chưa được kiểm duyệt kỹ thuật"; sản phẩm nào được duyệt (`reviewed`/`published`) thì có nhãn **"Đã duyệt"** dễ thấy. Nhãn này cũng xuất hiện trong bảng so sánh và PDF.

### 7.3 Đơn vị quy đổi
- Trong trang chi tiết và bảng so sánh, hiện giá trị quy đổi ngay cạnh giá trị gốc: vd. `40 bar (580 psi · 4,0 MPa)`, `250 °C (482 °F)`. Giá trị gốc theo tài liệu hãng luôn đứng trước; giá trị quy đổi chỉ để tham khảo.

### 7.4 Tồn kho / ưu tiên
- Là **danh mục quy định của KIDUCO**, gắn theo **mã sản phẩm**, không phải số lượng.
- Lưu **tách khỏi dữ liệu kỹ thuật của hãng**, trong một file riêng trong `database/` (vd. `database/kiduco/stock-policy.json`: id sản phẩm, nhãn `ton-kho` / `uu-tien`, **các chiều dày được tồn kho** (nếu có), ngày áp dụng, ghi chú). Chính xác vị trí và tên file do người làm quyết định, nhưng phải được validator kiểm tra (id sản phẩm phải tồn tại).
- **Danh mục hiện có** nằm cứng trong `app/app.js` (`INVENTORY_DB`, khoảng dòng 508–523) kèm luật ghép tên trong `getStockInfo()`: 11 mã gioăng tấm — Champion AF120, AF154; Garlock 3000, 9800, IFG-5500, Gylon 3500, Gylon 3500 EPX; KLINGER C-4300, C-4400, C-4430, C-4500 — mỗi mã kèm danh sách chiều dày tồn kho. Giai đoạn 1 chuyển danh sách này sang file danh mục, gắn theo id sản phẩm mới (không dùng luật ghép tên).
- Các dòng khác (gioăng xoắn, tết chèn, Cinchseal, Nara-Samyang) đang có trường `stock_status` = "Chưa xác nhận tồn kho"/`unknown` — đây không phải danh mục, chỉ là chỗ trống; không chuyển thành nhãn tồn kho.
- Nhãn "ưu tiên": hiện chưa có mã nào; file danh mục hỗ trợ sẵn.
- Trên kết quả: hàng tồn kho/ưu tiên lên đầu, có bộ lọc "chỉ hàng tồn kho".

### 7.5 Tra chéo thay thế
- Ô nhập mã của bất kỳ hãng nào → hiện thông số mã đó → dùng các giới hạn đã công bố của mã đó làm điều kiện → danh sách mã của hãng khác đạt bằng hoặc tốt hơn, tồn kho/ưu tiên lên đầu.
- Bộ lọc **loại trừ hãng** (cho tình huống hãng ngừng hợp tác).
- Chỉ so trên các thông số mà **cả hai** mã đều có dữ liệu; thông số thiếu ở một bên phải hiện là "không có dữ liệu", không coi là đạt.

### 7.6 Tài liệu gốc
- Mỗi sản phẩm có link tới trang/datasheet của nhà sản xuất trong trường `sources` (`url`, kèm trang nếu có).
- Ô tìm kiếm tài liệu theo hãng / mã / tên tài liệu, tìm trên danh sách link (không tìm trong nội dung PDF).
- Chỉ dùng `sources` của bản ghi database; **không** hiển thị link trong `specifications` (dữ liệu runtime cũ còn đường dẫn ổ đĩa `C:/Users/...`). Bổ sung sau giai đoạn 1.
- Tài liệu nằm sau lớp đăng nhập chung của web, không có phân quyền riêng.

### 7.7 Xuất PDF so sánh kỹ thuật
- Từ bảng so sánh, xuất PDF trình khách/nội bộ: điều kiện làm việc, các mã so sánh, thông số (có đơn vị quy đổi, dấu không đạt), nguồn tài liệu, trạng thái dữ liệu, ngày xuất. Người đọc chính: kỹ sư phía khách hàng.

### 7.8 Báo sai dữ liệu (để sau)
- Nút "Báo sai" trên từng sản phẩm → admin thấy cảnh báo khi vào. Không gửi email.
- **Hoãn tới khi có người dùng thứ hai.** Khi đó dùng một điểm nhận nhỏ trên hosting của KIDUCO. Thiết kế giai đoạn 2 chừa chỗ (vd. vị trí nút) nhưng không làm.

### 7.9 Bỏ
- Màn hình admin mật khẩu cứng của bản hiện tại không đưa lên web.

## 8. Giai đoạn

| # | Giai đoạn | Nội dung | Xong khi |
|---|---|---|---|
| 1 | **Dữ liệu** | Chuyển dữ liệu đang chạy trong `app/` sang `database/catalogs` theo luật hiện có; thêm file danh mục tồn kho/ưu tiên; mở rộng validator/test; khởi tạo git | Mọi sản phẩm đang có trên bản hiện tại đều có trong `database/` với nguồn đối chiếu; validator + test đạt; số sản phẩm mỗi dòng khớp bản hiện tại |
| 2 | **Web nền** | Build web tĩnh từ `database/`; tính năng 7.1–7.4; đưa lên hosting có đăng nhập | Kết quả lọc trên web mới khớp bản hiện tại với cùng điều kiện; mở được trên điện thoại |
| 3 | **Tra chéo** | Tính năng 7.5 | — |
| 4 | **Tài liệu gốc** | Tính năng 7.6 | — |
| 5 | **PDF so sánh** | Tính năng 7.7 | — |

Giai đoạn 3–5 sẽ được thiết kế chi tiết khi tới lượt. Bản này chỉ đi sâu giai đoạn 1 và nền của giai đoạn 2.

**Phạm vi của workspace này (chủ dự án chốt 2026-11-17):** chỉnh sửa `Material-Finder.html` (qua `app/` và công cụ build) và bổ sung dữ liệu liên quan vào `database/`. **Đưa web lên hosting thực tế (deploy, đăng nhập) là phần việc khác**, không làm ở đây. Việc cần làm trước khi deploy, giao cho phần deploy:
- Bỏ màn hình admin mật khẩu cứng `KIDUCO` trong `app/app.js` (mục 7.9).
- Thay 246 đường dẫn ổ đĩa `C:/Users/...` còn trong dữ liệu runtime (TOMBO, Valqua, TAEHWA, JEIL) bằng link web — link thay thế đã có trong `sources` của bản ghi database.
- Đổi tên file thành `index.html` khi đưa lên.

### Giai đoạn 1 — chi tiết

- Đây chính là việc "migration" mà `AGENTS.md` yêu cầu phải có chỉ thị rõ; tài liệu này (khi được duyệt) là chỉ thị đó.
- **Không xóa** dữ liệu cũ trong `app/` và không sửa `Material-Finder.html`; bản hiện tại tiếp tục chạy song song tới khi web mới đạt tiêu chí giai đoạn 2.
- Mỗi bản ghi chuyển sang phải có `sources`. Bản ghi không truy được nguồn → giữ ở `_incoming` với `needs-review`, ghi vào báo cáo migration.
- Thông số dạng phức tạp (đường p–T theo môi chất, bảng tương thích hóa chất, kích thước béc phun…) giữ nguyên cấu trúc gốc trong `specifications`; không chuẩn hóa bằng cách suy diễn.
- Có báo cáo migration trong `database/reports/` (số bản ghi theo dòng/hãng trước–sau, bản ghi bị giữ lại và lý do).
- Validator mở rộng để kiểm tra file tồn kho/ưu tiên và (nếu cần) schema `specifications` theo từng danh mục.
- **Thế nào là "có nguồn đối chiếu"** *(quyết định của người viết thiết kế)*: theo đúng `source.schema.json` hiện có — một tài liệu trong `database/sources` **hoặc** một URL của hãng; số trang không bắt buộc. Nguồn ở cấp bộ dữ liệu (vd. KLINGER Material Selector cho cả 25 mã KLINGER) được gán cho từng sản phẩm thuộc bộ đó. Chỉ bản ghi không truy được bất kỳ nguồn nào mới bị giữ ở `_incoming`.
- **Bản ghi bị giữ ở `_incoming` không lên web** *(quyết định của người viết thiết kế)*. Chuẩn so sánh "không hồi quy" ở giai đoạn 2 = bản hiện tại trừ các bản ghi bị giữ, và danh sách đó phải có trong báo cáo migration.
- **Web chỉ hiển thị** các trạng thái `needs-review`, `reviewed`, `published`; ẩn `draft` và `deprecated` *(quyết định của người viết thiết kế)*.

## 9. Ràng buộc

- Tuân thủ `AGENTS.md`, `database/_system/rules/AI-DATA-RULES.md`, `DATA-WORKFLOW.md`: không bịa thông số, không tự tạo ID ngoài registry, mọi sản phẩm có nguồn, sau mỗi thay đổi chạy validator + test.
- **Hãng mới được duyệt thêm vào `brands.json`** trong giai đoạn 1 (quyết định của chủ dự án): Champion, KUKIL INNOT, Ningbo Sunwell. Đây là phê duyệt theo `AGENTS.md`; không thêm hãng nào khác ngoài ba hãng này.
- Garlock: khả năng tiếp cận hãng khác các hãng còn lại. Hiện không có yêu cầu hiển thị đặc biệt; nếu cần, sẽ là một nhãn ở cấp hãng trong `brands.json`.
- File đưa lên GitHub phải dưới 100 MB mỗi file.

## 10. Để người làm quyết định

- Công nghệ build và giao diện (dùng lại JS thuần hiện có hay chuyển sang công cụ khác), miễn là đầu ra là web tĩnh và không làm mất logic lọc hiện có.
- Cách tổ chức JSON đầu ra cho web (một file lớn hay chia theo danh mục để tải nhanh trên điện thoại).
- Thư viện tạo PDF, thư viện tìm kiếm.
- Có dùng GitHub Actions để build tự động hay không.
- Vị trí/tên file danh mục tồn kho/ưu tiên.
