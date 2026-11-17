# Workspace Reorganization Plan

**Spec:** `docs/superpowers/specs/2026-11-17-workspace-reorganization-design.md`

## Task 1: Viết kiểm thử layout đích

- Tạo `tools/tests/workspace-layout.test.js`.
- Yêu cầu root chỉ còn `AGENTS.md`, `Material-Finder.html`, `app`, `database`, `docs`, `tools`.
- Yêu cầu tất cả nguồn, báo cáo và dữ liệu rời có mặt tại vị trí mới.
- Chạy test và quan sát FAIL trước khi di chuyển.

## Task 2: Tạo cấu hình đường dẫn tập trung

- Tạo `tools/lib/workspace-paths.js`.
- Cập nhật tool import/build/validate dùng `app` và `database/sources`.
- Chuyển mọi tool tạo báo cáo sang `database/reports`.

## Task 3: Di chuyển có kiểm kê

- Ghi nhận số file và byte trước di chuyển.
- Dùng đường dẫn tuyệt đối đã kiểm tra nằm trong workspace.
- Di chuyển app, gói nguồn, JSON rời, báo cáo JSON và Markdown.
- Ghi nhận số file và byte sau di chuyển; phải bằng trước cộng các file tài liệu/test mới.

## Task 4: Cập nhật tài liệu và tham chiếu

- Cập nhật `AGENTS.md`, database README và hướng dẫn bảo trì.
- Sửa liên kết báo cáo Markdown cần thiết.
- Quét lại chuỗi đường dẫn cũ trong code thực thi.

## Task 5: Kiểm chứng

- Chạy validator database.
- Chạy toàn bộ test mới.
- Parse toàn bộ JSON.
- Kiểm tra cú pháp JS/Python đã sửa.
- Xác nhận đúng một HTML và SHA-256 không đổi.

