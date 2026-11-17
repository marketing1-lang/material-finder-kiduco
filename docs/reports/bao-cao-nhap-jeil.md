# Báo cáo nhập danh mục JEIL + thu gọn danh mục về gioăng tấm

Ngày: 28/10/2026 · Nguồn JEIL: `JEIL-Antigravity/` (PDF `JES-SEAL (1).pdf`, 73 trang, sha256 `a753544844b1…`)
Brand chuẩn **JEIL**, nhà sản xuất **JEIL E&S**. JES-SEAL là alias tìm kiếm, không phải hãng thứ hai.

Việc đã làm gồm hai bước: (1) nhập toàn bộ 152 bản ghi JEIL, (2) thu gọn **toàn danh mục** chỉ còn gioăng tấm phẳng theo yêu cầu, loại 132 bản ghi không phải gasket sheet.

## 1. Kết quả cuối

| | Trước | Sau |
|---|---|---|
| Tổng danh mục | 194 | **214 vật liệu** (sau khi thêm Frenzelit: 236, sau rà soát TOMBO/VALQUA/TAEHWA: 233 — xem [bao-cao-nhap-frenzelit.md](bao-cao-nhap-frenzelit.md) và [bao-cao-nhap-tombo-valqua-taehwa.md](bao-cao-nhap-tombo-valqua-taehwa.md)) |
| JEIL | 0 | **22** (nay còn **20** — xem ghi chú dưới) |
| Bản ghi không phải gioăng tấm | 2 | **0** |

> **Cập nhật 29/10/2026:** theo yêu cầu, hai mã **JIC 8305G** (STARFLON Reinforced PTFE Gasket) và
> **JIC 6000W** (Compressed Non-Asbestos Sheet & Gasket) đã được gỡ khỏi danh mục. JEIL còn **20 mã**,
> tổng danh mục còn **231 vật liệu**. Các số liệu khác trong báo cáo này giữ nguyên trạng thái lúc nhập.
> Nhật ký gỡ: [`drop-products-report.json`](../../database/reports/maintenance/drop-products-report.json).

Toàn bộ 214 vật liệu đều là **gioăng tấm phẳng**. Sau đó Frenzelit được bổ sung 22 mã, nâng tổng lên 236; số đếm trong bảng dưới là trạng thái tại thời điểm thu gọn. Số đếm trong dropdown được đếm lại từ dữ liệu thực (markup cũ ghi tổng 195 và Champion 9 trong khi dữ liệu có 194 và Champion 8).

| Hãng | Số | Hãng | Số |
|---|---|---|---|
| KLINGER | 25 | Valqua | 24 |
| Garlock | 23 | TOMBO | 28 |
| Chesterton | 11 | TAEHWA | 24 |
| Flexitallic | 14 | Champion | 8 |
| TEADIT | 14 | **JEIL** | **22** |
| DONIT TESNIT | 21 | | |

Phân khúc: EU/G7 cao **73** · EU trung bình **35** · Asian **106**.

## 2. Bước 1 — Nhập JEIL (152 bản ghi)

**152 thêm mới, 0 cập nhật, 0 trùng.** Đối chiếu theo `brand + model_key + variant_key` đúng `dedup_key` của gói nguồn. Không mã nào xung đột với 10 hãng đang có, nên không thay thế thông số hãng nào. Frenzelit không được khôi phục.

Chi tiết đầy đủ của bước này (gồm cả 130 bản ghi sau đó bị loại) ở [`jeil-import-report.json`](../../database/reports/imports/jeil-import-report.json).

## 3. Bước 2 — Loại vật liệu không phải gasket sheet (132 bản ghi)

Quy tắc giữ lại: `flat_gasket_sheet`, `sheet_gasket`, `compressed_fiber_sheet`, `graphite_sheet`, `ptfe_sheet`, `mica_sheet`, `rubber_sheet_gasket`.
Tấm có lá/lưới kim loại gia cường **vẫn là** gioăng tấm (ví dụ JIC 4201-HT mica gia cường inox, Flexitallic Sigma có lá SS316). "Bán kim loại" theo nghĩa spiral wound / jacketed / kammprofile thì bị loại.

### Đã loại

| Loại | Số | Loại | Số |
|---|---|---|---|
| Gioăng xoắn kim loại (spiral wound) | 48 | Vật liệu dệt cách nhiệt | 6 |
| Gioăng bọc kim loại (metal jacketed) | 25 | Gioăng vòng RTJ | 4 |
| Dây chèn trục (gland packing) | 19 | Gioăng Kammprofile | 3 |
| Gioăng kim loại đặc | 7 | Bộ cách điện mặt bích | 3 |
| Gioăng cách điện mặt bích | 6 | Băng graphite | 2 |
| Gioăng nắp hầm hàng | 2 | Gioăng bọc PTFE (envelope) | 2 |
| Metal O-ring | 1 | Dây đệm PTFE tự dính | 1 |
| Composite PTFE–cao su | 1 | | |
| **Dây đệm dán ePTFE — Chesterton 185 Joint Sealant** | 1 | **Vật liệu màng — Garlock GYLON 3522** | 1 |
| | | **Tổng** | **132** |

Theo hãng: JEIL 130 · Chesterton 1 · Garlock 1.
12 mẫu mã dòng `JIC 380□/383□` (spiral wound) nằm trong số bị loại, nên danh mục hiện **không còn mã nào chứa ký tự `□`**.
Cùng với đó đã xóa **37 file ảnh** chỉ thuộc các bản ghi bị loại. Các file vốn đã không được dùng từ trước được giữ nguyên, không dọn thêm.

Metadata trỏ tới bản ghi đã bỏ (`existing_aliases`, `requested_materials`, `alias_sources`) được dọn tự động — lần này không có entry nào trỏ tới 132 mã bị loại nên các danh sách giữ nguyên.

## 4. 22 bản ghi JEIL còn lại

| Nhóm | Số | Mã |
|---|---|---|
| Gioăng tấm sợi nén không amiăng (CNAF) | 12 | JIC 6000, 6000W, 6010, 6030, 6100, 6200, 6400, 6400W, 6210, 6215, 6330, 6700 |
| Gioăng tấm graphite giãn nở | 4 | JIC 4201, 4201-P, 4201-B, 4201-W |
| Gioăng tấm PTFE | 3 | JIC 8305, 8305G, 8312 |
| Gioăng tấm cao su | 2 | JIC 9000, 9001 |
| Gioăng tấm mica (gia cường inox) | 1 | JIC 4201-HT |

- Không còn bản ghi nào là `family_pattern` hay `lookup_only` — mọi mã đều đi qua bộ sàng gioăng tấm.
- 20/22 có bảng cơ tính; 19/22 có bảng m–y; 12/22 có tham chiếu tiêu chuẩn.
- 20/22 có ảnh. 2 mã chưa có ảnh: JIC 6000W, JIC 8305G (không sinh ảnh thay thế).
- JIC 9000 và JIC 9001 giữ **8 elastomer** làm biến thể, mỗi elastomer có dải nhiệt độ, độ cứng, độ bền kéo và độ giãn dài riêng — không gộp thành một dải chung cho mọi cao su.

### Quy tắc kỹ thuật đã giữ

- `automatic_acceptance_enabled = false`. Kiểm tra toàn bộ với T = 150 °C, P = 10 bar, môi chất Water: **0 bản ghi** ra "phù hợp".
- **Peak khác continuous.** JIC 6000: liên tục 220 °C, đỉnh ngắn hạn 350 °C / 80 kgf/cm² (≈ 78,45 bar). Chọn T = 300 °C → "Cần đối chiếu thêm · cao hơn nhiệt độ liên tục, chỉ còn trong vùng đỉnh ngắn hạn". 350 °C không bao giờ hiện là nhiệt độ liên tục.
- **JIC 6000W** thiếu trang in 09: không lấy giới hạn của 6000/6400W gán sang.
- **JIC 4201** giữ 3 giới hạn theo điều kiện riêng: Oxidizing Atmosphere Grade 450 °C, Oxidation Resistant Grade 525 °C, Steam 650 °C. 7 mã có `conditional_limits` (4201, 4201-P/B/W, 8305, 8305G, 4201-HT).
- **30 kgf/cm² của JIC 4201-HT** đánh dấu `test_pressure_only`, hiển thị là "áp suất thử, không phải định mức vận hành".
- kgf/cm² luôn kèm số bar quy đổi và câu nhắc 1 kgf/cm² = 0,0980665 MPa. Class/lb (nếu còn) in nguyên văn kèm nhắc "không phải psi và không phải bar".
- **m / y**: hiển thị ở mục riêng "8b" kèm câu "y là ứng suất ép tối thiểu, không phải áp suất lưu chất". Các mức chiều dày khác nhau giữa bảng chi tiết và bảng tổng hợp giữ theo đúng trang nguồn.
- Bất nhất nguồn giữ nguyên, không tự sửa: độ dày 8305 "0.5~0.3"; tensile 8312 "47.56(13.7)" (giá trị số để `null`); cặp 850 °C/1123 °F và 150 °C/423 °F sai; mô tả JIC 6210 synthetic rubber vs NBR.

### Bảng kháng hóa chất

Catalogue có 7 cột; sau khi thu gọn còn **6 mã** trong danh mục có cột riêng (cột JIC 8310 thuộc gioăng bọc PTFE đã bị loại):

| Mã | Ô có mức A/B/C |
|---|---|
| JIC 6000 | 128/132 |
| JIC 6010 | 128/132 |
| JIC 6100 | 101/132 |
| JIC 6200 | 128/132 |
| JIC 6400 | 127/132 |
| JIC 4201 | 127/132 |

16 mã còn lại ghi rõ "Catalogue JEIL không có cột kháng hóa chất riêng cho mã này" — không suy từ cột của mã khác.

Ô trống hiển thị "— · Ô trống trong nguồn", không phải "phù hợp". Với JIC 6000, 4 ô trống là Acrylonitrile, Hydrochloric acid, Methyl acetate, Styrene — đúng như nguồn. Styrene không có mức ở cả 7 cột; Acrylonitrile chỉ có C ở cột JIC 6400.

Khi chọn môi chất, ứng dụng chỉ tra đúng cột của chính mã đó. Acetone: A → "qua điều kiện" (JIC 6100, 4201), B → "cần đối chiếu" (6000, 6010, 6200), C → "không đáp ứng" (6400).

Mỗi dòng giữ tên môi chất nguyên văn, công thức trích (có thể sai thứ tự chỉ số) và số trang nguồn. Bảng ghi rõ catalogue không nêu nhiệt độ/nồng độ thử chung.

Bảng cao su (◎/◯/△/X, 8 elastomer) giữ **riêng** trong gói nguồn, không trộn vào thang A/B/C.

## 5. Phần chưa đủ dữ liệu

- 2/22 bản ghi chưa có bảng cơ tính riêng trong catalogue.
- Chưa xác định ngày phát hành của toàn catalogue. "04 March 2014" chỉ in tại trang JIC 4201-HT; mốc trong metadata PDF (2014/2022) không phải phiên bản.
- 12 bản ghi có tham chiếu tiêu chuẩn nhưng **chưa xác minh hiệu lực**. Khi lọc theo chứng chỉ, JEIL trả về "Cần đối chiếu" kèm yêu cầu hãng cung cấp chứng chỉ hiện hành — không trả "đạt" và cũng không bị loại khỏi kết quả. Chứng chỉ công ty / vendor registration ở trang PDF 5 không gán cho mọi mã.
- Đường bao p–T: tất cả ghi "Chưa số hóa", kèm danh sách ảnh trang nguồn để đối chiếu. Không vẽ bảng điểm từ nhãn trục.
- So sánh EQ/PIKOTEK trong nguồn giữ là thông tin hãng nêu, không phải kết luận tương đương đã kiểm định.

## 6. Giao diện

Không thiết kế lại, không thêm dropdown, không đưa Size hoặc bảng kích thước trở lại bộ lọc. STAMP vẫn là bộ khung đầu vào.

- Dropdown **Hãng sản xuất** có `JEIL (22 vật liệu)` trong nhóm "Xuất xứ Asian"; mọi số đếm được sinh lại từ dữ liệu.
- Hồ sơ kỹ thuật dùng lại đúng 10 mục sẵn có, thêm mục **8b "Ứng suất ép & hệ số gioăng (m, y)"** khi nguồn có bảng thiết kế. Trường thiếu dữ liệu hiển thị "Chưa có dữ liệu"/"Chưa xác minh"; đoạn chữ thô có nhãn trích nguồn.
- Mục 7 liệt kê biến thể kèm thông số riêng của từng biến thể và câu nhắc "nhiệt độ của biến thể chỉ áp dụng cho đúng biến thể này".
- Mục 10 liệt kê trang PDF và trang in (quy tắc số in = PDF + 2 từ PDF trang 8), ảnh trang, phạm vi ảnh sản phẩm và toàn bộ ghi chú/cảnh báo nguồn.
- Tìm kiếm nhận alias: `JIC 6000`, `JIC6000`, `JEIL 6000`, `JES-SEAL`, `Jeil Chemical Industry`.
- Nhánh "chỉ tra cứu" trong `additional-rules.js` được giữ lại như một rào an toàn: nếu sau này có loại không phải gioăng tấm được nhập vào, nó sẽ không bị áp luật gioăng tấm. Hiện không bản ghi nào dùng nhánh này.

## 7. Kiểm tra đã chạy

Chạy thực tế trên Chrome (headless, qua CDP) với **cả hai bản**, kết quả giống nhau:

| Kiểm tra | Kết quả |
|---|---|
| Lỗi JS khi tải | không |
| Tổng danh mục / thẻ hiển thị | 214 / 214 (tại thời điểm thu gọn) |
| Dò tên thẻ tìm dấu hiệu không phải gioăng tấm (spiral, jacket, packing, tape, sealant, o-ring, RTJ, envelope, diaphragm…) | **0 kết quả** |
| Lọc hãng JEIL | 22 thẻ, đúng 22 mã gioăng tấm |
| Ảnh tải được | 135, 0 ảnh lỗi |
| Mở hồ sơ kỹ thuật cả 22 mã JEIL | 10–11 mục, 0 lỗi |
| Khay so sánh + bảng so sánh | hoạt động |
| `data.js` / `garlock-data.js` / `materials-data.js` / `chesterton-data.js` khớp file `.json` | khớp từng byte sau khi parse |

Kiểm tra bộ quy tắc trực tiếp bằng Node trên các bản ghi JEIL:

| Tiêu chí lọc | Kết quả |
|---|---|
| Không lọc | hiện toàn bộ hồ sơ |
| T = 300 °C | 6010, 6030, 8305, 8305G, 8312 → không đáp ứng; còn lại cần đối chiếu |
| Môi chất Acetone | 6100, 4201 qua điều kiện · 6400 không đáp ứng · còn lại cần đối chiếu |
| T = 150 °C + P = 10 bar + Water | **0 mã ra "phù hợp"** |

## 8. File đã thay đổi

| File | Thay đổi |
|---|---|
| `app/materials-data.json` + `materials-data.js` | +22 JEIL, −130 JEIL không phải tấm, metadata `jeil_*` và `catalogue_scope` |
| `app/garlock-data.json` + `garlock-data.js` | −1 (GYLON 3522 diaphragm) |
| `app/chesterton-data.json` + `chesterton-data.js` | −1 (185 Joint Sealant) |
| `app/klinger-data.json` + `data.js` | không đổi nội dung, sinh lại wrapper |
| `app/assets/` | +20 ảnh WebP JEIL, −37 ảnh của bản ghi đã loại |
| `app/additional-rules.js` | nhánh chỉ-tra-cứu, logic liên tục/đỉnh, tra cột hóa chất đúng mã |
| `app/catalog.js` | chứng chỉ JEIL → "cần đối chiếu" thay vì loại bỏ |
| `app/profile-engine.js` | nhánh JEIL cho thành phần, hóa chất, nhiệt độ, p–T, tiêu chuẩn, 4 tiêu chí đánh giá |
| `app/app.js` | bảng hóa chất A/B/C, mục 8b m–y, biến thể, nguồn trang, nhãn thẻ, giải mã `asset:` |
| `Material-Finder.html` | dropdown hãng + số đếm |
| `index.html`, `Material-Finder.html` | sinh lại hoàn toàn từ bản modular |

### Công cụ (chạy lại được)

| Script | Việc |
|---|---|
| `node tools/jeil-import.js` | nhập JEIL từ `JEIL-Antigravity/` (`tools/jeil-map.js` lo phần chuyển schema, `tools/to-webp.py` nén ảnh) |
| `node tools/prune-non-sheet.js` | lọc danh mục chỉ còn gioăng tấm + dựng lại |
| `node tools/build-single-file.js` | dựng lại 4 file `.js`, 2 bản 1 file và mọi số đếm từ bản modular |

Bản 1 file giờ **sinh hoàn toàn** từ thư mục `app/`: mỗi ảnh được nhúng base64 một lần vào `window.EMBEDDED_ASSETS` và `local_assets` trỏ tới `asset:<đường dẫn>`. Nhờ đó không còn hai phiên bản dữ liệu lệch nhau, và dung lượng giảm từ 9,65 MB xuống **8,42 MB** dù vẫn giữ nguyên số ảnh (159 ảnh, trước đây nhiều ảnh bị nhúng lặp).

Hai bản 1 file giống nhau từng byte.

## 9. Chưa làm

- Không xuất bản website.
- Không sửa thông số của các hãng còn lại; không khôi phục Frenzelit.
- Ảnh 73 trang nguồn (16 MB) không nhúng vào bản 1 file; mục 10 của hồ sơ ghi đường dẫn `JEIL-Antigravity/assets/pages/page-0NN.jpg` để mở từ gói nguồn.
- Chưa số hóa đường bao p–T, chưa số hóa bảng kích thước, chưa xác minh chứng chỉ hiện hành.
- Dữ liệu của 132 bản ghi đã loại vẫn còn nguyên trong gói nguồn (`JEIL-Antigravity/`, `garlock-data` cũ trong backup) nên có thể nhập lại nếu cần.
