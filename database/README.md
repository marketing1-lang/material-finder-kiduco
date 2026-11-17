# Database Material Finder

Đây là khung database mới. Dữ liệu runtime hiện vẫn nằm trong `app/` và chưa được chuyển hoàn toàn sang `database/catalogs`.

## Chỗ cần nhớ

- `_system`: danh sách nhóm, danh mục, hãng, đơn vị, schema, template và luật.
- `_incoming`: dữ liệu mới chưa được duyệt.
- `catalogs`: dữ liệu chuẩn được chia theo nhóm và loại sản phẩm.
- `sources`: catalogue, PDF, ảnh trang và gói nguồn theo hãng.
- `legacy`: các file dữ liệu rời cũ được giữ để đối chiếu.
- `reports`: báo cáo import, bảo trì và kiểm chứng dạng JSON.
- `products.json`: danh sách sản phẩm; `[]` nghĩa là danh mục đã sẵn sàng nhưng chưa nhập dữ liệu.

## Cách thêm sản phẩm

1. Tìm category trong `_system/categories.json`.
2. Tìm brand trong `_system/brands.json`.
3. Sao chép mẫu `_system/templates/product.template.json`.
4. Điền đúng dữ kiện từ tài liệu nguồn.
5. Thêm vào `products.json` đúng danh mục.
6. Chạy:

```powershell
node tools/validators/validate-database.js
node --test tools/tests/database-foundation.test.js
```

Không sửa trực tiếp `Material-Finder.html`.

