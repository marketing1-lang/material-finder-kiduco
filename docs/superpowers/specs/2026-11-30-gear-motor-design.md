# Thiết kế: Động cơ & hộp số giảm tốc (Nara Samyang, Hyundai, Marzorati)

Ngày 2026-11-30 · Claude · Chủ dự án: "bạn làm cái động cơ và hộp số này đi" (dữ liệu cũ quá ít).

## 1. Mục đích

Kỹ sư bán hàng KIDUCO nhận yêu cầu dạng "cần công suất P kW, tỉ số 1/i (hoặc tốc độ ra n v/ph)" và phải trả lời: dòng nào, **cỡ nào**.
App cũ chỉ có 6 họ Samyang với dải công suất / tỉ số của cả họ → không chọn được cỡ. Thiết kế này đưa vào **bảng chọn của hãng** để app gợi ý cỡ.

## 2. Phạm vi dữ liệu (đã bóc vào `database/_incoming/gear-motor/`)

| Hãng | Dòng | Dữ liệu chọn |
|---|---|---|
| Nara Samyang | MAX, MAX II, Super Max (HT / LP / VT), Helical Worm | Bảng chọn công suất × tỉ số → mã cỡ (1800 v/ph, S.F 1,0) |
| Nara Samyang | Helical Bevel | Bảng chọn từng mã: công suất, tỉ số, v/ph ra, mô-men N·m, hệ số fB, khối lượng |
| Nara Samyang | Trục vít MAX21 (MX), Mighty (MTW), Standard (SW), Stage (SR) | Cỡ × tỉ số → công suất đầu vào cho phép (kW) |
| Nara Samyang | Động cơ SK, SC | Bảng đặc tính: kW, cực, khung, v/ph, hiệu suất, dòng, mô-men |
| Nara Samyang | Hypo Max, Small Geared Motor, Planetary, Small Planetary, Gear Box, Screw Jack, CTW | Mức họ (trang KIDUCO + mô tả catalogue); không có bảng chọn dạng chữ |
| Hyundai (Crown Triton Premium Efficiency, NEMA) | 20 mã KIDUCO đăng | Thông số từng mã (KIDUCO) đối chiếu catalogue; bảng 200 mã của catalogue |
| Marzorati | Hộp số góc côn RA, NRA, Hygienic | Cỡ, tỉ số, công suất nhiệt theo nhiệt độ môi trường, mô-men tối đa gamma N / P, khối lượng |

Không số hóa: bản vẽ kích thước, đường cong mô-men Marzorati, catalogue scan Screw Jack — ghi trang PDF để tra.

## 3. Cách làm đã chọn

| Hướng | Đánh đổi |
|---|---|
| **A. Chuyển dòng sang khung dùng chung `app/spec-line-finder.js` + thêm kiểu lọc "chọn cỡ"** (chọn) | Một khung cho van, bơm, động cơ; bộ dựng sinh sẵn phần hiển thị. Cần mở rộng khung một kiểu lọc mới. |
| B. Sửa tiếp `app/nara-samyang-finder.js` | Finder riêng thứ 25, khó bảo trì; dữ liệu đa hãng không hợp tên "nara-samyang". |
| C. Chỉ thêm bảng vào chi tiết, không gợi ý cỡ | Ít code nhưng không trả lời được câu hỏi chính của kỹ sư. |

Bỏ biến cũ `NARA_SAMYANG_DATA` khỏi hệ migration (`tools/migration/line-config.js`, baseline); file runtime cũ chuyển nguyên văn vào `database/legacy/app-cu/`.

## 4. Bản ghi (catalog `industrial/gear-motor`)

- **Mỗi dòng Samyang / Marzorati = 1 bản ghi họ** (`product_level: family`), giữ ID cũ cho 6 họ đã có (`nara-samyang-ns-max`…).
- **Mỗi mã Hyundai KIDUCO đăng = 1 bản ghi mã** (`product_level: model`), thêm 1 bản ghi họ "Hyundai Crown Triton" chứa bảng 200 mã.
- Trường chung: `kind` (Động cơ giảm tốc / Hộp số trục vít / Hộp số côn – xoắn / Hộp số hành tinh / Hộp số góc côn / Hộp số công nghiệp / Kích vít / Động cơ điện), `power_kw {min,max}`, `ratio {min,max}`, `selection_points`, bảng gốc + trang PDF.
- `selection_points`: `[{power_kw, ratio, frame, variant?, torque_nm?, output_rpm?, service_factor?, page}]` — từ bảng chọn (duty: công suất là cỡ động cơ; capacity: công suất là mức cho phép tối đa).
- HP của Hyundai đổi sang kW (× 0,7457) có ghi "quy đổi". Tất cả `status: needs-review`.

## 5. Hiển thị

### Bộ lọc
1. Loại sản phẩm (select) · Hãng (select).
2. **Chọn cỡ theo điểm làm việc** (kiểu lọc mới `pick`): ô "Công suất cần (kW)" + ô "Tỉ số truyền 1/i".
   - Một họ khớp khi có điểm chọn với công suất ≥ P **và** tỉ số trong ±10 % của i (tỉ số Helical Bevel là số lẻ như 39,77).
   - Chỉ nhập công suất → khớp theo dải công suất của họ; chỉ nhập tỉ số → khớp theo dải tỉ số.
   - Thẻ của họ khớp hiện thêm dòng **"Gợi ý cỡ: MG153 · 0,75 kW · 1/40"** (điểm có công suất nhỏ nhất ≥ P, tỉ số gần i nhất; Helical Bevel kèm mô-men và fB). Đây là gợi ý theo bảng của hãng ở S.F = 1,0, ghi rõ trên thẻ.
3. Động cơ: số cực (set), khung (set).

### Chi tiết
- Nhận dạng → Bảng chọn của hãng (lưới tỉ số × công suất, ô = mã cỡ; hoặc bảng cỡ × tỉ số → kW) → bảng từng mã (Helical Bevel / MAX / Hyundai) → thông số KIDUCO → ghi chú điều kiện (1800 v/ph, S.F, trục vít có ô "chỉ dùng cho máy đỗ xe") → nguồn [n] có trang PDF.
- Hyundai: bảng thông số từng mã + **dòng cảnh báo khi KIDUCO lệch catalogue** (vd. HHI30-18-286TS: KIDUCO ghi 2 cực, catalogue 1800 v/ph = 4 cực).

### So sánh
Loại · công suất · tỉ số · v/ph ra / v/ph định mức · mô-men · kiểu lắp · hiệu suất (động cơ) · nguồn.

## 6. Ảnh
Ảnh cắt từ PDF đã tải (trang bìa / ảnh sản phẩm mỗi catalogue), cùng cách làm van. Ảnh trang KIDUCO chưa tải (cần xin phép).

## 7. Không làm / thất bại
- Không tự tính tỉ số từ tốc độ hay suy ra cỡ khi bảng không có ô đó; không nội suy giữa các ô.
- Thất bại nếu gợi ý cỡ không khớp ô trong bảng hãng, hoặc một con số HP bị hiển thị như kW mà không ghi quy đổi.

## 8. Để người làm quyết định
Bố cục bảng lưới trong chi tiết (cuộn ngang trên điện thoại), thứ tự mục, nhãn tiếng Việt.
