# Rà soát và bổ sung dữ liệu TOMBO · VALQUA · TAEHWA

**Ngày:** 29/10/2026 · **Phạm vi:** chỉ gioăng tấm (gasket sheet)
**Nguồn:** `TOMBO-Antigravity/`, `VALQUA-Antigravity/`, `TAEHWA-Antigravity/`
**Công cụ:** `node tools/jp-kr-reimport.js` (chạy lại được, kết quả giống hệt nhau)

---

## 1. Kết luận ngắn

Ba hãng này **đã có sẵn** trong danh mục từ lần nhập ngày 26/10/2026. Khi đối chiếu lại
từng trường với gói nguồn, phát hiện **54/76 mã có giới hạn nhiệt độ/áp suất không tồn tại
trong tài liệu hãng**, **10 mã dùng cột kháng hóa chất của mã khác**, và **toàn bộ 76 mã
không có ảnh sản phẩm**. Đã nhập lại toàn bộ từ nguồn, bổ sung ảnh và các khối dữ liệu
còn thiếu.

| | Trước | Sau |
|---|---|---|
| Số mã | 76 | **73** (bỏ 3 mã không phải tấm) |
| Có ảnh sản phẩm | 0 | **70 / 73** |
| Mã có giới hạn sai/bịa | 54 | **0** |
| Mã dùng nhầm cột hóa chất | 4 | **0** |
| Dòng cơ tính | 347 | **359** (đều có thêm trang nguồn + điều kiện đo) |
| Mã có hệ số m, y | 0 | **32** |
| Mã có điều kiện cấm được mã hóa | 0 | **11** |
| Mã có bảng biến thể | 0 | **4** |

Tổng danh mục: **236 → 233 vật liệu**, 12 hãng, tất cả vẫn là gioăng tấm.

> **Cập nhật 29/10/2026:** sau báo cáo này, hai mã JEIL (JIC 8305G, JIC 6000W) được gỡ theo yêu cầu riêng; tổng danh mục còn **231**. Số liệu ba hãng TOMBO/VALQUA/TAEHWA không đổi.

---

## 2. Vấn đề đã phát hiện và sửa

### 2.1 Giới hạn nhiệt độ / áp suất không có trong tài liệu hãng — 54 mã

Cả ba gói đều cấm rõ ràng việc đọc nhãn trục đồ thị thành giới hạn vận hành
("Không suy ra đường bao p-T bằng Tmax/Pmax, nhãn trục, điểm màu hay nội suy tưởng tượng").
Bản cũ đã làm đúng điều bị cấm đó.

**Ví dụ 1 — TOMBO 1050.** Trang in 58 chỉ ghi đúng hai dòng:
> Service temperature range: **Depends on the elastomer material.**
> Maximum service pressure **1.0 MPa**

Bản cũ hiển thị: `−30 … 120 °C`, `T liên tục 100 °C`, và phân nhóm áp suất
`nước 10 bar / dầu 10 bar / khí 5 bar`. Không có con số nào trong đó nằm trong tài liệu.

**Ví dụ 2 — TAEHWA TH3000.** Trang in 8 chỉ in:
> Short-term peak Temp. **350 °C** · Short-term peak Pressure **60 kgf/cm² [5.88 MPa]**

cộng một đồ thị Normal/Maximum có trục chạy −50…500 °C và 10…80 bar. Bản cũ biến
các mốc trục đó thành `−50 … 350 °C`, `T liên tục 200 °C`, `Pmax 30 bar`, kèm phân nhóm
`30/30/15 bar`. Giá trị 350 °C **vẫn được giữ**, nhưng đúng vị trí của nó: trường
*ngưỡng đỉnh ngắn hạn*, không phải trần vận hành.

**Ví dụ 3 — VALQUA 6500.** Nguồn phân trần theo nhóm môi chất
(nước 3 MPa / dầu 3 MPa / **khí 1 MPa**). Bản cũ gộp thành một `Pmax = 30 bar` —
đúng điều `DATA_DICTIONARY.md` cấm: *"không gộp thành 3 MPa cho mọi môi chất"*.
Nay ba nhóm được giữ riêng và tham gia sàng lọc: 20 bar trên đường khí sẽ ra
**Cần đối chiếu** kèm lời nhắc chọn đúng nhóm, 40 bar ra **Không đáp ứng**.

Phân bố: TOMBO 27 mã · TAEHWA 22 mã · VALQUA 5 mã (riêng nhóm 6500).
Toàn bộ 24 mã VALQUA còn lại vốn đã khớp nguồn.

### 2.2 Cột kháng hóa chất của mã khác — 4 mã

Bảng in của TaeHwa chỉ có **7 cột**: TH3000, TH3000W, TH3200, TH3200W, TH3600W,
TH4027, TH 4000 Series. `PROMPT_ANTIGRAVITY.md` ghi thẳng: *"Không copy cột TH3600W
sang TH3600"*.

| Mã | Bản cũ | Nay |
|---|---|---|
| TH3600 | 126 dòng (lấy của TH3600W) | **không có cột riêng** |
| TH4026 | 126 dòng (lấy của TH4027) | *(đã loại khỏi danh mục)* |
| TH4028 | 126 dòng (lấy của TH4027) | *(đã loại khỏi danh mục)* |
| TH4029 | 126 dòng (lấy của TH4027) | **không có cột riêng** |
| TH4000/T/P/W/M | 125 dòng | **126 dòng, cột "TH4000 Series"** kèm ghi chú đây là cấp dòng |

Dòng DIOXANE của cột TH4000 Series bị bỏ trong bản cũ; nay giữ lại dưới dạng ô trống
đúng như nguồn.

### 2.3 Ba mã không phải gioăng tấm

| Mã | Lý do loại |
|---|---|
| TOMBO 1880-GR | Gioăng CMGC — graphite trên lõi thép 316 **dạng sóng**, gioăng bán kim loại định hình sẵn (trang in 32) |
| TAEHWA TH4026 | "PTFE or Material Filled PTFE — **machined products**" (trang in 18) |
| TAEHWA TH4028 | "PTFE **Serration** Gasket" — gioăng gia công mặt răng (trang in 18) |

Giữ lại tấm graphite/mica có lá hoặc lưới thép gia cường (TOMBO 1210-A/1215-A,
TAEHWA TH4000T/P/W, TH4010, VALQUA VF-35E) vì vẫn là tấm cắt được, cùng cách xử lý
đã áp dụng cho Frenzelit.

---

## 3. Ảnh sản phẩm: 0 → 70/73

49 file ảnh mới, chuyển sang WebP, nhúng một lần dùng chung:
TOMBO 22 file (124 KB) · VALQUA 14 file (108 KB) · TAEHWA 13 file (328 KB).

Gói nguồn chỉ gán sẵn một phần; các ảnh `unassigned` **phải đối chiếu tiêu đề mục trên
ảnh trang trước khi dùng**. Đã mở và đọc từng trang nguồn để gán 24 ảnh còn lại:

| Trang | Ảnh | Gán cho | Căn cứ |
|---|---|---|---|
| TOMBO in 17 | xanh thẫm / xanh lam | 1991-NF / 1938 | khớp màu tấm với mục trên trang |
| TOMBO in 25 | 2 ảnh đầu trang | 4140, 4140-NK | mục chung "4140 / 4140-NK SOFLEX" |
| TOMBO in 33 | ảnh cột trái | 1200 | mục "No.1200 GRASEAL gasket" |
| VALQUA in 15 | 3 ảnh cột trái | 7020/7026 · 7010/7010-EX · 7GP61…66S | 3 tiêu đề mục trên trang |
| VALQUA in 23 | ảnh đầu trang | VF-30, VF-35E | mục "VALQUAFOIL No.VF-30/VF-35E" |
| VALQUA in 43 | ảnh dưới | 2010 NBR/CR/EPDM, 4010, 5010 | mục "Synthetic Rubber Sheet Gasket" |
| TAEHWA in 15 | ảnh dòng TH4000 | TH4000W, TH4000M | ảnh chung của dòng |

Mỗi ảnh được gắn **nhãn phạm vi** hiển thị trong mục 10 của hồ sơ:

- `ảnh đúng mã này` — 37 ảnh
- `ảnh của mục catalogue chứa mã này` — 14 ảnh (VALQUA)
- `ảnh đại diện dòng / biến thể` — 21 ảnh

**Ba mã cố ý để trống ảnh:** TOMBO **1210** và **1215** (trang 32 chỉ có ảnh của bản
`-A`; nguồn yêu cầu giữ 1210/1215 và 1210-A/1215-A là hai danh tính riêng), và **1995-W**
(tấm *trắng*, dùng ảnh 1995 màu nâu sẽ sai). Hồ sơ ghi rõ "không dùng ảnh của mã khác
thay thế".

---

## 4. Dữ liệu đã bổ sung

**Cơ tính:** 347 → 359 dòng. Số dòng gần như không đổi — phần cơ tính của bản cũ vốn
đã lấy đúng từ gói. Thay đổi thật nằm ở chỗ mỗi dòng nay kèm **phép thử, điều kiện đo
và đúng trang nguồn** (ví dụ "tensile_strength 27.5 N/mm² · chiều dày mẫu 1,5 mm ·
Số đo mẫu thử, KHÔNG phải giá trị bảo đảm · Nguồn: PDF trang 19 (trang in 18)"),
thay cho một câu mô tả chung. Thêm mới 14 dòng cho TOMBO 4140/4140-NK (xem mục 7.5).

**Hệ số gioăng m và ứng suất ép y:** 0 → 32 mã (mục 8b), kèm cảnh báo y là ứng suất
ép lên gioăng, **không phải** áp suất lưu chất. TOMBO 11 · VALQUA 11 · TAEHWA 10.

**Điều kiện cấm — 11 mã, nay tham gia sàng lọc.** Đây là phần có giá trị an toàn cao nhất:

| Mã | Điều kiện cấm |
|---|---|
| TOMBO 1133 | axit phosphoric ≥ 100 °C · axit cromic · NaOH/KOH > 30% và > 100 °C |
| TOMBO 9007 | không dùng từ 100 °C trở lên (creep) |
| TOMBO 1051, 1993, 9007-FD | không dùng làm kín khí |
| TAEHWA TH3000W | loại trừ hơi nước |
| TAEHWA TH3020 | loại trừ oxy, hơi nước, khí nổ/khí độc |
| VALQUA 7GP66/66S, VF-30, VF-35E | không khuyến nghị khí dễ cháy / khí độc |

Trường hợp 1133 + axit phosphoric là ví dụ được `DATA_DICTIONARY.md` nêu đích danh:
bảng thử ngâm cho **mức A** ở 85% / 100 °C, nhưng cùng trang đó **cấm** dùng từ 100 °C.
Ứng dụng nay hiển thị **cả hai** và kết luận **Không đáp ứng** — điều kiện cấm thắng:

| Điều kiện | Kết quả |
|---|---|
| 1133 + axit phosphoric, 120 °C | **Không đáp ứng** — "Bảng thử ngâm có mức A ở điều kiện đó, nhưng điều kiện cấm được ưu tiên" |
| 1133 + axit phosphoric, 50 °C | Cần đối chiếu — chưa chạm ngưỡng, phải kiểm tra nồng độ thực tế |
| 1133 + axit clohydric, 50 °C | qua tiêu chí môi chất — mức A, kèm điều kiện thử 35% / 50 °C / 7 ngày |

**Bảng biến thể — 4 mã.** TOMBO **1050** nay có đủ 8 cấp cao su cắt (NBR −30…120,
EP −40…150, SI −60…230, FA −15…200…), **1051** chỉ 3 cấp NBR/CR/NR đúng như bản in
("do not copy every 1050 grade to 1051"). Dùng đúng bảng của *gioăng cắt*, không lẫn
bảng O-ring (SI gioăng cắt −60…230 °C ≠ SI O-ring −50…200 °C). TOMBO **1215** có 6 biến
thể xử lý chống thấm; TAEHWA **TH4029** giữ riêng soft PTFE (40 kgf/cm²) và glass-filled
(0–120 psi), không gộp thành một Pmax.

**Khác:** tiêu chuẩn công bố (2 mã TOMBO, ghi rõ là tuyên bố catalogue chưa xác minh
hiệu lực), quy cách tấm, danh sách trang nguồn + ảnh trang để đối chiếu, màu sắc,
đặc tính/ứng dụng nguyên văn tiếng Anh, và ghi chú xung đột nguồn
(TH4000W ở chỉ mục vs TH4000M ở trang chi tiết — giữ cả hai, không khẳng định là hai SKU).

---

## 5. Cách sàng lọc sau khi sửa

Bốn hãng nhập từ catalogue PDF (JEIL, TOMBO, VALQUA, TAEHWA) nay dùng chung một bộ
quy tắc thay vì mã riêng cho JEIL:

- Trần nhiệt độ/áp suất là giá trị **rời rạc**; nhãn tổng vẫn là "Cần đối chiếu thêm"
  (`automatic_acceptance_enabled = false`).
- Khi nguồn chỉ in trần **kèm điều kiện**, dùng điều kiện khắt khe nhất và **nêu tên
  điều kiện**. Ví dụ TOMBO 1210-A: thẻ và hồ sơ ghi `−240 … 400 °C` và `52 bar` kèm
  `theo điều kiện "Oxidizing atmosphere"`, đồng thời vẫn hiện điều kiện không oxy hóa
  đến 800 °C. 500 °C → **Không đáp ứng**; 300 °C / 60 bar → **Không đáp ứng**.
- Khi nguồn chỉ có **ngưỡng đỉnh ngắn hạn** (TAEHWA CNAF), ô Pmax ghi
  `60 kgf/cm² [5.88 MPa] — ĐỈNH NGẮN HẠN, không phải định mức vận hành`.
  400 °C với TH3000 → **Không đáp ứng** (vượt cả đỉnh 350 °C).
- Khi nguồn **không có số** (21/27 mã TOMBO), ô ghi thẳng "Catalogue không in trần
  nhiệt độ dạng số cho mã này; chỉ có đồ thị miền sử dụng chưa số hóa" — không bịa số.
- Bảng A/B/C chỉ đọc **đúng cột của chính mã đó**; thiếu cột là *thiếu dữ liệu*,
  không phải "không tương thích".
- Đơn vị giữ nguyên bản in: 1 MPa = 10 bar, 1 kgf/cm² = 0,0980665 MPa;
  Class/lb không đổi thành psi hay bar.

---

## 6. Kiểm chứng

Chạy trên Chrome thật, cả `index.html` và `Material-Finder.html`:

- **0 lỗi JavaScript**, 233 thẻ, 12 hãng trong dropdown (EU/G7 95 · EU trung bình 35 · Asian 103)
- **225 ảnh, 0 ảnh lỗi**
- Mở **cả 73 hồ sơ** của ba hãng: 73/73 đủ 10 mục, 0 lỗi
- Lọc từng hãng: TOMBO 27 · VALQUA 24 · TAEHWA 22; thiếu ảnh đúng 3 mã đã nêu
- Dò tên thẻ tìm dấu hiệu không phải gioăng tấm: **0 kết quả** trong ba hãng này
- Khay so sánh vẫn hoạt động
- Hai file **giống nhau từng byte** (10,9 MB); chạy lại công cụ cho ra file giống hệt

---

## 7. Còn thiếu / cần kỹ sư đối chiếu

1. **Đồ thị p–T chưa số hóa** ở cả ba hãng. TOMBO có đồ thị riêng cho nước/dầu và cho
   khí trên từng mã CNAF; đây là nguồn số liệu giá trị nhất còn lại, nhưng số hóa cần
   ghi rõ đường môi chất, đơn vị, sai số đọc và cách nội suy.
2. **21/27 mã TOMBO không có trần nhiệt độ dạng số** — chỉ còn đồ thị. Nên hỏi NICHIAS
   bảng số, hoặc số hóa đồ thị theo đúng quy trình.
3. **TH4000W vs TH4000M**: chỉ mục và trang chi tiết gọi khác nhau. Giữ cả hai, chưa
   khẳng định là hai SKU hay là một. Cần TaeHwa xác nhận.
4. **Chứng nhận chưa xác minh** ở cả ba hãng. VALQUA để trống nghĩa là *chưa xác minh*,
   không phải *không có*.
5. **Hai số liệu đọc tay từ ảnh trang** (gói để trống), đã đánh dấu riêng trong hồ sơ
   để soát lại: cơ tính TOMBO 4140/4140-NK (trang in 25) và m/y của VALQUA
   VF-30 (m=2,0 · y=26,0 N/mm²) và VF-35E (m=2,0 · y=29,4 N/mm²) (trang in 23).
6. **Đơn vị đáng ngờ giữ nguyên, không tự sửa**: TOMBO/TAEHWA in khối lượng riêng
   `g/cm²`; TAEHWA in `850 °C (1123 °F)` không khớp nhau.
7. Số liệu chỉ đúng với phiên bản tài liệu đã ghi: NICHIAS (chưa rõ năm),
   VALQUA ZY03 2016.1, TaeHwa Rev.201805 (05/2018).

---

## 8. File đã thay đổi

| File | Nội dung |
|---|---|
| `app/materials-data.json` | 73 bản ghi dựng lại, +49 ảnh |
| `app/assets/{tombo,valqua,taehwa}-*.webp` | 49 ảnh mới |
| `app/profile-engine.js` | gộp 4 hãng catalogue vào một bộ quy tắc; nhãn trần kèm điều kiện; điều kiện cấm vào tiêu chí 1/2/4 |
| `app/additional-rules.js` | sàng lọc theo trần kèm điều kiện, theo nhóm môi chất, theo điều kiện cấm |
| `app/app.js` | bảng hóa chất và mục nguồn cho cả 4 hãng; cột điều kiện thử; nhãn phạm vi ảnh |
| `tools/jp-kr-map.js`, `tools/jp-kr-reimport.js` | công cụ nhập, chạy lại được |
| `jp-kr-reimport-report.json` | nhật ký từng mã: sửa gì, bỏ gì, ảnh nào từ đâu |
| `index.html`, `Material-Finder.html` | dựng lại, giống nhau từng byte |

Bản dữ liệu trước khi sửa được giữ trong thư mục tạm của phiên làm việc để đối chiếu.
