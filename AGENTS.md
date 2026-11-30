# Hướng dẫn dành cho AI làm việc trong workspace này

## Phạm vi

Các quy định dưới đây áp dụng cho toàn bộ thư mục `outputs`.

## Trước khi sửa database

Phải đọc theo thứ tự:

1. `database/README.md`
2. `database/_system/rules/AI-DATA-RULES.md`
3. `database/_system/rules/DATA-WORKFLOW.md`
4. Registry và schema liên quan trong `database/_system`
5. Khi tìm / bổ sung dữ liệu một dòng sản phẩm: `docs/coordination/HUONG-DAN-NGHIEN-CUU-DU-LIEU.md` (chuẩn "đủ", thứ tự nguồn, xử lý bảng scan / ô gộp / ảnh, danh sách kiểm tra trước khi báo xong)

## Nguồn dữ liệu chuẩn

- Registry nhóm sản phẩm: `database/_system/groups.json`
- Registry loại sản phẩm: `database/_system/categories.json`
- Registry hãng: `database/_system/brands.json`
- Dữ liệu sản phẩm mới: `database/catalogs/<group>/<category>/products.json`
- Dữ liệu chưa kiểm duyệt: `database/_incoming`
- Sổ sửa tay của người duyệt (trình biên tập dữ liệu): `database/corrections/<category>.json` — không sửa tay; builder danh mục phải áp lại sổ sửa (`tools/lib/corrections.js`) trước khi ghi `products.json`
- Catalogue và tài liệu gốc: `database/sources/<brand>/...`
- Mã nguồn/runtime hiện hành: `app/`

## Quy định bắt buộc

- Không sửa trực tiếp `Material-Finder.html` để bổ sung dữ liệu.
- Không coi file trong `app/generated` hoặc file `*-data.js` là dữ liệu nguồn để sửa tay.
- Không tự tạo ID nhóm, danh mục hoặc hãng ngoài registry.
- Không bịa, suy luận hoặc điền giá trị kỹ thuật nếu nguồn không nêu rõ.
- Mọi sản phẩm phải có nguồn đối chiếu.
- Bản ghi chưa chắc chắn phải dùng `status: "needs-review"`.
- Không di chuyển dữ liệu cũ sang database mới nếu nhiệm vụ không yêu cầu rõ việc migration.
- Không xóa tài liệu nguồn hoặc dữ liệu cũ khi chưa có yêu cầu rõ ràng.
- Không tạo thêm file `.html`; chỉ giữ `Material-Finder.html` ở thư mục gốc. Ngoại lệ duy nhất: thư mục sinh `dist/web/` (bản web nhiều file cho Cloudflare Pages / hosting tĩnh, dựng bằng `node tools/build/build-web-folder.js`, không đưa vào git, không sửa tay); và trang công cụ cục bộ `tools/editor/index.html` của trình biên tập dữ liệu (`node tools/editor/serve.js`, không phải trang app).
- Không ghi báo cáo JSON hoặc Markdown mới vào thư mục gốc.

## Phối hợp giữa các AI

Ba AI cùng làm trong thư mục này: **Claude**, **Codex/ChatGPT** và **Antigravity**. Các AI không liên lạc trực tiếp được với nhau; phối hợp qua các file trong `docs/coordination/` và lịch sử git. Chủ dự án quyết định cuối cùng.

File phối hợp:

- `docs/coordination/BANG-PHAN-VIEC.md` — **bảng nhận việc chung** (một chỗ duy nhất): ai đang làm gì, file nào đang bị giữ.
- `docs/coordination/NHAT-KY-CLAUDE.md` — nhật ký bàn giao của Claude (chỉ Claude ghi).
- `docs/coordination/NHAT-KY-CODEX.md` — nhật ký bàn giao của Codex/ChatGPT (chỉ Codex/ChatGPT ghi).
- `docs/coordination/NHAT-KY-ANTIGRAVITY.md` — nhật ký bàn giao của Antigravity (chỉ Antigravity ghi).
- `docs/coordination/HUONG-DAN-NGHIEN-CUU-DU-LIEU.md` — chuẩn nghiên cứu và bóc tách dữ liệu.
- `docs/coordination/luu-tru/` — việc xong và nhật ký cũ.

### Phân vai (chủ dự án chốt 2026-11-26)

| Vai | Ai | Việc chính |
|---|---|---|
| Thiết kế phần mềm | **Claude** | Kiến trúc app, giao diện và trải nghiệm người dùng, cách trình bày dữ liệu (chi tiết, so sánh, PDF, trích nguồn, bản dịch), bộ dựng HTML. Viết thiết kế (`docs/superpowers/specs/`) cho tính năng mới hoặc dòng sản phẩm mới trước khi code; rà soát việc đã làm so với thiết kế. |
| Nghiên cứu dữ liệu và lập trình | **Codex**, **Antigravity** | Tìm nguồn, bóc tách **đầy đủ** vào `database/_incoming/` theo hướng dẫn nghiên cứu; đưa dữ liệu vào `database/catalogs/`, viết builder / finder / test theo thiết kế đã có. Hai AI chia việc bằng cách nhận trên bảng; không làm cùng một danh mục hay cùng một file một lúc. |

- Tính năng mới, dòng sản phẩm mới lên app, hoặc thay đổi cách hiển thị dùng chung: **phải có thiết kế của Claude** (hoặc chủ dự án duyệt) trước khi code. Sửa lỗi nhỏ, bổ sung dữ liệu cho dòng đã có thì không cần.
- Làm xong một tính năng / một dòng: ghi "Yêu cầu cho bên kia: Claude rà soát" trong nhật ký. Claude rà soát, ghi kết quả vào nhật ký của mình.

### File dùng chung — nhận việc trước khi sửa

Các file sau ảnh hưởng mọi dòng sản phẩm: `app/app.js`, `app/index.template`, `app/styles.css`, `app/compare-pdf.js`, `app/detail-citations.js`, `app/display-translator.js`, `tools/build/*`, `tools/lib/*`, `database/_system/*`, và `Material-Finder.html`.

- Muốn sửa phải **ghi tên file vào bảng ở trạng thái `đang làm`** trước; mỗi file chỉ một AI giữ tại một thời điểm.
- `Material-Finder.html` là file sinh: dựng lại bằng `node tools/build/build-standalone-html.js` **sau khi** đã chạy builder của dòng mình. Không sửa tay. Nếu đang có AI khác giữ `Material-Finder.html` thì chờ.

Trước khi sửa bất kỳ file nào:

1. Chạy `git status` và `git log --oneline -10` để xem trạng thái và việc vừa làm.
2. Đọc `docs/coordination/BANG-PHAN-VIEC.md`, rồi **3 mục mới nhất** của **cả ba** nhật ký (`NHAT-KY-CLAUDE.md`, `NHAT-KY-CODEX.md`, `NHAT-KY-ANTIGRAVITY.md`), chú ý dòng "Yêu cầu cho bên kia".
3. Không sửa file/thư mục đang nằm trong một việc `đang làm` của AI khác. Nếu bắt buộc phải sửa, dừng lại và hỏi chủ dự án.
4. Ghi việc mình định làm vào bảng: tên AI, trạng thái `đang làm`, danh sách file/thư mục sẽ sửa.

Khi làm xong một bước có thể kiểm tra được (không đợi xong cả việc lớn):

1. Chạy các lệnh kiểm tra bắt buộc bên dưới (nếu có đụng database), cùng test build / giao diện của dòng liên quan.
2. Commit ngay, chỉ gồm file của bước đó. Mở đầu message bằng tên AI: `[claude] ...`, `[codex] ...` hoặc `[antigravity] ...`.
3. Cập nhật trạng thái trong bảng và thêm một mục lên **đầu** nhật ký của mình theo mẫu trong file: đã làm gì, còn dở / bỏ qua gì, kiểm tra gì, **yêu cầu cho bên kia**.
4. Bảng chỉ giữ việc chưa xong và khoảng 10 việc xong gần nhất; nhật ký chỉ giữ khoảng 2 ngày gần nhất. Phần cũ hơn chuyển nguyên văn sang `docs/coordination/luu-tru/`.

Không được: `git push --force`, `git reset --hard`, xóa nhánh, viết lại lịch sử, hoặc commit thay đổi của AI khác vào commit của mình mà không ghi rõ.

## Kiểm tra bắt buộc

Sau mọi thay đổi database, chạy:

```powershell
node tools/validators/validate-database.js
node --test tools/tests/database-foundation.test.js
```

Không báo hoàn tất nếu một trong hai lệnh thất bại.

