# Hướng dẫn: đưa app + kho phiếu phản hồi lên Cloudflare

Dành cho chủ dự án. Làm một lần; về sau mỗi lần cập nhật chỉ cần **Bước 6**.

Thiết kế: `docs/superpowers/specs/2026-11-30-feedback-store-design.md`.

Mọi lệnh chạy trong PowerShell, ở thư mục `outputs`.

> Tên trên giao diện Cloudflare có thể đổi theo thời gian. Không thấy đúng chữ thì tìm mục có ý tương tự.

## Bước 1 — Bật đăng nhập cho toàn trang (Cloudflare Access)

Chỉ người có email công ty mới mở được app.

1. Vào **dash.cloudflare.com** → menu trái **Zero Trust**. Lần đầu: đặt tên nhóm (team name, vd. `kiduco`), chọn gói **Free**.
2. **Access → Applications → Add an application → Self-hosted**.
3. Điền:
   - **Application name:** `Material Finder`
   - **Domain:** địa chỉ app hiện tại, vd. `curly-thunder-23d1.marketing1-fbc.workers.dev`
4. **Policy:**
   - Name `Nhân viên KIDUCO`, Action **Allow**
   - Include → **Emails ending in** → `@kiduco.com.vn`
5. Đăng nhập (Login methods): để mặc định **One-time PIN** (mã gửi về email). Lưu.
6. Mở ứng dụng vừa tạo → **Overview** (hoặc Settings). Chép **2 giá trị** sau, dùng ở Bước 4:
   - **Application Audience (AUD) Tag**, một chuỗi dài;
   - **Team domain**, dạng `kiduco.cloudflareaccess.com` (ở Settings → Custom pages / General).

## Bước 2 — Quy tắc riêng cho phần quản trị

Chỉ email của bạn được vào phần quản trị.

Trong cùng ứng dụng → **Policies → Add a policy**:
- Name `Admin`, Action **Allow**
- Include → **Emails** → email của bạn

Phần quản trị **còn được Worker tự kiểm tra lần hai** theo danh sách `ADMIN_EMAILS` (Bước 4). Người trong nhóm nhân viên vẫn không vào được phần quản trị.

## Bước 3 — Tạo "service token" cho trình biên tập trên máy

1. **Zero Trust → Access → Service Auth → Create Service Token**. Tên `trinh-bien-tap`, thời hạn tùy chọn (vd. 1 năm).
2. Cloudflare hiện **Client ID** và **Client Secret**. **Secret chỉ hiện một lần.** Chép ngay vào chỗ an toàn, **không gửi qua chat / email**.
3. Vào ứng dụng `Material Finder` → **Policies → Add a policy**:
   - Name `Trình biên tập`, Action **Service Auth**
   - Include → **Service Token** → chọn `trinh-bien-tap`
4. Trên máy:
   - mở trình biên tập (`node tools/editor/serve.js`) → **Cài đặt**;
   - dán địa chỉ app, Client ID, Client Secret → Lưu.

   Secret chỉ lưu trong `tools/editor/.local.json` trên máy (git bỏ qua) và không hiện lại.

## Bước 4 — Điền cấu hình vào `tools/cloud/wrangler.toml`

Mở file và thay các chỗ `DIEN_…`:

| Dòng | Điền |
|---|---|
| `name` | tên Worker hiện tại trên Cloudflare (Workers & Pages → tên app), đang là `curly-thunder-23d1` |
| `ACCESS_TEAM_DOMAIN` | Team domain ở Bước 1.6 |
| `ACCESS_AUD` | AUD ở Bước 1.6 |
| `ADMIN_EMAILS` | email của bạn (nhiều email cách nhau dấu phẩy) |
| `ADMIN_SERVICE_TOKENS` | **Client ID** ở Bước 3 (chỉ ID, **không** dán Secret) |

Các giá trị này không phải bí mật. File được đưa vào git bình thường.

## Bước 5 — Tạo kho lưu phiếu (một lần)

```powershell
npx wrangler login
```

Trình duyệt mở trang đăng nhập Cloudflare; bạn tự đăng nhập và bấm cho phép.

```powershell
npx wrangler kv namespace create FEEDBACK --config tools/cloud/wrangler.toml
```

Lệnh in ra một `id`. Dán vào dòng `id = "DIEN_ID_KHO_KV_VAO_DAY"` trong `tools/cloud/wrangler.toml`.

## Bước 6 — Đưa lên (mỗi lần cập nhật)

```powershell
node tools/build/build-web-folder.js
```

```powershell
npx wrangler deploy --config tools/cloud/wrangler.toml
```

Lệnh này thay cho cách kéo thả thư mục `dist\web` trước đây (kéo thả không gắn được kho phiếu).

## Bước 7 — Kiểm tra sau khi đưa lên
1. Mở link app trong cửa sổ ẩn danh → phải hiện trang đăng nhập Cloudflare (mã gửi về email).
2. Vào app → mở một sản phẩm → **Đề xuất sửa dữ liệu** → Gửi phiếu.
   - Báo "Đã gửi phiếu".
   - Nút bánh răng → "Phiếu của tôi" thấy trạng thái **Mới**.
3. Đăng nhập bằng email admin → thấy **chuông 🔔** có số 1 → mở, đổi trạng thái thử.
4. Trên máy: trình biên tập → **Kéo phiếu từ Cloudflare** → thấy phiếu vừa gửi.
5. Chân trang app hiện "Dữ liệu cập nhật … · <mã phiên bản>".

## Nhịp làm việc gợi ý (hằng tuần)
1. Trình biên tập → **Kéo phiếu từ Cloudflare** → chấp nhận (sửa dữ liệu) hoặc từ chối (kèm lý do). Người gửi thấy kết quả.
2. **Ghi chú phát hành:** vài dòng "đã cập nhật gì".
3. Bước 6 để đưa bản mới lên.

## Khi có sự cố
- **Gửi phiếu báo lỗi / app không thấy chuông:** kiểm tra Bước 4 (AUD, team domain, email) rồi chạy lại Bước 6.
- **Trình biên tập báo "Kho phiếu trả lỗi 403":** service token chưa được thêm vào policy (Bước 3.3), hoặc Client ID chưa có trong `ADMIN_SERVICE_TOKENS`.
- **Thử tại chỗ không cần Cloudflare:** `node tools/cloud/local-server.js` → mở `http://127.0.0.1:8787` (kho phiếu tạm trong bộ nhớ).
