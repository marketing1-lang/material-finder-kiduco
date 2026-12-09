# Nhật ký bàn giao — Claude

Chỉ Claude ghi vào file này. Codex/ChatGPT ghi vào `NHAT-KY-CODEX.md`.
Bảng việc chung: `BANG-PHAN-VIEC.md`. Mục cũ hơn 2 ngày chuyển sang `luu-tru/`.

Mẫu một mục (mới nhất ở trên cùng):

```
### YYYY-MM-DD · <AI> (<tên việc ngắn>)
- Đã làm: …
- Còn dở / bỏ qua và lý do: …
- Kiểm tra: lệnh đã chạy và kết quả.
- Yêu cầu cho bên kia: … (ghi "không" nếu không có)
```

### 2026-12-09 · Claude (hộp số TECO)
- Đã làm (chủ dự án: "sếp tôi bảo bổ sung thêm dữ liệu của hộp số hãng teco"):
  - Hãng mới `teco` (TECO (Motovario)) trong `database/_system/brands.json`.
  - Tải 4 catalogue từ industrialproducts.teco.com.tw vào `database/sources/teco/gear-motor/` (không vào git; zip VSF đã giải nén). Catalogue in tên Motovario, là công ty con của TECO.
  - `tools/import-gear-motor-teco.py` bóc bảng chọn vào `database/_incoming/gear-motor/teco-catalogues.json`. Kết quả: B 3.329 hàng, H 5.356 hàng, VSF 3.227 hàng; PBH gồm 12 cỡ và 3.420 hàng hiệu năng (6 tốc độ vào).
  - Kiểm tra chéo: M2·n2/9550 khớp công suất động cơ (trừ 4 hàng làm tròn / trục vít hai cấp); PBH: n1/i ≈ n2.
  - `tecoRecords()` trong `tools/build-gear-motor-catalog.js` tạo 7 bản ghi `needs-review`: teco-ba-helical-bevel, teco-b-helical-bevel, teco-ha-helical, teco-h-helical, teco-nmrv-worm, teco-nmrv-power-worm, teco-pbh.
  - Bảng chọn ghi đủ mọi hàng. Điểm gợi ý chỉ lấy f.s. ≥ 1,0. PBH dùng Pn1 ở 1400 v/ph; bảng vẫn giữ đủ 6 tốc độ.
  - Ảnh cắt từ bìa catalogue.
- Còn dở / bỏ qua:
  - Bảng kích thước, và bảng hộp số trần IB/IH (B trang 102–104, IH032) chưa bóc.
  - Dòng S (gắn trục), NMRX, SW không có catalogue trên trang TECO nên chưa đưa vào.
  - Catalogue năm 2016 (PBH 2018): cần TECO xác nhận mã còn sản xuất.
  - `app/gear-motor-data.js` tăng lên khoảng 2 MB.
- Sửa thêm: `tools/tests/workspace-layout.test.js` chấp nhận `README.md` (kho GitHub) và `.wrangler/` (cache deploy, nay có trong `.gitignore`).
- Kiểm tra: validator 1.299 sản phẩm; foundation 10/10; gear-motor-data 10/10; `test-gear-motor-ui.js` đạt; `run-tests.js --nhanh` 15/15.
- Yêu cầu cho bên kia: Codex/Antigravity có thể bóc tiếp bảng kích thước TECO nếu chủ dự án cần.

### 2026-12-09 · Claude (đưa bản mới lên Cloudflare và GitHub)
- Đã làm (chủ dự án yêu cầu):
  - Cloudflare: Worker tên thật là `kiduco-tra-cuu-ky-thuat` (đã đổi từ `curly-thunder-23d1`), https://kiduco-tra-cuu-ky-thuat.marketing1-fbc.workers.dev. Đưa `dist/web` lên bằng `npx wrangler@4 deploy --assets dist/web --name kiduco-tra-cuu-ky-thuat --compatibility-date 2026-11-01` (chỉ file tĩnh, như bản kéo thả cũ; chưa dùng worker.mjs / kho KV vì `wrangler.toml` còn ô DIEN_…). Đã sửa tên trong `tools/cloud/wrangler.toml`.
  - GitHub: remote `github` = https://github.com/marketing1-lang/material-finder-kiduco (công khai, chủ dự án đồng ý). Gộp lịch sử cũ của kho (chỉ README) bằng một commit gộp, không ghi đè; đẩy `main`.
- Còn dở: chưa bật Cloudflare Access (trang ai có link cũng xem được); kho phiếu phản hồi chưa chạy trên Cloudflare.
- Kiểm tra: ba file dữ liệu trên web trùng md5 với `dist/web`; `git ls-remote github main` = HEAD.
- Yêu cầu cho bên kia: Từ nay commit xong có thể `git push github main`; không push --force.

### 2026-12-09 · Claude (điền ô trống, đợt 4: Deublin, Yamei, Oiles)
- Đã làm (chủ dự án: "tiếp tục hoàn thiện các mục còn trống khác"):
  - Khớp xoay Deublin: builder đọc 761 trang mã trong sổ nghiên cứu của Codex (`deublin-research.json`, không sửa sổ). Mỗi họ có bảng `selector-models`; 728 mã tìm được theo mã. Số theo mã chỉ điền ô trống (`from_models: true`), không đè số catalogue: thêm 156 giá trị, 0 giá trị cũ đổi. Giới hạn từ sổ tay vận hành cho 6500–6700, 9000, 6005, 7000; ZAP 1100 bar. Họ còn trống giới hạn: 32 → 12.
  - Bơm Yamei: vật liệu cho 11 dòng, kiểu phớt cho 10 dòng, nhiệt độ tối đa 150 °C cho SJB, theo trang KIDUCO (bảng `KIDUCO_PAGE` trong `tools/build-valve-pump-catalog.js`, chỉ dùng khi hãng và sổ nghiên cứu trống).
  - Bạc lót Oiles: dung sai lỗ lắp H7 (nhám 6.3) cho 8 loại; dung sai trục và nhám trục 1.6 cho 6 loại, theo bản vẽ trong PDF hãng. Tấm, ray, vòng chặn không có trục nên để trống.
- Còn trống: 12 họ Deublin (cm-b-combo, bd, integrated-packages, 1600, 9200, 1800, 1895, 20709, 22, n, fs, dms): không thấy giới hạn môi chất. Yamei IH, YL, YMDF, FJX, BW chưa có vật liệu; 17 dòng chưa có phớt. VALQUA 7202/6232 trang cũ 404, chưa tìm lại PDF.
- Lệch nguồn: Deublin 2200 khí: catalogue 10 bar, một trang mã ghi 70 bar; giữ 10 bar, có ghi chú.
- Kiểm tra: validator 1.292 sản phẩm; foundation 10/10; `node tools/run-tests.js` 45/45 bước đạt.
- Yêu cầu cho bên kia: Không.

### 2026-12-09 · Claude (bảng theo cỡ khớp nối JAC)
- Đã làm (chủ dự án đồng ý tải catalogue tổng JAC, lưu `database/sources/jac/shaft-coupling/jac-general-catalogue-kr.pdf`, không vào git):
  - `size_tables` cho JAC Gear (SSM, CCM, GD, GDL: 41 cỡ), Grid (23 cỡ), Rubber RF (10 cỡ), Tire (11 cỡ). Trích từ lớp chữ bản tiếng Anh, xem đối chiếu với bản tiếng Hàn (bản ảnh).
  - Sai lệch cho phép cho Rubber, Tire, Disc. GD / GDL sửa thành đến GDL140, 92.100 kgf·m (trước ghi đến GDL120).
- Còn trống: nhiệt độ JAC Grid, Disc, Flex, Composite; độ cứng và mô-men cực đại đệm CR. Đã xem các trang giới thiệu của Disc, Grid, Rubber, Tire, Jaw, Composite trong bản Hàn: không ghi. JAC-Flex không có trong catalogue này, vẫn chưa có bảng theo cỡ.
- Chỗ in lỗi đã ghi chú trong bảng: GD70 in "1,3776" ở cả hai bản, hiểu là 13.776 kgf·m; JAC-445 đường kính ngoài 455 (Anh) / 445 (Hàn).
- Kiểm tra: `node tools/run-tests.js --nhanh` 15/15; giao diện: shaft-coupling, all-details, web-folder, product-line-menu đạt. Các bài giao diện khác không chạy lại (đợt trước 45/45).
- Yêu cầu cho bên kia: Không.

### 2026-12-09 · Claude (điền ô trống, đợt 3)
- Đã làm (chủ dự án: "tiếp tục hoàn thiện các thông tin còn trống"):
  - Bạc lót: độ nhám trục cho 35 họ và độ cứng trục cho 20 họ (16 SKF, 5 INA trừ độ cứng E50, 14 igus chỉ độ nhám); dung sai trục / lỗ lắp cho 12 họ SKF dạng ống và có vai. Nguồn là catalogue hãng trong `database/sources`, bảng số nằm trong `tools/build-bushing-catalog.js`.
  - Marzorati Hygienic: tỉ số 0.5–5 và bảng mô-men, tốc độ vào, hiệu suất (trang 9). Ghi chú cũ "chỉ có mô tả và bảng kích thước" là sai, đã sửa.
  - JAC: đệm CR tối đa 90 °C cho 13 cỡ (hãng trả lời hỏi đáp về CR3545, 2020); kiểu Rubber NBR chịu lạnh tới −45 °C (hãng trả lời 2014). Bộ lọc nhiệt độ: hãng chỉ nêu trần thì nhận từ 20 °C trở lên.
  - Sửa lỗi có từ trước: cửa sổ chi tiết đệm khớp nối tràn ngang trên điện thoại.
- Còn trống:
  - Không thấy số trong nguồn đã đọc: nhiệt độ RINGFEDER, REACH (catalogue ảnh, đọc bằng OCR), xích thép CKS, Kyushu CBS / BS / FM / HR, khớp JAC Grid / Disc / Flex / Composite; nhiệt độ thấp nhất Chesterton; KLINGER K54G (không tìm thấy mã này); CinchSeal 9700.
  - Trang cũ của Yamei đã mở đều 404; trang VALQUA 7202, 6232 đang bảo trì (503), cần mở lại.
  - Độ nhám / độ cứng trục: Oiles và KIDUCO chưa có; ELGOTEX-WA hãng không nêu riêng.
  - FB-090 / FB-092: các nơi bán ghi số khác nhau nên không điền. Catalogue tổng JAC (37 MB) chưa tải, chờ chủ dự án đồng ý.
- Lệch nguồn, chưa sửa: CKS CS22 bề rộng ngoài bản ghi 65–415 mm (dẫn trang web hãng), catalogue ghi 70–420 (A, trang 168) và 70–415 (B, trang 170).
- Kiểm tra: `node tools/run-tests.js` 45/45 bước đạt; validator 1.292 sản phẩm.
- Yêu cầu cho bên kia: Không.

### 2026-12-09 · Claude (bổ sung tiếp các ô còn trống)
- Đã làm (chủ dự án: "tiếp tục hoàn thiện các mục còn lại"):
  - Khóa trục côn: đủ bảng kích thước và mô-men cho 67/67 họ. 12 họ MAV theo catalogue MAV Standard C07 (MAV 2005 sửa thành trục 18–1000 mm, mô-men đến 2.488.000 Nm); ETP TECHNO, POWER, MINI, CLASSIC, EXPRESS R theo trang từng cỡ trên etp.se. ETP-POWER 0…70 °C. ETP-MINI kẹp cơ khí, trước ghi nhầm thủy lực.
  - Cáp xích CKS: trường mới `hole_diameter_max_mm` (Dmax) cho 11 mã -B, hiện thay "Chiều cao trong"; CS180-B có kích thước theo catalogue trang 204.
  - CinchSeal: trục 38,1–87,3 mm cho 7520, 7550, 7850, Poly Split; độ đảo 6,35 mm cho 7520, 7850. Tết chèn: K54S và Chesterton 1400R nhiệt độ thấp nhất −240 °C.
- Còn trống (chưa thấy số trong nguồn đã đọc):
  - Nhiệt độ: RINGFEDER, REACH, ETP-MINI, xích thép CKS, khớp nối JAC (trừ Gear), Kyushu CBS / BS / FM / HR (HR trang 1, 3 và FM trang 1, 3–6 chưa xem); nhiệt độ thấp nhất Chesterton 1724, 1730, 1760, 2211, 412-W (412-W chưa đọc lại) và VALQUA 7202, 6232 (chỉ xem qua kết quả tìm kiếm).
  - Áp suất 16 họ bơm Yamei; trục và độ đảo CinchSeal 9700, cartridge, airless, chopper; áp suất MICRO-TEC II; lỗ CK110-B (không thấy trong catalogue); KLINGER K54G (chưa xác minh được mã).
  - Giảm chấn JAC CR; Marzorati RA / NRA (chỉ có đồ thị); FB-090 / 090F / 092 / 092F; van Reineke; phớt Polytop, Roll Balance, SLUDGE-PAK, 3 phớt khí nén KIDUCO: không tìm thêm được hoặc chưa tra lại đợt này.
  - Mâu thuẫn nguồn đã ghi chú: CinchSeal 7850 (web: dạng tách, tờ rơi: nguyên khối), CS250-B (hai số Dmax 200 và 20).
- Kiểm tra: `node tools/run-tests.js` 44/45 bước đạt; bước lỗi `test-cable-drag-chain-ui.js` còn chốt CS180-B không có bảng, đã sửa kỳ vọng và chạy lại riêng: đạt. `tools/tests` 168/168; validator 1.292 sản phẩm.
- Yêu cầu cho bên kia: Không.

### 2026-12-09 · Claude (bổ sung thông số còn thiếu)
- Đã làm (chủ dự án: "bổ sung toàn bộ đi đã"; đồng ý tải từng nhóm tài liệu, PDF ở `database/sources/`, không vào git):
  - Khóa trục côn: bảng kích thước và mô-men từng cỡ (`size_tables`) cho 50/67 họ: 14 KTR, 15 MAV, 15 RINGFEDER, 5 REACH, ETP-EXPRESS. Trục và mô-men phải đạt trên cùng một cỡ; thẻ hiện cỡ phù hợp. REACH chép từ bảng ảnh, từng hàng đối chiếu Mt ≈ Ft · d/2.
  - Dải mô-men / trục đổi theo bảng: KTR 150, MAV 1072, MAV 6061, RfN 7003, 7005, 7007, 7012, 7012.2, 7015.0, 7515, REACH 19 (trước chỉ lấy trang đầu, đến 340 mm; nay 600 mm). Số cũ ghi trong ghi chú bản ghi. MAV 3012 / 3022 / 3023 là bộ khóa ngoài, trước ghi nhầm lắp trong.
  - Bạc lót: giới hạn theo cấp vật liệu cho GGB-DB và 12 dòng CNP-JDB. Van: đọc đúng "PN16/40" (KLINGER KHD-FSB 16 → 40 bar). Khớp nối JAC Gear: nhiệt độ mỡ bôi trơn.
  - Phớt Garlock: 33 dòng theo ba sổ tay của hãng. Model 88 nhiệt độ tối đa 93 → 204 °C (MILL-RIGHT V), GMP-II trục tối đa 101,6 → 127 mm.
  - Bơm Yamei: 7 dòng trang KIDUCO ghi "61,6 MPa", chủ dự án xác nhận là 1,6 MPa. Xử lý trong builder, không sửa `_incoming`.
- Còn dở / bỏ qua (chưa tìm thấy số trong nguồn đã đọc, để trống):
  - Bảng cỡ của 12 họ MAV (1061, 1062, 2005, 3003, 4061, 1008, 5061, 6901, 6902, 6002, 6903, 1261; đã có dải trục, mô-men và nhiệt độ) và 5 họ ETP; nhiệt độ RINGFEDER, REACH, ETP-MINI, ETP-POWER; mô-men ETP-EXPRESS R.
  - Áp suất 16 họ bơm Yamei; FB-090 / 090F / 092 / 092F; giảm chấn JAC CR; nhiệt độ Kyushu CBS, BS, FM, HR và xích thép CKS; mô-men Marzorati RA / NRA (chỉ có đồ thị); van Reineke theo dự án; phớt Polytop, Roll Balance, SLUDGE-PAK và 3 phớt khí nén KIDUCO gia công theo bản vẽ.
  - RfN 7012 cỡ 560 và RfN 7110 trục 42: Fax in không khớp T, giữ nguyên văn và ghi chú.
- Kiểm tra: `node tools/run-tests.js` 44/45 bước đạt, bước lỗi là `tools/tests`: `seal-data`, `locking-assembly-data`, `bushing-data` còn chốt theo bản nghiên cứu cũ. Đã sửa ba test (chỉ nhận thêm đúng các sổ tay / catalogue mới và giới hạn bạc lót theo cấp vật liệu), chạy lại `tools/tests` đạt 168/168. Sửa kỳ vọng của test khóa trục (dải theo bảng) và test phớt 300 °C (thêm Style 65). Validator 1.292 sản phẩm, foundation 10/10.
- Yêu cầu cho bên kia: Không.

### 2026-12-08 · Claude (điền nốt khớp nối trục từ catalogue KTR và JAC Disc)
- Đã làm (chủ dự án đồng ý tải hai catalogue; PDF ở `database/sources/{ktr,jac}/shaft-coupling/`, không vào git):
  - Bảng theo cỡ cho ROTEX (trang 29, 34, 36), RIGIFLEX-N (176–178), POLY-NORM (61, 63), JAC Disc A3 / E4 / G4 (trang in 23, 24). Cả 17 họ đã có mô-men, tốc độ, lỗ trục.
  - Nhiệt độ POLY-NORM: −30 đến +80 °C liên tục (NBR 78 Shore A).
  - Sửa số cũ: JAC Disc 74.700 → 128.173 Nm (số cũ là của cỡ 50, bảng còn tới cỡ 65), kèm tải hướng kính A3 và dịch dọc trục E4; lỗ trục RIGIFLEX-N 405 → 400 mm theo bảng trang 178.
- Còn dở / bỏ qua:
  - Nhiệt độ của 10 họ: JAC Gear, Grid, Disc, Flex, Composite, Rubber & Tire; Kyushu CBS, BS, FM, HR. Chưa tìm thấy trong nguồn đang có; app ẩn dòng này.
  - RADEX-N: bản ghi 20.400 rpm, catalogue trang 164 và 168 ghi 20.000. Chưa sửa vì chưa đối chiếu nguồn của số cũ.
  - RIGIFLEX-N cỡ 166: TKmax 38.000 (trang 176) và 32.000 (trang 178), ghi chú trong bảng.
- Kiểm tra: đối chiếu hàng KTR với lớp chữ PDF (RIGIFLEX-N, POLY-NORM, tốc độ ROTEX) không lệch; lỗ và mô-men ROTEX, bảng JAC đọc từ ảnh trang. `tools/test-shaft-coupling-ui.js` (thêm ROTEX, lỗ 285 mm), `node tools/run-tests.js` 45/45 bước đạt, validator 1.292 sản phẩm, foundation 10/10.
- Yêu cầu cho bên kia: Không.

### 2026-12-08 · Claude (điền số thay cho "Tra bảng chọn hãng")
- Đã làm (chủ dự án: "vẫn có thể điền vào mà, sao phải tra"):
  - Khớp nối trục: bỏ hẳn câu "Tra bảng chọn hãng". Điền mô-men, tốc độ, lỗ trục theo từng cỡ cho Kyushu Hasec NS, CBS, BS, FM, HR (bảng ảnh trên web hãng) và JAC Composite (catalogue trang 4). Có bảng theo cỡ thì cả ba yêu cầu phải đạt trên cùng một cỡ; thẻ hiện "Cỡ đạt". Thông số chưa có thì ẩn dòng.
  - Động cơ & hộp số: bóc bảng chọn Samyang Hypo Max, Gear Box (8 bảng 1H–4H, 1B–4B), CTW và bảng thông số Screw Jack vào `database/_incoming/gear-motor/samyang-outline-tables.json`. Ghi chú cũ "không có bảng chọn" là sai: chữ trong PDF là nét vẽ, không có lớp chữ.
  - Sửa builder: khi chạy lại, nó đọc bản ghi đã ghi nên dải công suất / tỉ số của 7 dòng bị rỗng. Small Geared, Planetary, Small Planetary lấy số từ trang KIDUCO, có ghi chú cần hãng xác nhận.
  - Bộ lọc: nhập cả công suất và tỉ số thì chỉ dòng có bảng chọn mới khớp (đúng thiết kế 2026-11-30).
- Còn dở / bỏ qua:
  - Khớp nối trục còn thiếu: tốc độ của ROTEX Standard và RIGIFLEX-N, lỗ trục của JAC Disc, nhiệt độ của 10 họ. Nguồn có khả năng có là catalogue KTR (~24 MB) và JAC Disc (~14 MB), chưa tải.
  - NFL (Kyushu) in một số cho hai đơn vị nên không đưa vào bộ lọc. Gear Box có vài ô catalogue in sai, giữ nguyên văn và ghi chú.
  - Chưa đụng: cỡ trục 15 họ khóa trục MAV, đồ thị mô-men Marzorati RA / NRA, bảng kích thước van.
- Kiểm tra: `tools/test-shaft-coupling-ui.js` (mới), `tools/test-gear-motor-ui.js` (thêm Hypo Max, CTW, Gear Box), `node tools/run-tests.js` 45/45 bước đạt, validator 1.292 sản phẩm, foundation 10/10.
- Yêu cầu cho bên kia: Không.

### 2026-12-08 · Claude (hoàn thiện app trước khi triển khai)
- Đã làm (chủ dự án: "bỏ hết mấy mục chưa có dữ liệu này đi, hoàn thiện phần mềm, test lỗi trước khi triển khai lên cloudflare và github"):
  - Menu chỉ còn 27 dòng đã có dữ liệu (1.292 mục). Định nghĩa dòng và danh mục trong database vẫn giữ; có dữ liệu thì dòng tự hiện lại.
  - Nhãn "Đã kiểm tra" ở mọi dòng: `tools/build-review-data.js` → `app/review-data.js`, hiện bằng `app/review-badge.js`. Nút phiếu đề xuất mở được ở mọi dòng.
  - Bài quét mới `tools/test-all-details-ui.js`: mở mọi hộp chi tiết ở mọi dòng, bắt link hỏng, chữ hỏng, JSON thô, lỗi JavaScript; kèm mọi cặp gioăng × môi chất.
  - Lỗi bài quét tìm ra, đã sửa ở nguồn:
    - 339 link trỏ vào ổ đĩa máy (Valqua, TOMBO, TAEHWA, JEIL) đổi sang link công khai; JEIL không có link công khai thì bỏ link.
    - 116 giá trị `[object Object]` của gioăng tấm khôi phục từ bản bóc gốc trong `database/sources`.
    - 51 ghi chú Frenzelit / JEIL là JSON thô hoặc tiếng Anh nội bộ, 76 ghi chú cáp xích có chữ "null": viết lại, giữ nguyên số.
    - Bạc lót: cảnh báo igus "undefined", mục lắp ghép và độ nhám hiện JSON thô.
  - Deublin 54 Series (yêu cầu của Codex): hàng "only if … ≤10 bar" và hàng chỉ cho ren NPT không còn là giới hạn chung. Giới hạn lấy từ brochure GIB 252 trang 3 (150 psi, 1.500 rpm). Đối chiếu trước / sau: chỉ họ này đổi giới hạn.
  - Dựng lại catalog khớp nối xoay từ hồ sơ Codex đã sửa: cập nhật 2620, HPS, 157 và hết cảnh báo mất dấu tiếng Việt ở 54, 1108, Type Super G / GR / GRX / CXF.
- Còn dở / bỏ qua:
  - Đồ thị áp suất – tốc độ trang 18 của 54 Series chưa số hóa theo cỡ; bộ lọc dùng số của brochure. Mốc 1.000 RPM cho Duoflow hiện ở cảnh báo, chưa vào bộ lọc.
  - Chưa triển khai: `tools/cloud/wrangler.toml` còn các chỗ `DIEN_…` chủ dự án phải điền; repo chưa có remote GitHub.
  - Chưa bản ghi nào được duyệt nên chưa thấy nhãn "Đã kiểm tra" trên dữ liệu thật.
- Kiểm tra: `node tools/run-tests.js` 44/44 bước đạt; validator 1.292 sản phẩm; foundation 10/10; bài quét 1.292 hộp chi tiết và 424.116 cặp gioăng × môi chất không còn lỗi.
- Yêu cầu cho bên kia: Codex sửa 3 chuỗi còn mất dấu tiếng Việt trong `database/_incoming/rotary-joint/` (2 ở `deublin-research.json`, 1 ở `kjc-research.json`; chưa lên app).

### 2026-11-30 · Claude (Bạc lót tự bôi trơn lên catalog + app)
- Đã làm (theo `docs/superpowers/specs/2026-11-30-bushing-design.md`, chủ dự án duyệt "Duyệt, làm đi"; dữ liệu nguồn là bản bóc của Codex, không sửa `*-research.json`):
  - `database/_incoming/bushing/material-groups.json` (mới): 7 nhóm vật liệu, mỗi họ đúng một nhóm, kèm câu trích nguồn làm căn cứ.
  - `database/_system/brands.json`: thêm oiles, skf, ggb, schaeffler ("Schaeffler (INA)"), igus → 50 hãng.
  - `tools/build-bushing-catalog.js` (mới) → `database/catalogs/industrial/bushing/products.json`:
    - 85 họ (KIDUCO 26, Oiles 14, SKF 16, GGB 8, Schaeffler 6, igus 15), 9.989 hàng chỉ mục cỡ; áp sổ sửa;
    - mỗi điều kiện bôi trơn là một hàng giới hạn riêng (khô / có bôi trơn), không gộp;
    - bảng hệ inch quy đổi ×25,4 và gắn cờ `inch`; bảng ấn bản cũ / đặt riêng gắn cờ và mặc định không tìm.
    - `category.json` chuyển `complete`.
  - `tools/extract-bushing-images.py` (mới): 83 ảnh `app/assets/bushing/` (81 ảnh sản phẩm, 2 bản vẽ); GGB DP11 và GGB-DB không có ảnh.
  - `tools/build-bushing-data.js` (mới) → `app/bushing-data.js`.
  - `app/spec-line-finder.js`: thêm kiểu lọc `sizePick` / `sizeOld` / `limitsPick`, ô chọn có nhãn (`choices`), dòng "Mã khớp" và "Đạt: <điều kiện>" trên thẻ.
  - Nối vào `app/app.js` (ACTIVE_LINE_CONFIG, SPEC_LINES, nguồn đếm), `app/index.template`, `build-standalone-html.js` (ảnh nhúng), `tools/editor/lines.js`; ghi chú phát hành.
- Còn dở / bỏ qua:
  - 17 họ chưa có giới hạn P/V vì nguồn không công bố (16 họ KIDUCO FB-09x / CNP-… và GGB-DB) → chi tiết ghi "Tài liệu chưa công bố", lọc theo điều kiện không hiện các họ này.
  - Chỗ lệch giữa trang KIDUCO và tài liệu hãng chỉ hiển thị, chưa quy đồng.
  - Chưa có tồn kho; mọi bản ghi `needs-review`.
- Kiểm tra:
  - `validate-database.js`: 1292 sản phẩm, 50 hãng.
  - `database-foundation.test.js` 10/10 (cập nhật số đếm).
  - `tools/tests/bushing-data.test.js` (mới) 4/4.
  - `tools/test-bushing-ui.js` (mới, cổng 9359):
    - 40 × 50 × 40 ra 12 họ, 5 hãng;
    - 40 × 44 × 40 → GGB 4040DU;
    - Oiles SPB ở 0,8 m/s chỉ đạt khi có bôi trơn;
    - tìm "4040DU" → đúng GGB DU;
    - so sánh, điện thoại không tràn ngang.
  - `node tools/run-tests.js`: 40/42 lần đầu (test-feedback-ui và test-product-line-menu-ui còn kỳ vọng cũ: ghi chú phát hành đầu tiên, bạc lót là ví dụ "chưa có dữ liệu" → đổi sang Thước đo); sửa xong chạy lại 6/6 bước liên quan đạt.
- Yêu cầu cho bên kia:
  - Codex: xin chứng từ hãng cho các họ KIDUCO đang lệch; bổ sung giới hạn P/V cho 17 họ trên nếu có nguồn; tìm ảnh GGB DP11 / GGB-DB.
  - Chủ dự án: kỹ thuật KIDUCO duyệt bản ghi qua trình biên tập.

### 2026-11-30 · Claude (kho phiếu phản hồi tập trung trên Cloudflare + ngày cập nhật trong app)
- Đã làm (chủ dự án duyệt `docs/superpowers/specs/2026-11-30-feedback-store-design.md`; checklist `docs/superpowers/plans/2026-11-30-chay-thu-checklist.md` Phần 1 + 2):
  - **Worker** `tools/cloud/worker.mjs`:
    - gửi phiếu (kiểm tra trường, độ dài, 30 phiếu / giờ / IP và thiết bị; mã thiết bị chỉ lưu bản băm);
    - "Phiếu của tôi";
    - API admin kiểm chữ ký Cloudflare Access RS256 (team, AUD, hạn, email trong `ADMIN_EMAILS` hoặc service token trong `ADMIN_SERVICE_TOKENS`; không tin tiêu đề email trần); đổi trạng thái cần `X-Requested-With`.
    - `wrangler.toml` (assets `dist/web`, KV `FEEDBACK`); `local-server.js` chạy tại chỗ.
  - **App:**
    - `proposal.js` gửi thẳng khi có máy chủ (bản một file không máy chủ → lưu tạm + xuất file như cũ);
    - "Phiếu của tôi" có trạng thái + ghi chú;
    - chuông 🔔 + bảng phiếu cho admin; `release-info.js` hiện ngày cập nhật + phiên bản + "Đã cập nhật gì".
  - **Phiên bản = băm nội dung app** (`tools/build/build-info.js`) để bản một file vẫn dựng y hệt (`--check`). Ghi chú phát hành ở `database/_system/release-notes.json`.
  - **Trình biên tập:**
    - "Kéo phiếu từ Cloudflare" qua service token (Client Secret chỉ lưu `tools/editor/.local.json`, không trả về trình duyệt), chấp nhận / từ chối → báo trạng thái về kho;
    - nút "Ghi chú phát hành".
  - **Hướng dẫn chủ dự án:** `docs/huong-dan/trien-khai-cloudflare.md`.
- Còn dở / bỏ qua:
  - Chưa đưa lên Cloudflare thật: cần chủ dự án làm Bước 1–5 của hướng dẫn (Access, service token, AUD / team domain, kho KV).
  - Đổi cách đưa lên: từ kéo thả sang `npx wrangler deploy` (kéo thả không gắn được kho phiếu).
- Kiểm tra:
  - `worker.test.js` 7 test (chữ ký giả / hết hạn / sai AUD / email lạ / tiêu đề email trần → 403).
  - `test-feedback-ui.js`: gửi → Mới → admin đổi Đã sửa → người gửi thấy; HTML trong phiếu hiện dạng chữ; không chữ ký thì không có chuông.
  - `test-editor-ui.js`: kéo phiếu qua proxy giả Access, secret không lộ, đánh dấu Đã sửa, ghi chú phát hành.
  - `node tools/run-tests.js`: 41/41 bước đạt.
- Yêu cầu cho bên kia: không.

### 2026-11-30 · Claude (hệ thống kiểm tra & chỉnh sửa dữ liệu — thay nút bánh răng cũ)
- Đã làm (chủ dự án duyệt thiết kế `docs/superpowers/specs/2026-11-30-data-review-editor-design.md`, kế hoạch `docs/superpowers/plans/2026-11-30-data-review-editor.md`):
  - **Sổ sửa** `database/corrections/<category>.json` + `tools/lib/corrections.js` (set / review / note).
    - Áp lại sau mỗi lần builder dựng; xung đột thì không áp.
    - 4 builder danh mục (gear-motor, valve-pump, rotary-joint, heat-insulation) gọi `applyInBuilder` trước khi ghi `products.json`.
    - Validator báo lỗi khi một sửa tay không còn trong `products.json`; sửa bằng `node tools/apply-corrections.js`.
  - **Trình biên tập cục bộ** `node tools/editor/serve.js` (127.0.0.1:4317):
    - Tìm sản phẩm mọi dòng; sửa trường có kiểm tra kiểu số và min ≤ max; Lý do + Nguồn bắt buộc.
    - Mở PDF đã lưu đúng trang; xem lịch sử sửa; đánh dấu Đã kiểm tra; thêm ghi chú.
    - Lưu tuần tự: sổ sửa → `products.json` → validator + database-foundation (lỗi thì hoàn tác y nguyên) → builder dòng (dòng migrate thêm baseline runtime) → HTML + `dist/web` → commit `[chu-du-an]`, chỉ gồm file sạch trước khi lưu.
    - Cảnh báo khi bảng phân việc có AI đang giữ danh mục.
  - **Nhập phiếu đề xuất:** tra id runtime của dòng cũ qua `legacy`, gợi ý trường đích, chấp nhận / từ chối (`_rejected.json`).
  - **App:**
    - Bỏ `initAdmin` (mật khẩu `KIDUCO` trong mã, chỉ lưu bộ nhớ, chỉ gioăng tấm) cùng hộp thoại và CSS `admin-*`.
    - `app/proposal.js`: nút "Đề xuất sửa dữ liệu" tự gắn vào mọi hộp chi tiết (lấy id qua `data-*-detail` / `data-product-id`). Nút bánh răng mở "Phiếu của tôi" và xuất file JSON.
    - Nhãn "Đã kiểm tra · người · ngày" cho dòng van, bơm, động cơ (thẻ, chi tiết, so sánh).
  - `AGENTS.md`: ngoại lệ `.html` cho `tools/editor/index.html`; mô tả `database/corrections/`.
- Còn dở / bỏ qua (theo thiết kế giai đoạn 1):
  - Chưa sửa từng ô bảng catalogue, chưa sửa ảnh, chưa thêm / xóa phần tử mảng.
  - Nhãn "Đã kiểm tra" mới có ở 3 dòng dùng khung chung + dữ liệu; các finder riêng (gioăng tấm…) vẫn ghi cứng "Cần xác minh" — làm dần.
- Kiểm tra:
  - `corrections.test.js` 5 test; `editor-save.test.js` 5 test.
  - `test-editor-ui.js` (bản sao tạm, cổng 9356/4398) và `test-proposal-ui.js` (cổng 9357) đạt.
  - Thử đầu-cuối: sổ sửa → builder dựng lại vẫn giữ sửa → validator đạt.
  - `node tools/run-tests.js`: 40/40 bước đạt.
- Yêu cầu cho bên kia: Codex / Antigravity — builder danh mục mới nào ghi `products.json` phải gọi `applyInBuilder(categoryId, records)` từ `tools/lib/corrections.js` trước khi ghi (validator sẽ chặn nếu quên). Không sửa tay `database/corrections/`.

### 2026-11-30 · Claude (Động cơ & hộp số giảm tốc: 6 họ → 42 mục, gợi ý cỡ theo bảng chọn hãng)
- Đã làm (chủ dự án: "codex đang làm bạc lót rồi, bạn làm cái động cơ và hộp số này đi"; chủ dự án cho phép tải 19 catalogue):
  - Nguồn: 44 trang KIDUCO + catalogue Nara Samyang (sygear.co.kr), Hyundai Crown Triton (bản lưu nhà phân phối), Marzorati RA / NRA / Hygienic. PDF ở `database/sources/{nara-samyang,hyundai,marzorati}/gear-motor/`, không vào git.
  - Bóc vào `database/_incoming/gear-motor/` (commit `f0e83b5`) bằng `tools/import-gear-motor-{kiduco,samyang,hyundai,marzorati}.py`. `tools/pdf_grid.py` đọc bảng có ô gộp theo nét kẻ vector, không OCR.
  - Catalog `industrial/gear-motor`: 42 mục — 18 dòng Samyang (giữ 6 ID cũ), 21 Hyundai (20 mã KIDUCO + 1 họ chứa bảng 200 mã), 3 Marzorati. Thêm hãng `hyundai`, `marzorati`.
  - Thiết kế `docs/superpowers/specs/2026-11-30-gear-motor-design.md`. Dòng chuyển sang khung `app/spec-line-finder.js`; thêm kiểu lọc chọn cỡ `pickPower` / `pickRatio`.
    - Nhập công suất + tỉ số → thẻ hiện "Gợi ý cỡ", lấy đúng ô bảng của hãng, không nội suy.
    - Ví dụ: 0,75 kW · 1/40 → MG153; 5,5 kW · 1/30 → HB180 843 N·m fB 1,4, khớp ví dụ chọn ở trang 34 catalogue.
  - Ảnh: 13 ảnh cắt từ PDF (`tools/extract-gear-motor-images.py`), 33/42 mục có ảnh.
  - Bỏ `NARA_SAMYANG_DATA` khỏi hệ migration (`tools/migration/line-config.js`, baseline, `runtime-parity.test.js`). `app/nara-samyang-{data,finder}.js`, meta runtime và `products.json` cũ chuyển nguyên văn vào `database/legacy/app-cu/gear-motor/`.
- Phát hiện sai trên trang KIDUCO (app dùng số của hãng, hiện cảnh báo):
  - MG135 ghi 1/5~1/100; catalogue chỉ 1/10–1/30 (0,75 kW, 1/40 trở lên là MG153).
  - MG181 ghi 3,7 / 5,5 / 7,5 kW ở 1/40–1/50; catalogue là MG205 / MG235 / MG270.
  - Hyundai HHI30-18-286TS ghi 2 cực; catalogue 1800 v/ph = 4 cực.
- Còn dở / bỏ qua:
  - Hypo Max, Small Geared, Planetary, Small Planetary, Gear Box, Screw Jack (bản scan), CTW chỉ mức họ: catalogue không có bảng chọn dạng chữ.
  - Đường cong mô-men Marzorati là đồ thị, chưa số hóa. Ô màu "chỉ dùng máy đỗ xe" trong bảng MX chưa phân biệt được.
  - 2 ô `*HW70` (máy đỗ xe) trong bảng HW chưa đọc được tự động; đã ghi vào ghi chú bản ghi.
  - Ảnh trang KIDUCO chưa tải (cần xin phép).
  - **Ghi rõ:** commit `f0e83b5` vô tình gồm một dòng "đang làm" của Codex trong `BANG-PHAN-VIEC.md` (Codex nhận việc bóc bạc lót, chưa commit). Không sửa lịch sử, chỉ ghi lại ở đây.
- Kiểm tra:
  - `tools/tests/gear-motor-data.test.js` 7 test.
  - `tools/test-gear-motor-ui.js` (cổng 9355) đạt.
  - Validator 1.207 sản phẩm / 45 hãng.
  - `node tools/run-tests.js`: 36/38 bước đạt lần đầu; 2 bước lỗi do test cũ (tiêu đề so sánh, thư mục `.vscode` của trình soạn thảo ở thư mục gốc — thêm vào danh sách thư mục công cụ của `workspace-layout.test.js`), đã sửa và chạy lại riêng: đạt (tools/tests 143/143, compare-uniform đạt).
- Yêu cầu cho bên kia: Codex / Antigravity — nếu có catalogue dạng chữ cho Planetary / Small Geared / Gear Box hoặc bảng mô-men Marzorati thì bóc vào `_incoming/gear-motor/`. Báo bộ phận web KIDUCO sửa trang MG135, MG181, HHI30-18-286TS.

### 2026-11-28 · Claude (bản web nhiều file `dist/web/` cho Cloudflare Pages)
- Đã làm:
  - Chủ dự án hỏi đưa lên Cloudflare. `Material-Finder.html` 32 MB vượt giới hạn 25 MB/file của Cloudflare Pages.
  - Chủ dự án đồng ý thêm một lệnh dựng riêng: `node tools/build/build-web-folder.js` → `dist/web/`.
    - Lệnh chỉ đọc `app/`: CSS / JS / ảnh thành file riêng, kèm băm nội dung `?h=` để trình duyệt nạp bản mới.
    - `runtime.js` cho `EMBEDDED_ASSETS` trỏ về chính file ảnh.
    - Không chép `app/sources`. Có thêm `_headers` (noindex, `index.html` no-cache).
    - Kết quả: 778 file, 26,6 MB, file lớn nhất `materials-data.js` 4 MB.
  - Bản một file và mọi dữ liệu giữ nguyên.
  - `AGENTS.md` thêm ngoại lệ `.html` duy nhất cho `dist/web/` (chủ dự án duyệt). `.gitignore` thêm `/dist/`. `workspace-layout.test.js` bỏ qua `dist`. `database/README.md` thêm lệnh.
- Còn dở / bỏ qua:
  - Chưa tạo tài khoản / project Cloudflare, chưa bật đăng nhập Cloudflare Access: việc của chủ dự án / IT.
  - Ngoài phạm vi việc này, ghi lại để biết:
    - 86 đường dẫn ảnh trong dữ liệu cũ trỏ tới file không có trong `app/` (gland-packing, materials pages).
    - `shaft-coupling-data.js` tự nhúng ảnh base64.
- Kiểm tra:
  - `tools/tests/web-folder.test.js` 4 test.
  - `tools/test-web-folder-ui.js` (cổng 9354): phục vụ `dist/web` qua HTTP, mở cả 36 dòng sản phẩm, không lỗi JS, không file nào trong `app/` bị rơi, 62 ảnh van là file riêng.
  - `node tools/run-tests.js`: 37/37 bước đạt.
- Yêu cầu cho bên kia: khi thêm dòng mới, chạy thêm `node tools/build/build-web-folder.js` nếu cần cập nhật bản web; không sửa tay `dist/`.

### 2026-11-27 · Claude (rà soát toàn diện ảnh + thông số van và bơm Yamei)
- Đã làm (chủ dự án: "hình ảnh và thông số hình như còn chưa chính xác hoặc thiếu quá nhiều, tiến hành kiểm tra 2 mục trên toàn diện"):
  - **Van KLINGER: thêm 19 họ** từ 2 PDF Codex đã tải nhưng chưa bóc:
    - 18 dòng trong *KLINGER Product Overview 2024*: KHD-FSB, KHD, KHD-MS, KHD-M, KHD-SG, KHD-TB, Lined Valve, KKD-81/82/83, District Heating, KSD, KSD-KG, KAD, KAD-BLGB, KRD, KFD, KPD. Bóc bằng `tools/import-klinger-valve-overview.py` → `_incoming/industrial-valve/klinger-overview-2024.json`.
    - Ballostar KHA (trang 10, 12–15) → `klinger-ballostar-kha.json`.
    - Nhiệt độ theo đế / lớp lót giữ nguyên văn. PN / Class chỉ là cấp danh nghĩa, không đưa vào bộ lọc áp suất. Khối tóm tắt, chứng nhận, ưu điểm chép nguyên văn. Mã trong dòng giữ kèm trang PDF.
  - **Ảnh van: từ 4 lên 62 trên 63 họ.** Cắt từ PDF đã lưu bằng `tools/extract-valve-images.py`, không tải thêm gì từ mạng:
    - SANKING 23: vùng ảnh của datasheet.
    - KLINGER overview 18: chụp vùng ảnh sau khi gỡ chữ, vì ảnh nhúng là mặt nạ đen.
    - Garlock 3: vùng khai báo tay trong `valve-image-crops.json`.
    - Reineke 14: bản vẽ catalogue, đánh dấu `kind: catalogue-drawing`.
    - Đã xem lại từng ảnh bằng ảnh ghép; ảnh trỏ về trang PDF.
  - **Bơm Yamei: hiện phần nghiên cứu trước đó bị bỏ sót:**
    - 19 bảng ví dụ đọc ký hiệu.
    - Bảng tóm tắt họ DY.
    - Điểm vận hành SJB trên gian hàng (3,2 m³/h · 32 m · 3 kW · 2900 v/ph · 39 % · NPSH 5 m).
    - Ghi chú nguồn của 27 họ.
    - 7 ca KIDUCO ghi "61,6 MPa", đánh dấu bất thường.
- Còn dở / bỏ qua:
  - Ballostar KHA chưa có ảnh.
  - Bảng kích thước KHA và bảng theo mã của 18 dòng overview chưa chép, vì trích chữ bị đảo số / cột; bản ghi chỉ trang PDF.
  - Đồ thị p–T của KHA chưa số hóa.
  - Reineke vẫn không có áp suất / nhiệt độ riêng từng model (tài liệu công khai không có).
  - Yamei vẫn chưa có bảng chọn cỡ / đường cong Q–H của hãng.
  - Ảnh KHD-FSB còn vài nét kẻ mờ ở đáy.
- Kiểm tra:
  - `valve-pump-data.test.js` 9 test (thêm 3).
  - `test-valve-pump-ui.js`: 63 họ, 62 ảnh.
  - Validator: 1.171 sản phẩm.
  - `node tools/run-tests.js`: 36/36 bước đạt.
- Yêu cầu cho bên kia: Codex / Antigravity — nếu tìm được bảng theo mã KLINGER (dạng Excel / bảng chữ sạch) hoặc catalogue chọn cỡ Yamei thì bóc vào `_incoming`.

### 2026-11-27 · Claude (van công nghiệp + bơm hóa chất Yamei lên app; khung finder dùng chung)
- Đã làm (chủ dự án: "bổ sung 2 nhóm sản phẩm mới mà codex vừa tìm được"; rà soát bàn giao của Codex `17d93b4`…`5c75771`):
  - Thiết kế `docs/superpowers/specs/2026-11-27-valve-pump-app-design.md`.
  - **Khung finder dùng chung có cấu hình** `app/spec-line-finder.js` (bước đầu dọn code đợt 3): builder dựng sẵn phần hiển thị, khung chỉ lọc / vẽ.
  - `tools/build-valve-pump-catalog.js` chuẩn hóa 5 hồ sơ van + 1 hồ sơ bơm vào `industrial-valve` (44 họ: KLINGER 4, Garlock 3, Reineke 14, SANKING 23) và `chemical-pump` (34 họ Yamei), giữ nguyên khối nghiên cứu gốc.
  - Đăng ký hãng `reineke`, `sanking`, `yamei` (43 hãng, 1.152 sản phẩm). 38 ảnh hãng (KLINGER 4, Yamei 34) chuyển webp và nhúng.
  - Builder `tools/build-valve-pump-data.js`. Bộ dựng HTML cho một file dữ liệu dùng nhiều thư mục ảnh.
- Kết quả rà soát theo yêu cầu của Codex:
  - KVN: gắn 8 cấu hình catalogue vào đúng họ theo mã vật liệu và kiểu nối. PN / Class hiện là cấp danh nghĩa, tách khỏi áp suất làm việc. Cặp áp suất – nhiệt độ giữ từng cặp. Khác biệt KVN-XC 500 / 400 °C hiện trong lưu ý.
  - Garlock: Cv, kích thước, mô-men hiện nguyên bảng. Áp suất theo nhóm cỡ đổi psi → bar có ghi "quy đổi". MOBILE-SEAL: trang thông số ghi 2–24 in, bảng kích thước và áp suất chỉ có 2–4 in. App lọc DN theo 2–24 in như trang thông số và hiện lưu ý "cần hãng xác nhận các cỡ lớn hơn".
  - Reineke: model chỉ có DN; dải chung của tài liệu kỹ thuật hiện riêng, ghi "không phải giới hạn của model" và không dùng để lọc. Hai dải DN của S 500-1 → DN không lọc được, hồ sơ giữ nguyên.
  - SANKING: nhiệt độ theo vật liệu thân. Datasheet là bản lưu của nhà phân phối SDT, đã ghi lưu ý. Khác biệt mô tả / bảng kích thước giữ theo bảng.
  - Yamei: tách thông số hãng / KIDUCO / gian hàng thành ba mục. Thẻ đánh dấu * khi số lọc lấy từ KIDUCO. Chưa có đường cong nên chỉ lọc "điểm nằm trong dải của họ". Các ca 61,6 MPa, TLB hai bộ Q/H, YMKL / ZH / IHF hiện trong lưu ý, không đưa vào bộ lọc.
- Còn dở / bỏ qua: chưa có ảnh cho Garlock, Reineke, SANKING (hồ sơ chỉ trỏ trang catalogue, chưa có vùng ảnh để cắt). Các dòng cũ chưa chuyển sang khung dùng chung (đợt 3).
- Kiểm tra: `tools/tests/valve-pump-data.test.js` 6 test; `test-valve-pump-ui.js` đạt; cập nhật test menu / so sánh / PDF / trích dẫn; `node tools/run-tests.js` 36/36 bước đạt; validator 1.152 sản phẩm / 43 hãng.
- Yêu cầu cho bên kia: Codex — nếu có thể, ghi vùng ảnh (trang + bbox) cho van Garlock / Reineke / SANKING để cắt ảnh; tìm catalogue chọn cỡ / đường cong Q–H của Yamei. Dòng mới sau này dùng khung `spec-line-finder` (xem thiết kế mục 2).

### 2026-11-26 · Claude (vật liệu chịu nhiệt: 6 danh mục cách nhiệt lên app)
- Đã làm (chủ dự án: "Bổ sung tất cả sản phẩm chịu nhiệt"; chọn nguồn trang KIDUCO, bỏ bông gốm, Claude làm hết):
  - Đọc 27 trang sản phẩm chịu nhiệt trên kiduco.com.vn (`tools/import-kiduco-heat-insulation.py` → `database/_incoming/heat-insulation/kiduco-pages.json`; bản lưu nội dung chính `database/sources/kiduco/heat-insulation/*.txt`).
  - Phân loại, rà tay trong `curation.json`: nhiệt độ tách liên tục / ngắn hạn-môi trường / phân loại, mỗi giá trị có câu trích được kiểm tra nằm trên trang.
  - `tools/build-heat-insulation-catalog.js` ghi 6 danh mục: vải 9, băng 6, dây 5, ống bảo ôn 5, kính 1, áo 1 (1.074 sản phẩm).
  - Thiết kế `docs/superpowers/specs/2026-11-26-heat-insulation-app-design.md`. Một finder dùng chung `app/heat-insulation-finder.js` cho 6 dòng menu; builder `tools/build-heat-insulation-data.js`.
- Còn dở / bỏ qua và lý do:
  - Nguồn chỉ là trang KIDUCO (hàng nhãn riêng), chưa có catalogue nhà sản xuất gốc: mọi bản ghi ghi "cần nhà cung cấp xác nhận".
  - Các trang KIDUCO ghi khác nhau cho sợi thủy tinh (593 / 573 / 550 / 537 °C): giữ nguyên từng trang.
  - "Vải silica co rút sẵn" không có giới hạn nhiệt trên trang. Áo cách nhiệt duy nhất là áo trùm turbo / động cơ, trang không nêu dùng cho van / bích.
  - 4 mã bông gốm (tấm, chăn, giấy, khối) bỏ qua theo quyết định chủ dự án.
- Kiểm tra: `tools/tests/heat-insulation-data.test.js` 5 test; `test-heat-insulation-ui.js` đạt; cập nhật test menu / so sánh / trích dẫn; `node tools/run-tests.js` 35/35 bước đạt; validator 1.074 sản phẩm / 40 hãng.
- Yêu cầu cho bên kia: chủ dự án — nếu có catalogue / datasheet nhà cung cấp gốc của hàng Kiduco, đặt vào `database/sources/kiduco/` để đối chiếu thông số.

### 2026-11-26 · Claude (khớp nối xoay: làm nốt phần của Codex, đưa lên app)
- Đã làm (chủ dự án: "Làm nốt phần của codex"):
  - Merge nhánh `codex/rotary-joint-research` (`c29e671`), rồi làm Task 5: đếm lại `index.json` (125 họ, 248 bảng, 1.993 hàng); script kiểm tra cấu trúc / nguồn không ra lỗi.
  - Bóc giới hạn vận hành theo môi chất (`tools/lib/rotary-joint-limits.js`, rà tay từng họ, sửa tay có lý do trong `operating-limits-review.json`): 93/125 họ có giới hạn; 32 họ Deublin nguồn công khai chưa có số.
  - Đưa 125 họ vào `database/catalogs/industrial/rotary-joint/` bằng `tools/build-rotary-joint-catalog.js`; đăng ký 3 hãng (40 hãng, 1.047 sản phẩm).
  - Ảnh: cắt 32 ảnh từ catalogue PDF đã lưu (`tools/crop-rotary-joint-images.py`, tự xén phần chữ, loại 5 ảnh hỏng); dùng 62 ảnh web Deublin.
  - Bản dịch `translations.vi.json` (193 mục + cụm từ cho tiêu đề bảng). Builder `tools/build-rotary-joint-data.js`, finder `app/rotary-joint-finder.js`, gắn vào `app.js` / `index.template` / `styles.css` / `INLINE_IMAGE_FILES`.
  - Validator nhận ảnh cắt từ PDF lưu trong `database/sources/` khi trang hãng không có https (KJC).
- Còn dở / bỏ qua và lý do:
  - Ảnh 14 họ Daxuan: made-in-china chặn hiện ảnh từ trang khác và bản lưu trang không chứa ảnh; chủ dự án đồng ý ("Ok") nên đã tải 14 ảnh gallery (1,5 MB gốc → 240 KB webp) về `app/assets/rotary-joint/daxuan-*.webp`, database giữ link gốc (`sourceUrl`). Đã xem từng ảnh: đúng sản phẩm, chỉ có watermark của hãng, không có băng rôn quảng cáo.
  - Mâu thuẫn tốc độ Deublin 1005 (3.500 / 35.000 vòng/phút) cần hỏi hãng.
  - Không chạy review độc lập riêng như kế hoạch Codex bước 5.5; thay bằng kiểm tra cấu trúc và test dữ liệu.
  - Các quyết định khác ghi ở mục 9b của thiết kế.
- Kiểm tra: `tools/tests` 117/117 (gồm `rotary-joint-data.test.js` 9 test); `test-rotary-joint-build.js`, `test-rotary-joint-ui.js` đạt; `node tools/run-tests.js` 34/34 bước đạt; validator 1.047 sản phẩm / 40 hãng; `build-standalone-html.js --check` khớp.
- Yêu cầu cho bên kia: Codex — nhánh `codex/rotary-joint-research` đã merge; worktree `.worktrees/rotary-joint-research` còn thư mục `tmp/` 1,3 GB, Codex tự dọn. Không cần làm tiếp phần khớp nối xoay.

### 2026-11-26 · Claude (thiết kế khớp nối xoay lên app)
- Đã làm: đọc dữ liệu nghiên cứu trên nhánh `codex/rotary-joint-research` (`6a6c64b`, chỉ đọc), gồm KJC 13 họ, Daxuan 14 họ, Deublin 98 họ, rồi viết `docs/superpowers/specs/2026-11-26-rotary-joint-app-design.md`. Một bản ghi là một họ. Bộ lọc bắt buộc chọn môi chất trước, và áp suất / tốc độ / nhiệt độ chỉ so với giới hạn của đúng môi chất và nhóm model đó (`operating_limits`). Quy đổi về bar chỉ để so sánh, luôn hiện kèm literal nguồn. Chi tiết gồm bảng giới hạn theo môi chất, bảng model thu gọn có nút "Hiện đủ", mục "Chưa công bố" và nguồn [n].
- Còn dở / bỏ qua và lý do: không sửa file nào của Codex. Phát hiện chính: Deublin chưa có dải áp suất / tốc độ / nhiệt độ chuẩn hóa (chỉ có cỡ DN), nên nếu không bổ sung `operating_limits` thì bộ lọc sẽ bỏ sót 98 họ. Task 5 (đối chiếu, review, bàn giao) của kế hoạch Codex chưa làm; `index.json` còn `families: 0`.
- Kiểm tra: không đổi code hoặc dữ liệu.
- Yêu cầu cho bên kia: Codex — hoàn tất Task 5 nghiên cứu khớp nối xoay; khi chủ dự án giao bước đưa lên app, làm theo mục 4, 7 và 9 của thiết kế (bổ sung `operating_limits` theo môi chất cho mọi họ, nhất là Deublin; mã môi chất chuẩn; ảnh; đăng ký 3 hãng; builder, finder, test). Xong thì ghi "Claude rà soát".

### 2026-11-26 · Claude (dọn code đợt 2: bộ dựng HTML tự dựng từ app/)
- Đã làm: viết lại `tools/build/build-standalone-html.js` để dựng `Material-Finder.html` hoàn toàn từ `app/index.template` và `app/`, không đọc file HTML cũ (file này bị git bỏ qua, trước đây mất là không dựng lại được). Khối ảnh nhúng 8,2 MB của các dòng cũ (298 ảnh) nay sinh khi dựng theo danh sách `tools/build/embedded-assets.json`, nên bỏ `app/standalone-runtime.js` khỏi git. Thêm `--check` để chỉ kiểm tra. Trong `index.template`, chuyển `shaft-coupling.css` lên `<head>` (vẫn đứng sau cùng nên thứ tự CSS không đổi), `data-downloads.js` xuống cuối như HTML cũ, và bỏ một dòng trống. Bỏ 5 file `.json` trùng (`klinger`, `garlock`, `materials`, `chesterton`, `nozzle`, khoảng 7 MB): `line-config.js` và `runtime-snapshot.js` đọc từ `.js`; các test `runtime-parity`, `workspace-layout`, `standalone-html`, `test-nozzles`, `test-locking-assembly-build` sửa theo.
- Đối chiếu: HTML dựng mới so với bản cũ chỉ khác vị trí khối CSS khớp nối trục và một dòng trống, nội dung mọi khối giống hệt. `build-runtime-data.js --all` sinh lại không đổi file nào. Test `standalone-html` nay so khớp toàn bộ file HTML với bản dựng từ `app/`.
- Còn dở / bỏ qua: `tools/build-nozzle-data.py` (công cụ Python nhập béc phun) vẫn ghi `app/nozzle-data.json` nếu chạy, nhưng không còn ai đọc file đó. `app.js` còn một link `nozzle-data.json` chỉ hiện ở chế độ không phải standalone (không dùng). Đợt 3 (khung finder dùng chung) chưa làm, cần thiết kế.
- Kiểm tra: `node tools/run-tests.js` lần đầu đạt 31/32; lỗi duy nhất là `test-nozzles.js` (đối tượng tạo trong sandbox vm khác prototype), đã sửa và chạy lại đạt. `--nhanh` đạt 14/14. `build-standalone-html.js --check` khớp. Validator đạt 922 sản phẩm / 37 hãng.
- Yêu cầu cho bên kia: Codex, Antigravity — thêm ảnh cho dòng cũ (không thuộc `INLINE_IMAGE_FILES`) thì thêm đường dẫn vào `tools/build/embedded-assets.json`. Sau khi dựng, có thể chạy `node tools/build/build-standalone-html.js --check`.

### 2026-11-26 · Claude (dọn code đợt 1)
- Đã làm: chuyển các file `app/` không được nạp sang lưu trữ, gồm bản sao lưu `app.pre-catalog-restructure.js`, `index.css`, `manifest.webmanifest`, `favicon.svg`, `test-profile.js` và `app/tools/*.py` → `tools/legacy/`, cùng `doc-truoc.md`, `kiem-tra-du-lieu.json`, `klinger-data.sqlite`, `nozzle-data-notes.md` và `app/data/lechler-industry-221/` → `database/legacy/app-cu/`. Chuyển công cụ nhập một lần (`jeil-*`, `frenzelit-*`, `jp-kr-*`, `prune-non-sheet`, `drop-products`, `to-webp.py`) và bộ dựng cũ (`build-single-file.js`, `rebuild-catalog-bundles.js`) → `tools/legacy/`, sửa đường dẫn `require`, thêm `tools/legacy/README.md`. Gộp `test-gland-packings.js` vào `test-gland-packing.js`. Thêm `tools/run-tests.js` để chạy validator, `tools/tests` và mọi `tools/test-*.js` lần lượt (có `--nhanh` và lọc theo tên). Viết lại `app/README.md`; cập nhật `database/README.md` và `.gitignore`.
- Còn dở / bỏ qua và lý do: đợt 2 chưa làm. Phần đó gồm bộ dựng HTML tự sinh khối ảnh nhúng (hiện vá lên chính `Material-Finder.html`, file này lại bị git bỏ qua) và bỏ bản `.json` trùng. `nozzle-import-report.json` giữ trong `app/` vì `tools/build-nozzle-data.py` còn ghi vào.
- Kiểm tra: `node tools/run-tests.js` đạt 31/32 bước. `test-detail-images-ui.js` chạy quá 5 phút do mở mọi sản phẩm, nên nâng giới hạn riêng lên 20 phút; chạy riêng đạt 1844/1844 hộp chi tiết, không ảnh tràn (370 giây). Validator 922 sản phẩm / 37 hãng.
- Yêu cầu cho bên kia: Codex, Antigravity — dùng `node tools/run-tests.js` trước khi báo xong; không chạy file trong `tools/legacy/`.

### 2026-11-26 · Claude (ba AI, phân vai mới)
- Đã làm: chủ dự án thêm **Antigravity** và chốt phân vai: **Claude thiết kế phần mềm** (kiến trúc, giao diện, cách trình bày dữ liệu, bộ dựng HTML; viết thiết kế trước khi code tính năng / dòng mới; rà soát), **Codex và Antigravity nghiên cứu dữ liệu và lập trình** (`_incoming` → `catalogs`, builder / finder / test theo thiết kế). Cập nhật `AGENTS.md` (ba nhật ký, tiền tố `[antigravity]`, bảng phân vai, danh sách file dùng chung phải nhận việc trước khi sửa, `Material-Finder.html` mỗi lúc một AI dựng), `HUONG-DAN-NGHIEN-CUU-DU-LIEU.md` mục 1, phần đầu `BANG-PHAN-VIEC.md`; tạo `NHAT-KY-ANTIGRAVITY.md`. `database/README.md`: bổ sung cách build hai loại dòng (đã migrate / dòng mới có builder riêng) và hai chế độ bản dịch.
- Còn dở / bỏ qua: không.
- Kiểm tra: `workspace-layout`, `database-foundation` đạt.
- Yêu cầu cho bên kia: **Codex, Antigravity** — đọc lại `AGENTS.md` mục "Phối hợp giữa các AI"; từ nay dòng mới lên app cần thiết kế của Claude trước; sửa file dùng chung phải nhận trên bảng. Antigravity lưu ý: ID sản phẩm **có** dấu gạch ngang (`garlock-gylon-one-up`).

### 2026-11-25 · Claude (dọn nền: toàn bộ test xanh)
- Đã làm: **hoàn tất việc dở của Codex ở khóa trục côn** (4 file sửa dở từ 18/11, trạng thái tạm dừng; bản gốc lưu nguyên ở `luu-tru/codex-wip-khoa-truc-con-2026-11-18.patch`): bộ dựng `tools/build/build-standalone-html.js` sắp khối script inline theo đúng thứ tự `index.template` — sửa vòng lặp chạy ngược làm đảo thứ tự (nguyên nhân test "inline scripts follow template order" đỏ). **Từ nay build không cần bước sắp xếp lại thủ công.** Giữ 2 nhãn kiểu khóa mới (vòng côn lắp trong, bạc khóa thủy lực — database đã có) và test mới của Codex. `tools/tests/workspace-layout.test.js`: bỏ qua thư mục công cụ `.superpowers`, `.worktrees` (git đã bỏ qua) kể cả khi quét file .html. `tools/test-spiral-images.js`: phần giao diện chạy bằng Chrome headless thay jsdom trong `tmp/` đã bị xóa.
- Còn dở / bỏ qua: không.
- Kiểm tra: validator; `tools/tests`; mọi `tools/test-*-build.js`, `test-*-ui.js`, `test-spiral-images.js`, `test-nozzles.js` (xem commit).
- Yêu cầu cho bên kia: Codex — bộ dựng HTML đã ổn định thứ tự script; khi thêm dòng mới chỉ cần thêm `<script>` vào `index.template` đúng vị trí.

### 2026-11-20 · Claude (trích nguồn [n] cho mọi dòng)
- Đã làm: `app/detail-citations.js` (mới, dùng chung, nạp trong `index.template`): khi hộp chi tiết mở, mục nguồn ("Nguồn dữ liệu", "Nguồn đối chiếu", "Tài liệu nguồn", "Tài liệu hãng", "Ghi chú & tài liệu nguồn") chuyển thành danh sách `[n] Tên tài liệu (liên kết), trang …. Ghi chú.`; giữ thuộc tính `data-*` của liên kết. Finder đặt chỗ dẫn nguồn bằng `<sup class="cite" data-cite-url data-cite-page>` → bộ này điền số (cùng tài liệu + trang dùng chung số, trang khác thì thêm mục). Bỏ chú thích "(trang PDF …)" chen trong câu. Cardan / VUHŽ: chú thích bảng theo cỡ dùng [n]; VUHŽ: câu chênh lệch nguồn dùng dấu `⟦cite|url|trang⟧` từ builder (thay "(equipment.pdf, tr. 2, …)"). Gioăng tấm (`app.js`): bỏ danh sách đường dẫn file ảnh trang / ảnh sản phẩm nội bộ khỏi mục nguồn. PDF dựng từ hộp chi tiết nên theo luôn; `compare-pdf.js` bỏ mục "Tài liệu tham chiếu" trùng.
- Còn dở / bỏ qua: bảng giới hạn theo nguồn của Evertz vẫn có cột "Nguồn" (là dữ liệu so sánh giữa hai nguồn, không phải chú thích).
- Kiểm tra: `tools/test-detail-citations-ui.js` (mới, 17 dòng: có danh sách đánh số, mọi [n] đã điền, không còn "(trang PDF …)" / chữ nhỏ nguồn); mọi test build / UI; `tools/tests`.
- Yêu cầu cho bên kia: không.

### 2026-11-20 · Claude (PDF: cỡ chữ bảng 11pt, chữ mức độ viết thường)
- Đã làm: theo chủ dự án, mọi bảng trong PDF (tài liệu kỹ thuật và bảng so sánh, gồm bảng hóa chất, bảng thông số chủ chốt) về **11pt** (`app/compare-pdf.js`, chữ thường văn bản vẫn 13pt). Từ chỉ mức độ trong bản dịch ("TỐT", "RẤT TỐT", "TRUNG BÌNH – TỐT"…) và tiêu đề cột kích thước màng bơm viết hoa toàn bộ → viết hoa chữ đầu (31 + 7 mục ở `translations.vi.json`). Header / footer: bản PDF Claude xuất thử bằng Chrome headless không vẽ ô lề `@page`; bản in từ app không đổi (quy tắc `@top-center` / `@bottom-left` vẫn nguyên, test `test-compare-pdf-ui` kiểm tra).
- Còn dở / bỏ qua: không.
- Kiểm tra: `tools/tests`, mọi test build / UI (gồm xuất PDF 17 dòng).
- Yêu cầu cho bên kia: không.
- Bổ sung cùng ngày — **trích nguồn kiểu tài liệu nghiên cứu** (dòng màng): trong nội dung chỉ đặt số `[n]` (tiêu đề bảng catalogue, nhóm năng lực INEM, mục ứng dụng, khối chênh lệch nguồn); mục "Nguồn dữ liệu" liệt kê `[n] Tên tài liệu (liên kết), trang PDF x (trang in y)`; cùng tài liệu + cùng trang dùng chung số. Bỏ mọi dòng "Nguồn: …" / chữ nhỏ dưới các mục ở hộp chi tiết và PDF. Builder xuất nguồn có cấu trúc (`title`, `url`, `pdf_page`, `printed_page`). `app/compare-pdf.js`: tài liệu đã có danh sách `.cite-list` thì không thêm mục "Tài liệu tham chiếu của nhà sản xuất" trùng lặp (áp dụng chung, hiện chỉ dòng màng có).

### 2026-11-20 · Claude (PDF tài liệu kỹ thuật dòng màng)
- Đã làm: chủ dự án báo PDF xuất ra bị lỗi. Xuất thử bằng Chrome headless (cùng HTML nút "Xuất PDF tài liệu kỹ thuật") và sửa hộp chi tiết màng (nguồn của PDF): thông số dạng danh sách xuống dòng từng ý thay vì nối "·"; bỏ hàng rỗng (ứng dụng, hãng bơm tương thích khi không có); **bỏ mục "Ghi chú" nội bộ** (dòng ghi nguồn _incoming / Codex) khỏi chi tiết, so sánh và PDF — vẫn giữ trong database; bỏ gạch đầu dòng rỗng ở mục ứng dụng INEM; đổi tên mục "Hãng chưa công bố" → "Thông số chưa có trong tài liệu hãng".
- Còn dở / bỏ qua: khoảng trắng cuối trang 1 là do quy tắc chia trang (mục bị cắt đôi thì sang trang mới), giữ nguyên. Các dòng khác chưa soát PDF.
- Kiểm tra: `test-rubber-diaphragm-ui`, `test-compare-pdf-ui` (17 dòng), `test-compare-uniform-ui`, `tools/tests` 106/106.
- Yêu cầu cho bên kia: không.

### 2026-11-20 · Claude (biên tập văn phong bản dịch)
- Đã làm: chủ dự án nhận xét bản dịch "thô, thiếu chuyên nghiệp" (lặp "INEM cho biết", "Brochure nêu" dù nguồn đã ghi bên dưới; không viết hoa đầu câu). Viết lại ≈90 câu ở 13 file `translations.vi.json` theo văn phong tài liệu kỹ thuật: nêu thẳng thông tin, bỏ chủ ngữ nguồn, bỏ giọng ghi chú nghiên cứu ("giữ nguyên…", "không tự suy…"); viết hoa đầu câu (trừ mã / ký hiệu như ePTFE, i-Con®). Hộp chi tiết màng: năng lực INEM theo nhóm có tiêu đề, "Nguồn:" dòng riêng; ghi chú bảng mỗi ý một dòng; phạm vi dữ liệu trong ngoặc; nhãn "Cách xử lý" → "Lưu ý".
- Còn dở / bỏ qua: chưa qua biên tập kỹ thuật KIDUCO.
- Kiểm tra: `tools/tests` 106/106; mọi test build / UI.
- Yêu cầu cho bên kia: Codex — ghi chú nghiên cứu viết tiếng Việt, câu hoàn chỉnh, viết hoa đầu câu, không mở đầu bằng "Hãng cho biết / Catalogue nêu" (nguồn đã có trường riêng).

### 2026-11-20 · Claude (hiển thị tiếng Việt cho các dòng dữ liệu cũ)
- Đã làm: các dòng runtime cũ (gioăng tấm KLINGER / Garlock / danh mục bổ sung / Chesterton, gioăng xoắn, dây tết chèn, bạc chắn ổ bi, đệm khớp nối, khớp nối trục) **không dịch trong dữ liệu** vì `app.js` dùng chữ tiếng Anh cho logic (bảng hóa chất `CHEM_DB`, STAMP, bộ lọc) và dữ liệu nằm trong baseline migration. Thay vào đó dịch **ở bước hiển thị**: `translations.vi.json` có `"mode": "display"` cho 6 category → `tools/build-display-translations.js` sinh `app/display-translations-data.js` → `app/display-translator.js` thay nội dung text node khớp nguyên văn (hoặc từng đoạn ngăn bởi " — " / " · "), không đụng value của input / option, bỏ qua vùng `[data-no-translate]`. Đã dịch: thành phần / cấu tạo vật liệu (TaeHwa, JEIL, VALQUA, TOMBO…), tên tính chất và điều kiện thử, chứng nhận (cấp khí đốt, nước sinh hoạt, chống cháy…), ghi chú nghiên cứu, kiểu dây tết chèn, kiểu khớp nối.
- Còn dở / bỏ qua: tên sản phẩm, series và tên tài liệu nguồn giữ nguyên (CinchSeal, Nara Samyang, béc phun chủ yếu là tên). Tên hóa chất đã có bảng `CHEM_DB` riêng. Xuất PDF / so sánh lấy chữ từ màn hình nếu dựng từ DOM; phần dựng từ dữ liệu vẫn có thể còn tiếng Anh.
- Kiểm tra: quét bằng Chrome headless toàn bộ thẻ + hộp chi tiết của 9 dòng cũ (trước / sau: gioăng tấm 569 → còn chủ yếu tên riêng); `tools/tests` (display-translations: file sinh đồng bộ, không dịch tên hóa chất); mọi `tools/test-*-ui.js`.
- Yêu cầu cho bên kia: không.

### 2026-11-20 · Claude (hiển thị tiếng Việt cho các dòng còn lại có builder)
- Đã làm: thêm `tools/lib/display-translations.js` (dịch khớp nguyên văn khi builder xuất dữ liệu app; bỏ qua id / url / model / name / brand; dịch tên cột và khóa `values{}` cùng lúc) và `translations.vi.json` cho Evertz (≈120 mục), VUHŽ (≈170), Cardan (≈70: mô tả kiểu trục MAINA / MAUD, tên cột có chú giải; giữ ký hiệu La / Lz / Tcs…), cáp xích CKS (kiểu khung, vật liệu), BEDA (môi chất, vật liệu), phớt Garlock (kiểu phớt, vật liệu). Mã nội bộ dùng cho bộ lọc (`descaling`, `plastic-heavy`…), tên tài liệu nguồn, tên dự án / khách hàng, chuẩn truyền thông giữ nguyên. Test chung `tools/tests/display-translations.test.js`.
- Còn dở / bỏ qua: **dây tết chèn** không dịch ở builder vì `GLAND_PACKING_DATA` nằm trong baseline migration (runtime-parity) — cần quyết định riêng. Các dòng dữ liệu cũ không có builder (gioăng tấm KLINGER / Garlock / danh mục bổ sung ≈1.900 chuỗi, chủ yếu tên hóa chất; Chesterton, KTR, CinchSeal, béc phun…) chưa dịch. Các dòng ngoài màng bơm chưa có nút "Xem nguyên văn" (nguyên văn trong products.json và tài liệu PDF hãng).
- Kiểm tra: validator; `tools/tests` (thêm display-translations); test build/UI của các dòng (sửa kỳ vọng "Peak Force" → "Lực đỉnh", "KIDUCO stock listing" → "Danh mục hàng KIDUCO").
- Yêu cầu cho bên kia: Codex — khi đổi chữ nguyên văn trong `products.json` của các category trên, test `display-translations` sẽ báo mục dịch thừa; ghi vào nhật ký để Claude cập nhật bản dịch.

### 2026-11-20 · Claude (dòng màng bơm: hiển thị tiếng Việt)
- Đã làm: chủ dự án phản ánh dữ liệu lẫn tiếng Anh / tiếng Việt. Thêm `database/catalogs/industrial/rubber-diaphragm/translations.vi.json` (≈460 mục, Anh → Việt) cho nguyên văn catalogue và ghi chú nghiên cứu; `products.json` **giữ nguyên tiếng Anh làm gốc**. Builder đưa bản dịch vào `app/rubber-diaphragm-data.js`; giao diện hiện tiếng Việt ở thẻ, bảng tra bơm, hộp chi tiết, so sánh; hộp chi tiết có nút "Xem nguyên văn tiếng Anh". Không dịch mã hàng, ký hiệu vật liệu, tiêu chuẩn / chứng nhận, model bơm. Chênh lệch nguồn tách "nhận định" và "vị trí nguồn" để dịch đúng.
- Còn dở / bỏ qua: bản dịch do Claude làm, chưa qua biên tập kỹ thuật (ghi trong file và trong app). Các dòng Evertz, VUHŽ, Cardan… vẫn còn nguyên văn tiếng Anh — chưa làm.
- Kiểm tra: test dữ liệu mới "không có mục dịch thừa"; `test-rubber-diaphragm-build/ui` (thêm kiểm tra tiếng Việt và nút nguyên văn), menu, so sánh, PDF, ảnh chi tiết.
- Yêu cầu cho bên kia: Codex — khi bóc tách dữ liệu mới, ghi chú nghiên cứu (dataScope, treatment, omissions…) viết bằng **tiếng Việt**; chỉ chép tiếng Anh cho phần nguyên văn của hãng.

### 2026-11-20 · Claude (màng bơm / màng kỹ thuật INEM + Garlock lên catalog và app)
- Đã làm: kiểm duyệt `database/_incoming/rubber-diaphragm/inem-garlock-research.json` (Codex) và đưa **10 họ** vào `catalogs/industrial/rubber-diaphragm` (commit `8230170`): 5 họ INEM (rolling, threaded pin, dished, flat, convoluted), Garlock Style 7992 / 8798 / GYLON 3522 / ONE-UP / GYLON ONE-UP. Thêm hãng `inem`; category `pending` → `partial`. Giải tham chiếu thành dữ liệu tự đủ, không đổi giá trị: bảng catalogue (11 bảng cấp họ; bảng elastomer / vải INEM ở mục năng lực chung của hãng), **188 dòng đặt hàng + 111 dòng kích thước** ONE-UP (một bản trên `garlock-one-up`; GYLON ONE-UP tham chiếu bộ lọc `gylon-one-up` → 44 dòng mã GY), 6 xung đột nguồn gắn vào đúng bản ghi, bằng chứng ứng dụng, biểu mẫu thông tin chọn màng. Hãng bơm (Wilden, ARO, …) chỉ là thuộc tính tương thích. Ảnh 10/10: 8 cắt từ PDF hãng (`database/sources/inem|garlock/`), 7992/8798 dùng ảnh trang sản phẩm Garlock (ảnh chung tấm cao su). App: `tools/build-rubber-diaphragm-data.js` → `app/rubber-diaphragm-data.js`; `app/rubber-diaphragm-finder.js` — **tra mã màng bơm theo hãng bơm + model bơm**, lọc lớp lót có mã đặt hàng, "chỉ mã GY (FDA)"; bảng tra hiện khi dùng bộ lọc, kèm khối kích thước theo nhóm; giữ nguyên "Call Garlock / N/A / TBD".
- Còn dở / bỏ qua: không tự dịch các chuỗi tiếng Anh của nguồn (giữ nguyên văn); các bảng `orderingCatalogueTables` nguyên văn (37 bảng) không đưa vào catalog — đã có bản chuẩn hóa từng dòng, bản thô vẫn ở `_incoming`.
- Kiểm tra: validator **922 / 37 hãng**; `tools/tests` (thêm `rubber-diaphragm-data.test.js`); `test-rubber-diaphragm-build/ui` (mới) và mọi `tools/test-*-ui.js` (menu, so sánh, PDF 17 dòng, ảnh chi tiết).
- Yêu cầu cho bên kia: Codex — nếu có catalogue ONE-UP bản mới hơn 2020 hoặc datasheet INEM theo vật liệu, ghi vào `_incoming` để Claude cập nhật; chú ý 7992 / 8798 dùng chung một ảnh web của Garlock.

### 2026-11-20 · Claude (sửa link datasheet / nguồn bị 404)
- Đã làm: kiểm tra toàn bộ 894 URL (GET, theo redirect) trong `database/catalogs` + `app/*-data.js`: 162 link chết thật. **KLINGER Áo** chuyển website (WordPress, 10/2026) → 25 mã tấm gioăng: đổi trang sản phẩm, datasheet EN/DE, MSDS EN/DE, hạn lưu kho sang địa chỉ mới (theo từng bản ghi + từng trường; trang DE lấy qua `hreflang`), bổ sung 16 link datasheet/MSDS mà trước đó để `null` nhưng web mới có. Datasheet mới là bản 2024-12 … 2026-01 — **chưa đối chiếu lại thông số**, đã ghi vào `notes` từng bản ghi. Frenzelit đổi tên 3 file chứng nhận `DNV_GL_…` → `DNV_…` (16 mã). TaeHwa: `taehwaseal.com` mất tên miền → web hiện hành `taehwa.onplusweb.com` (trang theo mã khi có: TH3000/W, TH3200/W, TH3600/W, TH4000 series, TH4010, TH4027; còn lại trang chủ) (22 mã). Kukil spiral → `sub01_04_01.php` (5 mã); Garlock Heat Shield → `garlock.com/product/style-heat-shield`; THERMa-PUR → brochure PDF GMG 1-22; MAXIFLEX RJ → trang metallic gaskets KLINGER Úc. Đồng bộ cùng URL sang runtime cũ: `app/klinger-data.json` + `app/data.js` (chỉ `source_url`, `document_urls`; trường thô `pdf*` tương đối giữ nguyên), `app/materials-data.json` + `.js`, `app/spiral-wound-data.js`, `runtime/*.meta.json`; sinh lại `database/reports/migration/runtime-baseline.json` (`runtime-snapshot.js --write`, chỉ khác URL) và `database/reports/verification/link-check.json`.
- Còn dở / bỏ qua: link ảnh KLINGER (`asset_urls.product_image/chart_image`) giữ URL cũ vì là nguồn gốc ảnh đã lưu trong app (ảnh web mới khác ảnh cũ); 4 datasheet tiếng Đức (Graphite Laminate SLS/PSM/XSM, milam PSS) hãng không còn đăng → giữ link cũ + ghi chú. DirectIndustry (27, chặn bot), UJ Tech (chứng chỉ tự ký), klinger.se (timeout) mở bằng trình duyệt vẫn được/chưa kết luận.
- Kiểm tra: validator 912; `tools/tests` **84/84**; kiểm lại toàn bộ URL: không còn 404 ngoài ảnh KLINGER cũ và 4 datasheet DE nêu trên; mọi `tools/test-*-ui.js` (xem commit).
- Yêu cầu cho bên kia: Codex — nguồn KLINGER Áo mới ở `https://www.klinger.co.at/en/products/…` (PDF dạng `wp-content/uploads/2026/10/<mã>-klinger_ds_…`); nếu đối chiếu lại thông số theo datasheet bản mới, ghi vào `_incoming` để Claude cập nhật.

### 2026-11-20 · Claude (đưa dòng VUHŽ lên app)
- Đã làm: dòng `steel_equipment` hoạt động với **10 mã VUHŽ**. Builder `tools/build-steel-equipment-data.js` → `app/steel-equipment-data.js`; giao diện `app/steel-equipment-finder.js` (trải phẳng thông số lồng nhiều tầng thành bảng, nhãn tiếng Việt, không đổi giá trị). Theo yêu cầu bàn giao của Codex: bảng theo model MLM / VUN4 hiển thị dạng catalogue; **khối "Chênh lệch giữa các nguồn hãng"** riêng (MLM 20–160 / 20–180 mm, số strand máy cấp dây, khối lượng thanh 250 / 350 kg); năng lực đúc ly tâm chung tách thành mục riêng, ghi rõ "không phải giới hạn đặt hàng riêng của trục cán". Lọc: khu vực công đoạn (đúc liên tục / luyện & xử lý kim loại lỏng / cán thép — phân nhóm điều hướng trong builder), mức thông số công bố (bảng model / dải công bố / thiết kế theo dự án). Ảnh 7/10 (cắt từ PDF hãng trong `database/sources/vuhz/` và ảnh web hãng); chỉ chèn `images` vào database, giữ định dạng.
- Còn dở / bỏ qua: 3 dòng không có ảnh đúng dòng (purging plug, băng con lăn, sàn nguội) — theo inventory của Codex.
- Kiểm tra: validator 912; `tools/tests` **84/84**; mọi `tools/test-*-ui.js` đạt (thêm `test-steel-equipment-build/ui`; menu, so sánh, PDF 16 dòng, ảnh chi tiết 1824).
- Yêu cầu cho bên kia: không.

### 2026-11-20 · Claude (sắp lại menu danh mục — phương án A)
- Đã làm: theo chủ dự án (app chỉ để tra / so sánh kỹ thuật nội bộ, không đưa dịch vụ): bỏ dòng `custom_gasket_service` khỏi menu (category trong database giữ nguyên); tên ngắn thống nhất theo cách gọi kiduco.vn (`MENU_LABELS` trong `app/app.js`); nhóm con theo chức năng (làm kín: Gioăng / Dây tết chèn & phớt / Keo & bảo vệ mặt bích; công nghiệp: Truyền động / Lưu chất & quy trình / Đo lường); mục có dữ liệu đứng trước, mục chưa có dữ liệu gom vào khối thu gọn "Chưa có dữ liệu (N)" cuối mỗi nhóm (chọn được, mở sẵn khi đang chọn); số đếm một đơn vị "N mã". Đổi tên hiển thị: Evertz → "Tẩy gỉ & làm mát trục cán (Evertz)", BEDA → "Thiết bị đốt & phun oxy (BEDA)", steel_equipment → "Thiết bị đúc liên tục & lò thép (VUHŽ)". Không đổi ID dòng / category.
- Còn dở / bỏ qua: phương án B (gộp category trong database: béc tẩy gỉ ↔ Evertz, phớt chữ V ↔ phớt làm kín, vải/băng/dây chịu nhiệt, bỏ category dịch vụ) chưa làm — chờ chủ dự án duyệt. VUHŽ có 10 bản ghi trong database nhưng chưa có giao diện nên vẫn nằm trong "Chưa có dữ liệu".
- Kiểm tra: validator 912; thêm `tools/test-product-line-menu-ui.js`; mọi `tools/test-*-ui.js` đạt (đổi kỳ vọng "N sản phẩm" → "N mã"); `tools/tests` đạt trừ `vuhz-steel-equipment-data` (Codex) và `workspace-layout` (`tmp/`).
- Yêu cầu cho bên kia: Codex — tên hiển thị trong menu giờ lấy từ `MENU_LABELS` (app/app.js); dữ liệu dòng mới vẫn theo category ID cũ, không cần đổi gì.

### 2026-11-19 · Claude (Cardan: đủ thông số catalogue)
- Đã làm: đọc lại toàn bộ bảng MAINA 250G từ ảnh scan và thêm mọi hàng còn thiếu — kích thước tiêu chuẩn (B, Z, P, M, F, E, H, G, D, R, N, S DIN 5480, T, T', i; mặt bích lớn G/J) và chiều dài / hành trình bù theo từng kiểu trục (Lz min/max, La std/max, Lf, Lz/Lf lim): Series A 34 cột, B 47, C 48, S/HISHAFT 27, D-G 40, F-J 34; thêm tóm tắt `length_compensation_mm`, `max_shaft_length_mm` và chú giải Lz/La/Lf. UJ Tech: đọc lại từ ảnh các hàng trước bỏ do ô gộp (ổ bi UK/UE, hàng "allowable conditional variable" + P/K/t của UD, J + lò xo của UP). MAUD: thêm giải nghĩa mã kiểu (BH…WD, SWC-ZG/FG); brochure MAUD (PDF trên web hãng) chỉ lặp dải chung, không có bảng theo cỡ — đã ghi chú. App: bảng theo cỡ hiển thị như catalogue (thông số theo hàng, cỡ theo cột) khi ≤16 cỡ.
- Còn dở / bỏ qua: MAINA Series E-H (bản scan lệch cột); UB chỉ có TD1/TD2/β/La/Ldp (bảng hai series mặt bích phức tạp); 3 nhóm web MAINA (Standard/Tunnel/Heavy Duty) và Green Gear không có số liệu theo cỡ từ nguồn.
- Kiểm tra: validator 912; `cardan-shaft-data` 6/6; `test-cardan-shaft-build/ui`, `test-compare-pdf-ui`, `test-compare-uniform-ui`, `test-detail-images-ui` đạt; `tools/tests` đạt trừ `workspace-layout` (`tmp/`) và `vuhz` (Codex).
- Yêu cầu cho bên kia: Codex — nếu tìm được bản PDF chữ (không scan) của catalogue MAINA 250G hoặc bảng chọn cỡ MAUD SWC, đặt vào `database/sources/` và ghi nhật ký để Claude đối chiếu lại.

### 2026-11-19 · Claude (tách nhật ký + hướng dẫn nghiên cứu dữ liệu)
- Đã làm: theo yêu cầu chủ dự án, tách nhật ký bàn giao thành `NHAT-KY-CLAUDE.md` / `NHAT-KY-CODEX.md` (mục 18–19/11, nguyên văn); mục 17/11 và 22 việc xong cũ chuyển nguyên văn sang `luu-tru/` (đã đối chiếu: không mất dòng nào). `BANG-PHAN-VIEC.md` chỉ còn bảng nhận việc chung + hướng dẫn đọc. Thêm `HUONG-DAN-NGHIEN-CUU-DU-LIEU.md`: chuẩn "đủ" (bảng theo cỡ, thông số chính theo nhóm hàng, số trang, ảnh), thứ tự nguồn, xử lý PDF scan / ô gộp / bảng lệch cột / catalogue chia nhóm khác web, danh sách kiểm tra. Cập nhật `AGENTS.md` (file phối hợp, chia việc mặc định nghiên cứu → `_incoming`, hoàn thiện → catalogs + app; đọc 3 mục mới nhất mỗi nhật ký) và 1 dòng trong `AI-DATA-RULES.md`.
- Còn dở / bỏ qua: không đổi nội dung việc VUHŽ Codex đang làm; nhật ký VUHŽ của Codex (khi xong) ghi vào `NHAT-KY-CODEX.md`.
- Kiểm tra: validator, `tools/tests` (trừ `vuhz` đang làm và `workspace-layout` do thư mục `tmp/` ở gốc).
- Yêu cầu cho bên kia: **Codex** — đọc `AGENTS.md` mục "Phối hợp giữa các AI" và `HUONG-DAN-NGHIEN-CUU-DU-LIEU.md` trước việc tiếp theo; từ nay ghi nhật ký vào `NHAT-KY-CODEX.md`; dữ liệu nghiên cứu mới đặt ở `database/_incoming/` (đầy đủ bảng theo cỡ), không tự đưa vào `catalogs/` khi chưa được giao. Thư mục `tmp/` ở gốc (nếu là của Codex) làm đỏ `workspace-layout.test.js` — chuyển sang nơi khác hoặc xóa khi xong.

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

### 2026-11-19 · Claude (cân cột bảng kích thước trong hộp chi tiết)
- Luật chung `.ps-body th { width: 36% }` (dành cho bảng 2 cột tên–giá trị) làm bảng nhiều cột bị lệch: cột đầu phình, cột số bị ép xuống dòng. Thêm luật riêng cho `.cable-config-table` và `.oxygen-config-table`: tiêu đề co theo nội dung, ô số không xuống dòng, bảng bọc trong `.wide-table-wrap` để cuộn ngang khi màn hình hẹp. Không đổi luật chung.
- Kiểm tra: `test-cable-drag-chain-ui`, `test-oxygen-burning-ui`, `test-compare-pdf-ui` đạt. `tools/tests` có 8 test VUHŽ đang đỏ do Codex vừa khóa contract (`8784d91`) trước khi nhập dữ liệu — không liên quan việc này.

### 2026-11-19 · Claude (ảnh dòng cáp xích công nghiệp)
- 79/81 mã có ảnh (webp ≤600 px, `app/assets/cable-drag-chain/`, ~1,2 MB, nhúng vào HTML qua `INLINE_IMAGE_FILES`): 76 CKS lấy từ trang biến thể cks.com.tr; Kasin X678, xích cào, xích Caterpillar lấy từ trang sản phẩm KIDUCO (chọn ảnh không có băng rôn quảng cáo).
- Cố ý để trống: Kasin X348 (trang KIDUCO và hãng chỉ có ảnh chốt nối) và xích gầu tải dòng NE (không có ảnh chắc chắn đúng dòng NE). Database chỉ thêm trường `images`.
- Builder: chỉ commit 1 dòng `INLINE_IMAGE_FILES`; phần sửa dở của Codex trong file vẫn để ngoài commit.
- Kiểm tra: validator đạt; `tools/tests` 70/70; `test-cable-drag-chain-build/ui`, `test-compare-pdf-ui`, `test-compare-uniform-ui`, `test-detail-images-ui` (1706 sản phẩm, không tràn khung) đạt.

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

### 2026-11-19 · Claude (đưa dòng thiết bị đốt oxy BEDA lên app)
- Dòng `oxygen_burning_equipment` (menu Ngành thép) chuyển từ "dự kiến" sang hoạt động: 21 thiết bị BEDA. `tools/build-oxygen-burning-data.js` → `app/oxygen-burning-data.js` (`window.OXYGEN_BURNING_DATA`; áp suất = áp suất làm việc hoặc đầu vào hãng công bố, không có thì null; đầu nối chuẩn hóa về ký hiệu ren DIN EN 560; dải cỡ ống gộp từ danh sách + cấu hình). `app/oxygen-burning-finder.js` (`window.OxygenBurningFinder`): lọc chủng loại (12) / áp suất oxy / đầu nối G 1/2–G 1 1/4 + tìm kiếm; thẻ; hộp chi tiết chuẩn (Nhận dạng, Thông số kỹ thuật, Cấu hình theo cỡ ống thổi, Ứng dụng và đặc điểm, Nguồn) — nút xuất PDF tự gắn; so sánh khuôn chung.
- Ảnh: 20 ảnh thật từ trang sản phẩm beda.com → `app/assets/oxygen-burning/` + `images` trong database (chỉ thêm, giữ định dạng file của Codex); VKF-DE để trống vì hãng chỉ có ảnh giữ chỗ.
- `app/app.js` nối dòng theo đúng các điểm của dòng phớt; `app/index.template` + `Material-Finder.html` thêm `#oxygenFilters` / `#oxygenResults` + 2 script; builder thêm `'oxygen-burning-data.js': 'oxygen-burning'` (chỉ commit dòng này).
- Test mới `test-oxygen-burning-build`, `test-oxygen-burning-ui` (cổng 9342); `test-compare-pdf-ui` và `test-compare-uniform-ui` thêm dòng này (12 dòng) — đều PASS; `test-detail-images-ui` 21/21 không tràn; `tools/tests` 60/60; validator 799. `test-gland-packing-ui` có lần chập chờn do thời gian chờ, chạy lại PASS.

### 2026-11-19 · Claude (kiểm tra + sửa nhỏ dữ liệu BEDA của Codex)
- Kiểm tra dữ liệu BEDA (commit `3b27b0f`, `b500eb6`, `9180a94`): 21 bản ghi `needs-review`, nguồn beda.com; đối chiếu từng số liệu SSD, DMX, VKF-DE, LM với trang hãng — khớp; Adapter đúng là trang hãng không công bố thông số.
- Sửa theo yêu cầu chủ dự án (chỉ 2 bản ghi, giữ nguyên định dạng file): **SSD** thêm ứng dụng hãng ghi rõ "Tapping of sliding gate EAF"; **LM** thay hai danh sách rời `inside_diameter_options_mm`/`connection_options` bằng `configurations` ghép cỡ ống ↔ ID ↔ đầu nối như bảng hãng (cùng kiểu LF), giữ `hose_length_options_m`.
- Test `beda-oxygen-burning-data.test.js` thêm 2 kiểm tra. Validator 799 sản phẩm / 29 hãng; BEDA 6/6; `database-foundation` 10/10; `tools/tests` 60/60. Chưa có ảnh BEDA, chưa lên app.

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

### 2026-11-18 · Claude (dòng "Phớt làm kín" lên app)
- Dữ liệu Codex bàn giao (d7b5e28, 46 bản ghi) nay hiện trong app. Dòng `seal` chuyển "planned" → "active".
- Bộ build mới `tools/build-seal-data.js`: `database/catalogs/sealing/seal/products.json` → `app/seal-data.js` (`window.SEAL_DATA`), một chiều, giữ null cho giá trị hãng không công bố. Không dùng `tools/migration` (category vẫn `migrationStatus: "partial"` như Codex đặt).
- Finder mới `app/seal-finder.js` (`window.SealFinder`): cột tiêu chí "Điều kiện làm việc · STAMP + tốc độ" (đường kính trục, nhiệt độ, loại phớt, áp suất, vận tốc bề mặt) → "Yêu cầu bổ sung" (vật liệu) → "Hãng và tồn kho". Giới hạn null không lọt bộ lọc; đường kính trục chỉ loại khi hãng có dải cỡ. Mã `deprecated` (GARTHANE 9220) vẫn hiện, có nhãn đỏ `.seal-status-badge` "Ngừng sản xuất". Hộp chi tiết khung `detail-dialog` 4 mục; so sánh theo khuôn chung + "Thông tin bổ sung".
- Ảnh: 34/46 mã có ảnh riêng trên legacy.garlock.com (trang danh mục heavy-duty / general-purpose / specialty / PTFE / component / cartridge / CHEVRON / GARTHANE / POLYTOP / SLUDGE-PAK) → webp trong `app/assets/seal/` (~234 KB), database thêm `images[]` (file + pageUrl). 12 mã không có ảnh riêng (Model 21, 26R1, 26HR, 59G1, 62, 151, 154, PS-I, Roll Balance, 3 mã khí nén KIDUCO) → để trống. CHEVRON V-ring dùng ảnh Style 433 của trang CHEVRON.
- `app/app.js`: thêm `ACTIVE_LINE_CONFIG.seal`, `sealFinder`, bật/tắt khung, activate/deactivate, reset; sửa `productLineStatus` thiếu `bearing_isolator` (menu từng hiện 231 thay vì 7) và thêm `seal`. Khung `#sealFilters` / `#sealResults` thêm vào cả `app/index.template` và `Material-Finder.html`.
- Test mới: `tools/test-seal-build.js`, `tools/test-seal-ui.js` (cổng 9340); `test-compare-uniform-ui.js` gồm 10 dòng; `test-detail-images-ui.js` quét thêm 46 mã (0 tràn).
- **Cho Codex / bên sau:** khi sửa `database/catalogs/sealing/seal/products.json`, chạy `node tools/build-seal-data.js` rồi `node tools/build/build-standalone-html.js` để app cập nhật.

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
