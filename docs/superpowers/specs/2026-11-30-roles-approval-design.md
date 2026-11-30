# Thiết kế: Một phần mềm, ba cấp quyền (user / editor / admin), sửa phải chờ duyệt

Ngày 2026-11-30 · Claude · Kế tiếp `2026-11-30-data-review-editor-design.md` (sổ sửa + trình biên tập cục bộ đã làm).

## 1. Chủ dự án đã chốt
- **Một phần mềm duy nhất:** ai cũng mở cùng app Material Finder; đăng nhập thì thấy / làm được tùy vai.
- **Ba cấp:** user (thấp nhất) → editor → admin. Chủ dự án là **admin tổng**.
- Admin cấp / thu quyền editor cho từng kỹ thuật viên **theo dòng sản phẩm**.
- **Mọi sửa của editor phải chờ admin duyệt** mới lên app.
- Nền tảng đặt phần mềm (Cloudflare, máy chủ công ty…) để sau. Phần mềm không phụ thuộc nền tảng.
- Cách xây: **hướng A**. Mở rộng `tools/editor/serve.js` thành phần máy chủ của chính app; `database/` vẫn là nguồn chuẩn; dùng lại sổ sửa (`tools/lib/corrections.js`) và khâu lưu có kiểm tra (`tools/editor/save.js`).

## 2. Vai và quyền

| Việc | User | Editor | Admin | Admin tổng |
|---|---|---|---|---|
| Tra cứu, lọc, so sánh, xuất PDF | ✓ | ✓ | ✓ | ✓ |
| Gửi phiếu đề xuất sửa (mọi dòng) | ✓ | ✓ | ✓ | ✓ |
| Sửa dữ liệu → vào hàng chờ | — | dòng được giao | mọi dòng | mọi dòng |
| Duyệt / từ chối sửa | — | — | ✓ (không duyệt bài của chính mình nếu có admin khác; một admin thì "tự duyệt", ghi rõ) | ✓ |
| Đánh dấu "Đã kiểm tra" | — | đề xuất (vào hàng chờ) | ✓ | ✓ |
| Hoàn tác một sửa đã duyệt | — | — | ✓ (thêm mục sửa ngược) | ✓ |
| Quản lý tài khoản user / editor, giao dòng | — | — | ✓ | ✓ |
| Tạo / khóa admin, đổi admin tổng | — | — | — | ✓ |

- Xem app có cần đăng nhập hay không là **cấu hình**. Mặc định không cần (như hiện nay); bật "bắt buộc đăng nhập" khi đưa lên mạng nếu muốn.
- Phiếu đề xuất của user (đã làm) đi vào cùng hàng chờ, gắn nhãn "đề xuất". Admin chuyển thành sửa hoặc từ chối.

## 3. Luồng sửa → duyệt

```
Editor mở chi tiết SP (dòng được giao) → [Sửa] → bảng sửa ngay trong app (trường, kiểu, nguồn [n], mở PDF)
   → Lý do* + Nguồn* → [Gửi duyệt]  ─────────▶  hàng chờ: server-data/queue/<id>.json (trạng thái: chờ)
                                                        │
Admin: trang Quản trị → Hàng chờ → xem "trước → sau", nguồn, người gửi
   ├─ [Duyệt]   → kiểm tra xung đột (giá trị cũ còn đúng?) → saveEntries: sổ sửa → products.json → validator
   │              → dựng lại (chạy ngầm, lần lượt) → commit "[duyet] <người sửa> · <admin duyệt> · …" → trạng thái: đã duyệt
   ├─ [Sửa rồi duyệt] (admin chỉnh giá trị trước khi duyệt; lịch sử ghi cả hai)
   └─ [Từ chối] + lý do → trạng thái: từ chối, người gửi thấy lý do
Người gửi: "Bài của tôi" — chờ / đã duyệt / từ chối (lý do)
```
- Mục sổ sửa ghi thêm `submittedBy`, `approvedBy`, `queueId` bên cạnh `by` / `at` / `reason` / `source`.
- App công khai **không** hiện giá trị đang chờ. Editor / admin thấy nhãn "Có sửa chờ duyệt" trên sản phẩm đó.

## 4. Màn hình

- **Chung:** góc phải có nút **Đăng nhập** / tên + vai. Nút bánh răng:
  - user: "Phiếu của tôi" (như hiện nay);
  - editor: "Bài sửa của tôi";
  - admin: "Quản trị".
- **Editor, trong chi tiết sản phẩm:** nút **Sửa** (chỉ dòng được giao) mở ngăn bên phải. Ngăn dùng lại cây trường của trình biên tập, với các ô sửa có kiểm tra kiểu, min ≤ max, nguồn, mở PDF; bảng "trước → sau"; Gửi duyệt.
- **Admin → Quản trị (trang trong app, các thẻ):**
  1. **Hàng chờ:** lọc theo dòng / người gửi; mỗi mục có trước → sau, nguồn, lý do; nút Duyệt / Sửa rồi duyệt / Từ chối; duyệt nhiều mục một lần.
  2. **Tiến trình dựng:** việc đang chạy, kết quả, lỗi.
  3. **Người dùng:** thêm tài khoản (tên, email / tên đăng nhập, vai, các dòng được sửa), khóa / mở, đặt lại mật khẩu (mật khẩu tạm, buộc đổi khi đăng nhập lần đầu).
  4. **Lịch sử:** mọi sửa đã duyệt (lọc theo SP / người), hoàn tác.
  5. **Nhật ký:** đăng nhập, duyệt, đổi quyền.
- Trình biên tập riêng `tools/editor/index.html` thành trang admin "xem toàn bộ trường" (mở từ Quản trị), không còn là lối vào riêng.

## 5. Bảo mật
1. **Mật khẩu:**
   - băm `scrypt` (Node `crypto`) + muối riêng mỗi tài khoản; so sánh thời gian hằng (`timingSafeEqual`);
   - độ dài tối thiểu 10; mật khẩu tạm buộc đổi khi đăng nhập lần đầu;
   - không bao giờ ghi mật khẩu vào log.
2. **Admin tổng tạo bằng lệnh trên máy chủ:** `node tools/server/admin.js init`. Không có trang web tạo admin đầu tiên. Quên mật khẩu admin tổng → đặt lại cũng bằng lệnh trên máy.
3. **Phiên:**
   - mã 32 byte ngẫu nhiên, lưu phía máy chủ (băm);
   - cookie `HttpOnly`, `SameSite=Strict`, `Secure` khi chạy HTTPS, `Path=/`;
   - hết hạn sau 8 giờ không hoạt động, tối đa 7 ngày;
   - đổi vai / khóa / đổi mật khẩu → hủy mọi phiên của người đó.
4. **Phân quyền kiểm tra ở máy chủ cho từng API:** vai + dòng được giao. Giao diện chỉ ẩn nút cho gọn, không phải lớp bảo vệ.
5. **Chống dò mật khẩu:** tối đa 5 lần sai / 15 phút cho mỗi tài khoản và mỗi IP → khóa tạm 15 phút; ghi nhật ký.
6. **CSRF:** `SameSite=Strict` + mã chống giả (gắn theo phiên) bắt buộc trong header cho mọi POST; máy chủ kiểm tra `Origin`.
7. **XSS:**
   - mọi chữ do người nhập (lý do, ghi chú, giá trị) được escape khi hiển thị; không dùng `innerHTML` với dữ liệu chưa escape;
   - đặt Content-Security-Policy chặn script lạ cho các trang do máy chủ phục vụ.
8. **Đầu vào:**
   - chỉ đường dẫn trường có sẵn; giữ đúng kiểu (số / chữ / đúng-sai);
   - chữ tối đa 2.000 ký tự, mỗi bài tối đa 50 thay đổi, thân yêu cầu tối đa 1 MB;
   - validator chạy lại khi duyệt.
9. **Dữ liệu nhạy cảm tách riêng:** `server-data/` (người dùng, phiên, hàng chờ, nhật ký) nằm ngoài `database/` và `app/`, thêm vào `.gitignore`, không bao giờ vào `dist/web` hay `Material-Finder.html`.
10. **Mạng:**
    - mặc định chỉ nghe `127.0.0.1`;
    - muốn mở cho máy khác phải bật rõ (`--host 0.0.0.0`) **và** khai báo chạy sau HTTPS (`--behind-https`, để đặt cookie `Secure`).
    - Máy chủ in cảnh báo nếu mở ra ngoài mà không có HTTPS.
11. **Nhật ký kiểm toán chỉ ghi thêm** (`server-data/audit.log`, một dòng JSON mỗi sự kiện): đăng nhập (thành công / thất bại), duyệt, từ chối, hoàn tác, đổi quyền, khóa tài khoản.
12. **Bản công khai:**
    - `dist/web` và `Material-Finder.html` vẫn dựng được và chỉ để tra cứu + gửi phiếu;
    - không chứa mã quản trị có quyền, không chứa dữ liệu tài khoản;
    - phần đăng nhập chỉ hoạt động khi app được máy chủ phục vụ.

## 6. Kỹ thuật
- **Máy chủ:** `tools/server/` (đổi tên / mở rộng từ `tools/editor/`), Node ≥ 20, không gói ngoài.
  - Phục vụ app: dựng `dist/web` rồi phục vụ thư mục đó + `/api/*`.
  - App tự biết đang chạy cùng máy chủ qua `/api/session`.
- **Lưu trữ `server-data/`** (file JSON, ghi nguyên tử bằng file tạm rồi đổi tên):
  - `users.json`: id, tên, đăng nhập, băm mật khẩu, vai, dòng, khóa, buộc đổi mật khẩu;
  - `sessions.json`;
  - `queue/*.json`;
  - `audit.log`.
- `server-data/` và `backups/` ở thư mục gốc:
  - thêm vào `.gitignore`;
  - thêm vào danh sách thư mục công cụ của `tools/tests/workspace-layout.test.js`;
  - ghi vào `AGENTS.md` (AI không đọc / sửa `server-data/`).
- **Duyệt và dựng:** một hàng việc nền chạy lần lượt (dựng mất vài phút); duyệt nhiều mục cùng danh mục thì gộp một lần dựng.
- **Commit:** chỉ file sạch trước khi lưu (đã có). Tác giả commit ghi `[duyet] <editor> / <admin>`.
- **Xung đột:** khi duyệt, nếu giá trị hiện tại ≠ giá trị cũ trong bài → không áp, báo admin (gửi lại hoặc sửa rồi duyệt).
- **Sao lưu:** `node tools/server/admin.js backup` nén `server-data/` + sổ sửa vào `backups/` (git bỏ qua). Hướng dẫn chạy định kỳ.
- **Khi lên mạng sau này:** cần Node 20+, ổ đĩa lâu dài, git, HTTPS (reverse proxy hoặc dịch vụ cung cấp). Không đổi mã.

## 7. Không làm / thất bại
- **Không làm:** đăng nhập bằng Google / SSO (thiết kế không chặn, để sau); phân quyền đến từng trường; sửa ô bảng catalogue / ảnh (vẫn như giai đoạn 1).
- **Thất bại nếu:**
  - editor ghi được dữ liệu ngoài dòng được giao, hoặc ghi mà không qua duyệt;
  - mật khẩu / phiên đọc được từ trang hoặc git;
  - một sửa đã duyệt bị dựng lại làm mất;
  - người dùng thường thấy giá trị chưa duyệt.

## 8. Kiểm tra (test)
- **Đơn vị:**
  - băm / xác minh mật khẩu;
  - phiên hết hạn và bị hủy khi đổi quyền;
  - khóa tạm sau 5 lần sai;
  - ma trận quyền (mọi API × vai × dòng);
  - CSRF thiếu mã → 403;
  - XSS: chuỗi `<script>` trong lý do hiển thị dạng chữ;
  - hàng chờ → duyệt → sổ sửa có `approvedBy`;
  - từ chối không ghi database;
  - xung đột khi duyệt.
- **Giao diện (Chrome, bản sao tạm):**
  - user không thấy nút Sửa;
  - editor sửa dòng được giao → gửi duyệt; dòng khác không có nút; gọi API thẳng → 403;
  - admin duyệt → giá trị lên app; từ chối → editor thấy lý do;
  - admin tạo tài khoản editor giao 1 dòng.
- **Kiểm tra bảo mật:** grep bản dựng công khai không có chuỗi băm / `server-data`; `.gitignore` chứa `server-data/`.

## 9. Giai đoạn
1. Máy chủ: tài khoản, phiên, đăng nhập, phân quyền, CSRF, nhật ký, lệnh `admin.js` (init, đặt lại mật khẩu, backup) + test bảo mật.
2. Hàng chờ + duyệt / từ chối / sửa rồi duyệt + việc nền dựng lại + lịch sử + hoàn tác.
3. App: đăng nhập, ngăn Sửa trong chi tiết (editor), trang Quản trị (hàng chờ, người dùng, lịch sử, nhật ký), "Bài của tôi"; phiếu user vào hàng chờ.
4. Rà soát bảo mật toàn bộ + hướng dẫn vận hành (tạo admin, thêm editor, sao lưu, đưa lên mạng cần gì).

## 10. Quyết định của Claude (chủ dự án xem lại)
- Đăng nhập bằng tên đăng nhập + mật khẩu do admin cấp (chưa SSO).
- Xem app mặc định không cần đăng nhập.
- Một admin thì được tự duyệt (ghi "tự duyệt"); có từ hai admin thì bài của admin phải do admin khác duyệt.
- Thời hạn phiên 8 giờ không hoạt động / tối đa 7 ngày; khóa 15 phút sau 5 lần sai.
- Lưu trữ bằng file JSON trong `server-data/` (đủ cho vài chục người dùng; đổi sang cơ sở dữ liệu sau nếu cần).
