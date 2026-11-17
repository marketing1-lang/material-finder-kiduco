# Danh Mục Dữ Liệu Gioăng Tấm Chesterton (Sheet Gaskets)

Ngày cập nhật: **16/10/2026**  
Nguồn dữ liệu gốc: [Chesterton Sheet Gaskets](https://chesterton.com/packing-and-gaskets/sheet-gaskets) — A.W. Chesterton Company (Groveland, MA, USA).  
Tệp dữ liệu xuất bản: [`outputs/chesterton-data.json`](file:///c:/Users/Admin/Documents/Codex/2026-10-14/b-n/outputs/chesterton-data.json)  
Ứng dụng web tự chứa: [`outputs/Material-Finder.html`](file:///c:/Users/Admin/Documents/Codex/2026-10-14/b-n/outputs/Material-Finder.html)

---

## 1. Tổng quan tích hợp

Hệ thống **Material Finder** đã được bổ sung toàn diện 12 dòng sản phẩm gioăng tấm chính hãng của **Chesterton**, nâng tổng số vật liệu trong hệ thống từ **59 lên 71 hồ sơ** (25 KLINGER, 24 Garlock, 3 Champion, 7 vật liệu chung, 12 Chesterton) qua 4 hãng sản xuất lớn.

Tất cả 12 sản phẩm đều có:
1. **Thông số kỹ thuật chính thức**: Giới hạn nhiệt độ (min, max, liên tục), áp suất làm việc tối đa (bar g / psig), dải pH kháng hóa chất.
2. **Hình ảnh sản phẩm gốc**: Tải trực tiếp từ máy chủ Chesterton, lưu trữ cục bộ và nhúng trực tiếp dưới dạng Base64 Data URI trong file HTML duy nhất.
3. **Quy tắc đánh giá STAMP**: Tương thích nhiệt độ, áp suất và môi chất theo khuyến nghị/hạn chế của nhà sản xuất.
4. **Bộ lọc và tìm kiếm nhanh**: Lọc theo hãng "Chesterton" hoặc gõ từ khóa tìm kiếm (`184`, `ECS`, `455`, `199`, `Chesterton`,...).

---

## 2. Bảng tổng hợp 12 sản phẩm gioăng tấm Chesterton

| STT | Mã / Tên sản phẩm | Nhóm vật liệu | Nhiệt độ vận hành | Áp suất tối đa | Dải pH / Môi chất chính | Quy cách độ dày (mm) |
|:---:|---|---|:---:|:---:|:---:|:---:|
| 1 | **Chesterton 100** | Cao su SBR (Elastomer) | -29°C đến 80°C | 17 bar g (250 psig) | Không khí, nước nóng/lạnh, hơi nước bão hòa | 1.6 – 6.4 mm |
| 2 | **Chesterton 184** | 100% PTFE giãn nở (ePTFE) | -267°C đến 315°C (LT: 260°C) | 210 bar g (3000 psig) | pH 0 – 14 (axit, kiềm mạnh, dung môi) | 1.6 – 3.2 mm |
| 3 | **Chesterton 185 Joint Sealant** | Dây đệm ePTFE tự dính | -267°C đến 315°C (LT: 260°C) | 210 bar g (3000 psig) | pH 0 – 14 (lắp đặt nhanh tại hiện trường) | Bản rộng 1.0 – 51.0 mm |
| 4 | **Chesterton 199** | Than chì + lá inox 316 + chống ăn mòn | -200°C đến 870°C (Oxy hóa: 455°C) | 140 bar g (2000 psig) | pH 0 – 14 (hơi quá nhiệt, hóa chất ăn mòn) | 0.8 – 3.2 mm |
| 5 | **Chesterton 359** | Than chì + lá inox 304 | -200°C đến 870°C (Oxy hóa: 425°C) | 140 bar g (2000 psig) | pH 0 – 14 (kinh tế, thay thế gioăng sợi nén) | 0.75 – 3.2 mm |
| 6 | **Chesterton 450** | Sợi tổng hợp nén (Non-asbestos) | -40°C đến 200°C (LT: 150°C) | 25 bar g (365 psig) | Nước, khí gas, nước muối, hơi nước | 0.4 – 3.2 mm |
| 7 | **Chesterton 455** | Sợi aramid nén liên kết NBR | -40°C đến 300°C (LT: 200°C) | 50 bar g (735 psig) | Hydrocarbon mạch béo/thơm, cồn, ester, dầu | 0.4 – 3.2 mm |
| 8 | **Chesterton 457 Carbon** | Sợi carbon nén liên kết NBR | -50°C đến 450°C (LT: 250°C) | 100 bar g (1470 psig) | Hơi nước nhiệt độ cao, dầu, hóa dầu | 0.4 – 3.2 mm |
| 9 | **Chesterton 459** | Than chì + lá Niken | -200°C đến 870°C (Oxy hóa: 454°C) | 140 bar g (2000 psig) | pH 0 – 14 (lõi niken dễ cắt thủ công) | 1.0 – 3.2 mm |
| 10 | **Chesterton ECS-B** | PTFE cấu trúc đa hướng (Độ nén cao / FDA) | -210°C đến 260°C | 55 bar g (800 psig) | pH 0 – 14 (H2O2, cryogenics, dược phẩm FDA) | 0.8 – 3.2 mm |
| 11 | **Chesterton ECS-T** | PTFE chịu tải cơ học (Chất độn Silica) | -210°C đến 260°C | 83 bar g (1200 psig) | pH 0 – 14 (axit mạnh, tải bu-lông lớn) | 0.8 – 3.2 mm |
| 12 | **Chesterton ECS-W** | PTFE đa dụng (Barium Sulfate) | -210°C đến 260°C | 83 bar g (1200 psig) | pH 0 – 14 (xút ăn da, clo, khí, hơi nước) | 0.8 – 3.2 mm |

---

## 3. Đặc điểm chi tiết từng dòng sản phẩm

### Nhóm 1: Elastomer / Cao su kỹ thuật
- **Chesterton 100**: Tấm cao su SBR màu đỏ có độ mềm dẻo cao, giữ đàn hồi tốt với bề mặt nhẵn mịn, áp dụng cho hệ thống đường ống nước nóng/lạnh, khí nén và hơi nước bão hòa nhiệt độ vừa phải (tối đa 80°C, 17 bar).

### Nhóm 2: Expanded PTFE (ePTFE 100% nguyên sinh)
- **Chesterton 184**: Tấm đệm 100% PTFE nguyên sinh giãn nở đa hướng với cấu trúc vi sợi fibrillated. Triệt tiêu hiện tượng chảy lạnh (cold flow) và dão vật liệu của PTFE thông thường. Độ mềm cao giúp ôm khít các mặt bích bị ăn mòn, rỗ bề mặt, thủy tinh hoặc nhựa với lực xiết bu-lông thấp. Áp suất lên đến 210 bar g, dải nhiệt từ -267°C đến 315°C.
- **Chesterton 185 Joint Sealant**: Dạng băng dây đệm cuộn có dải keo dán tự dính. Cho phép tạo gioăng kín tại chỗ cho mọi kích thước và hình dạng phức tạp (cửa chui bồn manway, nắp thiết bị, ống khói, vỏ bơm/máy nén) mà không cần cắt khoét tấm khổ lớn gây hao phí.

### Nhóm 3: Than chì mềm gia cường kim loại (Flexible Graphite)
- **Chesterton 199 High Temp**: Sử dụng lá thép không gỉ inox 316 làm lõi gia cường và đặc biệt tích hợp chất ức chế ăn mòn (*corrosion inhibitor*) nhằm ngăn chặn hiện tượng ăn mòn điện hóa (*galvanic corrosion*) trên bề mặt mặt bích kim loại.
- **Chesterton 359**: Than chì mềm gia cường lá inox 304, độ dão dưới 10%, không cần siết bu-lông lại khi nóng, tối ưu chi phí cho các ứng dụng nhà máy tổng hợp.
- **Chesterton 459**: Gia cường bằng lá Niken tinh khiết thay vì inox. Điều này giúp kỹ sư bảo trì dễ dàng dùng dao hoặc kéo cắt gioăng thủ công tại chỗ mà không gặp trở ngại như lõi inox, trong khi vẫn chịu nhiệt 870°C và áp suất 140 bar g.

### Nhóm 4: Sợi nén không amiăng (Compressed Non-Asbestos Fiber)
- **Chesterton 450**: Sợi tổng hợp nén màu xanh lá cho các đường ống nước, khí, nước muối và hơi nước thông thường (tối đa 200°C, 25 bar).
- **Chesterton 455**: Sợi aramid nén chất kết dính cao su nitrile (NBR) màu đỏ nhạt, chịu tải tốt hơn cho môi chất hydrocarbon, dung dịch muối, cồn, dầu mỡ (tối đa 300°C, 50 bar).
- **Chesterton 457 Carbon**: Tấm sợi carbon liên kết NBR màu đen chịu tải nhiệt và áp suất cao vượt trội (tối đa 450°C, 100 bar) cho hơi nước quá nhiệt và lọc hóa dầu.
- *Lưu ý*: Các dòng sợi nén 450 và 455 không khuyến nghị dùng cho dung môi hydrocacbon chứa clo (*chlorinated hydrocarbons*), xeton thơm (*aromatic ketones*) và ester xeton.

### Nhóm 5: PTFE cấu trúc biến tính dòng ECS (Engineered Chemical Sheets)
- **Chesterton ECS-B (Màu xanh dương)**: Cấu trúc PTFE đa hướng có độ nén cao (30% – 50%), đạt chuẩn FDA cho ngành thực phẩm, đồ uống và dược phẩm, phù hợp hóa chất xâm thực mạnh, H2O2, môi chất đông lạnh cryogenics (-210°C).
- **Chesterton ECS-T (Màu nâu vàng / Tan)**: PTFE biến tính độn hạt Silica, độ bền cơ học cao, chống biến dạng dưới lực ép bu-lông lớn, chuyên dùng cho các dòng axit mạnh ở nhiệt độ cao trong lọc hóa dầu.
- **Chesterton ECS-W (Màu trắng)**: PTFE biến tính độn Barium Sulfate trơ hóa học, chuyên dùng cho dung dịch xút ăn da mạnh (*strong caustics*), axit, khí clo và dung môi công nghiệp.

---

## 4. Kiểm tra và xác nhận trên giao diện Material Finder

Ứng dụng web đã được cập nhật và kiểm thử tự động trên trình duyệt:
- **Ảnh chi tiết sản phẩm**: Xem tại [`outputs/chesterton-detail-preview.png`](file:///c:/Users/Admin/Documents/Codex/2026-10-14/b-n/outputs/chesterton-detail-preview.png)
- **Tìm kiếm lọc nhanh ECS**: Xem tại [`outputs/chesterton-search-preview.png`](file:///c:/Users/Admin/Documents/Codex/2026-10-14/b-n/outputs/chesterton-search-preview.png)
- **Khả năng chạy offline**: File [`outputs/Material-Finder.html`](file:///c:/Users/Admin/Documents/Codex/2026-10-14/b-n/outputs/Material-Finder.html) là file đơn lẻ (kích thước ~4.5 MB), chứa đầy đủ 85 hình ảnh Base64 và 4 bộ dữ liệu hãng, có thể mở trực tiếp trên bất kỳ trình duyệt nào mà không cần kết nối mạng.
