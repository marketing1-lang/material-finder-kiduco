# Hướng dẫn nghiên cứu dữ liệu sản phẩm

Áp dụng cho mọi AI khi tìm và bóc tách dữ liệu một dòng sản phẩm mới hoặc bổ sung dòng có sẵn.
Đọc cùng `database/_system/rules/AI-DATA-RULES.md` và `DATA-WORKFLOW.md`; file này không thay thế hai file đó mà nói rõ **"thế nào là đủ"**.

Mục tiêu của dữ liệu: kỹ sư bán hàng KIDUCO **chọn được mã / cỡ** và **tư vấn được cho khách** chỉ bằng app, không phải mở catalogue. Ghi đúng tên dòng nhưng không có số liệu là chưa đạt.

## 1. Chia việc

| Bước | Ai | Đầu ra |
|---|---|---|
| Thiết kế cách dữ liệu lên app (bộ lọc, chi tiết, so sánh) cho dòng mới | Claude | `docs/superpowers/specs/<ngày>-<dòng>-...-design.md` |
| Tìm nguồn, bóc tách đầy đủ | Codex hoặc Antigravity (AI nhận việc trên bảng) | `database/_incoming/<category>/<chủ-đề>-research.json` + file nguồn tải về trong `database/sources/<brand>/` (không đưa PDF vào git) |
| Đưa vào database, builder / finder, test | Codex hoặc Antigravity, theo thiết kế | `database/catalogs/...`, `tools/build-<dòng>-data.js`, `app/<dòng>-finder.js`, `tools/test-*.js` |
| Rà soát so với thiết kế | Claude | Ghi kết quả vào `NHAT-KY-CLAUDE.md` |

- Phân vai chốt 2026-11-26 (xem `AGENTS.md`). Chưa có thiết kế thì chỉ làm tới `_incoming`; không tự đưa dòng mới lên app.
- Bước nào xong thì bàn giao trong nhật ký của mình (mục 7), ghi rõ "Yêu cầu cho bên kia".

## 2. Thứ tự ưu tiên nguồn

1. **Catalogue / datasheet PDF chính hãng** (ghi rõ số trang PDF và số trang in nếu khác nhau, mã phiên bản catalogue).
2. **Trang sản phẩm trên website chính hãng.**
3. **Gian hàng chính thức của hãng** (ví dụ made-in-china.com của chính hãng) — ghi rõ là gian hàng.
4. **Trang KIDUCO** (`kiduco.com.vn`, `kiduco.vn`) — chỉ dùng để xác nhận KIDUCO đang bán / tồn kho, mã hàng KIDUCO dùng. Thông số chỉ có trên trang KIDUCO phải ghi `data_authority` và ghi chú "cần hãng xác nhận".
5. Không dùng: trang bán hàng bên thứ ba, diễn đàn, bản dịch máy, thông số "tham khảo" không rõ nguồn.

Khi nguồn 1–2 mâu thuẫn với nguồn 4 (ví dụ KIDUCO ghi bước xích X678 = 102,4 mm, hãng ghi 153,2 mm): **giữ giá trị hãng**, ghi giá trị KIDUCO và nguồn vào `notes`, báo trong bàn giao để chủ dự án sửa trang web.

## 3. Chuẩn "đủ" — bắt buộc trước khi báo xong

Với **mỗi dòng / họ sản phẩm**:

- [ ] **Bảng thông số theo cỡ** nếu catalogue có bảng: lấy **toàn bộ cỡ**, giữ nguyên ký hiệu cột, đơn vị và chuỗi số như catalogue (ví dụ `"1,100"`, `"±12"`, `"Customize"`). Lưu trong `specifications.catalogue_size_table = { page, columns: [...], rows: [{ size, values: {...} }] }`. Mỗi cỡ là một hàng trong bảng, **không** tách thành sản phẩm riêng.
- [ ] **Tóm tắt dải** cho các thông số dùng để lọc, dạng `{ "min": …, "max": … }` kèm đơn vị trong tên khóa (`_nm`, `_knm`, `_bar`, `_mm`, `_c`, `_m_s` …). Ít nhất các thông số chính của nhóm hàng (bảng ở mục 4).
- [ ] **Chú giải ký hiệu** catalogue (Tcs, Tdw, Mk, β, Lz, La …) ghi vào `notes` đúng như catalogue định nghĩa; ký hiệu không được chú giải thì giữ nguyên, ghi "hãng không chú giải".
- [ ] **Loại đại lượng** khi hãng dùng định nghĩa riêng (mô-men giới hạn chức năng / mô-men mỏi / mô-men danh định / mô-men định mức): ghi vào tên khóa hoặc `notes`, **không quy đổi** giữa các loại.
- [ ] **Ứng dụng** chỉ khi nguồn nêu cho chính dòng đó (không kế thừa ứng dụng cấp công ty).
- [ ] **Ảnh**: link ảnh + trang chứa ảnh cho từng dòng (xem mục 5).
- [ ] **Nguồn**: mỗi bản ghi có ít nhất một nguồn hãng; mỗi giá trị lấy từ PDF có số trang.
- [ ] **Giá trị không công bố** để trống / `null` và ghi rõ trong `notes`, không bỏ qua im lặng.

Một bản ghi chỉ có `joint_type` / `product_level` mà catalogue có bảng số liệu là **chưa đạt**.

## 4. Thông số chính theo nhóm hàng (tối thiểu cần có nếu nguồn công bố)

| Nhóm | Thông số chính |
|---|---|
| Khớp nối, trục Cardan, khóa trục | mô-men (ghi loại), tốc độ tối đa, góc lệch, đường kính lỗ / mặt bích / đường kính quay, dải cỡ |
| Gioăng, phớt, dây tết | nhiệt độ min/max, áp suất max, vận tốc bề mặt, pH / môi chất, vật liệu, dải kích thước |
| Van, béc phun, thiết bị thủy lực | áp suất, lưu lượng (kèm áp suất tham chiếu), cỡ DN / ren, góc phun, môi chất, điều khiển |
| Cáp xích, xích tải | kích thước lòng (cao × rộng), bán kính uốn, tốc độ, nhiệt độ, bước xích, lực kéo đứt, khối lượng |
| Thiết bị hệ thống (tẩy gỉ, làm mát…) | cấu hình / thành phần, giới hạn vận hành công bố, dự án tham chiếu có số liệu |

## 5. Tình huống khó — xử lý thế nào

- **PDF scan (ảnh)**: không bỏ qua. Render trang thành ảnh độ phân giải cao, đọc bảng, đối chiếu chéo một vài giá trị với chữ nếu có. Ghi `"đọc từ ảnh scan trang PDF N"` trong `sources[].notes`.
- **Bảng có ô gộp** (một giá trị cho nhiều cỡ): ghi giá trị cho từng cỡ được gộp và ghi chú. Nếu không chắc ô gộp thuộc cỡ nào → bỏ hàng đó, ghi tên hàng bị bỏ.
- **Bảng lệch cột / số giá trị khác số cỡ**: không đoán ghép; bỏ bảng hoặc hàng đó, ghi lý do (ví dụ MAINA Series E-H: hàng Mk 11 giá trị cho 10 cỡ).
- **Catalogue chia nhóm khác website** (series chữ cái vs nhóm Standard/Heavy Duty): không tự gán; chỉ gán khi nguồn nêu rõ (logo, tên series trên trang). Nhóm còn lại giữ thành bản ghi riêng theo cách chia của nguồn.
- **Hai nguồn hãng khác nhau** (trang web hiện hành vs brochure cũ): giữ cả hai, kèm nguồn, không chọn một.
- **Ảnh**: chỉ nhận ảnh đúng dòng (tên / alt / đoạn văn cạnh ảnh khớp). Không dùng ảnh chung cho nhiều dòng trừ khi trang hãng làm vậy rõ ràng; không dùng ảnh phụ tùng thay cho sản phẩm (ví dụ ảnh chốt nối thay cho ảnh xích); bỏ ảnh có băng rôn quảng cáo. Bản vẽ kỹ thuật trong catalogue dùng được khi không có ảnh chụp.

## 6. Định dạng file

- JSON thụt 2 dấu cách, UTF-8, kết thúc bằng một dòng trống. Mảng / đối tượng ngắn có thể nằm trên một dòng; **khi sửa file của AI khác, giữ nguyên định dạng các bản ghi không đổi** (chỉ ghi lại bản ghi có thay đổi).
- ID: chữ thường, không dấu, gạch ngang; không đổi ID đã công bố.
- `status: "needs-review"` cho mọi bản ghi mới.
- **Ngôn ngữ:** người dùng app là kỹ sư bán hàng Việt Nam. Chỉ phần **nguyên văn của hãng** (đặc điểm, ô bảng, tiêu đề cột, cảnh báo) được chép tiếng Anh như nguồn. Mọi ghi chú do AI viết (`dataScope`, `treatment`, `omissions`, `notes`, lý do bỏ qua, mô tả phạm vi) **viết bằng tiếng Việt**. Bản dịch hiển thị cho nguyên văn đặt trong `translations.vi.json` cạnh `products.json` của category (xem `rubber-diaphragm`).
- **Văn phong ghi chú:** câu hoàn chỉnh, viết hoa đầu câu, nêu thẳng thông tin. Không mở đầu bằng "Hãng cho biết…", "Catalogue nêu…" (nguồn đã có trường `sources` / `source` riêng); không viết giọng nhật ký xử lý ("giữ nguyên…", "không tự suy…") ở chỗ người dùng app sẽ đọc — viết điều người tra cứu cần biết (vd. "Cột a–n không ghi đơn vị trong catalogue").

## 7. Danh sách kiểm tra trước khi báo xong (AI nghiên cứu)

1. Mọi dòng có catalogue đều có `catalogue_size_table` hoặc ghi chú lý do không có.
2. Thông số chính của nhóm hàng (mục 4) có tóm tắt dải.
3. Mỗi giá trị PDF có số trang; nguồn KIDUCO được đánh dấu.
4. Mâu thuẫn nguồn được ghi cả hai phía.
5. Có danh sách ảnh (link + trang) hoặc ghi chú dòng nào không có ảnh đúng.
6. Đã liệt kê những gì **bỏ qua** và lý do (bảng lệch, trang scan chưa đọc, dòng ngoài phạm vi).
7. `node tools/validators/validate-database.js` và test liên quan đạt.
8. Ghi nhật ký của mình, có mục **"Yêu cầu cho bên kia"** (ví dụ "Claude: đưa lên app", "Codex: tìm bản PDF chữ của catalogue X").
