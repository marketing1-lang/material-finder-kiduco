# Quy định bắt buộc khi AI bổ sung dữ liệu

1. Đọc `AGENTS.md`, `database/README.md` và file này trước khi sửa.
   Khi tìm / bổ sung dữ liệu một dòng sản phẩm, đọc thêm `docs/coordination/HUONG-DAN-NGHIEN-CUU-DU-LIEU.md` (chuẩn "đủ": bảng theo cỡ, thông số chính, số trang, ảnh).
2. Không sửa trực tiếp `Material-Finder.html` hoặc bất kỳ file sinh tự động nào.
3. Không sửa dữ liệu runtime cũ trong `app/` khi nhiệm vụ chỉ yêu cầu bổ sung database mới.
4. Dữ liệu mới phải bắt đầu trong `database/_incoming`.
5. Không tự tạo category ID hoặc brand ID; dùng registry trong `database/_system`.
6. Không suy đoán thông số kỹ thuật. Trường chưa chắc chắn phải bỏ trống hoặc ghi chú và dùng trạng thái `needs-review`.
7. Mỗi sản phẩm phải có ít nhất một nguồn có thể đối chiếu.
8. ID sản phẩm phải ổn định, chữ thường, không dấu và dùng dấu gạch ngang.
9. Không đổi ID của bản ghi đã được công bố.
10. Sau mọi thay đổi, chạy `node tools/validators/validate-database.js`.
11. Chỉ được coi là hoàn tất khi validator và test đều đạt.

