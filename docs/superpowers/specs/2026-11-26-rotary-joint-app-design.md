# Thiết kế đưa khớp nối xoay lên app

Người viết: Claude (thiết kế phần mềm). Người làm: Codex hoặc AI nhận việc trên bảng (dữ liệu, builder, finder, test). Chủ dự án chốt 2026-11-26: "Hoàn thiện khớp nối xoay".

Đọc kèm: `2026-11-20-rotary-joint-data-design.md` (thiết kế nghiên cứu của Codex), `docs/coordination/HUONG-DAN-NGHIEN-CUU-DU-LIEU.md`.

## 1. Ý định

Kỹ sư bán hàng nhận yêu cầu dạng "khớp quay cho trục lô sấy, hơi bão hòa 8 bar, 200 vòng/phút, cỡ 1 inch". Họ cần lọc ra các họ khớp của KJC, Deublin, Tengzhou Daxuan **đáp ứng đúng môi chất đó**, rồi mở chi tiết để chọn model / cỡ theo bảng catalogue, không phải mở PDF.

Dữ liệu sai môi chất là lỗi nghiêm trọng nhất của dòng này. Áp suất cho nước không được dùng cho hơi, giới hạn của model này không được gán cho model khác cùng họ.

## 2. Hiện trạng dữ liệu (nhánh `codex/rotary-joint-research`, commit `6a6c64b`)

| Hãng | Họ | Bảng / hàng | Dải chuẩn hóa có sẵn | Nguồn |
|---|---|---|---|---|
| KJC | 13 | 53 / 220 | cỡ (A), áp suất (kgf/cm², tách theo khí / thủy lực / nước / làm mát), tốc độ (RPM), nhiệt độ (°C), cỡ trục | Catalogue PDF hãng |
| Tengzhou Daxuan | 14 | 9 (dạng bằng chứng theo mục) | áp suất (MPa hoặc bar), tốc độ, nhiệt độ, 1 họ có DN | Gian hàng chính thức made-in-china (nguồn bậc 3) |
| Deublin | 98 | 186 / 1.773 | **chỉ cỡ DN (36 họ) và số đường (3 họ)** | Catalogue PDF + web hãng, có biểu đồ áp suất–tốc độ |

Ba hãng dùng ba cấu trúc khác nhau, mỗi file hơn 1 MB. Áp suất, tốc độ, nhiệt độ của Deublin chỉ nằm trong ô bảng nguyên văn, dạng nhóm model, ví dụ ô `57-357 / 527-657` đi với `50 bar / 20 bar`. Các bước 5.1 đến 5.7 của kế hoạch Codex (đối chiếu, đếm, review, bàn giao) chưa làm; `index.json` còn `families: 0`.

## 3. Mức bản ghi

- **Một bản ghi là một họ (series)**: 125 bản ghi (13 + 14 + 98). Các model / cỡ trong họ là **hàng của bảng catalogue** trong chi tiết, không tách thành sản phẩm riêng (theo hướng dẫn nghiên cứu, mục 3).
- 310 tin đăng Daxuan và 6 mục Deublin đã bị loại khi nghiên cứu thì giữ nguyên là loại, không đưa lên.
- Nhóm loại khớp (`kind`), chuẩn hóa từ `subtype`:
  - `khop-luu-chat`: khớp quay lưu chất thường (gồm `fluid-rotary-union` của Deublin).
  - `khop-xoay-ong`: fluid swivel.
  - `khop-lai`: hybrid, có phần điện hoặc khí.
  - Bộ đặt tên cuối cùng do người làm chọn và ghi trong `translations.vi.json`. Chỉ gán khi nguồn nêu rõ; còn lại để `null`.

## 4. Dữ liệu cần bổ sung trước khi lên app (việc của người làm dữ liệu)

Đây là điều kiện bắt buộc. Không có thì bộ lọc áp suất / tốc độ / nhiệt độ bỏ sót 98 họ Deublin.

1. **Hoàn tất Task 5 của kế hoạch Codex**: đếm lại `index.json`, review độc lập, bàn giao.
2. **Tóm tắt giới hạn vận hành theo môi chất cho mọi họ**, gồm cả Deublin, lấy từ đúng các hàng đã bóc. Dạng dữ liệu (ghi trong `products.json`, tên khóa giữ như dưới để builder dùng chung):

   ```json
   "operating_limits": [
     { "medium": "water", "medium_literal": "Water",
       "pressure_max": { "value": 50, "unit": "bar", "literal": "750 PSI / 50 bar" },
       "speed_max":    { "value": 3500, "unit": "rpm", "literal": "3,500 rpm" },
       "temp_max":     { "value": null, "unit": "°C", "literal": null },
       "applies_to_models": "57-357", "source_row": "de-8d45e9a3d7cd-p005-t01-r001" }
   ]
   ```

   - Mỗi phần tử là **một môi chất và một nhóm model** đúng như một hàng nguồn. Ô gộp nhiều nhóm model thì tách thành nhiều phần tử, mỗi phần tử ghi `applies_to_models`.
   - Áp suất chung không ghi môi chất (ví dụ KJC "Max. Pressure" cho cả Steam / Hot Oil / Water): ghi một phần tử cho **từng môi chất trong danh sách nguồn của chính hàng đó**, kèm `"shared_limit": true`.
   - Giới hạn không công bố thì để `null`, không suy ra. Không ghép tốc độ của hàng này với áp suất của hàng khác thành một điểm vận hành.
   - Họ có biểu đồ áp suất–tốc độ (Deublin): ghi `chart` (id biểu đồ, trang PDF) vào phần tử. Giá trị lọc vẫn là trị số "max" in trong bảng.
3. **Mã môi chất chuẩn** (`medium`) để lọc. Giữ `medium_literal` nguyên văn.
   - Nhóm mã: `steam` (hơi nước, kể cả hơi bão hòa), `hot-water`, `water` (kể cả nước làm mát), `thermal-oil` (dầu nóng / dầu truyền nhiệt), `hydraulic-oil`, `air` (không khí, khí nén), `coolant` (dung dịch làm mát, gốc nước hoặc dầu cắt), `vacuum`, `mql`, `gas` (khí khác: argon…), `other` (bùn khoan, mỡ, sữa, hóa chất…).
   - Ghi chú của nguồn như "intermittent" hay "on request (reduced service life)" giữ trong `medium_literal` và hiện nguyên trong chi tiết. Trường hợp này phải có `"conditional": true`.
4. **Cỡ danh nghĩa**: `nominal_size` gồm `{ dn_min, dn_max, literal }`. KJC in cỡ "A" (15A = DN15, ký hiệu JIS) kèm inch, nên ánh xạ A → DN theo đúng số. Ghi chú ánh xạ này trong `notes`. Daxuan chỉ có cỡ dạng chữ thì giữ `literal`, để DN `null`.
5. **Số đường** `passages`: `1`, `2` hoặc số nhiều đường, chỉ khi nguồn nêu (mono/duo, single/duplex, "4 passage"). **Kiểu kết nối** `connection`: `thread`, `flange` hoặc `other`, kèm literal (PT RH/LH, NPT, BSP, flange…).
6. **Ảnh**: tải về và lưu `app/assets/rotary-joint/` (webp, rộng ≤ 800 px).
   - KJC: cắt từ trang catalogue theo `region` đã ghi.
   - Deublin: ảnh web sản phẩm.
   - Daxuan: ảnh gallery gian hàng, bỏ ảnh có chữ quảng cáo hoặc logo sàn.
   - Thêm `'rotary-joint-data.js': 'rotary-joint'` vào `INLINE_IMAGE_FILES` của `tools/build/build-standalone-html.js` (file dùng chung, nhận việc trên bảng trước khi sửa).
7. **Đăng ký hãng** `kjc`, `tengzhou-daxuan`, `deublin` vào `database/_system/brands.json` theo `registryRecommendations` (file dùng chung, nhận việc trước). Ghi `kiduco_listed` theo `commerciallyListedByKiduco` (7 họ KJC có trang trên website KIDUCO).
8. `database/catalogs/industrial/rotary-joint/`:
   - `products.json`: giữ nguyên văn bảng (`catalogue_size_table` / `catalogueTables`), `sources`, `omissions`, `warnings`, `status: "needs-review"`.
   - `category.json`: `migrationStatus` chuyển sang `partial`.
   - `translations.vi.json`: chế độ builder.
   - Chuyển nghiên cứu từ nhánh Codex sang `main`: chủ dự án quyết định merge.

## 5. Bộ lọc

Thay các `plannedField` hiện có của `rotary_joint` trong `app/app.js` (khai báo menu đã có sẵn, nhóm "Lưu chất & quy trình"). Thứ tự:

| Trường | Kiểu | Quy tắc |
|---|---|---|
| Môi chất | chọn một, theo mã ở mục 4.3; nhãn tiếng Việt | **Bắt buộc trước khi lọc áp suất.** Chỉ giữ họ có phần tử `operating_limits` của môi chất đó. Họ chỉ có môi chất "có điều kiện" vẫn hiện, kèm nhãn "Có điều kiện". |
| Áp suất làm việc (bar) | số | Chỉ so với `pressure_max` **của môi chất đã chọn**. Chưa chọn môi chất thì ô bị khóa, kèm gợi ý "Chọn môi chất trước". Họ giữ lại nếu **ít nhất một nhóm model** đạt. |
| Tốc độ quay (vòng/phút) | số | So với `speed_max` của môi chất đã chọn. Nếu nguồn không tách theo môi chất thì dùng phần tử `shared_limit`. |
| Nhiệt độ (°C) | số | Như tốc độ. |
| Cỡ danh nghĩa (DN) | số | Giữ họ có `dn_min ≤ giá trị ≤ dn_max`. Họ chỉ có cỡ dạng chữ thì không qua được bộ lọc này. |
| Số đường | chọn: Một / Hai / Nhiều | So khớp chính xác. |
| Kiểu kết nối | chọn: Ren / Mặt bích / Khác | So khớp chính xác. |
| Hãng, Tồn kho | dùng chung (`commonBrand`, `commonStock`) | — |
| Tìm kiếm | chữ | Tên, series, model, cấu hình, môi chất nguyên văn, ứng dụng. |

Quy tắc chung, giống dây tết chèn và khóa trục côn:

- **Không mượn giới hạn**: bản ghi thiếu giá trị của môi chất đã chọn thì không vượt qua bộ lọc số đó.
- Không nhập điều kiện thì mọi bản ghi vẫn hiện để tra cứu.
- **Quy đổi đơn vị chỉ để so sánh**, hằng số đặt trong builder:
  - 1 kgf/cm² = 0,980665 bar
  - 1 MPa = 10 bar
  - 1 PSI = 0,0689476 bar
  - Nguồn in cả PSI và bar (Deublin) thì dùng số bar in sẵn, không tự quy đổi.
- Ô đã lọc theo môi chất thì thẻ và chi tiết đánh dấu nhóm model đạt điều kiện (xem mục 6).

## 6. Trình bày

**Thẻ kết quả** (khuôn `material-card` chung):

- Ảnh, hãng, tên họ, loại khớp, số đường, kết nối.
- Dòng môi chất: tối đa 4 nhãn, ví dụ "Hơi nước · Dầu nóng · Nước +2".
- Một dòng giới hạn của môi chất đang lọc, ví dụ "Hơi nước: ≤ 10 bar · ≤ 300 vòng/phút · ≤ 180 °C".
  - Chưa chọn môi chất thì hiện dải cao nhất kèm chữ "tùy môi chất".
  - Giá trị đã quy đổi viết "≈ 14,7 bar".
- Nhãn "KIDUCO đang bán" khi `kiduco_listed`. Nhãn "Nguồn gian hàng" cho Daxuan.

**Hộp chi tiết** (khuôn `detail-dialog` chung, trích nguồn [n] theo `app/detail-citations.js`):

1. Nhận dạng: hãng, series, loại khớp, số đường, kết nối, cấu hình nguyên văn (KJC: single / duplex, syphon tĩnh / quay).
2. **Giới hạn vận hành theo môi chất**:
   - Bảng một dòng cho mỗi phần tử `operating_limits`. Cột: Môi chất | Model áp dụng | Áp suất | Tốc độ | Nhiệt độ | Nguồn [n].
   - Ô hiện literal của nguồn, giá trị quy đổi đặt trong ngoặc.
   - Dòng của môi chất đang lọc được tô nhạt; dòng không đạt điều kiện đang nhập in mờ.
   - Có biểu đồ thì thêm dòng "Biểu đồ áp suất–tốc độ: catalogue trang N [n]". Ảnh biểu đồ chỉ đưa vào khi người làm cắt được đúng vùng.
3. **Bảng model / kích thước**: mọi bảng catalogue của họ, giữ nguyên cột và ký hiệu.
   - Bảng trên 12 hàng thì thu gọn, có nút "Hiện đủ N hàng".
   - Bảng quá rộng thì cuộn ngang trong khung (`wide-table-wrap`). Khi in PDF, bảng in đủ hàng, cỡ chữ 11pt theo khuôn chung.
4. Cấu tạo / vật liệu, ứng dụng, cảnh báo lắp đặt (`warnings`), mỗi mục một dòng.
5. **Chưa công bố**: liệt kê ngắn các thông số chính mà nguồn không nêu, lấy từ `omissions`, viết theo văn phong người tra cứu cần biết. Không đưa ghi chú nội bộ ("đã bỏ trang…") vào hộp chi tiết hay PDF.
6. Nguồn: danh sách [n] theo khuôn chung. Daxuan ghi rõ "gian hàng chính thức của hãng trên made-in-china.com".

**Ngôn ngữ**:

- Nguyên văn tiếng Anh dịch hiển thị qua `translations.vi.json`, có nút "Xem nguyên văn tiếng Anh" giống màng bơm.
- KJC in song ngữ Anh–Hàn: app hiện phần tiếng Anh và bỏ dòng chỉ có chữ Hàn. Database vẫn giữ đủ.

**So sánh** (`UniversalProductCompare`): hãng, loại khớp, số đường, kết nối, môi chất, giới hạn theo môi chất đang lọc (nếu chưa lọc thì theo từng môi chất chung), cỡ DN, vật liệu, nguồn.

## 7. Kiến trúc

Theo khuôn các dòng mới (màng bơm, Cardan):

- `tools/build-rotary-joint-data.js`: đọc `products.json` và `translations.vi.json`, ghi `app/rotary-joint-data.js` (`window.ROTARY_JOINT_DATA`).
  - Chuẩn hóa ba cấu trúc hãng về một dạng runtime gồm `operating_limits`, `nominal_size`, `passages`, `connection`, `tables[]`, `images[]`, `sources[]`, `omissions[]`.
  - Builder chịu trách nhiệm quy đổi bar. Finder không tự đọc ô bảng.
- `app/rotary-joint-finder.js`: `RotaryJointFinder.create({ data, filters, results, announce })`, có `activate`, `deactivate`, `reset`, `catalog`.
- `app/index.template`: thêm 2 thẻ script trước `product-compare.js`.
- `app/app.js`: kích hoạt dòng `rotary_joint` (bỏ planned, nối finder như `rubber_diaphragm`). Đây là file dùng chung, nhận việc trước.
- Dung lượng: dữ liệu runtime dự kiến 1–1,5 MB, ảnh nhúng khoảng 2–3 MB.
  - Builder bỏ các trường chỉ phục vụ nghiên cứu (`region`, `bbox`, `evidenceId`, hash, `listingInventory`).
  - Mỗi giá trị chỉ giữ literal + `source_row` + `page`.

## 8. Phương án đã cân nhắc

1. **Đưa nguyên ledger nghiên cứu lên app, finder tự đọc ô bảng.** Nhanh, nhưng finder phải hiểu ba cấu trúc và phân tích ô nhóm model, dễ gán sai giới hạn. Không chọn.
2. **Tách mỗi model / cỡ thành sản phẩm** (khoảng 2.000 thẻ). Lọc chính xác hơn nhưng trái quy định "mỗi cỡ là một hàng bảng", và thẻ trùng lặp làm khó so sánh. Không chọn.
3. **Một bản ghi một họ, kèm `operating_limits` theo môi chất và nhóm model, đã chuẩn hóa ở database.** Lọc đúng môi chất, finder đơn giản, giá trị truy được về hàng nguồn. **Chọn phương án này.**

## 9. Tiêu chí hoàn tất

- 125 họ lên app (hoặc số được chủ dự án duyệt sau review). Số runtime bằng số trong database.
- Mọi họ có ít nhất một `operating_limits`, hoặc có lý do trong `omissions`. Mọi phần tử truy được về `source_row`.
- Test build `tools/test-rotary-joint-build.js`:
  - đếm bản ghi theo hãng;
  - mỗi giới hạn có nguồn;
  - không có giới hạn mượn môi chất (bản ghi Deublin chỉ có `water` không được qua bộ lọc `steam`);
  - quy đổi kgf/cm² và MPa đúng hệ số;
  - ô gộp `57-357 / 527-657` tách thành hai phần tử.
- Test UI `tools/test-rotary-joint-ui.js` (Chrome headless):
  - lọc môi chất rồi áp suất;
  - ô áp suất bị khóa khi chưa chọn môi chất;
  - chi tiết có bảng giới hạn và bảng model, nút "Hiện đủ";
  - nguồn [n];
  - so sánh 3 họ khác hãng;
  - giao diện điện thoại không tràn ngang.
- Cập nhật `tools/test-compare-*.js` và `tools/test-product-line-menu-ui.js` cho dòng mới.
- `node tools/run-tests.js` đạt toàn bộ; `node tools/build/build-standalone-html.js --check` khớp.
- Ghi nhật ký kèm "Yêu cầu cho bên kia: Claude rà soát". Claude rà soát giao diện so với thiết kế này.

## 9b. Quyết định khi làm (Claude, 2026-11-26)

Chủ dự án giao Claude làm luôn phần dữ liệu và code ("Làm nốt phần của codex"). Những điểm khác hoặc chi tiết hơn so với mục 4–7:

- **Dạng `operating_limits`**: mỗi phần tử là một môi chất, gồm `pressure_max` / `speed_max` / `temp_max`, mỗi đại lượng có `literal` và `source_row` riêng, thay vì "một môi chất + một hàng nguồn". Lý do: áp suất, tốc độ, nhiệt độ thường nằm ở các hàng khác nhau. Giá trị lọc là số lớn nhất của hàng nguồn ("tùy model"); literal giữ đủ nhóm model nên không tách `applies_to_models`. Nếu sai: bộ lọc giữ một họ khi chỉ một nhóm model đạt, điều đã ghi trong ghi chú trên màn hình.
- **Bóc theo quy tắc**: dùng `tools/lib/rotary-joint-limits.js`, rà tay từng họ; chỗ sửa tay ghi trong `database/_incoming/rotary-joint/operating-limits-review.json` kèm lý do. Các quy tắc:
  - Giá trị ghi rõ môi chất thắng giá trị chung.
  - Bảng có hàng "Media" thì áp suất chung chỉ áp cho môi chất lỏng; khí và MQL chỉ nhận số ghi riêng ("Air up to 10 bar").
  - Môi chất lấy theo tên mục hoặc tên tài liệu ("for Steam", "Hot Media").
  - Bảng dùng chung chỉ lấy dòng có model của họ.
- **Mâu thuẫn nguồn Deublin 1005**: catalogue GI254 ghi 3.500 vòng/phút, brochure Automation ghi 35.000. Bộ lọc dùng catalogue kỹ thuật, hai số đều hiện trong ghi chú.
- **Cỡ KJC "A"**: ánh xạ sang DN theo đúng số (15A = DN15), ghi trong `notes`.
- **Ảnh**:
  - Deublin ưu tiên ảnh web hãng. Ảnh cắt từ catalogue tự xén phần chữ; 5 ảnh không dùng được bị loại, có lý do.
  - KJC lấy ảnh cắt từ PDF đã lưu. Trang KJC chỉ có http, nên validator chấp nhận `document` (bản lưu trong `database/sources/`) thay cho `pageUrl`.
  - Ảnh Daxuan trên made-in-china không hiện được khi nhúng từ trang khác, và bản lưu trang không chứa ảnh. Chủ dự án đồng ý tải 14 ảnh gallery về `app/assets/rotary-joint/`; ảnh được nhúng vào HTML, database giữ link gốc.
- **Bộ lọc tốc độ / nhiệt độ khi chưa chọn môi chất**: họ qua nếu có ít nhất một môi chất thỏa mọi số đã nhập. Ô áp suất khóa cho đến khi chọn môi chất.
- 32 họ (đều là Deublin) nguồn công khai chưa có số vận hành, hiện mục "Chưa công bố" và không qua bộ lọc số.

## 10. Để người làm tự quyết

- Tên và nhãn tiếng Việt của loại khớp; cách gom subtype KJC / Daxuan vào `kind`.
- Bố cục chính xác của thẻ và cột bảng, miễn là theo khuôn chung.
- Cách cắt ảnh và chọn ảnh đại diện khi một họ có nhiều ảnh đúng dòng.
