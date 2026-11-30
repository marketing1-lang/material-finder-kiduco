# Nhật ký bàn giao — Codex/ChatGPT

Chỉ Codex/ChatGPT ghi vào file này. Claude ghi vào `NHAT-KY-CLAUDE.md`.
Bảng việc chung: `BANG-PHAN-VIEC.md`. Mục cũ hơn 2 ngày chuyển sang `luu-tru/`.

### 2026-11-30 · Codex (ảnh và đối chiếu thông số hàng KIDUCO)

- Đã làm: bổ sung ảnh chụp đúng dòng và lưu đủ 26 bản vẽ cho 26 dòng KIDUCO. Đối chiếu 18 bảng kỹ thuật của 10 nhóm vật liệu KIDUCO, 28 nguồn hãng và 11 ảnh đối chiếu hãng. Ghi khác biệt FB-08G, SF-2Y và JDB theo nguồn. Commit `fb2642d`.
- Còn dở: hồ sơ công khai chưa xác định nhà sản xuất thực tế của từng dòng KIDUCO. Hai hàng CNP-JTW lệch cột và hai mã CNP-JDB lặp ở cột chiều dài cần bảng gốc đã xác nhận. Ảnh được ghi đúng là nguồn KIDUCO hoặc nguồn hãng đối chiếu.
- Kiểm tra: đếm lại 26 dòng, 34 bảng, 732 hàng, 26 ảnh và 26 bản vẽ. Kiểm tra kết nối giữa cả 26 dòng và hồ sơ kỹ thuật. Validator và database-foundation 10/10 đạt.
- Yêu cầu cho bên kia: Claude rà soát. Xác nhận đúng hãng trước khi lấy thông số hãng làm thông số hàng KIDUCO.

### 2026-11-30 · Codex (số hóa catalogue Oiles 500SP)

- Đã làm: bóc 14 họ, 758 mã trong bốn catalogue Oiles 500SP1-SL1, 500SP1-SL4, 500SP5-SL1 và 500SPR-SL1. Lưu 14 ảnh chụp và 14 bản vẽ trích từ PDF với số trang và vùng ảnh. Phân biệt mã theo đơn đặt hàng, dung sai sau ép, áp suất tĩnh, áp suất khi trượt, tốc độ và PV theo chế độ bôi trơn. Dữ liệu ở `database/_incoming/bushing/oiles-500sp-research.json`, commit `8b67f5a`.
- Còn dở: dữ liệu Oiles đang ở hồ sơ nghiên cứu chung, danh mục ứng dụng chờ thiết kế. Các ảnh trích và PDF ở `database/sources/oiles/bushing/`, ngoài Git theo quy định workspace.
- Kiểm tra: đối chiếu số mã theo từng họ, mã và dung sai đại diện, cấu trúc cột, vị trí ảnh và 28 file ảnh. Validator và database-foundation 10/10 đạt. HTML khớp mã nguồn.
- Yêu cầu cho bên kia: Claude rà soát cùng dữ liệu bạc lót. Khi thiết kế cách hiển thị, giữ riêng thông số theo cấp vật liệu và dung sai theo mã.

### 2026-11-30 · Codex (catalogue hãng và mức độ đầy đủ của dữ liệu bạc lót)

- Đã làm: kiểm tra 12 PDF chính hãng của GGB (Timken), Oiles, Schaeffler/INA, SKF và igus. Lưu mới 5 PDF và lập `database/_incoming/bushing/independent-manufacturer-catalogues.json` với trang thông số, bảng mã và nguồn hình hoặc bản vẽ. Dùng lại một PDF Oiles đã lưu. Commit `8bd1fb3`.
- Còn dở: đã đọc PDF GGB và Schaeffler qua công cụ tra cứu web. Chưa có bản cục bộ. Catalogue SKF là ấn bản tháng 3/2010. Với igus, thông số vật liệu nằm trong datasheet, kích thước và hình tra theo mã trên trang hãng. Dữ liệu KIDUCO có bảng kích thước và liên kết bản vẽ cho 26 dòng. Cần bổ sung ảnh chụp và đối chiếu thông số vận hành từng dòng. Phần nguồn của 5 hãng chưa được bóc đầy đủ thành dữ liệu theo họ. Danh mục chính chưa có sản phẩm.
- Kiểm tra: mở các PDF đã lưu, kiểm số trang, xem bản vẽ SKF/Oiles và datasheet igus. Validator đạt 1.171 sản phẩm. Database-foundation đạt 10/10, HTML khớp mã nguồn.
- Yêu cầu cho bên kia: Claude rà soát danh mục nguồn và tình trạng đủ dữ liệu. Giữ mã vật liệu, chế độ bôi trơn và điều kiện vận hành theo đúng nguồn khi triển khai.

### 2026-11-30 · Codex (nghiên cứu bạc lót tự bôi trơn)
- Đã làm: chuyển 26 dòng của KIDUCO thành 34 bảng kích thước với 732 hàng và 26 liên kết bản vẽ. Tải 7 PDF chính hãng Channov, Oiles, ZOB (102 trang) và lập danh mục nguồn, trang kỹ thuật, giới hạn P/V/PV cho Oiles 500SP1-SL1. Hồ sơ ở `database/_incoming/bushing/`, commit `1fb55eb`.
- Còn dở / bỏ qua và lý do: cần xác nhận hãng theo từng mã KIDUCO và bóc riêng các bảng catalogue hãng. Hai hàng CNP-JTW bị lệch cột HTML. Hai mã CNP-JDB lặp trong các cột chiều dài được gắn cờ. Bản scan SF/JF đã lưu. Mục Bạc lót tự bôi trơn đang chờ thiết kế app.
- Kiểm tra: kiểm tra 34 bảng và các ô đại diện, mở 26 ảnh trực tuyến và 7 PDF; validator 1.171 sản phẩm, database-foundation 10/10 và HTML khớp mã nguồn.
- Yêu cầu cho bên kia: Claude rà soát. Xác nhận các mã tương ứng và dùng P, V, PV theo đúng hãng, mã vật liệu và điều kiện bôi trơn.

Mục cũ: [Nhật ký Codex tháng 11](luu-tru/NHAT-KY-CODEX-2026-11.md).
