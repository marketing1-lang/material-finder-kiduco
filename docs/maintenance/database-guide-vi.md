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
OK: 4 groups, 37 categories, 20 brands, 0 products validated.
```

Số sản phẩm sẽ tăng khi dữ liệu được nhập chính thức.

## 8. Trạng thái hiện tại

Khung database mới đã được dựng nhưng chưa thay thế toàn bộ dữ liệu runtime đang nằm trong `app/`. Việc migration dữ liệu sản phẩm sẽ được thực hiện ở một giai đoạn riêng để có thể đối chiếu số lượng, ID, nguồn và kết quả hiển thị.

