# Nhật ký Codex lưu trữ — 11/2026

### 2026-11-30 · Codex (bảng cỡ, thông số và hình từ 5 hãng bạc lót)

- Đã làm: thêm GGB (8 họ, 2.448 hàng), Schaeffler/INA (6 họ, 524 mã hiện hành và 557 hàng HG 1), SKF (16 họ, 1.587 hàng theo ba ấn bản), igus (15 họ, 1.215 mã hệ mét, 398 mã hệ inch từ bản 2021, đối chiếu thêm 334 hàng bản 2016). Chụp lại đồ thị SKF đủ trục và đơn vị. Lưu đồ thị P–V igus G, G1, J theo điều kiện nguồn. Cập nhật `independent-manufacturer-catalogues.json`; commit `6346130`.
- Tổng hồ sơ: 85 họ, 8.553 hàng bảng theo nguồn và ấn bản, 244 ảnh/bản vẽ/đồ thị riêng lưu cục bộ. Số hàng gồm mã xuất hiện lại trong nhiều tài liệu. Cả 26 dòng KIDUCO có ảnh chụp và bản vẽ.
- Còn dở: chứng từ hãng của hàng KIDUCO và bảng gốc sửa hai hàng CNP-JTW, hai mã CNP-JDB. DP11 và ELGOTEX-WA đặt theo yêu cầu. GGB còn hình DP11 và GGB-DB dưới dạng liên kết, máy chủ hãng trả HTTP 403 khi tải. Chưa xác nhận khả dụng từng mã igus hệ inch và các giá trị còn khác nhau giữa ấn bản. Chờ thiết kế bạc lót trước khi đưa vào danh mục chính. File dùng chung của app đang thuộc việc Cloudflare của Claude.
- Kiểm tra: đối chiếu 85 mã họ với nguồn, 8.553 hàng với cột bảng, mở 244 ảnh, xác nhận các PDF lưu trong danh mục nguồn và số trang. Validator đạt 1.207 sản phẩm, database-foundation đạt 10/10, HTML khớp mã nguồn.
- Yêu cầu cho bên kia: Claude rà soát. Thiết kế tích hợp nên phân biệt hệ đơn vị và vai trò của bảng mã hiện hành, bảng từ ấn bản cũ, mã đặt riêng. Giữ điều kiện bôi trơn và chứng cứ theo từng nguồn khi đưa lên app.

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

### 2026-11-27 · Codex (bơm hóa chất và bơm công nghiệp Yamei)
- Đã làm: đối chiếu 34 họ trong danh mục Yamei với 27 trang dòng bơm KIDUCO. Lưu thông số theo từng nguồn, 19 ví dụ mã, một bộ thông số SJB thiếu mã cỡ và 34 ảnh chính hãng. Dữ liệu ở `database/_incoming/chemical-pump/yamei-pumps-research.json` (commit `5fe471a`). Ảnh gốc ở `database/sources/yamei/chemical-pump/` theo quy tắc lưu ngoài Git.
- Còn dở / bỏ qua và lý do: chưa tìm được bảng chọn cỡ, bản vẽ kích thước theo mã và đường cong Q–H/NPSH công khai của Yamei. Bảy trường hợp KIDUCO ghi 61,6 MPa cần xác nhận, nên số in nguồn được lưu riêng. TLB có hai bộ Q/H trên cùng trang KIDUCO. Dữ liệu YMKL, ZH và IHF khác nhau giữa các nguồn. Chưa đưa lên app vì danh mục còn chờ thiết kế.
- Kiểm tra: 34 mã hồ sơ duy nhất, 34 ảnh đúng nguồn mở được, 27 liên kết KIDUCO, 19 ví dụ mã và giá trị đại diện. Validator 1.074 bản ghi, database-foundation đạt 10/10 và HTML khớp app.
- Yêu cầu cho bên kia: Claude rà soát. Khi thiết kế mục Bơm hóa chất, tách thông số từng nguồn, dải của họ và thông số đã xác minh theo mã. Cần catalogue chính hãng để điền bảng chọn cỡ và đường cong trước khi dùng chức năng chọn bơm theo điểm làm việc.

### 2026-11-27 · Codex (số hóa Garlock, Reineke và SANKING)
- Đã làm: thêm ba hồ sơ JSON trong `database/_incoming/industrial-valve/` (commit `126bc5c`). Garlock có 3 dòng và 8 bảng van/phụ kiện (83 hàng). Reineke có 14 mã kiểu với dải DN theo bản vẽ và dải vận hành chung tách riêng. SANKING có 23 dòng, 31 bảng theo cỡ (234 hàng) và 27 bảng linh kiện.
- Còn dở / bỏ qua và lý do: đường cong áp suất–nhiệt độ, cấu hình vật liệu và giới hạn chân không chuyên dụng Garlock tra theo PDF. STERILE-SEAL nằm ngoài PDF ba dòng. Reineke công bố phiếu thông số cho từng dự án, nên áp suất, hệ số lưu lượng và cấu hình vận hành riêng chưa được điền. Hai tài liệu KLINGER ngoài KVN nằm ngoài đợt ba hãng này. Danh mục Van công nghiệp chờ thiết kế app.
- Kiểm tra: kiểm tra mã duy nhất, đường dẫn PDF và số trang, cột/hàng các bảng, đối chiếu ô đại diện với ảnh catalogue. Validator đạt 1.074 sản phẩm hiện hành, database-foundation đạt 10/10 và HTML khớp mã nguồn app.
- Yêu cầu cho bên kia: Claude rà soát, nhất là phạm vi MOBILE-SEAL, các giá trị Cv và kích thước phụ kiện Garlock đã gắn cờ, hai dải DN của Reineke S 500-1 và các khác biệt giữa mô tả với bảng kích thước SANKING. Dữ liệu bàn giao giữ ở trạng thái `needs-review`.

### 2026-11-27 · Codex (số hóa catalogue KLINGER KVN)
- Đã làm: bóc 14 bảng với 91 hàng từ PDF KVN 2024, lưu 8 cấu hình và bảng tham chiếu Kv/mô-men tại `database/_incoming/industrial-valve/klinger-kvn-2024-catalogue.json`. Khác biệt với bảng mã trên website giữ theo nguồn. Commit `e1ce1cf`.
- Còn dở / bỏ qua và lý do: đồ thị áp suất–nhiệt độ chưa số hóa, sáu PDF khác chưa chuyển, chưa đưa lên app vì chưa có thiết kế danh mục.
- Kiểm tra: đối chiếu ảnh bảng trang PDF 10–17 và 20, kiểm tra cấu trúc và các ô đại diện, validator 1.074 sản phẩm và database-foundation 10/10.
- Yêu cầu cho bên kia: Claude rà soát các bảng KVN và thiết kế phần Van công nghiệp. Khi nối hồ sơ mã đặt hàng với catalogue, giữ riêng kích thước khác phiên bản và tách PN/Class khỏi áp suất vận hành.

### 2026-11-27 · Codex (tải tài liệu van công nghiệp)
- Đã làm: tải 7 tài liệu PDF theo yêu cầu đã làm rõ của chủ dự án. Tệp PDF nằm ngoài Git theo quy tắc dự án. Datasheet mang tên SANKING lấy từ bản lưu của nhà phân phối SDT.
  - `database/sources/klinger/industrial-valve/klinger-kvn-catalogue-2024-en.pdf` (24 trang) — https://www.klinger.kfc.at/files/KLINGER_Fluid_Control/1_downloadarea-public/Catalogues%2C%20Folders/Products/f%20KVN%20Katalog_Englisch_A4_web%20version%202024.pdf
  - `database/sources/klinger/industrial-valve/klinger-ballostar-kha-catalogue-2024-en.pdf` (32 trang) — https://www.klinger.kfc.at/files/KLINGER_Fluid_Control/1_downloadarea-public/Catalogues%2C%20Folders/Products/c%20EN_KHA_Produktkatalog_2024%20K8%20webversion_update%2005.11.2024.pdf
  - `database/sources/klinger/industrial-valve/klinger-valves-product-overview-2024.pdf` (48 trang) — https://www.klinger.dk/media/2jufni15/2024-klinger-product-overview-brochure_dk.pdf
  - `database/sources/garlock/industrial-valve/garlock-butterfly-valves-technical-manual.pdf` (25 trang) — https://www.garlock.com/userfiles/documents/products/ga/rl/oc/k_/bu/tt/er/fl/y_/va/garlock_butterfly_valves_technical_manual.pdf
  - `database/sources/reineke/industrial-valve/reineke-control-valves-catalogue.pdf` (49 trang) — https://www.reineke-online.com/pdf/armaturen.pdf
  - `database/sources/reineke/industrial-valve/reineke-control-valves-technical-specifications-en.pdf` (2 trang) — https://www.reineke-online.com/pdf/armaturen_td_en.pdf
  - `database/sources/sanking/industrial-valve/sanking-true-union-ball-valve-datasheet.pdf` (24 trang) — https://sdt.com.vn/dzung/SANKING/Datasheet-Sanking_Valves.pdf
- Còn dở / bỏ qua và lý do: phạm vi lần này là tìm và tải tài liệu.
- Kiểm tra: mở 7 PDF bằng PyMuPDF, đếm 204 trang, render trang đầu và cuối của từng tệp, validator và database-foundation 10/10.
- Yêu cầu cho bên kia: không.

### 2026-11-27 · Codex (van công nghiệp, đợt 1 KLINGER)
- Đã làm: thêm hồ sơ `database/_incoming/industrial-valve/klinger-piston-research.json` với KVN-VIII, KVN-XC, KVMN-III và KVSN-VIII. Đối chiếu từng ô của 30 hàng mã đặt hàng với trang KLINGER Denmark, lưu 4 ảnh hãng ngoài Git và giữ giới hạn áp suất theo từng điều kiện nhiệt độ. Commit dữ liệu `17d93b4`.
- Còn dở / bỏ qua và lý do: KVN-XC cần xác nhận giới hạn do 500 °C trên trang cấu hình và 400 °C trên trang tổng quan khác phạm vi. Chưa bóc catalogue PDF, các cấu hình piston khác hoặc nhóm van khác. Dữ liệu ở `_incoming` vì danh mục chưa có thiết kế app.
- Kiểm tra: đối chiếu 30 hàng và 4 liên kết ảnh, 30 mã duy nhất, validator 1.074 bản ghi, database-foundation 10/10.
- Yêu cầu cho bên kia: Claude rà soát hồ sơ và xây thiết kế hiển thị danh mục Van công nghiệp trước khi đưa lên app.

### 2026-11-25 · Codex (bộ lọc Dây tết chèn trên điện thoại)
- Đã làm: giữ bộ lọc mở và giữ vị trí bàn phím khi đổi loại thiết bị. Đồng bộ riêng khối finder trong `Material-Finder.html` bằng trình dựng hiện hành. Commit mã nguồn và kiểm thử `4b847ba`.
- Còn dở / bỏ qua và lý do: `test-spiral-images.js` kiểm tra được ảnh nhúng nhưng phần mô phỏng cũ thiếu jsdom. Bài kiểm tra Chrome riêng của gioăng xoắn đã chạy đạt.
- Kiểm tra: các bài kiểm tra Dây tết chèn đạt, gồm thao tác chọn bơm trên màn hình điện thoại. Validator đạt 922 sản phẩm, database-foundation đạt 10/10.
- Yêu cầu cho bên kia: không.

### 2026-11-20 · Codex (nghiên cứu màng bơm INEM + Garlock)
- Đã làm: lưu và đọc đủ **8 PDF / 60 trang** cùng các trang hãng hiện hành; lập hồ sơ `_incoming` cho **5 họ INEM + 5 dòng Garlock**. Bóc nguyên văn 6 bảng INEM, 7 bảng Garlock nền và 37 bảng DIA 6-3; chuẩn hóa **188 dòng đặt hàng logic** và **111 dòng kích thước** cho 16 hãng bơm, có bộ lọc riêng PA/ONE-UP và GY/GYLON ONE-UP. Bổ sung mã tấm 7992/8798, bằng chứng ứng dụng, biểu mẫu lựa chọn, ảnh/nguồn trực tiếp, 5 xung đột nguồn và các ghi chú conversion kit.
- Còn dở / bỏ qua và lý do: chưa đăng ký hãng INEM, chưa đưa bản ghi sang `database/catalogs/`, app hoặc `Material-Finder.html` vì đây là lô nghiên cứu theo phân công. Các PDF gốc giữ trong `database/sources/` và bị Git bỏ qua; thư mục ảnh render tạm đã xóa.
- Kiểm tra: review độc lập đã phát hiện và Codex đã sửa lỗi ghép dòng ALMATEC/ARO/GRACO/Wilden, lệch cột UNITEC, trùng dữ liệu chuẩn, SKU 8798 và cách diễn đạt case study. Audit nguồn không thiếu `sourceId`; validator đạt **912 sản phẩm / 36 hãng**; `database-foundation` **10/10**; toàn bộ `tools/tests` **84/84**; `git diff --check` sạch.
- Yêu cầu cho bên kia: Claude — kiểm duyệt `database/_incoming/rubber-diaphragm/inem-garlock-research.json`, thêm brand `inem` khi promotion, rồi đưa bản ghi phù hợp vào catalog/app. Khi dùng dữ liệu, giữ nguyên `sourceConflicts`, bộ lọc PA/GY và không biến hãng bơm tương thích thành brand sản phẩm.

### 2026-11-20 · Codex (bóc tách đầy đủ catalogue VUHŽ)
- Đã làm: đối chiếu 7 PDF chính hãng / 36 trang và các trang sản phẩm VUHŽ; hoàn thiện 10 bản ghi `needs-review`. Bóc nguyên văn hai bảng theo cỡ MLM và VUN4, ghi rõ lý do cho tám dòng không có bảng, thêm tóm tắt dải, nguồn theo trang/revision, inventory ảnh và danh sách bỏ qua. Giữ riêng ba xung đột nguồn: MLM **20–160 / 20–180 mm**, Wire Feeders **1–2 / 2–6 / 1–6 strand**, Special Rolled Sections **250 / 350 kg**.
- Còn dở / bỏ qua và lý do: chưa đưa VUHŽ lên app/HTML theo phạm vi; không tự suy diễn các kích thước không có nhãn trên hình scan. PDF gốc giữ trong `database/sources/vuhz/` và không vào git theo `.gitignore`; ảnh render tạm đã xóa.
- Kiểm tra: review độc lập không có lỗi Critical; đã sửa toàn bộ 4 lỗi Important và một số Minor. `node tools/validators/validate-database.js` đạt **912 sản phẩm / 36 hãng**; `database-foundation` **10/10**; test VUHŽ **11/11**; toàn bộ `tools/tests` **84/84**.
- Yêu cầu cho bên kia: Claude — khi đưa VUHŽ lên app, dùng `catalogue_size_table` cho MLM/VUN4, hiển thị rõ các xung đột nguồn và không gộp năng lực đúc ly tâm chung thành giới hạn riêng của Reduction Rolls.

Mẫu một mục (mới nhất ở trên cùng):

```
### YYYY-MM-DD · <AI> (<tên việc ngắn>)
- Đã làm: …
- Còn dở / bỏ qua và lý do: …
- Kiểm tra: lệnh đã chạy và kết quả.
- Yêu cầu cho bên kia: … (ghi "không" nếu không có)
```

### 2026-11-19 · Codex (dữ liệu thiết bị ngành thép VUHŽ)
- Thêm hãng `vuhz` và **10 bản ghi** `needs-review` vào `steel/steel-equipment`: đo mức thép lỏng trong khuôn, truyền động stopper rod, máy cấp dây/lõi dây, trạm MAWIS, kiểm tra purging plug, điều tiết khí, băng con lăn, sàn nguội, thép hình cán đặc biệt và trục cán giảm/cỡ đúc ly tâm. Category chuyển `pending` → `partial`.
- Nguồn kỹ thuật dùng trang/brochure chính hãng `vuhz.cz`; KIDUCO chỉ làm nguồn cho bối cảnh đại diện VUHŽ tại Việt Nam, không làm nguồn thông số.
- Giữ song song hai xung đột nguồn để review sau: máy cấp dây **1–2 strand** trên web hiện hành so với **1–6 strand** trong brochure 11/2023; khối lượng phôi cán tối đa **250 kg** trên web hiện hành so với **350 kg** trong brochure 11/2023. Không tự chọn một giá trị thay cho nguồn.
- Review độc lập đã hiệu chỉnh ba điểm theo nguồn hãng: giữ lực liên tục/lực đỉnh theo từng kiểu VUN4 của stopper drive; giới hạn thông số 4–20 mA, Profibus DP/EtherNet/IP và IP65 vào riêng bộ SH-D; bổ sung argon và PLC Siemens cho hệ điều tiết khí. Test nguồn chỉ chấp nhận đúng `vuhz.cz` hoặc subdomain của hãng.
- Không sửa app, runtime hay `Material-Finder.html`. Sau review: validator **907 sản phẩm / 36 hãng**; `database-foundation` **10/10**; toàn bộ `tools/tests` **78/78**.

### 2026-11-19 · Codex (dữ liệu khớp nối trục Cardan)
- Thêm 4 hãng `uj-tech`, `maud`, `maina`, `green-gear` và **17 bản ghi** `needs-review` vào `industrial/cardan-shaft`: 9 dòng UJ Tech, 3 dòng MAUD, 4 họ MAINA và 1 dòng Green Gear Universal Spindles.
- Inventory nghiên cứu nằm ở `database/_incoming/cardan-shaft/cardan-research.json`; category chuyển `pending` → `partial`. Chỉ lưu cấp dòng/họ sản phẩm, không biến từng cỡ catalogue thành sản phẩm độc lập.
- UJ Tech được KIDUCO xác nhận phân phối tại Việt Nam và đã đối chiếu catalogue chính hãng tại `universaljoint.co.kr`; ứng dụng cấp công ty không được gán xuống từng dòng khi chưa có nguồn riêng. MAUD, MAINA và Green Gear có nguồn chính hãng. Đã loại khỏi phạm vi gear spindle, gear coupling, diaphragm coupling và GreenFlex GF chưa được trang hãng hiện tại xác nhận.
- Chưa sửa app, runtime hay `Material-Finder.html`. WiCHMANN để dành cho lô nghiên cứu riêng nếu cần mở rộng.
- Kiểm tra: validator **897 sản phẩm / 35 hãng**; `database-foundation` **10/10**; toàn bộ `tools/tests` **69/69**.

### 2026-11-19 · Codex (dữ liệu Evertz Hydrotechnik cho ngành thép)
- Thêm hãng `evertz-hydrotechnik` và **27 bản ghi** `needs-review` vào category `steel-hydraulics-metallurgy`: 17 công nghệ/hệ thống chính hãng cho tẩy gỉ cao áp và làm mát trục cán, cùng 10 part number Evertz được KIDUCO công bố.
- Inventory nghiên cứu nằm tại `database/_incoming/steel-hydraulics-metallurgy/evertz-hydrotechnik-research.json`; dữ liệu hãng và dữ liệu part number KIDUCO được tách thành hai lớp. Các giá trị của 10 part number chưa được xem là datasheet hãng và phải xác nhận với Evertz trước khi chọn hàng.
- Review độc lập đã sửa ba điểm độ trung thực nguồn: giữ song song giới hạn Coolectro®PRO/Phragmspray® khác nhau giữa web và brochure 2020; đổi sáu giá trị HE từ `spray angle` sang đúng `inclination angle`; đưa HE003255 về truyền động thủy lực dầu và bảy béc về làm mát dây chuyền cán theo đúng cách KIDUCO mô tả.
- Category metadata chuyển `pending` → `partial`; chưa sửa runtime, app hoặc `Material-Finder.html`. Không đưa các mảng mài/scarfing/khuôn/nam châm của Evertz Group, đài phun hoặc driving technology vào lô này.
- Kiểm tra bàn giao: validator đạt **799 sản phẩm / 29 hãng**; `database-foundation` **10/10**; toàn bộ `tools/tests` **60/60**.

### 2026-11-19 · Codex (dữ liệu thiết bị đốt oxy BEDA)
- Thêm hãng `beda` (`BEDA Oxygentechnik`) và **21 bản ghi** `needs-review` vào category `oxygen-burning-equipment`: đầu giữ ống thổi, cuộn ống, thiết bị chống cháy ngược/xỉ hồi, ống nối dài an toàn, van tại ống thổi, ống mềm oxy, bộ điều áp, van khóa đường cấp, adapter và packed lances.
- Mỗi bản ghi có trang sản phẩm chính hãng `beda.com`; inventory nghiên cứu nằm tại `database/_incoming/oxygen-burning-equipment/beda-research.json`. Chỉ chép thông số hãng công bố; Adapter giữ dữ liệu tối thiểu vì nguồn web chưa có đủ bảng kỹ thuật.
- Category metadata chuyển `pending` → `partial`; chưa sửa runtime, app hoặc `Material-Finder.html`. Các nhóm phun oxy, phun bột carbon, bảo vệ đầu đốt EAF, khuấy argon và robot giữ ống thổi chưa thuộc lô này.
- Review độc lập đã đối chiếu đủ 21 trang hãng; bổ sung điều kiện theo từng biến thể cho SSD, RL, LF, DMX và bảng kỹ thuật đầy đủ của VKU-DE/VKF-DE. Kiểm tra bàn giao: validator đạt 772 sản phẩm / 28 hãng; `database-foundation` 10/10; test BEDA 6/6; toàn bộ `tools/tests` 55/55.

### 2026-11-18 · Codex (dữ liệu khóa trục côn KTR CLAMPEX)
- Đã tổng hợp **14 bản ghi** cho category `locking-assembly`: 12 bộ khóa lắp trong KTR 100/105/130/131/150/200/201/203/206/225/250/400 và 2 đĩa co ngoài KTR 603/620. Inventory nguồn nằm tại `database/_incoming/locking-assembly/research.json`; catalog chuẩn nằm tại `database/catalogs/industrial/locking-assembly/products.json`.
- Mỗi bản ghi ở mức dòng/model, dùng brand `ktr`, trạng thái `needs-review`, có URL trang sản phẩm và catalogue chính thức của KTR. KTR 700 không đưa vào vì là khớp nối trục cứng shaft-to-shaft, thuộc phạm vi `shaft-coupling`.
- Metadata category đặt `migrationStatus: "partial"`; không thêm `legacy`, không sửa `app/`, file runtime hay `Material-Finder.html`. Khi làm giao diện lần sau cần chọn chi tiết SKU/kích thước từ catalogue hoặc configurator KTR.
- Kiểm tra bàn giao: toàn bộ `tools/tests` đạt 46/46; validator đạt với 698 sản phẩm; hai commit dữ liệu Codex (`c07cbc4`, `1c0eec0`) không chứa file app/runtime và `git show --check` sạch.

### 2026-11-18 · Codex (dữ liệu phớt làm kín)
- Đã tổng hợp **46 bản ghi** cho category `seal`: 25 phớt dầu, 13 phớt cơ khí, 5 phớt thủy lực và 3 phớt khí nén. Inventory nguồn nằm tại `database/_incoming/seal/research.json`; catalog chuẩn nằm tại `database/catalogs/sealing/seal/products.json`.
- Nguồn đối chiếu là các trang/tài liệu chính thức của Garlock và KIDUCO. 45 bản ghi để `needs-review`; GARTHANE™ Style 9220 để `deprecated` theo thông báo ngừng sản xuất ngày 2025-03-07.
- Metadata category đặt `migrationStatus: "partial"`, vì vậy dữ liệu chưa tham gia build runtime. Không sửa `app/`, file `*-data.js` hay `Material-Finder.html`.
- Kiểm tra bàn giao: `node --test tools/tests/*.test.js` đạt 44/44; `node tools/validators/validate-database.js` đạt với 684 sản phẩm; `git diff --check` sạch.
