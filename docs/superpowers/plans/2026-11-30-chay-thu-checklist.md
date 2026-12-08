# Checklist việc cần làm — chuẩn bị chạy thử trên Cloudflare (chủ dự án kiểm tra trước khi làm)

Lập 2026-11-30 sau trao đổi với chủ dự án.

**Hướng đã chốt:**
- Hoàn thiện sản phẩm trước; Cloudflare dùng để chạy thử.
- Mọi người dùng qua link, gửi phản hồi, sửa dần.
- Phân quyền user / editor / admin trực tuyến và bảo mật chống tải dữ liệu: để sau.

Ký hiệu: **[C]** Claude làm · **[A]** chủ dự án làm (tài khoản / quyết định) · ☐ chưa · ☑ xong.

---

## Phần 1 — Phản hồi lưu tập trung (ưu tiên 1)

Mục tiêu:
- User bấm Gửi → phiếu lưu trên máy chủ.
- Admin mở app thấy thông báo và xử lý.
- Người gửi thấy trạng thái phiếu.

| # | Việc | Ai | Tiêu chí xong |
|---|---|---|---|
| ☑ 1.1 | Viết thiết kế ngắn: kho phiếu trên Cloudflare (Worker + KV), các API, trạng thái phiếu, bảo vệ phần admin; API giữ giống thiết kế phân quyền để sau này đổi sang máy chủ riêng không phải sửa app | C | File trong `docs/superpowers/specs/`, chủ dự án duyệt |
| ☑ 1.2 | Máy chủ Cloudflare (Worker): nhận phiếu `POST /api/feedback` — kiểm tra trường, giới hạn độ dài, chống gửi dồn (giới hạn mỗi máy / mỗi giờ), lưu KV | C | Test chạy trên máy với kho giả |
| ☑ 1.3 | Người gửi xem trạng thái phiếu của mình (theo mã thiết bị, không cần đăng nhập) | C | "Phiếu của tôi" hiện Mới / Đang xử lý / Đã sửa / Không sửa + lý do |
| ☑ 1.4 | API admin `/api/admin/feedback`: danh sách, lọc, đổi trạng thái + ghi chú; chỉ chạy khi Cloudflare Access xác nhận đúng email admin (thiếu xác nhận → từ chối) | C | Test: không có xác nhận → 403 |
| ☑ 1.5 | App: nút "Đề xuất sửa dữ liệu" gửi thẳng lên máy chủ khi chạy trên web; mở file `Material-Finder.html` không có mạng → lưu tạm + xuất file như hiện nay | C | Test giao diện cả hai trường hợp |
| ☑ 1.6 | App: chuông thông báo cho admin (số phiếu mới) + bảng phiếu: xem, lọc theo dòng / trạng thái, đổi trạng thái, mở thẳng sản phẩm liên quan | C | Chỉ hiện khi đăng nhập admin qua Access |
| ☑ 1.7 | Trình biên tập trên máy: nút "Kéo phiếu từ Cloudflare" → duyệt / sửa như nhập file → tự đánh dấu "Đã sửa" / "Không sửa" trên máy chủ | C | Test với máy chủ giả |
| ☑ 1.8 | Cấu hình đưa lên: `wrangler.toml` (thư mục `dist/web`, kho KV), lệnh `npx wrangler deploy`, hướng dẫn từng bước bằng tiếng Việt | C | Hướng dẫn trong `database/README.md` |
| ☑ 1.9 | Chạy test toàn bộ, dựng lại, commit, nhật ký | C | `node tools/run-tests.js` đạt |

## Phần 2 — Ngày cập nhật dữ liệu trong app (ưu tiên 2)

| # | Việc | Ai | Tiêu chí xong |
|---|---|---|---|
| ☑ 2.1 | App hiện "Dữ liệu cập nhật dd/mm/yyyy · phiên bản <mã>" (lấy tự động khi dựng) | C | Hiện ở chân trang / mục "Về bộ dữ liệu" |
| ☑ 2.2 | Mục "Đã cập nhật gì" cho mỗi lần đăng bản mới (admin ghi vài dòng; app hiện cho mọi người) | C | Ghi trong trình biên tập, hiện trong app |
| ☑ 2.3 | Phiếu gửi kèm phiên bản app để biết gửi từ bản nào | C | Có trong dữ liệu phiếu |

## Phần 3 — Việc trên tài khoản Cloudflare (chủ dự án)

| # | Việc | Ai | Ghi chú |
|---|---|---|---|
| 3.1 | Bật Cloudflare Access cho bản chạy thử: chỉ email `@kiduco.com.vn` (hoặc danh sách email) mở được | A | Claude hướng dẫn từng bước |
| 3.2 | Thêm quy tắc Access riêng cho phần admin (`/api/admin/*`, trang quản lý phiếu): chỉ email của chủ dự án | A | |
| 3.3 | Tạo "service token" Access cho trình biên tập trên máy kéo phiếu về | A | Dán vào Cài đặt trình biên tập, không gửi qua chat |
| 3.4 | Chạy `npx wrangler deploy` lần đầu (đăng nhập Cloudflare trên trình duyệt) | A | Sau đó mỗi lần cập nhật chỉ chạy lại lệnh này |
| 3.5 | (Tùy chọn) Đổi tên miền cho dễ nhớ (`….workers.dev` hoặc tên miền công ty) | A | |

## Phần 4 — Bắt đầu chạy thử

| # | Việc | Ai |
|---|---|---|
| 4.1 | Đăng bản đầu tiên có phản hồi tập trung, kiểm tra trên link thật (gửi thử phiếu, admin thấy thông báo) | A + C |
| 4.2 | Gửi link + hướng dẫn ngắn cho nhóm dùng thử (cách tra cứu, cách gửi phiếu) | A (nội dung soạn sẵn: `docs/huong-dan/huong-dan-nhom-dung-thu.md`) |
| 4.3 | Nhịp xử lý: hằng tuần kéo phiếu → duyệt / sửa → dựng lại → đăng → ghi "Đã cập nhật gì" | A |

## Phần 5 — Việc còn tồn từ trước (không chặn chạy thử)

| # | Việc | Ai | Trạng thái |
|---|---|---|---|
| 5.1 | Rà soát nghiên cứu bạc lót tự bôi trơn của Codex + viết thiết kế hiển thị dòng bạc lót (Codex đã nhờ) | C | Xong (commit 5d82ffa) |
| 5.2 | Báo bộ phận web KIDUCO sửa 3 trang sai: MG135, MG181, HHI30-18-286TS | A | Chờ |
| 5.3 | Đưa bản `dist/web` mới nhất (có động cơ & hộp số, bạc lót, phiếu đề xuất) lên Cloudflare | A | Chờ (gộp vào 3.4 / 4.1) |
| 5.4 | Nhãn "Đã kiểm tra" cho các dòng còn lại (gioăng tấm, dây tết, béc phun…) | C | Xong 2026-12-08: nhãn hiện ở mọi dòng khi bản ghi được duyệt; hiện chưa có bản ghi nào được duyệt |
| 5.5 | Dọn 86 đường dẫn ảnh hỏng trong dữ liệu cũ; ảnh base64 trong khớp nối trục | C | Đã rà 2026-11-30: quét 36 dòng trên trình duyệt, không ảnh nào hỏng. Các đường dẫn "hỏng" là trường tham chiếu không hiển thị (49 đường dẫn tương đối trang KLINGER `product_image` / `chart_image`; 122 ảnh trang catalogue Valqua `source_page_images` có trong `database/sources`). Khớp nối trục: 17 ảnh webp nhúng, 266 KB, hiển thị đúng → giữ nguyên |
| 5.6 | Trình biên tập giai đoạn 2: sửa ô bảng catalogue, ảnh, thêm / xóa phần tử danh sách | C | Sau chạy thử |
| 5.7 | Dữ liệu còn thiếu: bảng theo mã KLINGER, đường cong Q–H Yamei, catalogue chữ cho Planetary / Gear Box… | Codex / Antigravity | Chờ nguồn |
| 5.8 | Dừng máy chủ trình biên tập đang chạy nền khi không dùng | C | Khi chủ dự án báo |

## Để sau (đã thống nhất hoãn)
- Phân quyền user / editor / admin trực tuyến, sửa chờ duyệt (thiết kế `2026-11-30-roles-approval-design.md`, chưa duyệt).
- Bảo mật chống tải dữ liệu: dữ liệu theo yêu cầu, giới hạn tải, nhật ký theo người, đóng dấu PDF.

## Thứ tự đề xuất
1. Phần 1.1 (thiết kế) → chủ dự án duyệt.
2. Phần 1.2–1.9 + Phần 2.
3. Phần 3 (chủ dự án, Claude hướng dẫn).
4. Phần 4 chạy thử.

Phần 5.1 làm xen kẽ khi chờ.
