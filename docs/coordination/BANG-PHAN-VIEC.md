# Bảng phân việc giữa các AI

File này là nơi duy nhất để các AI (Claude, ChatGPT/Codex, …) biết ai đang làm gì.
Luật dùng bảng nằm trong `AGENTS.md`, mục "Phối hợp giữa các AI".

Chủ dự án là người quyết định cuối cùng. AI không tự giao việc cho AI khác.

## Việc đang làm / đang chờ

Trạng thái: `chờ` · `đang làm` · `xong` · `tạm dừng`

| Việc | Ai làm | Trạng thái | File / thư mục sẽ sửa | Ghi chú |
|---|---|---|---|---|
| Chuyển dữ liệu dây tết chèn sang `database/` | ChatGPT | xong | `database/catalogs/sealing/gland-packing/`, `tools/tests/database-foundation.test.js` | 17 sản phẩm; 16 `reviewed`, 1 `needs-review` — chủ dự án chưa chốt có đổi về `needs-review` không |
| Chặn ổ trục (bearing isolator) trong `app/` | ChatGPT | cần xác nhận | `app/bearing-isolator-*.js` | Claude thấy file mới lúc ~11:15 ngày 2026-11-17, chưa rõ phạm vi |
| Dựng git, bảng phân việc, luật phối hợp | Claude | xong | `.gitignore`, `AGENTS.md`, `docs/coordination/`, `tools/tests/workspace-layout.test.js` | |
| Kế hoạch giai đoạn 1 (web tra cứu online) | Claude | tạm dừng | `docs/superpowers/plans/` | Chờ chủ dự án chốt ai làm phần chuyển dữ liệu còn lại |

## Nhật ký bàn giao

Mới nhất ở trên. Mỗi mục: ngày giờ · ai · đã làm gì · việc còn dở · điều bên sau cần biết.

### 2026-11-17 · Claude
- Khởi tạo git cho thư mục `outputs`, commit đầu tiên chụp lại toàn bộ trạng thái hiện có (kể cả phần ChatGPT đã làm tới ~11:17).
- Tài liệu gốc dạng nhị phân (PDF, ảnh trang catalogue) **không** đưa vào git — xem `.gitignore`. Chúng vẫn nằm nguyên trên máy.
- `Material-Finder.html` không đưa vào git vì là file sinh tự động.
- Sửa `tools/tests/workspace-layout.test.js` để cho phép `.git` và `.gitignore` ở thư mục gốc.
- Bản thiết kế web tra cứu online đã được duyệt: `docs/superpowers/specs/2026-11-17-web-tra-cuu-online-design.md`.
