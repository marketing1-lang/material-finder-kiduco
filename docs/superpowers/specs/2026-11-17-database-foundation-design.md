# Thiết kế nền móng database Material Finder

## Mục tiêu

Tạo trước một cấu trúc database dễ hiểu cho người không chuyên code, bám đúng 37 dòng sản phẩm hiện có trên Material Finder. Cấu trúc mới chưa thay thế dữ liệu đang chạy và không làm thay đổi `Material-Finder.html` trong giai đoạn này.

## Mô hình

- `database/_system`: danh mục trung tâm, schema, mẫu và quy định.
- `database/_incoming`: nơi nhận dữ liệu mới trước khi kiểm duyệt.
- `database/catalogs/<nhóm>/<loại-sản-phẩm>`: dữ liệu chuẩn theo nhóm và loại sản phẩm.
- Mỗi loại sản phẩm luôn có `category.json` và `products.json`; khi chưa có dữ liệu, `products.json` là mảng rỗng `[]`.
- `tools/validators`: công cụ kiểm tra tự động, không cho dữ liệu sai cấu trúc đi tiếp.

## Nhóm danh mục

1. `sealing`: Giải pháp làm kín — 10 loại sản phẩm.
2. `industrial`: Thiết bị công nghiệp — 15 loại sản phẩm.
3. `insulation`: Vật liệu cách nhiệt — 6 loại sản phẩm.
4. `steel`: Thiết bị ngành thép — 6 loại sản phẩm.

Tổng cộng: 37 loại sản phẩm, lấy từ cấu hình hiện hành trong `klinger-material-finder/app.js`.

## Luồng bổ sung dữ liệu

1. AI hoặc người dùng đặt dữ liệu thô trong `database/_incoming`.
2. Đối chiếu `AI-DATA-RULES.md`, template và schema.
3. Chuyển bản ghi hợp lệ vào đúng `catalogs/<nhóm>/<loại>`.
4. Chạy validator.
5. Chỉ dữ liệu vượt qua validator mới được dùng trong bước build về sau.

## Ranh giới giai đoạn này

- Không di chuyển các thư mục catalogue/PDF hiện hữu.
- Không chuyển dữ liệu đang chạy trong `klinger-material-finder`.
- Không sửa hoặc build lại `Material-Finder.html`.
- Không xóa file.
- Chỉ dựng khung, luật, schema, template, tài liệu và validator.

## Quyết định kỹ thuật

- Dùng JSON thuần và Node.js có sẵn, không thêm dependency.
- ID dùng chữ thường, số và dấu gạch ngang.
- Dữ liệu đã công bố phải có ít nhất một nguồn.
- Không sửa file sinh tự động bằng tay.
- Registry trung tâm là nguồn xác thực tên nhóm và loại sản phẩm.

