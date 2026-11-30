# Thiết kế: Kho phiếu phản hồi tập trung (chạy thử trên Cloudflare)

Ngày 2026-11-30 · Claude · Checklist `docs/superpowers/plans/2026-11-30-chay-thu-checklist.md`, Phần 1 + 2.

## 1. Mục đích
- Trong đợt chạy thử, mọi người dùng app qua link Cloudflare.
- Thấy thông số sai thì bấm "Đề xuất sửa dữ liệu" → **Gửi**. Phiếu lưu trên máy chủ, không phải xuất file.
- Admin (chủ dự án) mở app thấy **chuông thông báo**, xử lý dần.
- Người gửi thấy phiếu của mình đã được xử lý chưa.

**Không làm lúc này:** tài khoản user / editor / admin riêng (thiết kế `2026-11-30-roles-approval-design.md`, hoãn); bảo mật chống tải dữ liệu (hoãn).

## 2. Thành phần

```
Trình duyệt (app trong dist/web)          Cloudflare Worker (tools/cloud/worker.js)           Kho KV "FEEDBACK"
  Đề xuất sửa → [Gửi]  ── POST /api/feedback ──▶ kiểm tra + chống gửi dồn ──▶ fb:<id>
  Phiếu của tôi        ── GET  /api/feedback/mine (X-Device) ─▶ lọc theo mã thiết bị
  🔔 (admin)           ── GET/PATCH /api/admin/feedback ─▶ chỉ khi Cloudflare Access xác nhận admin
Trình biên tập trên máy ── GET/PATCH /api/admin/feedback (service token Access) ─▶ kéo phiếu, đánh dấu đã xử lý
Mọi đường dẫn khác ──▶ file tĩnh dist/web (như hiện nay)
```

- Mã nằm trong `tools/cloud/`: `worker.js` (thuần JS, không gói ngoài) và `wrangler.toml`.
  - `wrangler.toml`: `assets.directory = "../../dist/web"`, `run_worker_first = ["/api/*"]`, kho KV `FEEDBACK`, biến cấu hình.
- Đưa lên: `npx wrangler deploy --config tools/cloud/wrangler.toml` (thay cho kéo thả).
- **Đường dẫn và định dạng API giữ đúng như sẽ dùng ở máy chủ phân quyền sau này** → app không phải sửa khi đổi chỗ lưu.

## 3. Phiếu

```json
{ "id": "fb-…", "createdAt": "…", "appVersion": "2026-11-30 · a1b2c3d",
  "lineId": "gear_motor", "productId": "nara-samyang-ns-max", "productName": "MAX Geared Motor",
  "fieldLabel": "Loại", "currentValue": "…", "proposedValue": "…", "source": "…", "reporter": "…", "note": "…",
  "device": "<SHA-256 của mã thiết bị>", "status": "new|in-progress|done|wontfix", "statusNote": "…", "updatedAt": "…", "handledBy": "email admin" }
```

**Kiểm tra khi nhận**
- Bắt buộc: `fieldLabel`, `proposedValue`, `source`, `reporter`.
- Mỗi chữ tối đa 2.000 ký tự; thân yêu cầu tối đa 32 KB.
- `lineId` / `productId` chỉ gồm chữ, số, `-`, `_`.

**Chống gửi dồn:** tối đa 30 phiếu / giờ cho mỗi IP và 30 phiếu / giờ cho mỗi mã thiết bị (đếm bằng KV, gần đúng là đủ).

**Mã thiết bị**
- Chuỗi ngẫu nhiên tạo lần đầu, lưu trong trình duyệt; máy chủ chỉ giữ bản băm.
- "Phiếu của tôi" lấy theo mã này, không cần đăng nhập. Đổi máy / xóa dữ liệu trình duyệt thì không thấy phiếu cũ (chấp nhận được khi chạy thử).

**Trạng thái và quyền đổi:** Mới → Đang xử lý → Đã sửa / Không sửa (kèm ghi chú). Chỉ admin đổi được.

## 4. Bảo vệ phần admin
- Cloudflare Access gắn chữ ký (JWT) vào mỗi yêu cầu đã đăng nhập.
- Worker **tự kiểm chữ ký**: tải khóa công khai của nhóm Access, kiểm `aud`, hạn dùng, chữ ký RS256.
  - Chỉ chấp nhận email trong `ADMIN_EMAILS`, hoặc mã service token trong `ADMIN_SERVICE_TOKENS` (cho trình biên tập trên máy).
  - Thiếu / sai chữ ký, hoặc chưa cấu hình → **403**.
- Worker không tin tiêu đề email trần (giả mạo được).
- Phần gửi phiếu cho mọi người truy cập được link. Ai được mở link do quy tắc Access của toàn trang quyết định (checklist 3.1).
- Mọi chữ trong phiếu hiển thị dạng chữ (escape) ở app và trình biên tập — chống chèn mã.
- Admin xem phiếu: tải theo trang (50 phiếu), lọc theo trạng thái / dòng.

## 5. App
- **Chế độ:** khi tải, app gọi `GET /api/feedback/ping`.
  - Có → chế độ trực tuyến (Gửi lên máy chủ).
  - Không (mở file `Material-Finder.html`, mất mạng) → giữ cách hiện nay (lưu tạm + xuất file).
- **Nút "Đề xuất sửa dữ liệu":**
  - Gửi thành công → báo "Đã gửi".
  - Gửi lỗi → lưu tạm, tự gửi lại lần sau.
- **"Phiếu của tôi"** (nút bánh răng): phiếu đã gửi kèm trạng thái + ghi chú admin; phiếu chưa gửi được.
- **Admin:** app gọi `GET /api/admin/whoami`; được thì hiện **chuông 🔔 + số phiếu Mới** cạnh nút bánh răng.
  - Bảng phiếu có lọc trạng thái / dòng, đổi trạng thái + ghi chú, nút "Mở sản phẩm".
  - "Mở sản phẩm" chuyển đúng dòng và mở chi tiết khi app hỗ trợ; dòng chưa hỗ trợ mở thẳng thì chuyển dòng + điền ô tìm.

## 6. Trình biên tập trên máy
- Cài đặt thêm:
  - địa chỉ app Cloudflare;
  - Client ID / Client Secret của service token, lưu trong `tools/editor/.local.json` (git bỏ qua). Không hiện lại sau khi lưu.
- **Nút "Kéo phiếu từ Cloudflare":** lấy phiếu Mới / Đang xử lý → cùng màn hình duyệt như nhập file.
  - Chấp nhận & lưu → `PATCH` trạng thái "Đã sửa" + ghi chú "theo sổ sửa <id>".
  - Từ chối → "Không sửa" + lý do.

## 7. Ngày cập nhật + "Đã cập nhật gì" (Phần 2)
- Bộ dựng HTML / web gắn `window.APP_BUILD = { date, commit }` (ngày dựng + mã commit ngắn).
  - App hiện "Dữ liệu cập nhật dd/mm/yyyy · <mã>" ở chân trang và mục "Về bộ dữ liệu".
- `database/_system/release-notes.json`: các mục `{ date, items[] }`. Trình biên tập có ô "Ghi chú phát hành" để admin thêm.
  - App hiện mục mới nhất (bấm xem các mục cũ).
- Phiếu gửi kèm `appVersion`.

## 8. Kiểm tra (test)
- **`worker.test.js` (Node, kho KV giả, `Request` / `Response` có sẵn):**
  - gửi phiếu hợp lệ / thiếu trường / quá dài;
  - chống gửi dồn;
  - "phiếu của tôi" chỉ trả phiếu cùng mã thiết bị;
  - admin: không chữ ký → 403; chữ ký giả → 403; chữ ký hợp lệ (khóa RSA tạo trong test) + email đúng → 200; email lạ → 403;
  - đổi trạng thái.
- **Test giao diện (Chrome)** với máy chủ giả cùng API:
  - gửi phiếu → "Phiếu của tôi" thấy trạng thái;
  - admin thấy chuông + đổi trạng thái → người gửi thấy;
  - mở file không mạng → về chế độ xuất file.
- **Trình biên tập:** kéo phiếu từ máy chủ giả → chấp nhận → máy chủ giả nhận `PATCH`.
- `node tools/run-tests.js` đạt.

## 9. Việc của chủ dự án (checklist Phần 3)
1. Bật Access cho toàn trang.
2. Thêm quy tắc admin.
3. Tạo service token.
4. Lấy "Team domain" + "AUD" của ứng dụng Access để điền vào `wrangler.toml` (giá trị công khai, không phải bí mật).
5. Chạy deploy.

Claude soạn hướng dẫn từng bước.

## 10. Quyết định của Claude
- KV thay cho D1: phiếu ít, truy vấn đơn giản; đổi sau được vì API không đổi.
- Không đăng nhập cho người gửi trong đợt chạy thử (dựa vào Access của toàn trang).
- 30 phiếu / giờ / IP và mã thiết bị.
- Phiếu không bao giờ tự sửa dữ liệu; luôn qua admin + trình biên tập.
