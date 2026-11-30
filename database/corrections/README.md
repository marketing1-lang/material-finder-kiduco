# Sổ sửa tay

Mỗi file `<category-id>.json` là sổ các thay đổi do người làm (qua trình biên tập `node tools/editor/serve.js`), theo thời gian.

- Không sửa tay file này. Không xóa mục: muốn hoàn tác, thêm một mục `set` mới đổi lại giá trị.
- Builder danh mục áp lại sổ sửa trước khi ghi `products.json` (`tools/lib/corrections.js`), nên dựng lại không làm mất sửa tay.
- Validator báo lỗi nếu một sửa không còn trong `products.json`. Khi đó chạy `node tools/apply-corrections.js <category-id>`.
- `_rejected.json`: phiếu đề xuất bị từ chối, kèm lý do.

Thiết kế: `docs/superpowers/specs/2026-11-30-data-review-editor-design.md`.
