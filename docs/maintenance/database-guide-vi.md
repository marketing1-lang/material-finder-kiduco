# Hướng dẫn database Material Finder

## 1. Hiểu nhanh các thư mục

```text
database/
├── _system/     Quy định và danh sách dùng chung
├── _incoming/   Dữ liệu mới, chưa được duyệt
└── catalogs/    Dữ liệu chuẩn, chia theo danh mục sản phẩm
```

`Material-Finder.html` là sản phẩm cuối. Không dùng file HTML này làm chỗ nhập dữ liệu.

## 2. Tìm đúng chỗ để thêm sản phẩm

Mở `database/_system/categories.json`, tìm tên loại sản phẩm rồi xem trường `path`.

Ví dụ:

```json
{
  "id": "gasket-sheet",
  "label": "Gioăng tấm (Gasket Sheet)",
  "path": "catalogs/sealing/gasket-sheet"
}
```

Sản phẩm gioăng tấm phải được thêm vào:

```text
database/catalogs/sealing/gasket-sheet/products.json
```

## 3. Tạo một bản ghi sản phẩm

Sao chép mẫu ở:

```text
database/_system/templates/product.template.json
```

Các trường quan trọng:

- `id`: mã duy nhất, chữ thường, không dấu, nối bằng dấu `-`.
- `categoryId`: lấy từ `categories.json`.
- `brandId`: lấy từ `brands.json`.
- `name`: tên hiển thị của sản phẩm.
- `status`: dùng `needs-review` nếu chưa được người có chuyên môn kiểm tra.
- `specifications`: thông số kỹ thuật.
- `applications`: các ứng dụng có nguồn xác nhận.
- `sources`: catalogue, datasheet hoặc trang hãng dùng để đối chiếu.

## 4. Nếu chưa có hãng

Không tự thêm trực tiếp sản phẩm với tên hãng tùy ý. Trước tiên bổ sung hãng vào `database/_system/brands.json` theo mẫu `brand.template.json`, sau đó chạy validator.

## 5. Nếu chưa có loại sản phẩm

Việc thêm loại sản phẩm mới cần đồng thời:

1. Thêm vào `categories.json`.
2. Tạo đúng thư mục được khai báo trong `path`.
3. Tạo `category.json`.
4. Tạo `products.json` với nội dung `[]`.
5. Bổ sung kiểm thử số lượng hoặc ID danh mục nếu danh sách chính thức thay đổi.

Không chỉ tạo một thư mục riêng lẻ vì ứng dụng và validator sẽ không biết đó là danh mục hợp lệ.

## 6. Khi nào chia nhỏ dữ liệu

Mặc định mỗi loại sản phẩm dùng một `products.json`. Chỉ chia nhỏ khi:

- Có trên khoảng 500 bản ghi.
- File lớn hơn khoảng 5 MB.
- Có các dòng sản phẩm độc lập và việc tách giúp chỉnh sửa rõ ràng hơn.

Khi cần chia nhỏ, phải cập nhật validator và quy trình build trước; không tự đổi cấu trúc một mình.

## 7. Kiểm tra sau khi sửa

Từ thư mục `outputs`, chạy:

```powershell
node tools/validators/validate-database.js
node --test tools/tests/database-foundation.test.js
```

Kết quả hợp lệ có dạng:

```text
OK: 4 groups, 37 categories, 23 brands, 636 products validated.
```

## 8. Trạng thái hiện tại (sau giai đoạn 1, 2026-11-17)

- Toàn bộ 636 sản phẩm đang chạy trong app đã nằm trong `database/catalogs/`, đều ở trạng thái `needs-review` (chưa kiểm duyệt kỹ thuật).
- 2 bản ghi KLINGER bổ sung (C-4243, C-4433) nằm ở `database/_incoming/gasket-sheet/` vì app hiện tại chưa hiển thị được.
- Dữ liệu trong `app/` và `Material-Finder.html` giờ được **sinh từ database**. Sửa ở database rồi chạy các lệnh trong `database/README.md`, không sửa thẳng file trong `app/`.

## 9. Sửa danh mục tồn kho

Mở `database/kiduco/stock-policy.json`. Mỗi mục là một sản phẩm:

```json
{ "productId": "klinger-36", "labels": ["ton-kho"], "thicknessesMm": [0.5, 1, 1.5, 2, 3, 5], "effectiveFrom": "2026-11-17", "notes": "" }
```

- `productId`: lấy `id` của sản phẩm trong `products.json`.
- `labels`: `ton-kho` (tồn kho) và/hoặc `uu-tien` (ưu tiên).
- `thicknessesMm`: các chiều dày đang tồn kho (mm).

Sau đó chạy `node tools/build/build-stock-policy.js`, rồi `node tools/build/build-standalone-html.js`, rồi kiểm tra như mục 7.

