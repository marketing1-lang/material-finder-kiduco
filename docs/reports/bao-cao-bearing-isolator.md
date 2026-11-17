# Báo cáo dữ liệu — Phớt cách li ổ trục

**Ngày đối chiếu:** 13/11/2026  
**Mã danh mục:** `bearing_isolator`

## Phạm vi nạp dữ liệu

KIDUCO được dùng để xác định hãng và danh mục có liên quan; nguồn chính thức của Garlock được dùng để chốt dòng sản phẩm và giới hạn kỹ thuật. Kết quả nạp 5 dòng Garlock KLOZURE còn hoạt động:

| Dòng | Ứng dụng nổi bật | Giới hạn chính dùng khi lọc |
|---|---|---|
| FLOOD-GARD | Gối đỡ có bôi trơn ngập, môi trường ướt | −30…204 °C; 15,24 m/s; lệch tâm ±0,38 mm; dọc trục ±0,25 mm; 0,48 bar; IP66 |
| GUARDIAN | Bơm, động cơ, hộp số, gối đỡ, quạt | −30…204 °C; 60,9 m/s; lệch tâm ±0,51 mm; dọc trục ±0,64 mm; áp suất khí quyển; IP65/IP66 |
| Split GUARDIAN | Cần lắp nhanh mà không tháo trục | −30…204 °C; 60,9 m/s; lệch tâm ±0,51 mm; dọc trục ±0,64 mm; áp suất khí quyển; IP65 |
| ISO-GARD | Hóa chất, thực phẩm/dược phẩm, yêu cầu PTFE/FDA | −30…204 °C; 22,9 m/s; lệch tâm ±0,51 mm; dọc trục ±0,38 mm; áp suất khí quyển; IP55 |
| SGi | Động cơ điều khiển biến tần VFD, yêu cầu nối đất trục AEGIS | −30…204 °C; 60,9 m/s; lệch tâm ±0,51 mm; dọc trục ±0,64 mm; áp suất khí quyển; IP65/IP66 tùy cấu hình |

## Tiêu chí lựa chọn

Giao diện dùng tiêu chí kỹ thuật thay vì thuộc tính trình bày sản phẩm: thiết bị lắp, điều kiện cần bảo vệ, chế độ bôi trơn, kết cấu lắp, cấu hình cơ khí, vật liệu, kích thước lắp, tốc độ/vận tốc bề mặt, nhiệt độ, sai lệch, áp suất và tiêu chuẩn. Khi có Shaft OD và RPM, vận tốc bề mặt được tính theo `v = π × d × rpm / 60` với `d` tính bằng mét.

Bore ID và chiều sâu lắp không dùng để suy đoán dòng hoặc part number. Hai giá trị này được giữ làm đầu vào đặt hàng và phải đối chiếu Garlock Product Selector/bản vẽ hãng.

## Loại trừ và chống trùng

- EnDuro: xuất hiện trong bài KIDUCO cũ nhưng không nằm trong danh mục Bearing Isolators hiện hành của Garlock.
- GMP-I/GMP-II: là mechanical seals, không phải bearing isolators.
- Split GUARDIAN for Split Pillow Block: quản lý như cấu hình của Split GUARDIAN, không tạo dòng trùng.
- MICRO-TEC II và PUR-GARD: có trên danh mục Garlock hiện hành nhưng chưa thấy trong tập nguồn KIDUCO đã rà soát, nên chưa đưa vào phạm vi KIDUCO-first.

## Nguồn

- KIDUCO: https://www.kiduco.com.vn/giai-phap-lam-kin
- KIDUCO — đại diện Garlock: https://www.kiduco.com.vn/kiduco-kien-dung-thuong-hieu-dai-dien-garlock-tai-viet-nam
- KIDUCO — FLOOD-GARD: https://www.kiduco.com.vn/vong-lam-kin-bom-garlock-klozure-bearing-isolators-flood-gard
- KIDUCO — GUARDIAN: https://www.kiduco.com.vn/vong-lam-kin-bom-garlock-klozure-bearing-isolators-guardian
- KIDUCO — ứng dụng trong ngành thép: https://www.kiduco.com.vn/san-pham-vat-lieu-lam-kin-garlock-trong-day-chuyen-san-xuat-thep
- Garlock — danh mục KLOZURE Bearing Isolators: https://legacy.garlock.com/en/products/klozure-bearing-isolators
- Garlock — FLOOD-GARD: https://legacy.garlock.com/en/downloads/flood-gard-garlock-klozure-bearing-isolator
- Garlock — GUARDIAN: https://legacy.garlock.com/en/products/guardian
- Garlock — Split GUARDIAN: https://legacy.garlock.com/en/products/split-guardian-isolators
- Garlock — ISO-GARD: https://legacy.garlock.com/en/products/iso-gard-bearing-isolators
- Garlock — SGi: https://legacy.garlock.com/en/products/sgi-bearing-isolators
- Garlock — discontinued products: https://legacy.garlock.com/en/products/discontinued-bearing-isolators
