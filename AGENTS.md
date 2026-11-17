# Hướng dẫn dành cho AI làm việc trong workspace này

## Phạm vi

Các quy định dưới đây áp dụng cho toàn bộ thư mục `outputs`.

## Trước khi sửa database

Phải đọc theo thứ tự:

1. `database/README.md`
2. `database/_system/rules/AI-DATA-RULES.md`
3. `database/_system/rules/DATA-WORKFLOW.md`
4. Registry và schema liên quan trong `database/_system`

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

Nhiều AI (Claude, ChatGPT/Codex, …) cùng làm trong thư mục này. Các AI không liên lạc trực tiếp được với nhau; phối hợp qua `docs/coordination/BANG-PHAN-VIEC.md` và lịch sử git. Chủ dự án quyết định cuối cùng.

Trước khi sửa bất kỳ file nào:

1. Chạy `git status` và `git log --oneline -10` để xem trạng thái và việc vừa làm.
2. Đọc `docs/coordination/BANG-PHAN-VIEC.md`.
3. Không sửa file/thư mục đang nằm trong một việc `đang làm` của AI khác. Nếu bắt buộc phải sửa, dừng lại và hỏi chủ dự án.
4. Ghi việc mình định làm vào bảng: tên AI, trạng thái `đang làm`, danh sách file/thư mục sẽ sửa.

Khi làm xong một bước có thể kiểm tra được (không đợi xong cả việc lớn):

1. Chạy các lệnh kiểm tra bắt buộc bên dưới (nếu có đụng database).
2. Commit ngay, chỉ gồm file của bước đó. Mở đầu message bằng tên AI, ví dụ `[claude] ...` hoặc `[codex] ...`.
3. Cập nhật trạng thái trong bảng và thêm một mục vào "Nhật ký bàn giao": đã làm gì, còn dở gì, bên sau cần biết gì.

Không được: `git push --force`, `git reset --hard`, xóa nhánh, viết lại lịch sử, hoặc commit thay đổi của AI khác vào commit của mình mà không ghi rõ.

## Kiểm tra bắt buộc

Sau mọi thay đổi database, chạy:

```powershell
node tools/validators/validate-database.js
node --test tools/tests/database-foundation.test.js
```

Không báo hoàn tất nếu một trong hai lệnh thất bại.

