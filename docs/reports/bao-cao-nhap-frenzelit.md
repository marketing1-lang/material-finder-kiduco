# Báo cáo nhập danh mục Frenzelit vào Material Finder

Ngày: 28/10/2026 · Nguồn: `FRENZELIT-Gasket-Sheet-Antigravity/` (snapshot nghiên cứu 15/10/2026, 33 tài liệu PDF / 97 trang)
Brand chuẩn **FRENZELIT**, nhà sản xuất **Frenzelit GmbH**.

## 1. Kết quả

| | |
|---|---|
| Bản ghi trong gói nguồn | 22 |
| **Thêm mới** | **22** |
| Cập nhật | 0 |
| Bỏ qua vì trùng | 0 |
| Trùng với ID cũ (`legacy_id`) | 0 |

Khử trùng theo `brand + model_key + variant_key`, có đối chiếu thêm `legacy_id` (dạng `f-novapress-880`) để không tạo trùng do khác tiền tố ID. Không mã nào xung đột với 11 hãng đang có; không sửa dữ liệu hãng nào khác.

Tổng danh mục: 214 → **236 vật liệu**. Toàn bộ vẫn là gioăng tấm phẳng.

> **Cập nhật 29/10/2026:** sau đợt rà soát TOMBO/VALQUA/TAEHWA, 3 mã không phải gioăng tấm đã được loại khỏi danh mục, đưa tổng xuống **233 vật liệu**; sau khi gỡ JEIL JIC 8305G và JIC 6000W theo yêu cầu, tổng còn **231**. Số liệu Frenzelit trong báo cáo này không đổi. Xem [bao-cao-nhap-tombo-valqua-taehwa.md](bao-cao-nhap-tombo-valqua-taehwa.md).

| Hãng | Số | Hãng | Số |
|---|---|---|---|
| KLINGER | 25 | DONIT TESNIT | 21 |
| TOMBO | 28 | **FRENZELIT** | **22** |
| Valqua | 24 | JEIL | 22 |
| TAEHWA | 24 | Flexitallic | 14 |
| Garlock | 23 | TEADIT | 14 |
| Chesterton | 11 | Champion | 8 |

Phân khúc: EU/G7 cao **95** (+22) · EU trung bình 35 · Asian 106.

## 2. 22 tấm nguyên liệu cắt gioăng

| Nhóm vật liệu | Số | Mã |
|---|---|---|
| Gioăng tấm sợi nén không amiăng (CNAF) | 6 | novapress 880, 850, UNIVERSAL, BASIC, MULTI II, 260 |
| Gioăng tấm graphite giãn nở | 6 | novaphit MST, SSTC TA-L, SSTC, SSTC TRD 401, 400, VS |
| Gioăng tấm PTFE & Filled PTFE | 4 | novaflon 500, 300, 200, 100 |
| Gioăng tấm khoáng mica chịu nhiệt độ cao | 2 | novamica THERMEX, 200 |
| Gioăng tấm khí xả có gia cường lưới thép | 2 | novaform SK, STF |
| Gioăng tấm sợi tổng hợp liên kết EPDM | 1 | novaone BLUE |
| Gioăng tấm sợi aramid & graphite nén | 1 | novatec PREMIUM XP |

Theo `product_type`: 19 `flat_gasket_sheet`, 2 `exhaust_gasket_sheet` (novaform), 1 `oval_closure_gasket_sheet` (novaphit SSTC TRD 401). Cả ba đều là dạng tấm cắt được nên được thêm vào whitelist của `tools/prune-non-sheet.js`.

Tấm graphite/mica có lá, lưới hoặc lõi kim loại gia cường **được giữ** vì vẫn là tấm nguyên liệu cắt được — không gộp với gioăng xoắn, Kammprofile, bọc kim loại hay RTJ thành phẩm.

### Đã loại ngoài phạm vi (theo chính gói nguồn)

| Mã | Lý do |
|---|---|
| novaphit M | vật liệu facing/filler cho gioăng composite / bán kim loại |
| novaphit M REEL | dạng băng REEL chuyên dụng |
| novamica 100 REEL | dạng băng REEL chuyên dụng |

novaform SK/STF có cả sheet và roll trong nguồn — **chỉ nhập dạng sheet**. novaphit SSTC TRD 401 chỉ nhập tấm tiêu chuẩn 2 mm; bản 4/6 mm của gioăng thành phẩm không phải lựa chọn tấm.

## 3. Điểm khác biệt lớn nhất: đường cong p–T thật

Đây là hãng đầu tiên sau KLINGER có **đường cong áp suất–nhiệt độ số**, và là hãng duy nhất có đường cong **riêng cho từng môi chất**.

| | |
|---|---|
| Môi chất trong snapshot novaDISC | **1.196** |
| Môi chất có phản hồi đã lưu | 1.195 |
| Đường cong p–T số | **125** |
| Liên kết môi chất ↔ đường cong trong app | **22.343** |
| Môi chất có ít nhất một đường cong | 1.194 |

Frenzelit **không dùng thang A/B/C**. Ứng dụng tra theo đúng đường cong của cặp (vật liệu, môi chất):

- Chọn môi chất → lấy đường cong của chính mã đó.
- Nhập nhiệt độ → nội suy tuyến tính dọc đường cong **theo đúng thứ tự điểm gốc** (không sắp xếp lại; nếu nhiều đoạn phủ cùng nhiệt độ thì lấy giá trị nhỏ nhất).
- So với áp suất đang chọn → `Không đáp ứng` nếu vượt đường cong hoặc ra ngoài dải nhiệt độ của đường cong; `qua điều kiện` nếu nằm trong.

Ví dụ thật, novapress 880 với **acetic acid** (đường cong: −100/0 → −80/50 → 35/50 → 40/0):

| Điều kiện | Kết quả | Lý do hiển thị |
|---|---|---|
| 20 °C · 10 bar | qua điều kiện p–T | "Tại 20 °C đường cong cho phép 50 bar; điều kiện 10 bar nằm trong đường cong" |
| 20 °C · 80 bar | **Không đáp ứng** | "Tại 20 °C đường cong chỉ cho phép 50 bar; 80 bar vượt đường cong" |
| 200 °C · 10 bar | **Không đáp ứng** | "200 °C nằm ngoài dải −100 … 50 °C của đường cong" |

Số đường cong theo từng mã: 7 đường (novapress 880/UNIVERSAL/MULTI II, novatec PREMIUM XP, novaphit MST/SSTC TA-L/SSTC/SSTC TRD 401/400/VS) · 6 đường (novapress 850/BASIC/260, novaone BLUE, novaflon 500) · 5 đường (novaflon 300/200, novamica THERMEX/200) · 4 đường (novaflon 100) · 1 đường (novaform SK) · **0 đường (novaform STF — chưa ánh xạ grade trong gói)**.

### Danh sách môi chất

1.196 môi chất novaDISC được **gộp vào cùng danh sách môi chất** của STAMP theo đúng cách KLINGER và Garlock đang gộp, khớp theo tên. Danh sách tăng từ 837 lên **1.836 môi chất**; không thêm dropdown mới, không đổi giao diện. Môi chất chỉ có ở Frenzelit (ví dụ `abietic acid`, `acetal resins`) giờ chọn được; KLINGER/Garlock trả về "chưa có trong danh mục của hãng" đúng như trước.

## 4. Quy tắc kỹ thuật đã giữ

- `automatic_acceptance_enabled = false`. Có đường cong **không** làm sản phẩm đạt trạng thái tổng thể "phù hợp": tiêu chí p–T có thể `qua điều kiện` kèm số cụ thể, nhưng nhãn tổng vẫn là **"Cần đối chiếu thêm"** với lý do "đường cong là kết quả selector của hãng theo bộ điều kiện đã ghi, chưa phải đánh giá đủ cho mối ghép mặt bích".
- **Không thay đường cong bằng Tmax/Pmax độc lập.** Khi chưa chọn môi chất, ứng dụng nói rõ: "Frenzelit công bố đường cong riêng cho từng môi chất; hãy chọn môi chất". Thẻ sản phẩm hiển thị "P riêng lẻ: theo môi chất (đỉnh N bar)" thay vì một con số Pmax chung, và dải nhiệt độ trên thẻ được ghi là "biên các đường cong, không phải điểm vận hành".
- **Thiếu dữ liệu ≠ không tương thích.** Môi chất không có trong danh sách, `source_no_data`, `missing_response` (Ammonium carbamide / ID 68) và "không có đường cong sau khi lọc" đều hiển thị là thiếu dữ liệu. Bảng hóa chất ghi "Không có đường cong (trạng thái nguồn)" chứ không phải mức C.
- **Nhóm novaDISC ≠ A/B/C.** Không quy đổi `source_group`/`effective_group` thành mức đánh giá. pH không thay thế đánh giá hóa chất; fluorine có yêu cầu kỹ thuật riêng, oxygen có lưu ý BAM — ghi chú gốc của từng môi chất được giữ nguyên và hiển thị.
- **65/125 đường cong có bất nhất nguồn** được giữ nguyên và cảnh báo trên giao diện: 63 đường `metadata_tmax_differs_from_curve_end`, và 2 đường có đỉnh cao hơn pmax metadata (`p_0ad0e0b22e1dbc7d` của novapress 850, `p_af348ce19f1f093a` của novatec PREMIUM XP). Khi một đường cong có bất nhất, tiêu chí p–T bị hạ từ `qua điều kiện` xuống `cần đối chiếu` kèm câu "cần thẩm định, không tự lấy số cao hơn".
- **Điểm gốc được giữ nguyên**, kể cả padding (0,0); phần nội suy dùng `points_without_native_zero_padding` đúng như bộ lọc của nguồn. Không sắp xếp lại điểm.
- **Biểu đồ brochure chưa số hóa** và có điều kiện riêng (ví dụ novapress 880: "2.0 mm thickness, raised-face/smooth flanges; cautious estimates rather than specific operational limits") — hiển thị nguyên văn kèm nhãn "CHƯA số hóa", không trộn với số liệu selector.
- **Cơ tính là typical/modal** theo chiều dày mẫu và phép thử, không phải giá trị tối thiểu bảo đảm. Mỗi chỉ tiêu hiển thị phép thử, chiều dày mẫu, qualifier và trang nguồn. Chiều dày thử không áp chung cho mọi chiều dày cung cấp.
- **Ứng suất dư / ứng suất ép / áp lực ép trong phép thử nhiệt không phải áp suất lưu chất** — câu này xuất hiện trong mục giới hạn và mục p–T của mọi bản ghi Frenzelit.
- 600 °C của novaform là giới hạn **khí xả**; 1000 °C của mica không bảo đảm cả mối ghép ở mọi áp suất và mọi môi chất.
- **Chứng nhận là tuyên bố, không phải xác minh.** `verified_certificate = false` ở tất cả nhãn. Khi lọc theo chứng chỉ, Frenzelit trả về "Cần đối chiếu" kèm yêu cầu hãng cung cấp chứng chỉ hiện hành; "planned"/"coming soon" được nói rõ là chưa đạt.

### 5 xung đột nguồn được giữ nguyên

| Mã | Trường | Nội dung |
|---|---|---|
| novaone BLUE | chứng nhận | TDS 2025 ghi FDA, EG 1935/2004, TA Luft là *coming soon*; brochure và trang sản phẩm lại công bố các mục/chứng từ tương ứng |
| novatec PREMIUM XP | T max | trang hiện tại ~250 °C; brochure cũ 300 °C |
| novaphit MST / SSTC TA-L / SSTC | T min | trang họ vật liệu −270 °C; brochure ~−200 °C |

Không chọn số lớn hơn để mở rộng phạm vi sử dụng; cả hai giá trị được giữ và hiển thị trong mục "Nguồn dữ liệu".

## 5. Phần chưa đủ dữ liệu

- **novaform STF**: chưa ánh xạ grade novaDISC nên **không có đường cong p–T**; cũng chưa có ảnh riêng.
- **novaphit SSTC TRD 401**: chưa có ảnh riêng.
- 4 mã TDS không nêu nhãn chứng nhận: novaphit SSTC TRD 401, novaphit VS, novamica THERMEX, novamica 200.
- novaflon 500 chưa có danh sách chiều dày chuẩn hóa trong gói.
- Ammonium carbamide (ID 68) thiếu phản hồi — giữ trạng thái chưa rõ.
- Snapshot 15/10/2026; chưa phải lần xác minh hiện hành mới của hãng, chứng nhận chưa xác minh hiệu lực.

## 6. Giao diện

Không thiết kế lại, không thêm dropdown, không đưa Size hoặc bảng kích thước trở lại bộ lọc.

- Dropdown **Hãng sản xuất** thêm `FRENZELIT (22 vật liệu)` trong nhóm "Nhóm xuất xứ EU/G7 cao" (Đức). `tools/build-single-file.js` giờ tự sinh lại từng optgroup từ dữ liệu, nên hãng mới tự xuất hiện đúng nhóm và sẽ báo lỗi nếu có hãng chưa gán phân khúc.
- **Mục 3 (hóa chất)**: bảng tra cứu 1.196 môi chất có ô tìm kiếm, mỗi dòng ghi công thức, dải đường cong p–T cho đúng mã đang xem (`−100 … 50 °C · đỉnh 50 bar`) hoặc "Không có đường cong (trạng thái nguồn)", kèm ghi chú gốc của môi chất.
- **Mục 5 (p–T)**: khi đã chọn môi chất, hiển thị bảng điểm gốc của đường cong cho môi chất đó; khi chưa chọn thì nhắc chọn môi chất. Có cảnh báo bất nhất nguồn của từng đường cong.
- **Mục 9 (chứng nhận)**: mỗi nhãn ghi rõ "Tuyên bố của hãng trong TDS (chưa xác minh hiệu lực)".
- **Thanh bên**: liên kết TDS, brochure, trang sản phẩm Frenzelit và toàn bộ tài liệu chứng nhận, kèm số hiệu/phiên bản TDS và câu nhắc về mốc thu thập 15/10/2026.
- Tìm kiếm nhận các alias: `novapress 880`, `Frenzelit novapress 880`, `f-novapress-880`, `novaform 2300` (alias của novapress 850), `Frenzelit`.

## 7. Kiểm tra đã chạy

Chạy thực tế trên Chrome (headless, qua CDP) với **cả hai bản**, kết quả giống nhau:

| Kiểm tra | Kết quả |
|---|---|
| Lỗi JS khi tải | không |
| Tổng danh mục / thẻ hiển thị | 236 / 236 |
| Số hãng trong dropdown | 12 |
| Dữ liệu p–T nạp được | 1.196 môi chất · 125 đường cong · 22 mã được liên kết |
| Lọc hãng FRENZELIT | 22 thẻ, đủ 7 nhóm vật liệu |
| Ảnh tải được | 155 toàn danh mục (20 của Frenzelit), 0 ảnh lỗi |
| Mở hồ sơ cả 22 mã | 10 mục, 0 lỗi |
| Bảng hóa chất | 1.196 dòng |
| Dò tên thẻ tìm dấu hiệu không phải gioăng tấm | **0 kết quả** |
| Khay so sánh + bảng so sánh | hoạt động |
| 4 file `.js` khớp 4 file `.json` | khớp |

Kiểm tra bộ quy tắc và bảng tiêu chí trực tiếp bằng Node:

| Trường hợp | Tiêu chí 1 (môi chất) | Tiêu chí 2 (p–T) | Nhãn tổng |
|---|---|---|---|
| acetic acid · 20 °C · 10 bar | qua điều kiện | qua điều kiện (50 bar cho phép) | Cần đối chiếu |
| acetic acid · 20 °C · 80 bar | qua điều kiện | **Không đáp ứng** (vượt 50 bar) | Không đáp ứng |
| acetic acid · 200 °C · 10 bar | qua điều kiện | **Không đáp ứng** (ngoài dải) | Không đáp ứng |
| môi chất ngoài danh sách | cần đối chiếu | cần đối chiếu | Cần đối chiếu |

Không trường hợp nào cho ra nhãn tổng "Qua điều kiện sàng lọc" — đúng với `automatic_acceptance_enabled = false`.

## 8. File đã thay đổi

| File | Thay đổi |
|---|---|
| `app/materials-data.json` + `materials-data.js` | +22 bản ghi Frenzelit, khóa `frenzelit_pt` (322 KB: 1.196 môi chất, 125 đường cong, 22.343 liên kết), metadata `frenzelit_*`, 4 ghi chú giới hạn |
| `app/assets/` | +18 ảnh WebP |
| `app/additional-rules.js` | nhánh FRENZELIT: tra đường cong theo môi chất, nội suy, kiểm tra chứng chỉ |
| `app/catalog.js` | gộp 1.196 môi chất novaDISC vào danh sách môi chất; bỏ kiểm tra chứng chỉ trùng cho FRENZELIT |
| `app/profile-engine.js` | nhánh FRENZELIT cho thành phần, hóa chất, nhiệt độ, p–T, chứng nhận, dataGaps và cả 4 tiêu chí đánh giá |
| `app/app.js` | bảng hóa chất 1.196 dòng, bảng điểm đường cong theo môi chất, nhãn thẻ, thanh bên tài liệu |
| `Material-Finder.html` | dropdown hãng + số đếm |
| `index.html`, `Material-Finder.html` | sinh lại từ bản modular (9,88 MB, giống nhau từng byte) |
| `tools/frenzelit-map.js`, `tools/frenzelit-import.js` | bộ chuyển đổi mới |
| `tools/build-single-file.js` | tự sinh lại optgroup, thêm hãng mới, báo lỗi nếu hãng chưa gán phân khúc |
| `tools/prune-non-sheet.js` | whitelist thêm `oval_closure_gasket_sheet`, `exhaust_gasket_sheet` |
| `frenzelit-import-report.json` | báo cáo máy đọc được, đầy đủ danh sách |

Chạy lại: `node tools/frenzelit-import.js` (tự gọi `tools/build-single-file.js` ở bước cuối).

## 9. Chưa làm

- Không xuất bản website.
- Không sửa dữ liệu của 11 hãng còn lại.
- Ảnh 97 trang nguồn và 33 PDF (25 MB) không nhúng vào bản 1 file; hồ sơ dẫn link tài liệu công khai của hãng.
- Chưa số hóa biểu đồ brochure, chưa xác minh chứng chỉ hiện hành, chưa làm mới snapshot novaDISC.
- Chưa triển khai nội suy cho các bộ điều kiện khác (TA Luft = true, expanded application range, quốc gia/nhóm khác) — số liệu hiện tại chỉ đúng cho bộ điều kiện đã ghi: Viet Nam / group 4, normal range, TA Luft = false.
