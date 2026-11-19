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
- Không tạo thêm file `.html`; chỉ giữ `Material-Finder.html` ở thư mục gốc.
- Không ghi báo cáo JSON hoặc Markdown mới vào thư mục gốc.

## Phối hợp giữa các AI

Nhiều AI (Claude, ChatGPT/Codex, …) cùng làm trong thư mục này. Các AI không liên lạc trực tiếp được với nhau; phối hợp qua các file trong `docs/coordination/` và lịch sử git. Chủ dự án quyết định cuối cùng.

File phối hợp:

- `docs/coordination/BANG-PHAN-VIEC.md` — **bảng nhận việc chung** (một chỗ duy nhất): ai đang làm gì, file nào đang bị giữ.
- `docs/coordination/NHAT-KY-CLAUDE.md` — nhật ký bàn giao của Claude (chỉ Claude ghi).
- `docs/coordination/NHAT-KY-CODEX.md` — nhật ký bàn giao của Codex/ChatGPT (chỉ Codex/ChatGPT ghi).
- `docs/coordination/HUONG-DAN-NGHIEN-CUU-DU-LIEU.md` — chuẩn nghiên cứu và bóc tách dữ liệu.
- `docs/coordination/luu-tru/` — việc xong và nhật ký cũ.

Chia việc mặc định (trừ khi chủ dự án giao khác): AI nghiên cứu (thường là Codex) tìm nguồn và bóc tách **đầy đủ** vào `database/_incoming/`; AI hoàn thiện (thường là Claude) kiểm tra, đưa vào `database/catalogs/`, lên app và viết test giao diện. Chi tiết trong file hướng dẫn nghiên cứu.

Trước khi sửa bất kỳ file nào:

1. Chạy `git status` và `git log --oneline -10` để xem trạng thái và việc vừa làm.
2. Đọc `docs/coordination/BANG-PHAN-VIEC.md`, rồi **3 mục mới nhất** của `NHAT-KY-CLAUDE.md` và **3 mục mới nhất** của `NHAT-KY-CODEX.md` (chú ý dòng "Yêu cầu cho bên kia").
3. Không sửa file/thư mục đang nằm trong một việc `đang làm` của AI khác. Nếu bắt buộc phải sửa, dừng lại và hỏi chủ dự án.
4. Ghi việc mình định làm vào bảng: tên AI, trạng thái `đang làm`, danh sách file/thư mục sẽ sửa.

Khi làm xong một bước có thể kiểm tra được (không đợi xong cả việc lớn):

1. Chạy các lệnh kiểm tra bắt buộc bên dưới (nếu có đụng database).
2. Commit ngay, chỉ gồm file của bước đó. Mở đầu message bằng tên AI, ví dụ `[claude] ...` hoặc `[codex] ...`.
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

