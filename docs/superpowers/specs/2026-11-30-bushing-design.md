# Thiết kế: Bạc lót tự bôi trơn (ổ trượt) lên app

Ngày 2026-11-30 · Claude · Chủ dự án: "bổ sung dữ liệu bạc lót codex vừa làm xong vào".

Dữ liệu Codex trong `database/_incoming/bushing/`:
- commit `1fb55eb` … `6346130`, nhật ký Codex 2026-11-30;
- 85 họ, 8.553 hàng bảng cỡ, 255 ảnh / bản vẽ / đồ thị lưu trong `database/sources/*/bushing/`.

## 1. Kỹ sư cần gì
Khách hỏi bạc lót theo một trong ba cách. App phải trả lời được cả ba:
1. **Theo kích thước:** "trục 40, lỗ 50, dài 40". Cần ra các mã có đúng cỡ, ở mọi hãng.
2. **Theo điều kiện làm việc:** tải P (MPa), vận tốc trượt V (m/s), nhiệt độ, có / không bôi trơn, dưới nước…
   - Cần ra loại vật liệu chịu được, so với giới hạn P, V, PV **đúng điều kiện bôi trơn** của hãng.
3. **Theo mã cũ:** "đang dùng SPB-404540 / 4040DU / PBM…". Cần ra mã đó và các mã khác hãng **cùng kích thước**.
   - Chỉ cùng kích thước, **không** tự kết luận tương đương vật liệu.

## 2. Dữ liệu và chuẩn hóa (`tools/build-bushing-catalog.js` → `database/catalogs/industrial/bushing/products.json`)

| Nguồn | Họ | Hàng | Giới hạn vận hành |
|---|---|---|---|
| KIDUCO (26 dòng; Channov, FB…) | 26 | 732 | từ `kiduco-verification-research.json` (nhà phân phối, cần hãng xác nhận) |
| Oiles 500SP | 14 | 758 | theo cấp vật liệu (`materialGrades`: khô / bôi trơn định kỳ) |
| SKF | 16 | 1.587 | theo họ |
| GGB | 8 | 2.448 | theo điều kiện (khô / dầu…) |
| Schaeffler / INA | 6 | 1.081 | theo họ |
| igus iglidur | 15 | 1.947 | theo vật liệu + đồ thị P–V (ảnh) |

**Mỗi họ = 1 bản ghi** (`product_level: family`). Các trường chuẩn hóa:
- **`form`:** Bạc trụ / Bạc có vành / Vòng chặn dọc trục / Tấm trượt / Dải vật liệu / Bạc dẫn hướng / Ray dẫn hướng / Khác. Bảng ánh xạ từ các nhãn gốc (`sleeve`, `straight`, `flanged`, `washer`…).
- **`material_group`** (để lọc; vật liệu gốc giữ nguyên văn): Đồng chèn chất bôi trơn rắn · Kim loại – polymer (PTFE) · Kim loại – polymer (POM, cần mỡ) · Đồng cuốn / đồng đặc (cần bôi trơn) · Đồng / sắt thiêu kết ngậm dầu · Polymer kỹ thuật · Composite sợi quấn · Khác.
  - Gán theo bảng tay `database/_incoming/bushing/material-groups.json` (Claude lập, ghi nguồn câu chữ). Không suy diễn từ tên.
- **`operating_limits[]`:** `{ lubrication: khô | bôi trơn định kỳ | dầu | mỡ | nước | ..., p_max_mpa, p_static_max_mpa, v_max_m_s, pv_max, temp_c {min,max}, friction, literal, source }`.
  - **Không gộp các điều kiện.** Thiếu giá trị → để trống, không lấy từ hãng khác.
- **`dimensions`:** dải d / D / L (mm). Hàng inch giữ nguyên inch, kèm trường quy đổi mm ghi "quy đổi".
- **`size_tables[]`:** giữ đủ cột gốc, cộng 3 cột chuẩn `d`, `D`, `L` (số, mm) để tìm kích thước. Mỗi bảng có:
  - `role`: `current` (bảng mã hiện hành) / `older-edition` (ấn bản cũ, chỉ đối chiếu) / `made-to-order` (đặt riêng);
  - `unit_system`: `metric` / `inch`;
  - nguồn + trang.
  - Hàng có cờ của hãng (đặt hàng riêng, ngừng) giữ cờ.
- **`kiduco_discrepancies`:** từ `materialDiscrepancies` / `sizeTableReview` (vd. CNP-JDB-40 / 50 vật liệu ngược nhau giữa KIDUCO và PDF Channov; 2 hàng CNP-JTW lệch cột). Hiện cảnh báo như dòng động cơ.
- **`manufacturer_refs`:** dòng KIDUCO trỏ về họ của hãng (nếu Codex đã đối chiếu).
- **Ảnh:** chép / chuyển webp từ `database/sources/*/bushing/` vào `app/assets/bushing/` (ảnh sản phẩm trước, bản vẽ sau). Đồ thị P–V của igus hiện trong chi tiết. Ảnh GGB chỉ có link (máy chủ hãng chặn tải) → không có ảnh, ghi chú.
- Tất cả `needs-review`.
- Builder gọi `applyInBuilder` (sổ sửa tay) trước khi ghi.

## 3. Hiển thị (khung `app/spec-line-finder.js`)

### Bộ lọc
1. Dạng bạc · Nhóm vật liệu · Hãng.
2. **Tìm theo kích thước** (kiểu lọc mới `sizePick`):
   - ô **d trục (mm)**, **D lỗ (mm)**, **L dài (mm)**; nhập ô nào lọc ô đó;
   - so khớp đúng giá trị trong bảng (sai lệch ≤ 0,05 mm cho số thập phân);
   - chỉ bảng `current` (công tắc "gồm cả ấn bản cũ / đặt riêng");
   - thẻ hiện **"Mã khớp: SPB-404540 · 4040DU …"** (tối đa 5, bấm xem hết).
3. **Điều kiện làm việc** (kiểu lọc mới `limitsPick`):
   - ô **P (MPa)**, **V (m/s)**, **nhiệt độ (°C)** + chọn **bôi trơn** (khô / bôi trơn định kỳ / dầu / mỡ / nước / bất kỳ);
   - họ khớp khi **có một điều kiện** cùng chế độ bôi trơn thỏa: P ≤ p_max, V ≤ v_max, P×V ≤ pv_max, nhiệt độ trong dải;
   - giá trị trống thì không coi là thỏa, nếu ô đó được nhập;
   - thẻ hiện điều kiện khớp: "Khô: P ≤ 29 MPa, V ≤ 0,5 m/s, PV ≤ 1,65".
4. **Hệ đơn vị:** mm / inch (mặc định mm).

### Thẻ
Dạng · vật liệu · dải d (mm) · giới hạn ngắn gọn của điều kiện đầu tiên · số mã.

### Chi tiết
1. Nhận dạng: hãng, dạng, vật liệu nguyên văn, nhóm vật liệu, bôi trơn.
2. **Giới hạn vận hành theo điều kiện bôi trơn:** bảng, mỗi điều kiện một hàng, có nguồn [n] trang.
3. Lắp ghép: dung sai trục / lỗ, độ nhám, độ cứng trục, nếu có.
4. Chỗ lệch KIDUCO / hãng (nếu có).
5. Bảng mã theo cỡ:
   - bảng hiện hành trước; ấn bản cũ / đặt riêng gấp lại, có nhãn;
   - bảng dài thu gọn 12 hàng + "Hiện đủ";
   - có ô tìm trong bảng.
6. **"Cùng kích thước ở hãng khác":** khi tìm theo kích thước, liệt kê mã khác hãng có cùng d × D × L. Ghi rõ chỉ trùng kích thước, phải kiểm tra vật liệu và điều kiện.
7. Ảnh / bản vẽ / đồ thị; nguồn.

### So sánh
Dạng · nhóm vật liệu · vật liệu · P / V / PV theo từng điều kiện · nhiệt độ · dải cỡ · bôi trơn.

## 4. Kỹ thuật
- `tools/build-bushing-catalog.js` (chuẩn hóa), `tools/build-bushing-data.js` → `app/bushing-data.js`.
  - Dữ liệu tìm cỡ gọn: mỗi hàng `[d, D, L, mã, chỉ số bảng]`. Ước khoảng 0,6–1 MB cho 8.553 hàng.
- `app/spec-line-finder.js`: thêm `sizePick` (id `d` / `D` / `L`), `limitsPick` (id `p` / `v` / `t` / `lub`), công tắc ấn bản cũ.
  - Dòng van / bơm / động cơ không đổi hành vi.
- `app.js`: dòng `bushing` chuyển từ "chưa có dữ liệu" sang `SPEC_LINES`.
- `INLINE_IMAGE_FILES`: thêm `bushing`.
- Test:
  - dữ liệu: số họ / hàng theo hãng; vài hàng đối chiếu nguồn; giới hạn Oiles 500SP1 khô 29 MPa / 0,5 m/s / 1,65; không gộp điều kiện; CNP-JDB có cảnh báo;
  - giao diện: tìm d = 40, D = 50, L = 40 ra mã ở ≥ 2 hãng; P = 20, V = 0,3, khô ra họ đúng; inch; điện thoại không tràn ngang.

## 5. Không làm / thất bại
- **Không** tự quy đổi tương đương vật liệu giữa hãng; **không** nội suy giới hạn; **không** lấy giới hạn của điều kiện bôi trơn này cho điều kiện khác.
- **Thất bại nếu:**
  - một họ hiện "chịu được" với điều kiện bôi trơn mà nguồn không công bố;
  - mã inch bị hiện như mm mà không ghi quy đổi;
  - hàng ấn bản cũ hiện như mã hiện hành.

## 6. Quyết định của Claude (chủ dự án xem lại)
- Mặc định chỉ tìm trong bảng mã hiện hành.
- Sai lệch so khớp kích thước 0,05 mm.
- Bảng nhóm vật liệu lập tay có ghi nguồn.
- Thứ tự hãng trong kết quả: KIDUCO (đang bán) trước, rồi theo số mã khớp.
