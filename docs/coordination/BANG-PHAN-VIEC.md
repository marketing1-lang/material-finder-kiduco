# Bảng phân việc giữa các AI

File này là nơi duy nhất để các AI (Claude, ChatGPT/Codex, …) biết ai đang làm gì.
Luật dùng bảng nằm trong `AGENTS.md`, mục "Phối hợp giữa các AI".

Chủ dự án là người quyết định cuối cùng. AI không tự giao việc cho AI khác.

## Việc đang làm / đang chờ

Trạng thái: `chờ` · `đang làm` · `xong` · `tạm dừng`

| Việc | Ai làm | Trạng thái | File / thư mục sẽ sửa | Ghi chú |
|---|---|---|---|---|
| Cardan: bảng UJ Tech UC + bảng mô-men catalogue MAINA 250G (Series A, B, C, S/HISHAFT, D-G, F-J) | Claude | xong | `database/_incoming/cardan-shaft/cardan-research.json` (promotedRecordCount, ghi chú bổ sung), `database/catalogs/industrial/cardan-shaft/products.json` (thêm bảng UC, bảng Series S vào HISHAFT, **thêm 5 bản ghi MAINA theo series catalogue**), `tools/tests/cardan-shaft-data.test.js`, `tools/tests/database-foundation.test.js` (số sản phẩm), `tools/build-cardan-shaft-data.js`, `app/cardan-shaft-*.js`, `tools/test-cardan-shaft-*.js`, `Material-Finder.html` | Chủ dự án: "Đọc tiếp" |
| Bổ sung bảng thông số theo cỡ cho Cardan (UJ Tech, MAINA, MAUD) và đưa dòng "Khớp nối Cardan" lên app | Claude | xong | `database/catalogs/industrial/cardan-shaft/products.json` (thêm khóa thông số/cấu hình theo cỡ + ảnh, giữ định dạng), `tools/tests/cardan-*.test.js` (thêm kiểm tra), `tools/build-cardan-shaft-data.js` (mới), `app/cardan-shaft-data.js` (sinh), `app/cardan-shaft-finder.js` (mới), `app/assets/cardan-shaft/`, `app/app.js`, `app/index.template`, `tools/build/build-standalone-html.js` (1 dòng `INLINE_IMAGE_FILES`), `tools/test-cardan-shaft-*.js` (mới), `tools/test-compare-*.js`, `Material-Finder.html` | Chủ dự án: "bổ sung dữ liệu trục cardan"; dữ liệu gốc do Codex làm |
| Bóc tách đầy đủ thông số catalogue VUHŽ | Codex | đang làm | `docs/superpowers/plans/2026-11-19-vuhz-catalogue-extraction.md`, `database/sources/vuhz/`, `database/_incoming/steel-equipment/vuhz-research.json`, `database/catalogs/steel/steel-equipment/products.json`, `tools/tests/vuhz-steel-equipment-data.test.js`, `docs/coordination/BANG-PHAN-VIEC.md` | Giữ 10 dòng/hệ thống hiện có; nhập toàn bộ thông số công khai theo đúng model con và số trang; chỉ database, chưa sửa app/HTML |
| Bổ sung thông số Evertz từ brochure chính hãng 2020 (lưu lượng van, cấu hình hệ thống, dự án tham chiếu) | Claude | xong | `database/catalogs/steel/steel-hydraulics-metallurgy/products.json` (thêm khóa thông số + nguồn brochure, giữ định dạng), `tools/tests/evertz-hydrotechnik-data.test.js` (thêm kiểm tra, không sửa kiểm tra cũ), `tools/build-steel-hydraulics-data.js`, `app/steel-hydraulics-*.js`, `tools/test-steel-hydraulics-*.js`, `Material-Finder.html` | Chủ dự án: "thông số kĩ thuật hơi ít"; dữ liệu gốc do Codex làm |
| Bổ sung ảnh cho dòng Evertz (thủy lực & bôi trơn luyện kim) | Claude | xong | `app/assets/steel-hydraulics/` (mới), `database/catalogs/steel/steel-hydraulics-metallurgy/products.json` (chỉ thêm `images`), `app/steel-hydraulics-data.js` (sinh lại), `tools/build/build-standalone-html.js` (1 dòng `INLINE_IMAGE_FILES`), `tools/test-steel-hydraulics-*.js`, `Material-Finder.html` | Chủ dự án yêu cầu "Bổ sung ảnh" |
| Đưa dòng "Thiết bị thủy lực & Bôi trơn luyện kim" (Evertz, 27 mã) lên app | Claude | xong | `tools/build-steel-hydraulics-data.js` (mới), `app/steel-hydraulics-data.js` (sinh từ database), `app/steel-hydraulics-finder.js` (mới), `app/app.js` (khởi tạo/kích hoạt dòng), `app/index.template`, `app/styles.css` (nếu cần), `Material-Finder.html`, `tools/test-steel-hydraulics-*.js` (mới), `tools/test-compare-pdf-ui.js`, `tools/test-compare-uniform-ui.js` | Chủ dự án: "tiếp tục bổ sung dữ liệu của evertz"; dữ liệu do Codex bàn giao, không sửa database |
| Cân lại cột bảng kích thước/cấu hình trong hộp chi tiết (cáp xích, thiết bị oxy) | Claude | xong | `app/styles.css` (luật riêng cho `.cable-config-table`, `.oxygen-config-table`, `.wide-table-wrap`), `app/cable-drag-chain-finder.js`, `app/oxygen-burning-finder.js`, `Material-Finder.html` | Chủ dự án báo "phân bố kích cỡ chưa hợp lý" |
| Bổ sung dữ liệu thiết bị ngành thép VUHŽ | Codex | xong | `docs/superpowers/specs/2026-11-19-vuhz-steel-equipment-data-design.md`, `docs/superpowers/plans/2026-11-19-vuhz-steel-equipment-data.md`, `database/_system/brands.json`, `database/_incoming/steel-equipment/`, `database/catalogs/steel/steel-equipment/`, `tools/tests/vuhz-steel-equipment-data.test.js`, `tools/tests/database-foundation.test.js` | 10 dòng/hệ thống `needs-review`; chỉ database, chưa đưa lên app; commit dữ liệu `c281391` |
| Bổ sung ảnh cho dòng cáp xích công nghiệp | Claude | xong | `app/assets/cable-drag-chain/` (mới), `database/catalogs/industrial/cable-drag-chain/products.json` (chỉ thêm `images`), `app/cable-drag-chain-data.js` (sinh lại), `tools/build/build-standalone-html.js` (1 dòng `INLINE_IMAGE_FILES`), `tools/test-cable-drag-chain-*.js`, `tools/tests/cable-drag-chain-data.test.js`, `Material-Finder.html` | Chủ dự án yêu cầu "Bổ sung ảnh" |
| Bổ sung dữ liệu khớp nối trục Cardan | Codex | xong | `docs/superpowers/specs/2026-11-19-cardan-shaft-data-design.md`, `docs/superpowers/plans/2026-11-19-cardan-shaft-data.md`, `database/_system/brands.json`, `database/_incoming/cardan-shaft/`, `database/catalogs/industrial/cardan-shaft/`, `tools/tests/cardan-shaft-data.test.js`, `tools/tests/database-foundation.test.js` | 17 dòng sản phẩm, 4 hãng; chỉ database, chưa đưa lên app; commit dữ liệu `fbd1eeb` |
| Đưa dòng "Cáp xích công nghiệp" (CKS + Kasin) lên app | Claude | xong | `tools/build-cable-drag-chain-data.js` (mới), `app/cable-drag-chain-data.js` (sinh từ database), `app/cable-drag-chain-finder.js` (mới), `app/app.js` (khởi tạo/kích hoạt dòng), `app/index.template`, `Material-Finder.html`, `tools/test-cable-drag-chain-*.js` (mới), `tools/test-compare-pdf-ui.js`, `tools/test-compare-uniform-ui.js` | Chủ dự án yêu cầu "Đưa lên app"; chưa có ảnh |
| Bổ sung dữ liệu cáp xích công nghiệp (CKS + Kasin) | Claude | xong | `database/_system/brands.json` (thêm `cks`, `kasin` — chủ dự án duyệt 2026-11-19), `database/_incoming/cable-drag-chain/` (mới), `database/catalogs/industrial/cable-drag-chain/` (products.json, category.json), `tools/tests/cable-drag-chain-data.test.js` (mới), `tools/tests/database-foundation.test.js` (số sản phẩm/hãng) | Chỉ database; chưa đưa lên app |
| Đưa dòng "Thiết bị đốt oxy & An toàn oxy (BEDA)" lên app | Claude | xong | `tools/build-oxygen-burning-data.js` (mới), `app/oxygen-burning-data.js` (sinh từ database), `app/oxygen-burning-finder.js` (mới), `app/assets/oxygen-burning/` (ảnh), `database/catalogs/steel/oxygen-burning-equipment/products.json` (chỉ thêm `images`), `app/app.js` (khởi tạo/kích hoạt dòng), `app/index.template`, `Material-Finder.html`, `tools/build/build-standalone-html.js` (1 dòng `INLINE_IMAGE_FILES`), `tools/test-oxygen-burning-*.js` (mới), `tools/test-compare-pdf-ui.js`, `tools/test-compare-uniform-ui.js` | Chủ dự án yêu cầu "đưa lên app" |
| Sửa 2 lỗi nhỏ dữ liệu BEDA (ứng dụng SSD, cấu hình ống LM) | Claude | xong | `database/catalogs/steel/oxygen-burning-equipment/products.json` (2 bản ghi SSD, LM), `tools/tests/beda-oxygen-burning-data.test.js` | Chủ dự án yêu cầu sau khi Claude kiểm tra dữ liệu BEDA của Codex |
| Bổ sung dữ liệu Evertz Hydrotechnik cho ngành thép | Codex | xong | `docs/superpowers/specs/2026-11-19-evertz-hydrotechnik-data-design.md`, `docs/superpowers/plans/2026-11-19-evertz-hydrotechnik-data.md`, `database/_system/brands.json`, `database/_incoming/steel-hydraulics-metallurgy/`, `database/catalogs/steel/steel-hydraulics-metallurgy/`, `tools/tests/evertz-hydrotechnik-data.test.js`, `tools/tests/database-foundation.test.js` | 27 bản ghi `needs-review`: 17 dòng/hệ thống chính hãng + 10 part number KIDUCO; chỉ database, chưa đưa lên app; commit dữ liệu `1525a05`, hiệu chỉnh review `1235941` |
| Bổ sung dữ liệu thiết bị đốt oxy BEDA cho ngành thép | Codex | xong | `docs/superpowers/specs/2026-11-19-beda-oxygen-burning-data-design.md`, `docs/superpowers/plans/2026-11-19-beda-oxygen-burning-data.md`, `database/_system/brands.json`, `database/_incoming/oxygen-burning-equipment/`, `database/catalogs/steel/oxygen-burning-equipment/`, `tools/tests/beda-oxygen-burning-data.test.js`, `tools/tests/database-foundation.test.js` | 21 sản phẩm/dòng oxygen burning lance equipment có nguồn chính hãng BEDA; chỉ database, chưa đưa lên app; commit `3b27b0f` |
| Xuất PDF theo mẫu văn bản KIDUCO (tài liệu kỹ thuật + bảng so sánh), mọi dòng | Claude | xong | `app/compare-pdf.js`, `app/assets/brand/` (mới), `tools/test-compare-pdf-ui.js`, `tools/build/build-standalone-html.js` (1 dòng `INLINE_IMAGE_FILES`), `Material-Finder.html` | Chủ dự án duyệt mẫu (12 vòng chỉnh); không sửa `app.js`/`index.template`/`styles.css` |
| Đưa dòng khóa trục côn lên app và `Material-Finder.html` | Codex | tạm dừng | `docs/superpowers/specs/2026-11-18-locking-assembly-app-design.md`, `docs/superpowers/plans/2026-11-18-locking-assembly-app.md`, `tools/build-locking-assembly-data.js` (mới), `app/locking-assembly-data.js` (sinh từ database), `app/locking-assembly-finder.js` (mới), `app/app.js`, `app/index.template`, `app/styles.css`, `tools/build/build-standalone-html.js`, `tools/test-locking-assembly-*.js`, `tools/test-compare-uniform-ui.js`, `Material-Finder.html` | Chủ dự án dừng phần Codex vì Claude đã hoàn thiện; bốn file sửa dở của Codex giữ ngoài commit mới |
| Bổ sung dữ liệu khóa trục côn KTR CLAMPEX | Codex | xong | `docs/superpowers/specs/2026-11-18-locking-assembly-data-design.md`, `docs/superpowers/plans/2026-11-18-locking-assembly-data.md`, `database/_incoming/locking-assembly/`, `database/catalogs/industrial/locking-assembly/`, `tools/tests/locking-assembly-data.test.js`, `tools/tests/database-foundation.test.js` | 14 dòng/model có nguồn KTR; metadata `partial`; chưa đưa lên giao diện/runtime |
| Bổ sung 4 hãng khóa trục côn KIDUCO đang bán (MAV, REACH, ETP, Ringfeder) | Claude | xong | `database/_system/brands.json` (thêm `mav`, `reach`, `etp`, `ringfeder` — chủ dự án duyệt 2026-11-18), `database/_incoming/locking-assembly/kiduco-brands-research.json` (mới), `database/catalogs/industrial/locking-assembly/products.json` (chỉ thêm bản ghi mới, không sửa 14 bản ghi KTR), `tools/tests/database-foundation.test.js` (số sản phẩm/hãng), `tools/tests/locking-assembly-*.test.js` | Chỉ database; 53 bản ghi (MAV 27, RINGFEDER 15, REACH 5, ETP 6) |
| Bổ sung dữ liệu phớt dầu, phớt cơ khí, phớt thủy lực và khí nén | Codex | xong | `docs/superpowers/specs/2026-11-18-seal-data-design.md`, `docs/superpowers/plans/2026-11-18-seal-data.md`, `database/_incoming/seal/`, `database/catalogs/sealing/seal/`, `tools/tests/seal-data.test.js`, `tools/tests/database-foundation.test.js` | 46 bản ghi có nguồn; metadata category `partial`; chưa đưa lên giao diện/runtime |
| Đưa dòng "Phớt làm kín" (seal) lên app | Claude | xong | `tools/build-seal-data.js` (mới), `app/seal-data.js` (sinh từ database), `app/seal-finder.js` (mới), `app/assets/seal/` (ảnh), `database/catalogs/sealing/seal/products.json` (chỉ thêm ảnh), `app/app.js`, `app/index.template`, `Material-Finder.html`, `app/styles.css`, `tools/test-seal-*.js` (mới), `tools/test-compare-uniform-ui.js` | Dữ liệu do Codex bàn giao (d7b5e28) |
| Tăng kích thước ảnh minh họa phớt trục quay CinchSeal cho cân đối với khung thẻ | Codex | xong | `app/styles.css`, `tools/test-cinchseal-image-ui.js`, `Material-Finder.html` | Giảm đệm riêng của ảnh từ 18 px xuống 8 px; không sửa dữ liệu sản phẩm |
| Chuyển dữ liệu dây tết chèn sang `database/` | ChatGPT | xong | `database/catalogs/sealing/gland-packing/`, `tools/tests/database-foundation.test.js` | 17 sản phẩm; đã đưa hết về `needs-review` theo quyết định chủ dự án (Claude, Task 1) |
| Chặn ổ trục (bearing isolator) trong `app/` | ChatGPT → **Claude** | xong (Claude, 2026-11-18) | `app/bearing-isolator-*.js` | Chủ dự án giao toàn bộ việc chuyển dữ liệu cho Claude (2026-11-17). ChatGPT không sửa `database/`, `tools/`, `app/*-data.*` cho tới khi có phân công mới. **2026-11-17: chủ dự án quyết định việc này vẫn do ChatGPT làm tiếp** — xem mục nhật ký "Chặn ổ trục: việc cần làm khi tiếp tục" **2026-11-18: chủ dự án yêu cầu Claude đưa dòng này vào app ("đưa vào đi"); Claude nhận lại việc, sửa `app/bearing-isolator-finder.js`, `app/app.js` (phần khởi tạo/kích hoạt), CSS, test.** |
| Dựng git, bảng phân việc, luật phối hợp | Claude | xong | `.gitignore`, `AGENTS.md`, `docs/coordination/`, `tools/tests/workspace-layout.test.js` | |
| Kế hoạch giai đoạn 1 — chuyển dữ liệu | Claude | xong, đã duyệt | `docs/superpowers/plans/2026-11-17-giai-doan-1-chuyen-du-lieu.md` | |
| Giai đoạn 1 — chuyển dữ liệu (thực hiện) | Claude | xong | `database/`, `tools/`, `app/*-data.*`, `app/app.js` (khối INVENTORY_DB) | Đã review, đã gộp vào `main` (2026-11-17) |
| Ảnh thực tế cho dây tết chèn (link ảnh từ web hãng) | Claude | xong | `database/catalogs/sealing/gland-packing/products.json`, `tools/build-gland-packing-data.js`, `app/gland-packing-*.js`, `Material-Finder.html`, `tools/test-gland-packing*.js` | |
| Xuất PDF bảng so sánh (mọi dòng) | Claude | xong | `app/compare-pdf.js` (mới), `app/index.template`, `Material-Finder.html`, `app/styles.css`, `tools/test-compare-pdf-ui.js` (mới) | |
| Thống nhất khuôn bảng so sánh các dòng | Claude | xong | `app/compare-table.js` (mới), `app/product-compare.js`, `app/nozzle-ui.js`, `app/ktr-spider-ui-extended.js`, `app/spiral-wound-finder.js`, `app/gland-packing-finder.js`, `app/app.js` (openComparison), `app/index.template`, `Material-Finder.html`, `tools/test-compare-uniform-ui.js` (mới) | |
| So sánh cho phớt trục quay, động cơ hộp số, khớp nối trục | Claude | xong | `app/cinchseal-data.js` (chỉ phần code finder sau dòng dữ liệu), `app/nara-samyang-finder.js`, `app/shaft-coupling-finder.js`, `Material-Finder.html`, `tools/test-compare-uniform-ui.js` | Không đụng chặn ổ trục (việc ChatGPT đang tạm dừng) |
| Mục "Thông tin bổ sung" trong bảng so sánh | Claude | xong | `app/compare-table.js`, `app/app.js` (openComparison), `app/gland-packing-finder.js`, `app/spiral-wound-finder.js`, `app/cinchseal-data.js` (phần code), `app/nara-samyang-finder.js`, `app/shaft-coupling-finder.js`, `app/styles.css`, `Material-Finder.html`, `tools/test-compare-uniform-ui.js` | |
| Bổ sung dữ liệu phớt cách li ổ trục (PUR-GARD, MICRO-TEC II, dải cỡ trục) | Claude | xong | `database/catalogs/sealing/bearing-isolator/`, `app/bearing-isolator-data.js` (sinh từ database), `database/reports/migration/runtime-baseline.json`, `tools/tests/database-foundation.test.js`, `Material-Finder.html` | Chỉ dữ liệu; không sửa `app/bearing-isolator-finder.js` (việc ChatGPT) |

## Nhật ký bàn giao

Mới nhất ở trên. Mỗi mục: ngày giờ · ai · đã làm gì · việc còn dở · điều bên sau cần biết.

### 2026-11-19 · Claude (Cardan: UC + catalogue MAINA)
- UJ Tech UC: đọc bảng từ ảnh trang PDF 12–13 (đối chiếu chữ trích PDF): **28 biến thể** (14 cỡ d × 2 đường kính D), ô gộp theo cỡ ghi cho cả hai biến thể; giờ cả 9 dòng UJ Tech có bảng theo cỡ.
- MAINA catalogue 250G (bản scan): **thêm 5 bản ghi theo series catalogue** — Series A (7 cỡ), B (11), C (11), D-G (14), F-J (14) — với Mk / MDSch / MDW (kNm), đường kính quay A (cả mặt bích chuẩn và mặt bích lớn G/J), góc β, danh sách kiểu trục. **Series S gắn vào bản ghi HISHAFT** (trang catalogue mang logo HISHAFT). 4 nhóm web (Standard/Tunnel/Heavy Duty) giữ nguyên, không gán series vì nguồn không nêu. **Bỏ Series E-H**: bản scan lệch cột (hàng Mk 11 giá trị cho 10 cỡ).
- **Đổi hợp đồng dữ liệu của Codex** (có ghi chú trong test): Cardan 17 → **22 bản ghi**, `promotedRecordCount` 22, danh sách model MAINA thêm 5 series; `database-foundation` 907 → 912. Không đổi giá trị cũ.
- App: hiểu loại mô-men MAINA (Mk dùng để lọc, MDW, MDSch hiển thị riêng); dòng Cardan có 22 mục.
- Kiểm tra: validator 912; `cardan-shaft-data` + `database-foundation` 16/16; `test-cardan-shaft-build/ui`, `test-compare-pdf-ui`, `test-compare-uniform-ui`, `test-detail-images-ui` (1804) đạt. Vẫn đỏ ngoài phạm vi: `vuhz-steel-equipment-data` (Codex đang làm), `workspace-layout` (thư mục `tmp/` ở gốc).

### 2026-11-19 · Claude (Cardan: bảng theo cỡ UJ Tech + đưa lên app)
- Dữ liệu: trích bảng thông số theo cỡ từ catalogue UJ Tech 2015 (theo tọa độ chữ, đối chiếu bằng ảnh trang UK) cho **8/9 dòng UJ Tech, 81 cỡ**: UL 11, UT 11, UK 9, UH 11, UE 7, UD 11, UP 11, UB 10 (`catalogue_size_table` giữ nguyên chuỗi số/ký hiệu catalogue) + tóm tắt dải Tcs/Tdw (Nm), β, đường kính mặt bích/D, lỗ d, tốc độ. Bỏ các hàng có ô gộp/hai giá trị một ô (ổ bi UK/UE, P/K/t của UD, J của UP; UB chỉ lấy TD1/TD2/β/La/Ldp); UL75(6h)/(4h) dùng chung ô gộp — ghi chú. **UC chưa trích** (mỗi cỡ hai biến thể, bảng sang trang không tiêu đề). MAINA catalogue là ảnh scan, chưa trích.
- File database: chỉ ghi lại các bản ghi có thay đổi (UJ Tech, MAUD, Green Gear); MAINA giữ nguyên từng byte. Thêm 1 test vào `cardan-shaft-data.test.js` (không sửa test cũ).
- Ảnh (13): 9 bản vẽ kỹ thuật cắt từ catalogue UJ Tech, 3 ảnh MAUD (alt khớp tên dòng), 1 ảnh Green Gear (allunga cardanica). MAINA để trống vì web chỉ có ảnh chung cả họ.
- App: dòng `cardan_shaft` hoạt động, 17 dòng; lọc kiểu khớp, mô-men cần truyền (so với giá trị lớn nhất hãng công bố, ghi rõ loại Tcs/TD1/danh định, không quy đổi), góc lệch; hộp chi tiết có bảng theo cỡ.
- Kiểm tra: validator 907; `test-cardan-shaft-build/ui`, `test-compare-pdf-ui` (15 dòng), `test-compare-uniform-ui`, `test-detail-images-ui` (1794) đạt; `tools/tests` đạt trừ `vuhz-steel-equipment-data` (Codex đang làm, file chưa commit) và `workspace-layout` (thư mục `tmp/` ở gốc — không phải Claude tạo, chưa xóa).

### 2026-11-19 · Claude (bổ sung thông số Evertz từ brochure 2020)
- Nguồn: brochure "Metallurgical industry" 2020 của Evertz (đã có trong nguồn của Codex). 15/17 bản ghi chính hãng giờ trích brochure kèm **số trang in**; chỉ thêm khóa mới, không đổi giá trị Codex đã ghi (kể cả chỗ trang hiện hành khác brochure). File ghi lại đúng định dạng của Codex (mảng ngắn trên một dòng).
- Bổ sung chính: lưu lượng van phun (Coolectro 100 l/min dầu cán, Coolectro PRO 130, Phragmspray 100, Pistonspray 100 — trang 37, brochure không ghi áp suất kèm lưu lượng; bản PRO của Phragmspray/Pistonspray không có số); HP²duraseal (cartridge, đặc tính mở 0–20/21–99/100 %, an toàn 3 lớp); HP²compact (2 điểm mặt bích, không ống nối, >300 %, 1,20 m so với 3,60 m); Min-Flow (hoàn vốn ≤12 tháng); ESD; System 01 (thêm van khóa và cụm bình tích áp); EHSd/EPSd/EPSr (vị trí pilot, kết nối i-Con IP68 / bó ống MK7-MK31, giao thức tủ, tùy chọn giàn phun, số hàng, tỷ lệ van:béc); i-Jet (bước ≥25 mm).
- **Dự án tham chiếu** (`reference_installations`) cho 7 bản ghi: Saarstahl, Salzgitter, Rotek, TATA Steel, ThyssenKrupp Gerlach (áp suất thiết kế/làm việc), và các giàn phun ở Thái Lan, Trung Quốc, Croatia, **Việt Nam** (EPSr + Pistonspray, cán nguội thép đảo chiều). Ghi chú rõ đây là ví dụ áp dụng, không phải giới hạn sản phẩm.
- Một chỗ cần Evertz xác nhận (đã ghi `notes`): gán 2 dòng mô tả cho EPSd và 2 dòng cho EPSr theo thứ tự trình bày ở trang 35.
- App: bảng "Dự án tham chiếu của hãng" trong hộp chi tiết và so sánh; nhãn và giá trị dịch tiếng Việt. Chưa cập nhật `database/_incoming` inventory của Codex.
- Kiểm tra: validator 907; `tools/tests` 79/79 (thêm 1 test vào `evertz-hydrotechnik-data.test.js`, không sửa test cũ); `test-steel-hydraulics-build/ui`, `test-compare-pdf-ui`, `test-compare-uniform-ui`, `test-oxygen-burning-ui`, `test-cable-drag-chain-ui` đạt.

### 2026-11-19 · Claude (ảnh dòng Evertz)
- 12/27 mã có ảnh chính hãng (webp, `app/assets/steel-hydraulics/`, ~190 KB, nhúng qua `INLINE_IMAGE_FILES`): HP²compact, EHT Min-Flow, ESD, System 01/02 (sơ đồ hệ thống của hãng), Coolectro, Coolectro PRO, Phragmspray (+PRO dùng chung ảnh), Pistonspray (+PRO dùng chung ảnh), i-Jet. Ảnh ghép theo đoạn văn đứng cạnh ảnh trên trang Evertz (ảnh không có alt).
- Cố ý để trống: HP²duraseal (hãng chỉ có khung hình cắt dùng cho hiệu ứng), HP²scaledown (giải pháp, không có ảnh sản phẩm), EHSd/EPSd/EPSr (chỉ có một ảnh chung, không phân biệt được), 10 mã phụ tùng (trang tồn kho KIDUCO không có ảnh).
- Database: chỉ chèn khối `images` vào 12 bản ghi, giữ nguyên định dạng của Codex. Giao diện: dịch thêm các giá trị chữ của hãng sang tiếng Việt.
- Kiểm tra: `test-steel-hydraulics-build/ui` (12 thẻ có ảnh), `test-compare-pdf-ui`, `test-detail-images-ui` (1760 sản phẩm, không tràn khung), `tools/tests` 78/78 đạt.

### 2026-11-19 · Claude (đưa dòng Evertz lên app)
- Đối chiếu nhanh dữ liệu Codex với trang hãng (pilot 8 W, pitch > 25 mm, 10 Hz, DN12/DN16 của Coolectro®PRO; tuổi thọ 5x của HP²duraseal): khớp. Không sửa database.
- Dòng `steel_hydraulics_metallurgy` hoạt động với **27 mã Evertz** (17 dòng/hệ thống chính hãng + 10 mã phụ tùng KIDUCO công bố). Builder `tools/build-steel-hydraulics-data.js` → `app/steel-hydraulics-data.js`; giao diện `app/steel-hydraulics-finder.js`.
- Bộ lọc: ứng dụng (tẩy gỉ / làm mát trục cán / làm mát dây chuyền cán / truyền động thủy lực), mức dữ liệu (chính hãng / mã phụ tùng), chủng loại, cỡ van DN, cách điều khiển van. Hộp chi tiết giữ giới hạn pitch/tần số **theo từng nguồn** (trang hiện hành và brochure 2020) thành bảng riêng, không gộp; mã phụ tùng hiện ghi chú cần Evertz xác nhận.
- 2 mã (HE010554, HV000025) không có `equipment_family` trong database nên không hiện khi lọc theo ứng dụng — đúng như nguồn, không suy đoán. Chưa có ảnh.
- Kiểm tra: `test-steel-hydraulics-build/ui`, `test-compare-pdf-ui` (14 dòng), `test-compare-uniform-ui`, `test-detail-images-ui` (1760 sản phẩm) đạt; `tools/tests` 78/78; validator 907 sản phẩm.

### 2026-11-19 · Codex (dữ liệu thiết bị ngành thép VUHŽ)
- Thêm hãng `vuhz` và **10 bản ghi** `needs-review` vào `steel/steel-equipment`: đo mức thép lỏng trong khuôn, truyền động stopper rod, máy cấp dây/lõi dây, trạm MAWIS, kiểm tra purging plug, điều tiết khí, băng con lăn, sàn nguội, thép hình cán đặc biệt và trục cán giảm/cỡ đúc ly tâm. Category chuyển `pending` → `partial`.
- Nguồn kỹ thuật dùng trang/brochure chính hãng `vuhz.cz`; KIDUCO chỉ làm nguồn cho bối cảnh đại diện VUHŽ tại Việt Nam, không làm nguồn thông số.
- Giữ song song hai xung đột nguồn để review sau: máy cấp dây **1–2 strand** trên web hiện hành so với **1–6 strand** trong brochure 11/2023; khối lượng phôi cán tối đa **250 kg** trên web hiện hành so với **350 kg** trong brochure 11/2023. Không tự chọn một giá trị thay cho nguồn.
- Review độc lập đã hiệu chỉnh ba điểm theo nguồn hãng: giữ lực liên tục/lực đỉnh theo từng kiểu VUN4 của stopper drive; giới hạn thông số 4–20 mA, Profibus DP/EtherNet/IP và IP65 vào riêng bộ SH-D; bổ sung argon và PLC Siemens cho hệ điều tiết khí. Test nguồn chỉ chấp nhận đúng `vuhz.cz` hoặc subdomain của hãng.
- Không sửa app, runtime hay `Material-Finder.html`. Sau review: validator **907 sản phẩm / 36 hãng**; `database-foundation` **10/10**; toàn bộ `tools/tests` **78/78**.

### 2026-11-19 · Claude (cân cột bảng kích thước trong hộp chi tiết)
- Luật chung `.ps-body th { width: 36% }` (dành cho bảng 2 cột tên–giá trị) làm bảng nhiều cột bị lệch: cột đầu phình, cột số bị ép xuống dòng. Thêm luật riêng cho `.cable-config-table` và `.oxygen-config-table`: tiêu đề co theo nội dung, ô số không xuống dòng, bảng bọc trong `.wide-table-wrap` để cuộn ngang khi màn hình hẹp. Không đổi luật chung.
- Kiểm tra: `test-cable-drag-chain-ui`, `test-oxygen-burning-ui`, `test-compare-pdf-ui` đạt. `tools/tests` có 8 test VUHŽ đang đỏ do Codex vừa khóa contract (`8784d91`) trước khi nhập dữ liệu — không liên quan việc này.

### 2026-11-19 · Claude (ảnh dòng cáp xích công nghiệp)
- 79/81 mã có ảnh (webp ≤600 px, `app/assets/cable-drag-chain/`, ~1,2 MB, nhúng vào HTML qua `INLINE_IMAGE_FILES`): 76 CKS lấy từ trang biến thể cks.com.tr; Kasin X678, xích cào, xích Caterpillar lấy từ trang sản phẩm KIDUCO (chọn ảnh không có băng rôn quảng cáo).
- Cố ý để trống: Kasin X348 (trang KIDUCO và hãng chỉ có ảnh chốt nối) và xích gầu tải dòng NE (không có ảnh chắc chắn đúng dòng NE). Database chỉ thêm trường `images`.
- Builder: chỉ commit 1 dòng `INLINE_IMAGE_FILES`; phần sửa dở của Codex trong file vẫn để ngoài commit.
- Kiểm tra: validator đạt; `tools/tests` 70/70; `test-cable-drag-chain-build/ui`, `test-compare-pdf-ui`, `test-compare-uniform-ui`, `test-detail-images-ui` (1706 sản phẩm, không tràn khung) đạt.

### 2026-11-19 · Codex (dữ liệu khớp nối trục Cardan)
- Thêm 4 hãng `uj-tech`, `maud`, `maina`, `green-gear` và **17 bản ghi** `needs-review` vào `industrial/cardan-shaft`: 9 dòng UJ Tech, 3 dòng MAUD, 4 họ MAINA và 1 dòng Green Gear Universal Spindles.
- Inventory nghiên cứu nằm ở `database/_incoming/cardan-shaft/cardan-research.json`; category chuyển `pending` → `partial`. Chỉ lưu cấp dòng/họ sản phẩm, không biến từng cỡ catalogue thành sản phẩm độc lập.
- UJ Tech được KIDUCO xác nhận phân phối tại Việt Nam và đã đối chiếu catalogue chính hãng tại `universaljoint.co.kr`; ứng dụng cấp công ty không được gán xuống từng dòng khi chưa có nguồn riêng. MAUD, MAINA và Green Gear có nguồn chính hãng. Đã loại khỏi phạm vi gear spindle, gear coupling, diaphragm coupling và GreenFlex GF chưa được trang hãng hiện tại xác nhận.
- Chưa sửa app, runtime hay `Material-Finder.html`. WiCHMANN để dành cho lô nghiên cứu riêng nếu cần mở rộng.
- Kiểm tra: validator **897 sản phẩm / 35 hãng**; `database-foundation` **10/10**; toàn bộ `tools/tests` **69/69**.

### 2026-11-19 · Claude (đưa dòng cáp xích công nghiệp lên app)
- Dòng `cable_drag_chain` hoạt động trong app với **81 mã** (76 CKS + 5 Kasin); tên menu đổi thành "Cáp xích công nghiệp (Xích dẫn cáp, xích tải)". Builder `tools/build-cable-drag-chain-data.js` → `app/cable-drag-chain-data.js`; giao diện `app/cable-drag-chain-finder.js` (khuôn giống dòng oxy: lọc, thẻ, hộp chi tiết có nút PDF, so sánh chung).
- Bộ lọc: nhóm (cáp xích dẫn cáp / xích tải), dòng, kiểu kết cấu, chiều cao trong ≥, chiều rộng trong ≥ (theo B lớn nhất), có bán kính uốn ≥, tốc độ ≥; giá trị hãng không công bố không vượt qua bộ lọc. Hộp chi tiết có bảng kích thước theo mã và bảng bán kính uốn/H (CKS).
- Chưa có ảnh sản phẩm (thẻ để khung trống). Không sửa `tools/build/build-standalone-html.js`; HTML build bằng builder hiện tại + sắp lại thứ tự script theo template.
- Kiểm tra: `test-cable-drag-chain-build`, `test-cable-drag-chain-ui`, `test-compare-pdf-ui` (13 dòng), `test-compare-uniform-ui`, `test-detail-images-ui` (1706 sản phẩm, ~6 phút) đạt; `tools/tests` 65/65. Lỗi có sẵn, không do việc này: `test-locking-assembly-build` (kiểm tra builder sửa dở chưa commit của Codex), `test-spiral-images` (thiếu `jsdom` trong `tmp/`).

### 2026-11-19 · Claude (dữ liệu cáp xích công nghiệp CKS + Kasin)
- Thêm hãng `cks`, `kasin` (chủ dự án duyệt) và **81 bản ghi** `needs-review` vào `industrial/cable-drag-chain`: 76 biến thể cáp xích CKS (5 dòng Light/Medium/Heavy/Ultra Heavy/Steel; nguồn: trang biến thể cks.com.tr + trang dòng KIDUCO) và 5 mục xích tải Kasin (X348, X678, xích cào rèn khuôn 19 mã, xích gầu tải dòng NE 8 mã, xích truyền động Caterpillar). Category `pending` → `partial`.
- Nguồn Kasin là gian hàng chính thức của hãng trên made-in-china.com (kasinchain.com không truy cập được). Inventory: `database/_incoming/cable-drag-chain/cks-kasin-research.json`.
- Ghi chú xung đột trong `notes`: KIDUCO ghi bước X678 = 102,4 mm, bảng hãng là 153,2 mm (102,4 là X458) → nên sửa trang KIDUCO; CK45 AL bán kính 400 (bảng kích thước) vs 450 (bảng H); CS180 B không có bảng; biến thể B không có chiều cao trong; dòng thép không công bố nhiệt độ. Ký hiệu kích thước bản vẽ Kasin (A, F, G…) giữ nguyên vì hãng không chú giải. Caterpillar Drive Chain chưa có thông số.
- Kasin là xích tải (conveyor chain), không phải cáp xích dẫn cáp; đánh dấu `specifications.product_family: "conveyor-chain"` để tách khi lên app. Chưa đưa dòng này lên app, chưa có ảnh.
- Kiểm tra: validator **880 sản phẩm / 31 hãng**; `database-foundation` + `cable-drag-chain-data` **15/15**; toàn bộ `tools/tests` **65/65**.

### 2026-11-19 · Codex (dữ liệu Evertz Hydrotechnik cho ngành thép)
- Thêm hãng `evertz-hydrotechnik` và **27 bản ghi** `needs-review` vào category `steel-hydraulics-metallurgy`: 17 công nghệ/hệ thống chính hãng cho tẩy gỉ cao áp và làm mát trục cán, cùng 10 part number Evertz được KIDUCO công bố.
- Inventory nghiên cứu nằm tại `database/_incoming/steel-hydraulics-metallurgy/evertz-hydrotechnik-research.json`; dữ liệu hãng và dữ liệu part number KIDUCO được tách thành hai lớp. Các giá trị của 10 part number chưa được xem là datasheet hãng và phải xác nhận với Evertz trước khi chọn hàng.
- Review độc lập đã sửa ba điểm độ trung thực nguồn: giữ song song giới hạn Coolectro®PRO/Phragmspray® khác nhau giữa web và brochure 2020; đổi sáu giá trị HE từ `spray angle` sang đúng `inclination angle`; đưa HE003255 về truyền động thủy lực dầu và bảy béc về làm mát dây chuyền cán theo đúng cách KIDUCO mô tả.
- Category metadata chuyển `pending` → `partial`; chưa sửa runtime, app hoặc `Material-Finder.html`. Không đưa các mảng mài/scarfing/khuôn/nam châm của Evertz Group, đài phun hoặc driving technology vào lô này.
- Kiểm tra bàn giao: validator đạt **799 sản phẩm / 29 hãng**; `database-foundation` **10/10**; toàn bộ `tools/tests` **60/60**.

### 2026-11-19 · Claude (đưa dòng thiết bị đốt oxy BEDA lên app)
- Dòng `oxygen_burning_equipment` (menu Ngành thép) chuyển từ "dự kiến" sang hoạt động: 21 thiết bị BEDA. `tools/build-oxygen-burning-data.js` → `app/oxygen-burning-data.js` (`window.OXYGEN_BURNING_DATA`; áp suất = áp suất làm việc hoặc đầu vào hãng công bố, không có thì null; đầu nối chuẩn hóa về ký hiệu ren DIN EN 560; dải cỡ ống gộp từ danh sách + cấu hình). `app/oxygen-burning-finder.js` (`window.OxygenBurningFinder`): lọc chủng loại (12) / áp suất oxy / đầu nối G 1/2–G 1 1/4 + tìm kiếm; thẻ; hộp chi tiết chuẩn (Nhận dạng, Thông số kỹ thuật, Cấu hình theo cỡ ống thổi, Ứng dụng và đặc điểm, Nguồn) — nút xuất PDF tự gắn; so sánh khuôn chung.
- Ảnh: 20 ảnh thật từ trang sản phẩm beda.com → `app/assets/oxygen-burning/` + `images` trong database (chỉ thêm, giữ định dạng file của Codex); VKF-DE để trống vì hãng chỉ có ảnh giữ chỗ.
- `app/app.js` nối dòng theo đúng các điểm của dòng phớt; `app/index.template` + `Material-Finder.html` thêm `#oxygenFilters` / `#oxygenResults` + 2 script; builder thêm `'oxygen-burning-data.js': 'oxygen-burning'` (chỉ commit dòng này).
- Test mới `test-oxygen-burning-build`, `test-oxygen-burning-ui` (cổng 9342); `test-compare-pdf-ui` và `test-compare-uniform-ui` thêm dòng này (12 dòng) — đều PASS; `test-detail-images-ui` 21/21 không tràn; `tools/tests` 60/60; validator 799. `test-gland-packing-ui` có lần chập chờn do thời gian chờ, chạy lại PASS.

### 2026-11-19 · Claude (kiểm tra + sửa nhỏ dữ liệu BEDA của Codex)
- Kiểm tra dữ liệu BEDA (commit `3b27b0f`, `b500eb6`, `9180a94`): 21 bản ghi `needs-review`, nguồn beda.com; đối chiếu từng số liệu SSD, DMX, VKF-DE, LM với trang hãng — khớp; Adapter đúng là trang hãng không công bố thông số.
- Sửa theo yêu cầu chủ dự án (chỉ 2 bản ghi, giữ nguyên định dạng file): **SSD** thêm ứng dụng hãng ghi rõ "Tapping of sliding gate EAF"; **LM** thay hai danh sách rời `inside_diameter_options_mm`/`connection_options` bằng `configurations` ghép cỡ ống ↔ ID ↔ đầu nối như bảng hãng (cùng kiểu LF), giữ `hose_length_options_m`.
- Test `beda-oxygen-burning-data.test.js` thêm 2 kiểm tra. Validator 799 sản phẩm / 29 hãng; BEDA 6/6; `database-foundation` 10/10; `tools/tests` 60/60. Chưa có ảnh BEDA, chưa lên app.

### 2026-11-19 · Codex (dữ liệu thiết bị đốt oxy BEDA)
- Thêm hãng `beda` (`BEDA Oxygentechnik`) và **21 bản ghi** `needs-review` vào category `oxygen-burning-equipment`: đầu giữ ống thổi, cuộn ống, thiết bị chống cháy ngược/xỉ hồi, ống nối dài an toàn, van tại ống thổi, ống mềm oxy, bộ điều áp, van khóa đường cấp, adapter và packed lances.
- Mỗi bản ghi có trang sản phẩm chính hãng `beda.com`; inventory nghiên cứu nằm tại `database/_incoming/oxygen-burning-equipment/beda-research.json`. Chỉ chép thông số hãng công bố; Adapter giữ dữ liệu tối thiểu vì nguồn web chưa có đủ bảng kỹ thuật.
- Category metadata chuyển `pending` → `partial`; chưa sửa runtime, app hoặc `Material-Finder.html`. Các nhóm phun oxy, phun bột carbon, bảo vệ đầu đốt EAF, khuấy argon và robot giữ ống thổi chưa thuộc lô này.
- Review độc lập đã đối chiếu đủ 21 trang hãng; bổ sung điều kiện theo từng biến thể cho SSD, RL, LF, DMX và bảng kỹ thuật đầy đủ của VKU-DE/VKF-DE. Kiểm tra bàn giao: validator đạt 772 sản phẩm / 28 hãng; `database-foundation` 10/10; test BEDA 6/6; toàn bộ `tools/tests` 55/55.

### 2026-11-19 · Claude (PDF bảng so sánh: ảnh canh trái, tên dưới ảnh, bỏ hãng)
- Chủ dự án duyệt: dòng ảnh + tên ở trang 1 — ảnh 30 mm canh lề trái mỗi cột, tên sản phẩm ngay dưới ảnh (canh trái); bỏ dòng tên hãng ở cả dòng ảnh và dòng tên lặp lại từ trang 2 (hãng vẫn có ở hàng "Hãng sản xuất"). Xóa CSS không dùng. `test-compare-pdf-ui` PASS 11 dòng; `Material-Finder.html` đã build lại.

### 2026-11-19 · Claude (PDF bảng so sánh: dòng ảnh + tên không khung)
- Chủ dự án duyệt: dòng ảnh + tên ở trang 1 (`tr.kp-head-first`) bỏ viền ảnh, bỏ kẻ dọc/khung trên, nền trắng, chỉ giữ một đường kẻ đậm phía dưới. Bảng thông số và dòng tên lặp lại từ trang 2 giữ khung. `test-compare-pdf-ui` PASS 11 dòng; `Material-Finder.html` đã build lại.

### 2026-11-19 · Claude (PDF bảng so sánh: bỏ chữ "Tiêu chí kỹ thuật")
- Ô đầu dòng tiêu đề cột (cả dòng có ảnh ở trang 1 và dòng lặp lại từ trang 2) để trống theo chủ dự án. `test-compare-pdf-ui` PASS 11 dòng; `Material-Finder.html` đã build lại.

### 2026-11-19 · Claude (PDF bảng so sánh: ảnh sản phẩm trên tên ở dòng tiêu đề, chỉ trang 1)
- Theo chủ dự án: bỏ hàng thẻ sản phẩm và chữ A/B/C/D; ảnh đặt ngay trên tên trong dòng tiêu đề cột ở trang 1; từ trang 2 dòng tiêu đề chỉ có hãng + tên.
- Cách làm: bảng `.kp-cmp` **không dùng `<thead>`** (Chrome lặp nguyên thead mọi trang); dòng tiêu đề có ảnh là hàng đầu `tr.kp-headrow.kp-head-first`. `paginateScript` đo chiều cao dòng tiêu đề không ảnh, mô phỏng chia trang (chừa 3 px để luôn ngắt sớm hơn Chrome) và tại mỗi chỗ sang trang trong bảng chèn bản sao dòng tiêu đề không ảnh (`tr.kp-head-repeat`, `break-before: page`).
- Kiểm tra: bộ 4 sản phẩm chủ dự án báo (C-4300 / Garlock 9800 / Champion AF154 Super / Flexitallic SF 3500) — 8 trang, mọi trang có bảng đều có dòng tiêu đề, chỉ trang 1 có ảnh; gioăng tấm, dây tết chèn, khóa trục côn cũng đúng. `test-compare-pdf-ui` thêm kiểm tra (không thead, ảnh ở dòng đầu, không thẻ, không A/B/C) — PASS 11 dòng. `Material-Finder.html` đã build lại.

### 2026-11-19 · Claude (PDF bảng so sánh: thẻ sản phẩm chỉ còn ảnh + tên)
- Theo chủ dự án: thẻ sản phẩm đầu bảng so sánh chỉ giữ ảnh, chữ cái A/B/C + hãng và tên sản phẩm; bỏ danh sách thông số (nhiệt độ, áp suất, độ dày, vật liệu) vì trùng với bảng. Xóa hàm `cardFacts` không còn dùng; canh giữa chữ theo chiều dọc. `test-compare-pdf-ui` PASS 11 dòng; `Material-Finder.html` đã build lại.

### 2026-11-19 · Claude (PDF: bảng so sánh tận dụng lề dưới)
- Ca chủ dự án báo (so sánh C-4300/C-4400/C-4430): nhóm 7 "Quy cách sản phẩm" bị đẩy sang trang 3 dù trang 2 còn chỗ — đo được: trang 2 còn ~25 mm, nhóm 7 cần ~27,5 mm nên quy tắc chia trang chuyển trọn là đúng; khoảng trống lớn là do lề dưới 14 mm dù bảng so sánh đã bỏ chân trang.
- Sửa: `LAYOUT.landscape.bottom = 8` (lề dưới bảng so sánh 14 → 8 mm), `pageRules` và `paginateScript` dùng chung giá trị này. Kết quả: nhóm 7 nằm lại trang 2. `test-compare-pdf-ui` PASS 11 dòng; `Material-Finder.html` đã build lại.

### 2026-11-19 · Claude (PDF: quy tắc chia trang cho mục chính)
- Quy tắc chủ dự án: mục chính (tài liệu kỹ thuật: `.kp-section`; bảng so sánh: nhóm tiêu chí `tr.kp-group`) bị ngắt giữa chừng → sang trang mới, **trừ khi** mục dài hơn một trang hoặc việc sang trang để lại khoảng trống ≥ 1/3 chiều cao giấy.
- CSS không diễn đạt được quy tắc 1/3 → `paginateScript()` trong `app/compare-pdf.js` chèn vào trang in một script chạy khi tải xong ảnh: đo theo bề ngang vùng in (mm), mô phỏng chia trang đến từng "nguyên tử" (hàng bảng, đoạn, ảnh; tính cả `thead` lặp lại đầu trang) rồi gắn `break-before: page` (+ `data-kp-break`). Thêm: tiêu đề phụ `break-after: avoid`; `.pt-curve-table-wrap` không cắt.
- Ca chủ dự án báo (so sánh C-4400/C-4300/C-4430): 6 → 5 trang, các nhóm 4/7/10 sang trang trọn; C-4300 tài liệu kỹ thuật 8 trang, mục 9 sang trang trọn, mục 5 (dài, sang trang sẽ trống > 1/3) giữ nguyên. Test `test-compare-pdf-ui` PASS 11 dòng. `Material-Finder.html` đã build lại.
- Lưu ý khi sửa: script nằm trong template literal → viết `</script>` (builder từ chối chuỗi `</script` trong mã).

### 2026-11-19 · Claude (PDF: gộp tài liệu tham chiếu + ghi chú thành một khối)
- `app/compare-pdf.js`: mục "Tài liệu tham chiếu của nhà sản xuất" và khung "Ghi chú" bọc chung `.kp-end` (`break-inside: avoid`) — nếu không đủ chỗ thì cả khối sang trang mới (tái hiện đúng ca chủ dự án báo: so sánh GYLON 3500 + Garlock 9800 → khối nằm trọn trang 4). Test `test-compare-pdf-ui` thêm kiểm tra; PASS 11 dòng. `Material-Finder.html` đã build lại.

### 2026-11-19 · Claude (PDF: chặn đầu/chân trang mặc định của trình duyệt)
- Lỗi chủ dự án báo: bảng so sánh in ra có dòng `file:///…/Material-Finder.html#results` ở cuối trang — do người dùng bật "Đầu trang và chân trang" trong hộp thoại in Chrome và các ô lề trang còn trống (bảng so sánh không có chân trang).
- Sửa `pageRules` trong `app/compare-pdf.js`: mọi ô lề không dùng (`@top-left`, `@top-right`, `@bottom-center`, `@bottom-right`, `@bottom-left` khi không có chân trang) khai báo `content: ""`. Kiểm chứng: in bật header/footer → trang đối chứng có ngày + `file:///`, PDF KIDUCO không có. Test `test-compare-pdf-ui` thêm kiểm tra này; PASS 11 dòng. `tools/tests` 49/49, compare-uniform PASS. `Material-Finder.html` đã build lại (sắp lại thứ tự script do lỗi builder Codex).

### 2026-11-18 · Claude (xuất PDF theo mẫu văn bản KIDUCO)
- `app/compare-pdf.js` viết lại: (1) hộp so sánh → nút "Xuất PDF" → **BẢNG SO SÁNH KỸ THUẬT** A4 ngang; (2) mọi hộp chi tiết (`dialog.detail-dialog` có `.profile-section-card`) → nút "Xuất PDF tài liệu kỹ thuật" trong `.detail-sidebar` → **TÀI LIỆU KỸ THUẬT** A4 dọc. API: `ComparePdf.exportDialog / exportDetail / print / buildDatasheet / buildComparison` (alias `window.KiducoPdf`).
- Trình bày do chủ dự án duyệt: băng đầu/chân trang + watermark từ mẫu Word `VN_WORD_PORTRAIL`/`VN_WORD_LANDSCAPE` (ảnh trong `app/assets/brand/`, băng đầu trang đã cắt phần nền thừa); Times New Roman 13pt, nội dung đen/xám; không số trang; bảng so sánh không chân trang; bỏ thông tin nội bộ (phân khúc, tồn kho, trạng thái dữ liệu/xác minh); bảng hóa chất chỉ còn hóa chất phù hợp, sắp ABC; biểu đồ p–T lớn + chú thích vùng; tài liệu tham chiếu là tên có gắn link, mục này không bị ngắt trang.
- Builder: thêm `'compare-pdf.js': 'brand'` vào `INLINE_IMAGE_FILES` (chỉ commit dòng này; phần sửa dở của Codex trong builder vẫn chưa commit). `Material-Finder.html` đã build + sắp lại thứ tự script (lỗi builder Codex vẫn còn).
- **Lưu ý cho người sửa sau:** đừng viết chuỗi `assets/brand/<tên>` trong chú thích của `compare-pdf.js` — builder sẽ coi là ảnh cần nhúng.
- Kiểm tra: `test-compare-pdf-ui` PASS trên 11 dòng (chi tiết + so sánh, in PDF thật dọc/ngang); `tools/tests` 49/49; validator 751; compare-uniform, detail-images (1502), locking, seal, gland, bearing isolator, spiral đều PASS.

### 2026-11-18 · Claude (ảnh thực tế cho khóa trục côn)
- 66/67 bản ghi có ảnh `app/assets/locking-assembly/<id>.webp` (≤600 px, tổng ~1,3 MB) + `images[]` trong database (pageUrl = trang hãng): MAV 27 (trang sản phẩm MAV trên DirectIndustry), RINGFEDER 15 (ringfeder.com), KTR 14 (ktr.com — chỉ thêm `images`, không đổi dữ liệu khác của bản ghi Codex), ETP 5 (etp.se), REACH 5 (cắt từ catalogue PDF REACH, trang 6/8/9/11/24). ETP-EXPRESS R để trống (hãng không có ảnh riêng).
- Builder: thêm `'locking-assembly-data.js': 'locking-assembly'` vào `INLINE_IMAGE_FILES` để ảnh nhúng base64 vào `Material-Finder.html`. Commit chỉ đúng dòng này (qua patch vào index); phần sửa dở của Codex trong builder vẫn chưa commit. HTML đã build và sắp lại thứ tự script.
- Test: thêm kiểm tra ảnh trong `locking-assembly-kiduco-brands.test.js`; `tools/tests` 49/49; UI khóa trục côn PASS; bảng so sánh PASS.

### 2026-11-18 · Claude (gán kiểu khóa cho dòng còn "Chưa công bố")
- Theo mô tả trang sản phẩm hãng: MAV 1061, 1062, 4061, 5061, 6901, 6902, 6002, 1261 → tự định tâm; **MAV 2005 → không tự định tâm** (hãng ghi "not self-centering, self-releasing"); RfN 7012, 7012.2 → không tự định tâm. Thêm nguồn trang sản phẩm vào từng bản ghi. MAV 2005: trang DirectIndustry ghi Mt max 190.000 Nm khác bảng catalogue 562.000 Nm — giữ giá trị bảng, đã ghi chú.
- Còn trống (nguồn không nêu định tâm, không suy luận): REACH 01/02/04/19, MAV 3012/3022/3023.
- **Codex lưu ý:** Claude thêm 2 nhãn vào `TYPE_LABELS` trong `app/locking-assembly-finder.js` (`internal-taper-ring` → "Vòng côn lắp trong · không vít", `internal-hydraulic-sleeve` → "Bạc khóa thủy lực"). File này còn phần sửa dở của Codex nên Claude **không commit**; Codex commit giúp cùng phần của mình. `Material-Finder.html` đã build lại (thứ tự script đã sắp lại do lỗi builder nêu ở mục trước).
- Kiểm tra: validator 751; `tools/tests` 48/48; `test-locking-assembly-ui` PASS (67); `test-compare-uniform-ui` PASS; app không lỗi console.

### 2026-11-18 · Claude (build dữ liệu khóa trục côn lên app — chủ dự án cho phép sửa file trong việc của Codex)
- Chạy `tools/build-locking-assembly-data.js` → `app/locking-assembly-data.js` có 67 sản phẩm (KTR 14, MAV 27, RINGFEDER 15, REACH 5, ETP 6).
- Sửa 1 dòng `app/app.js` (`productLineStatus` → thêm `locking_assembly:'LOCKING_ASSEMBLY_DATA'`): trước đó menu ghi "231 sản phẩm" (số của gioăng tấm).
- **Lỗi trong builder Codex đang sửa dở (`tools/build/build-standalone-html.js`, chưa commit):** vòng lặp `ensureTemplateScripts` duyệt ngược rồi chèn trước marker → các khối script bị **đảo ngược thứ tự** (app.js chạy trước data.js), app hỏng ("Cannot read properties of undefined (reading 'create')"). Test `tools/test-locking-assembly-build.js` của Codex đang báo đúng lỗi này. Claude **không sửa builder**; chỉ sắp lại thứ tự khối script trong `Material-Finder.html` (file sinh, gitignore) theo `app/index.template`. Codex cần sửa vòng lặp (duyệt xuôi, hoặc chèn sau marker) trước khi build lần sau.
- Kiểm tra: `tools/tests` 48/48; `test-locking-assembly-ui` PASS (67), `test-compare-uniform-ui` PASS, `test-seal-ui` PASS; app không lỗi console. Không commit các file Codex đang sửa (`app/locking-assembly-finder.js`, builder, `tools/test-locking-assembly-*.js`).

### 2026-11-18 · Claude (thêm 15 bản ghi MAV ngoài Standard Series)
- Theo yêu cầu chủ dự án ("thêm đi"): thêm MAV 2500, 4061 L, 3505, 3705, 4005, 306 series (3061/3062/3063 gộp 1 bản ghi như trang hãng), 4071, 1800, 1071, 1072, 7107, 3012, 3022, 3023, 6061 — `needs-review`, nguồn = trang sản phẩm MAV trên DirectIndustry + danh mục KIDUCO.
- Có mô-men min/max, kiểu định tâm và cố định dọc trục moay-ơ theo mô tả hãng; **không có dải đường kính trục** (nguồn không ghi) → không điền `shaft_min_mm/shaft_max_mm`, có ghi chú. 3012/3022/3023 chưa gán kiểu khóa (nguồn không nêu định tâm).
- Validator OK 751 sản phẩm; test database 14/14; toàn bộ `tools/tests` 47/48 — vẫn chỉ lỗi `standalone-html` do `app/locking-assembly-finder.js` của Codex chưa commit/build. Codex cần chạy lại builder dữ liệu khóa trục côn.

### 2026-11-18 · Claude (4 hãng khóa trục côn KIDUCO đang bán)
- Thêm hãng `mav`, `reach`, `etp`, `ringfeder` vào `database/_system/brands.json` (chủ dự án duyệt).
- Thêm **38 bản ghi** `needs-review` vào `database/catalogs/industrial/locking-assembly/products.json` (không sửa 14 bản ghi KTR): MAV Standard Series 12 series (1061, 1062, 2005, 3003, 4061, 1008, 5061, 6901, 6902, 6002, 6903, 1261), RINGFEDER 15 series RfN, REACH 01/02/03/04/19, ETP CLASSIC/EXPRESS/EXPRESS R/MINI/POWER/TECHNO. Mỗi bản ghi có `shaft_min_mm/shaft_max_mm`, mô-men (trừ ETP-EXPRESS R), nhiệt độ khi nguồn nêu; nguồn gồm tài liệu hãng + trang danh mục KIDUCO. Inventory: `database/_incoming/locking-assembly/kiduco-brands-research.json`.
- **Kiểu khóa mới** (Codex cần thêm nhãn trong `TYPE_LABELS` của finder): `internal-taper-ring` (MAV 3003, REACH 03 — vòng côn không vít), `internal-hydraulic-sleeve` (ETP — bạc thủy lực). Bản ghi nguồn không nêu rõ định tâm thì **không gán** `assembly_type` (MAV 1061/1062/2005/4061/5061/6901/6902/6002/1261, RfN 7012/7012.2, REACH 01/02/04/19) — có ghi chú trong `notes`.
- Số liệu MAV và REACH đọc thủ công từ bảng ảnh catalogue → cần đối chiếu trước khi báo giá. Tên series MAV 6002 đọc từ tiêu đề trang bị cắt, cần xác nhận.
- Còn dở: 17 mã MAV KIDUCO bán nhưng không có trong catalogue chuẩn (2500, 4061L, 3505, 3705, 4005, 3061/3062/3063, 4071, 1800, 1071, 1072, 7107, 3012, 3022, 3023, 6061) — chưa có bảng số từ nguồn hãng nên chưa tạo bản ghi (ghi ở mục `pending` của inventory).
- Test: `locking-assembly-data.test.js` nay chỉ kiểm 14 bản ghi KTR (lọc theo brand); thêm `locking-assembly-kiduco-brands.test.js`. Validator OK 736 sản phẩm / 27 hãng; `database-foundation` 10/10. Toàn bộ `tools/tests` 47/48 — lỗi duy nhất là `standalone-html` do `app/locking-assembly-finder.js` Codex đang sửa dở chưa build, không thuộc commit này. **Codex cần chạy lại builder `tools/build-locking-assembly-data.js`** để runtime có dữ liệu 4 hãng.

### 2026-11-18 · Codex (dữ liệu khóa trục côn KTR CLAMPEX)
- Đã tổng hợp **14 bản ghi** cho category `locking-assembly`: 12 bộ khóa lắp trong KTR 100/105/130/131/150/200/201/203/206/225/250/400 và 2 đĩa co ngoài KTR 603/620. Inventory nguồn nằm tại `database/_incoming/locking-assembly/research.json`; catalog chuẩn nằm tại `database/catalogs/industrial/locking-assembly/products.json`.
- Mỗi bản ghi ở mức dòng/model, dùng brand `ktr`, trạng thái `needs-review`, có URL trang sản phẩm và catalogue chính thức của KTR. KTR 700 không đưa vào vì là khớp nối trục cứng shaft-to-shaft, thuộc phạm vi `shaft-coupling`.
- Metadata category đặt `migrationStatus: "partial"`; không thêm `legacy`, không sửa `app/`, file runtime hay `Material-Finder.html`. Khi làm giao diện lần sau cần chọn chi tiết SKU/kích thước từ catalogue hoặc configurator KTR.
- Kiểm tra bàn giao: toàn bộ `tools/tests` đạt 46/46; validator đạt với 698 sản phẩm; hai commit dữ liệu Codex (`c07cbc4`, `1c0eec0`) không chứa file app/runtime và `git show --check` sạch.

### 2026-11-18 · Claude (dòng "Phớt làm kín" lên app)
- Dữ liệu Codex bàn giao (d7b5e28, 46 bản ghi) nay hiện trong app. Dòng `seal` chuyển "planned" → "active".
- Bộ build mới `tools/build-seal-data.js`: `database/catalogs/sealing/seal/products.json` → `app/seal-data.js` (`window.SEAL_DATA`), một chiều, giữ null cho giá trị hãng không công bố. Không dùng `tools/migration` (category vẫn `migrationStatus: "partial"` như Codex đặt).
- Finder mới `app/seal-finder.js` (`window.SealFinder`): cột tiêu chí "Điều kiện làm việc · STAMP + tốc độ" (đường kính trục, nhiệt độ, loại phớt, áp suất, vận tốc bề mặt) → "Yêu cầu bổ sung" (vật liệu) → "Hãng và tồn kho". Giới hạn null không lọt bộ lọc; đường kính trục chỉ loại khi hãng có dải cỡ. Mã `deprecated` (GARTHANE 9220) vẫn hiện, có nhãn đỏ `.seal-status-badge` "Ngừng sản xuất". Hộp chi tiết khung `detail-dialog` 4 mục; so sánh theo khuôn chung + "Thông tin bổ sung".
- Ảnh: 34/46 mã có ảnh riêng trên legacy.garlock.com (trang danh mục heavy-duty / general-purpose / specialty / PTFE / component / cartridge / CHEVRON / GARTHANE / POLYTOP / SLUDGE-PAK) → webp trong `app/assets/seal/` (~234 KB), database thêm `images[]` (file + pageUrl). 12 mã không có ảnh riêng (Model 21, 26R1, 26HR, 59G1, 62, 151, 154, PS-I, Roll Balance, 3 mã khí nén KIDUCO) → để trống. CHEVRON V-ring dùng ảnh Style 433 của trang CHEVRON.
- `app/app.js`: thêm `ACTIVE_LINE_CONFIG.seal`, `sealFinder`, bật/tắt khung, activate/deactivate, reset; sửa `productLineStatus` thiếu `bearing_isolator` (menu từng hiện 231 thay vì 7) và thêm `seal`. Khung `#sealFilters` / `#sealResults` thêm vào cả `app/index.template` và `Material-Finder.html`.
- Test mới: `tools/test-seal-build.js`, `tools/test-seal-ui.js` (cổng 9340); `test-compare-uniform-ui.js` gồm 10 dòng; `test-detail-images-ui.js` quét thêm 46 mã (0 tràn).
- **Cho Codex / bên sau:** khi sửa `database/catalogs/sealing/seal/products.json`, chạy `node tools/build-seal-data.js` rồi `node tools/build/build-standalone-html.js` để app cập nhật.

### 2026-11-18 · Codex (dữ liệu phớt làm kín)
- Đã tổng hợp **46 bản ghi** cho category `seal`: 25 phớt dầu, 13 phớt cơ khí, 5 phớt thủy lực và 3 phớt khí nén. Inventory nguồn nằm tại `database/_incoming/seal/research.json`; catalog chuẩn nằm tại `database/catalogs/sealing/seal/products.json`.
- Nguồn đối chiếu là các trang/tài liệu chính thức của Garlock và KIDUCO. 45 bản ghi để `needs-review`; GARTHANE™ Style 9220 để `deprecated` theo thông báo ngừng sản xuất ngày 2025-03-07.
- Metadata category đặt `migrationStatus: "partial"`, vì vậy dữ liệu chưa tham gia build runtime. Không sửa `app/`, file `*-data.js` hay `Material-Finder.html`.
- Kiểm tra bàn giao: `node --test tools/tests/*.test.js` đạt 44/44; `node tools/validators/validate-database.js` đạt với 684 sản phẩm; `git diff --check` sạch.

### 2026-11-18 · Claude (đưa phớt cách li ổ trục vào app)
- Chủ dự án yêu cầu Claude đưa dòng này vào app ("đưa vào đi"), thay cho việc ChatGPT đang tạm dừng. Mục "Chặn ổ trục: việc cần làm khi tiếp tục" bên dưới đã được Claude làm xong.
- `app/app.js`: thêm `ACTIVE_LINE_CONFIG.bearing_isolator`, khởi tạo `bearingIsolatorFinder`, bật/tắt khung lọc + kết quả, activate/deactivate, nút đặt lại, phụ đề cột tiêu chí. Dòng chuyển từ "planned" sang "active".
- `app/bearing-isolator-finder.js`: ảnh thật của hãng thay hình vẽ (không có ảnh → để trống); bỏ nút "Xem chi tiết" trên thẻ (mở bằng ảnh / tên như các dòng khác); so sánh theo khuôn chung + "Thông tin bổ sung"; áp suất `null` → "Chưa công bố", 0 → "Áp suất khí quyển (ambient)"; thêm "Dải cỡ trục"; lọc đường kính trục theo `shaft_min_mm/shaft_max_mm` (dòng chưa công bố dải cỡ vẫn giữ); biểu tượng tìm kiếm `search-icon`.
- Ảnh: 7 ảnh sản phẩm từ legacy.garlock.com (FLOOD-GARD lấy ở trang danh mục KLOZURE) → webp 480px trong `app/assets/bearing-isolator/` (~70 KB), database: `images[].file` + `specifications.image`; `build-standalone-html.js` nhúng thư mục này.
- Test mới `tools/test-bearing-isolator-ui.js` (cổng 9339); thêm `bearing_isolator` vào `test-compare-uniform-ui.js`; `test-detail-images-ui.js` tự quét thêm 7 sản phẩm. Baseline cập nhật (chỉ BEARING_ISOLATOR_DATA, thêm `image`).

### 2026-11-18 · Claude (dữ liệu phớt cách li ổ trục)
- Danh mục "Phớt Cách Li Ổ Trục" trên kiduco.com.vn chỉ có hãng Garlock, 7 dòng KLOZURE. Database trước đó có 5; đã thêm **PUR-GARD™** và **MICRO-TEC® II** (nguồn: trang KIDUCO, trang sản phẩm legacy.garlock.com, brochure PUR-GARD 2018, flyer MICRO-TEC II 2015, brochure họ sản phẩm 2017). Cả hai `needs-review`.
- Bổ sung trường mới `shaft_min_mm` / `shaft_max_mm` (dải cỡ trục, cấu hình có bích) cho GUARDIAN 22,2–590,6, SGi 22,2–152,4, ISO-GARD 22,2–279,4, MICRO-TEC II 22,2–590,6 mm (brochure 2017). FLOOD-GARD, Split GUARDIAN, PUR-GARD: hãng không nêu → không có trường này.
- MICRO-TEC II: `pressure_max_bar: null` (hãng không công bố); mâu thuẫn nhiệt độ min (-34 °C flyer 2015 / -30 °C brochure 2017) ghi trong `notes`. PUR-GARD: `origin: "Chưa công bố"`, áp suất "Ambient" → 0.
- Đã dựng lại `app/bearing-isolator-data.js` từ database (`build-runtime-data.js --global BEARING_ISOLATOR_DATA`) và cập nhật baseline (chỉ `BEARING_ISOLATOR_DATA` đổi). Test đếm sản phẩm: 638 (database-foundation), 7 (runtime-parity).
- **Cho ChatGPT (finder chặn ổ trục):** `app/bearing-isolator-finder.js` chưa dùng `shaft_min_mm/shaft_max_mm` và cần chịu được `pressure_max_bar: null`. Claude không sửa file finder.

### 2026-11-18 · Claude (ảnh tràn khung trong hộp chi tiết)
- Chủ dự án báo một số ảnh tràn khỏi khung khi mở chi tiết. Đã đo mọi sản phẩm ở mọi dòng (máy tính + điện thoại): chỉ gioăng xoắn bị (36/36).
- Nguyên nhân: `spiral-wound-finder.js` đặt khung hình của thẻ `.shaft-coupling-visual` (min-height 190px, padding 18px, display grid) vào `.detail-sidebar-image` (cao 180px, padding 20px). Khớp nối trục không bị vì có `.shaft-coupling-detail-image` riêng.
- Sửa bằng CSS chung trong `app/styles.css` (sau `.detail-sidebar-image img`): khung hình trong khung chi tiết cao cố định 140px, ảnh/SVG cao 140px + object-fit contain. Không sửa file finder.
- Test mới `tools/test-detail-images-ui.js` (cổng 9338, chạy ~2–3 phút): mở chi tiết toàn bộ 631 sản phẩm ở 2 khổ màn hình, bắt lỗi nếu ảnh nhô ra khỏi khung.

### 2026-11-18 · Claude (mục "Thông tin bổ sung" trong bảng so sánh)
- Khuôn chung `app/compare-table.js` có thêm tùy chọn `extra: p => [[nhãn, giá trị, {html|lines}?], …]` → mục cuối "N · Thông tin bổ sung" (hàng `.compare-extra-row`). Gộp nhãn của mọi sản phẩm, hàng chỉ hiện khi ít nhất một sản phẩm có dữ liệu, ô thiếu "—"; "Tài liệu hãng", ghi chú, lưu ý luôn ở cuối. Hàm phụ: `CompareTable.extraSection` (bìa gasket dùng trong `app.js`), `CompareTable.links` (danh sách tài liệu dạng liên kết).
- Bìa gasket (mục 10): mô tả, màu, ngành ứng dụng (KLINGER industries / segment), ứng dụng, môi chất khuyến nghị/hạn chế, giới hạn vận hành khuyến nghị (Garlock), P×T theo độ dày (Garlock), điểm p–T 1/2/3 mm + ảnh đồ thị p–T (KLINGER), tóm tắt p–T (Frenzelit/catalogue), phiên bản TDS, tài liệu hãng (datasheet/MSDS/hạn lưu kho/tài liệu Frenzelit/manual Garlock kèm trang), ghi chú của hãng, lưu ý / dữ liệu còn thiếu.
- Các dòng khác: dây tết chèn (đặc điểm, ứng dụng, tiêu chuẩn, chất bôi trơn, nhiệt độ hơi, quy cách, ghi chú, tài liệu), gioăng xoắn (đặc điểm, ứng dụng, tiêu chuẩn, kiểu kết cấu có sẵn, môi chất, độ dày, quy cách, tài liệu), phớt trục quay (mô tả, tài liệu), động cơ hộp số (mô tả, tài liệu), khớp nối trục (mỗi dòng `technical_specs` thành một hàng, tài liệu). Béc phun / đệm khớp nối chưa có mục này (không thấy trường dư).
- Link `klinger.co.at` trong "Tài liệu hãng" nhiều cái đã chết (đã ghi nhận trong `database/reports/verification/link-check.json`).
- Test: `tools/test-compare-uniform-ui.js` kiểm tra mục bổ sung (cuối bảng, mọi hàng có dữ liệu, cặp KLINGER C-4240 vs Garlock 3500 đủ các hàng riêng); `test-spiral-compare-ui.js`, `test-gland-packing-ui.js` chỉ đếm dòng thông số cơ bản.

### 2026-11-17 · Codex (tăng kích thước ảnh minh họa phớt trục quay)
- Giảm `padding` của `.cinchseal-card-image img` từ 18 px xuống 8 px; ảnh lớn hơn trong khung nhưng vẫn dùng `object-fit: contain`, không bị cắt và không ảnh hưởng các dòng sản phẩm khác.
- Thêm `tools/test-cinchseal-image-ui.js`: kiểm tra trên Chrome headless rằng ảnh tải được và vùng vẽ chiếm ít nhất 67% chiều cao khung. Trước sửa đạt 55,6%; sau sửa đạt 68,1%.
- Đã build lại `Material-Finder.html` bằng `node tools/build/build-standalone-html.js`; không sửa database.
- Kiểm tra: test giao diện CinchSeal đạt; test bảng so sánh chung đạt; 42/42 test nền tảng đạt.

### 2026-11-17 · Claude (chặn ổ trục: việc cần làm khi tiếp tục — dành cho ChatGPT)
- Chủ dự án quyết định: chặn ổ trục (bearing isolator) **vẫn do ChatGPT làm tiếp**. Claude không sửa `app/bearing-isolator-*.js`.
- Hiện trạng Claude thấy: dữ liệu `window.BEARING_ISOLATOR_DATA` (5 dòng Garlock KLOZURE) và `window.BearingIsolatorFinder` đều nạp, nhưng `app/app.js` chưa tạo finder (khác với CinchSeal / động cơ hộp số / khớp nối trục ở `app.js` ~dòng 2314–2316), nên dòng "Phớt cách li ổ trục" chưa hiện sản phẩm nào.
- Để đồng bộ với các dòng khác (các thay đổi Claude đã làm hôm nay), khi hoàn thiện nên:
  1. Thẻ: khung `material-card`; không hiện nhãn tên góc trái ảnh, không hiện nhãn tồn kho trên thẻ (CSS chung đã ẩn); ảnh thật của hãng, không có thì để trống.
  2. So sánh: gọi `root.UniversalProductCompare.attach({ key, root: results, cards: '#<id lưới thẻ>', products, title: 'So sánh phớt cách li ổ trục', brand, name, image, sections, announce })` một lần khi activate, `compareApi.enhance()` cuối `render()`, `compareApi.close()` khi deactivate — mẫu xem `app/shaft-coupling-finder.js`. Nhóm 1 phải là "Nhận dạng" bắt đầu bằng "Hãng sản xuất" và có "Tình trạng tồn kho". Nút "Xuất PDF" tự gắn.
  3. Hộp chi tiết: khung `detail-dialog` như bìa gasket / dây tết chèn.
  4. Thêm `bearing_isolator` vào danh sách dòng trong `tools/test-compare-uniform-ui.js`.

### 2026-11-17 · Claude (so sánh cho 3 dòng còn thiếu)
- Thêm "+ So sánh" + bảng so sánh theo khuôn chung (`UniversalProductCompare.attach` + `CompareTable`) cho: phớt trục quay CinchSeal (`app/cinchseal-data.js`, chỉ phần code sau dòng dữ liệu — `build-runtime-data.js --global CINCHSEAL_DATA` giữ nguyên, đã thử), động cơ hộp số (`app/nara-samyang-finder.js`), khớp nối trục (`app/shaft-coupling-finder.js`). Mỗi finder: `attachCompare()` một lần khi activate, `compareApi.enhance()` cuối `render()`, `compareApi.close()` khi deactivate.
- Nhóm: Nhận dạng → giới hạn vận hành / truyền động → kết cấu, lắp đặt → ứng dụng (chi tiết trong từng finder). Nút "Xuất PDF" tự có.
- `tools/test-compare-uniform-ui.js` giờ kiểm tra 8 dòng.
- **Chưa làm: chặn ổ trục (bearing isolator)** — dòng này chưa được `app.js` khởi tạo (việc ChatGPT đang "tạm dừng"); cần chủ dự án quyết định ai làm.

### 2026-11-17 · Claude (thống nhất khuôn bảng so sánh)
- Khuôn chung mới `app/compare-table.js` (`window.CompareTable.render/table/NOTE`), cùng markup với bảng so sánh bìa gasket: tiêu đề "So sánh <dòng>" · ghi chú chuẩn (`CompareTable.NOTE`) + ghi chú riêng của dòng · cột đầu "Thông số" · tên cột = hãng (`.cmp-brand`) + tên sản phẩm · hàng "Ảnh sản phẩm" · nhóm đánh số `.compare-section-header`, nhóm 1 luôn "Nhận dạng" (Hãng sản xuất … Tình trạng tồn kho).
- Đã chuyển: béc phun (`nozzle-ui.js`), đệm khớp nối (`ktr-spider-ui-extended.js`), gioăng xoắn + dây tết chèn (`product-compare.js` nhận thêm `brand/image/sections/note`; khai báo nhóm trong `spiral-wound-finder.js`, `gland-packing-finder.js`). Bìa gasket (`app.js` openComparison) giữ code riêng nhưng đổi tiêu đề "So sánh gioăng tấm", cột "Thông số", ghi chú chuẩn, nhóm 1 "Nhận dạng".
- Trong bảng so sánh, nhãn tồn kho / phân khúc hiện như chữ thường (CSS `.comparison-table td .stock-badge`).
- `compare-table.js` nạp trước `nozzle-ui.js` (template + khối inline trong `Material-Finder.html`).
- Test mới `tools/test-compare-uniform-ui.js` (cổng 9337) kiểm tra 5 dòng. Đã sửa `test-spiral-compare-ui.js` / `test-gland-packing-ui.js` để đếm dòng thông số (không tính hàng ảnh / tiêu đề nhóm).
- Chưa có bảng so sánh: CinchSeal, động cơ hộp số, khớp nối trục, chặn ổ trục.

### 2026-11-17 · Claude (xuất PDF bảng so sánh)
- Module mới `app/compare-pdf.js` (`window.ComparePdf`): tự gắn nút "Xuất PDF" vào `.modal-heading` của mọi `dialog.comparison-dialog` khi hộp mở (MutationObserver theo thuộc tính `open`), trừ `#requestedDialog`. Không cần sửa từng dòng sản phẩm.
- Bấm nút: dựng trang in A4 ngang (logo KIDUCO, "Bảng so sánh kỹ thuật", dòng sản phẩm, ngày xuất, số sản phẩm, ghi chú của hộp, bảng — bỏ mọi nút/ô nhập, chân trang "dữ liệu tham khảo"), in qua iframe ẩn → hộp thoại in của trình duyệt, chọn "Lưu dưới dạng PDF". Tên file đề xuất: `KIDUCO-So-sanh-<dòng>-<yyyy-mm-dd>`. Không dùng thư viện ngoài; chạy offline.
- Đã thêm vào `app/index.template` và khối inline trong `Material-Finder.html` (sau `product-compare.js`). CSS nút: `.modal-heading .compare-pdf-button`.
- Test mới `tools/test-compare-pdf-ui.js` (Chrome headless, cổng 9336): bìa gasket, gioăng xoắn, dây tết chèn, béc phun; in thật ra PDF bằng `Page.printToPDF` và kiểm tra khổ ngang.

### 2026-11-17 · Claude (bỏ nhãn tồn kho trên thẻ, giữ viền xanh)
- Theo yêu cầu chủ dự án: thẻ sản phẩm mọi dòng không hiện nhãn tồn kho; hàng tồn kho nhận biết bằng viền xanh `.material-card.is-in-stock` và bộ lọc tồn kho ở cột trái. Một quy tắc CSS: `.material-card .stock-badge:not(.review-badge) { display: none; }`.
- Nhãn "Đã duyệt" của dây tết chèn thêm class `review-badge` để vẫn hiện.
- Giữ nguyên cột "Tồn kho" ở dạng bảng (bìa gasket) và trong bảng so sánh / hộp chi tiết.

### 2026-11-17 · Claude (bìa gasket: bỏ nhãn "Mức" và "EU/G7" trên thẻ)
- Theo yêu cầu chủ dự án: bỏ `.performance-badge` ("Mức 1/2/3") và `brandSegmentBadge` ("EU/G7 cao"…) khỏi 3 kiểu thẻ bìa gasket trong `app/app.js` (thẻ KLINGER, Garlock, vật liệu bổ sung). Thẻ chỉ còn nhãn tồn kho.
- Giữ nguyên: dòng "Phân khúc hãng" trong bảng so sánh, mức hiệu suất trong hộp chi tiết, bộ lọc Phân khúc hãng / Hiệu suất làm kín.

### 2026-11-17 · Claude (bỏ nhãn tên góc trái ảnh sản phẩm)
- Theo yêu cầu chủ dự án: ẩn nhãn `.material-category` (tên hãng / loại ở góc trái trên ảnh) trên mọi dòng bằng một quy tắc CSS trong `app/styles.css`: `.material-image .material-category { display: none; }`. Nhãn "Mức …" ở góc phải (bìa gasket) giữ nguyên.
- Đã kiểm tra cả 37 dòng: 0 nhãn còn hiện. Code các finder không đổi (vẫn sinh thẻ span, chỉ bị ẩn) — nếu sau này muốn xóa hẳn khỏi markup thì sửa từng finder.

### 2026-11-17 · Claude (trình bày STAMP thống nhất: bìa gasket + dây tết chèn)
- Theo yêu cầu chủ dự án: bỏ toàn bộ huy hiệu chữ STAMP (S/T/A/M/P) ở cột tiêu chí và hộp chi tiết; trình bày bằng nhóm có tiêu đề (`.criteria-group-title` trong `app/styles.css`).
- **Bìa gasket** (`app/index.template` **và** phần thân `Material-Finder.html`, sửa giống hệt nhau — build không tự đồng bộ phần thân HTML): nhóm "Điều kiện làm việc · STAMP" = Độ dày tấm → Nhiệt độ làm việc → Ứng dụng thiết bị → Môi chất vận hành → Áp suất làm việc; nhóm "Yêu cầu bổ sung" = Hiệu suất làm kín, Chứng chỉ; nhóm "Hãng và tồn kho" = Phân khúc hãng, Hãng sản xuất, Tồn kho (đã chuyển `segment-field`, `brand-field` vào trong `#filterForm`). Id các ô không đổi; đã thử lọc hãng / nhiệt độ / tồn kho (11 mã) / phân khúc / đặt lại.
- **Dây tết chèn**: nhóm "Điều kiện làm việc · STAMP + tốc độ trục", rồi "Hãng và tồn kho". Hộp chi tiết bỏ tiền tố "T ·", "P ·"…
- Phụ đề cột tiêu chí bìa gasket: "Lọc theo STAMP (độ dày, nhiệt độ, ứng dụng, môi chất, áp suất) và chứng chỉ".
- Còn sót: CSS `.stamp-letter` (dòng ~478) và `renderContext` trong `app/app.js` vẫn tạo huy hiệu cho `#contextValues` — phần tử này không còn trong giao diện nên không hiện ra; để nguyên.

### 2026-11-17 · Claude (dây tết chèn: hộp chi tiết như bìa gasket)
- Hộp chi tiết dây tết chèn dùng chung khung với bìa gasket: `dialog.detail-dialog`, `detail-top` (nhóm hàng / tên / phụ đề), cột trái `detail-sidebar` (ảnh, nút "Datasheet kỹ thuật", "Xem trên <hãng>", "Sao chép tên sản phẩm"), cột phải 7 mục `profile-section-card` đánh số: Nhận dạng · Thành phần và cấu trúc · Giới hạn vận hành (STAMP + tốc độ trục) · Môi chất và ứng dụng · Quy cách sản phẩm · Tiêu chuẩn và chứng nhận · Nguồn dữ liệu.
- Đã xóa CSS cũ `.gland-dialog*`; thêm `.gland-source-list`.
- `tools/test-gland-packing-ui.js` kiểm tra khung chi tiết (cùng class với `#detailDialog` của bìa gasket, có ảnh, nút tài liệu chính, 7 mục, đóng được).

### 2026-11-17 · Claude (dây tết chèn: tiêu chí STAMP + Speed)
- Chủ dự án xác nhận với kỹ thuật: dây tết chèn lọc theo **STAMP + tốc độ trục** là đủ.
- Cột tiêu chí theo thứ tự: S Tiết diện dây → T Nhiệt độ → A Ứng dụng (loại thiết bị: van / bơm quay / tịnh tiến / máy quay khác) → M Môi chất, M pH → P Áp suất → Sp Tốc độ trục; dưới cùng là Hãng và Tồn kho. Huy hiệu chữ cùng màu với STAMP của bìa gasket (`.gland-stamp-*` trong `app/styles.css`).
- Bỏ ô lọc "Ứng dụng" dạng chữ tự do (32 giá trị trùng ý). Ứng dụng vẫn tìm được qua ô tìm kiếm và vẫn hiện trong chi tiết sản phẩm.
- `app/app.js` dòng 1651: phụ đề cột tiêu chí của dây tết chèn đổi sang "theo STAMP … và tốc độ trục".

### 2026-11-17 · Claude (dây tết chèn: bỏ hình vẽ, sắp lại tiêu chí)
- Theo yêu cầu chủ dự án: mã chưa có ảnh (hiện là K54G) hoặc ảnh lỗi tải → ô ảnh để trống (`.gland-photo-empty`), không vẽ minh họa nữa. Đã xóa hàm vẽ SVG khỏi `app/gland-packing-finder.js`.
- Cột "Tiêu chí xác định": tiêu chí kỹ thuật lên trước (Loại thiết bị → Môi chất → Nhiệt độ → Áp suất → Tốc độ → pH → Tiết diện → Ứng dụng), sau dòng ngăn "Hãng và tồn kho" mới đến Hãng sản xuất, Tình trạng tồn kho. CSS: `.gland-filter-divider` trong `app/styles.css`.
- K54G: không tìm thấy mã này trong tài liệu KLINGER nào; đang chờ chủ dự án cho biết nguồn gốc mã.

### 2026-11-17 · Claude (ảnh dây tết chèn từ PDF hãng)
- Chủ dự án duyệt lấy ảnh từ PDF cho các mã chưa có ảnh trên web. Đã cắt ảnh từ: datasheet KLINGER K25, K4322, K3222 (trang 1); catalogue KLINGER 2014 trang 212 (K54S); catalogue VALQUA ZY03 trang PDF 22, ảnh có chú thích "No.6232" (đối chiếu vị trí chú thích với ảnh).
- Ảnh lưu dạng webp ở `app/assets/gland-packing/<id>.webp` (~60 KB tổng), được `tools/build/build-standalone-html.js` nhúng base64 vào HTML (như gioăng xoắn). Database: `images[].file` + `pageUrl` (PDF gốc) + `page`. Validator bắt file phải nằm trong `app/assets/` và tồn tại.
- 16/17 mã có ảnh. **K54G không gán ảnh**: catalogue KLINGER 2014 không có mã này và bản ghi đang ghi chú "chưa xác minh mã".
- Ghi chú phụ: nguồn kỹ thuật của VALQUA 6232 đang ghi `page: 33`, trong khi mô tả 6232 nằm ở trang PDF 22 — nên kiểm tra lại khi review dữ liệu.
- `tools/test-spiral-images.js` lỗi từ trước (thiếu `tmp/nozzle-validation/node_modules/jsdom`), không liên quan.

### 2026-11-17 · Claude (ảnh thực tế dây tết chèn)
- Thêm trường `images: [{ url, pageUrl, title, retrievedAt }]` vào bản ghi database (chỉ lưu link ảnh trên web hãng, không lưu file). Validator bắt `url` và `pageUrl` phải là https.
- 11/17 mã có ảnh thật: KLINGER K10, K4313; Chesterton 1724, 1400R, 1730, 412-W, 1760, DualPac 2211; TEADIT 2000, 2202; VALQUA 7202. Đã xem từng ảnh, đúng sản phẩm.
- 6 mã chưa có ảnh riêng trên web hãng (KLINGER K25, K4322, K54S, K54G, K3222; VALQUA 6232 — trang VALQUA không còn mã này) → giữ hình minh họa.
- Thẻ hiện ảnh hãng; ảnh lỗi tải thì tự quay về hình minh họa. Hộp chi tiết có link "Trang hãng có ảnh sản phẩm".
- `database/reports/migration/runtime-baseline.json` cập nhật: chỉ `GLAND_PACKING_DATA` đổi (thêm `image_url` / `image_page_url`), phần còn lại trùng khớp.
- Ảnh tải trực tiếp từ web hãng → cần mạng; nếu hãng đổi đường dẫn ảnh, thẻ tự về hình minh họa.

### 2026-11-17 · Claude (phạm vi)
- Chủ dự án chốt: phạm vi workspace này là **chỉnh `Material-Finder.html` và bổ sung dữ liệu vào `database/`**. Deploy lên web thực tế là phần việc khác.
- 3 việc trước khi deploy (bỏ admin mật khẩu cứng, thay 246 đường dẫn `C:/Users/...`, đổi tên `index.html`) được ghi trong bản thiết kế, mục 8, để phần deploy làm.

### 2026-11-17 · Claude (dây tết chèn: so sánh)
- Dây tết chèn có nút "+ So sánh" (dùng `app/product-compare.js`), bảng so sánh 11 thông số. Như bìa gasket: chi tiết mở bằng cách bấm ảnh hoặc tên sản phẩm.
- `tools/test-gland-packing-ui.js` kiểm tra luôn luồng so sánh.

### 2026-11-17 · Claude (gioăng xoắn: tìm kiếm + so sánh)
- Biểu tượng tìm kiếm của gioăng xoắn nay nằm trong ô (thêm class `search-icon`).
- Viết `app/product-compare.js` (`UniversalProductCompare.attach`) — trước đó gioăng xoắn gọi công cụ này nhưng nó chưa từng tồn tại, nên nút so sánh không hiện. Dùng lại giao diện so sánh của béc phun (khay "So sánh đã chọn", bảng). Tối đa 4 sản phẩm.
- Đã thêm `product-compare.js` vào `app/index.template` và một khối inline trong `Material-Finder.html` (trước `spiral-wound-finder.js`).
- Test mới: `tools/test-spiral-compare-ui.js` (Chrome headless).

### 2026-11-17 · Claude (giao diện dây tết chèn)
- Theo yêu cầu chủ dự án: giao diện tết chèn nay dùng cùng khung với bìa gasket (thanh tìm kiếm + ô "Dòng phù hợp" ở đầu, lưới thẻ `material-card`, hộp giới hạn, nút cuối thẻ). Sửa `app/gland-packing-finder.js`.
- Chưa có ảnh sản phẩm → thẻ vẽ minh họa vòng dây tết theo màu hãng kèm mã. Bỏ nhãn "Cần xác minh" trên từng thẻ; chỉ sản phẩm `reviewed` có nhãn "Đã duyệt", kèm ghi chú chung. Nút "Sao chép tên" chuyển vào hộp chi tiết.
- Test cập nhật: `tools/test-gland-packing.js`, `tools/test-gland-packing-ui.js` (so số cột với bìa gasket, ô tìm kiếm có biểu tượng bên trong).

### 2026-11-17 · Claude (review cuối giai đoạn 1)
- Review độc lập: không có lỗi nghiêm trọng; đã sửa 2 lỗi quan trọng: (1) `migrate-runtime.js` từ chối chạy lại danh mục đã xong trừ khi `--force`, và khi chạy thì giữ `status`/`applications`/`notes`/ngày sửa và bản ghi thêm tay; (2) validator kiểm tra `legacy` (trùng id/thứ tự, biến không tồn tại).
- Ghi chú cho giai đoạn 2: web chỉ hiển thị `sources` của bản ghi database, không hiển thị link trong `specifications` (còn đường dẫn ổ C).

### 2026-11-17 · Claude (giai đoạn 1 · Task 9)
- Đổi so với kế hoạch: `materials-data.json` có 174 sp nhưng app thực chạy 172. Hai bản ghi KLINGER C-4243, C-4433 làm vỡ giao diện (app.js coi mọi sp hãng KLINGER là bản ghi KLINGER_DATA) nên được giữ ở `database/_incoming/gasket-sheet/` (`legacy.runtime: false`), không lên app. Baseline gioăng tấm = đúng những gì app chạy (172).
- Thêm `tools/build/build-standalone-html.js`: đồng bộ **một chiều** app/ → `Material-Finder.html`. **Không dùng** `tools/rebuild-catalog-bundles.js` (chép ngược HTML → app/, sẽ ghi đè dữ liệu sinh từ database).
- Bộ sinh dữ liệu viết ảnh base64 lặp lại một lần (KTR/JAC từ 14 MB về 1 MB).
- Kiểm tra trên trình duyệt: không lỗi console; gioăng tấm 231, béc phun 250, đệm khớp nối 64, khớp nối trục 17, tết chèn 17, gioăng xoắn 36, CinchSeal 10, motor 6; 11 mã tồn kho hiện nhãn và lên đầu.
- Việc dở của ChatGPT: chặn ổ trục có dữ liệu (5 sp) nhưng `app/app.js` chưa gọi `BearingIsolatorFinder`, nên dòng này chưa hiện kết quả.

### 2026-11-17 · Claude (giai đoạn 1 · Task 8)
- Công cụ `node tools/validators/check-links.js` (chỉ báo cáo, không chặn build) → `database/reports/verification/link-check.json`.
- Lần chạy đầu: 360 link, 246 mở được, 114 không mở được. **103 link KLINGER Áo (klinger.co.at) trả 404** — trang Material Selector và PDF datasheet cũ đã đổi địa chỉ. Còn lại: Garlock 2, KIDUCO 2, Flexitallic 3 (chặn kiểm tra tự động, 405), TaeHwa 1, Kukil 1, KLINGER khác 2 (quá thời gian).

### 2026-11-17 · Claude (giai đoạn 1 · Task 7)
Link thay cho 4 catalogue trên ổ C (trong `sources` của bản ghi database; dữ liệu runtime cũ giữ nguyên):
- TOMBO → PDF chính thức NICHIAS E03 (3/2025) — **khác phiên bản** bản đã trích.
- Valqua → bản nhà phân phối justin.jp — **trùng byte** bản đã trích.
- TAEHWA → trang tải tài liệu trên Komachine — web hãng không truy cập được, chưa xác nhận phiên bản.
- JEIL → không có link; ghi chú "catalogue do hãng cung cấp trực tiếp" (20 mã).
- Validator nay chặn mọi nguồn trỏ tới ổ đĩa (`C:/…`, `file:`).

### 2026-11-17 · Claude (giai đoạn 1 · Task 6)
- Danh mục tồn kho nay ở `database/kiduco/stock-policy.json` (11 mã bìa, kèm chiều dày).
- Khối `INVENTORY_DB` trong `app/app.js` nằm giữa `BEGIN/END GENERATED: stock-policy`, sinh bằng `node tools/build/build-stock-policy.js`. Không sửa tay khối này.
- `getStockInfo()` chỉ tra theo id sản phẩm, bỏ luật ghép tên; test chứng minh kết quả y như luật cũ cho mọi sản phẩm gioăng tấm.

### 2026-11-17 · Claude (giai đoạn 1 · Task 2–5)
- Toàn bộ 638 sản phẩm của 12 biến dữ liệu runtime đã ở `database/catalogs/` (status `needs-review`).
- File `app/*-data.*` giờ **sinh từ database**: `node tools/build/build-runtime-data.js --all`. Không sửa tay; không chạy `tools/build-nozzle-data.py` để ghi đè.
- Test `tools/tests/runtime-parity.test.js` bắt buộc dữ liệu sinh lại khớp baseline `database/reports/migration/runtime-baseline.json`.
- `tools/build-single-file.js` đang lỗi với `Material-Finder.html` hiện tại (lỗi có từ trước) — Claude xem ở Task 9.

### 2026-11-17 · Claude (giai đoạn 1 · Task 1)
- Làm trên nhánh `claude/giai-doan-1`.
- Thêm hãng `champion`, `kukil-innot`, `ningbo-sunwell` (chủ dự án duyệt).
- 17 sản phẩm tết chèn đều về `needs-review`; sinh lại `app/gland-packing-data.js`.
- `workspace-layout.test.js` cho phép thư mục `.superpowers` (sổ theo dõi tiến độ, không vào git).

### 2026-11-17 · Claude (kế hoạch giai đoạn 1)
- Chủ dự án giao Claude làm toàn bộ việc chuyển dữ liệu.
- Viết kế hoạch `docs/superpowers/plans/2026-11-17-giai-doan-1-chuyen-du-lieu.md`, đang chờ duyệt.
- Phát hiện: `app/materials-data.json` có 174 sản phẩm nhưng `app/materials-data.js` chỉ có 172 (thiếu `k-c-4243`, `k-c-4433`). Kế hoạch lấy JSON làm chuẩn.

### 2026-11-17 · Claude
- Khởi tạo git cho thư mục `outputs`, commit đầu tiên chụp lại toàn bộ trạng thái hiện có (kể cả phần ChatGPT đã làm tới ~11:17).
- Tài liệu gốc dạng nhị phân (PDF, ảnh trang catalogue) **không** đưa vào git — xem `.gitignore`. Chúng vẫn nằm nguyên trên máy.
- `Material-Finder.html` không đưa vào git vì là file sinh tự động.
- Sửa `tools/tests/workspace-layout.test.js` để cho phép `.git` và `.gitignore` ở thư mục gốc.
- Bản thiết kế web tra cứu online đã được duyệt: `docs/superpowers/specs/2026-11-17-web-tra-cuu-online-design.md`.
