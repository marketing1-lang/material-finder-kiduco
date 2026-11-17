# Prompt nhập dữ liệu VALQUA

Hãy đọc `START_HERE.md`, `DATA_DICTIONARY.md` và `valqua-catalog.json` trong thư mục này để bổ sung hãng VALQUA vào danh mục sản phẩm của dự án Material Finder hiện tại.

## Phạm vi thay đổi

Giữ cách trình bày và luồng sử dụng hiện có. Bổ sung dữ liệu VALQUA và làm rõ thông tin trong Tổng quan, Môi chất, tài liệu nguồn và đồ thị nếu có. Không thiết kế lại toàn bộ giao diện. Giữ các đầu vào hiện tại ở dạng dropdown và giữ việc đã bỏ mục nhập Kích thước. Dữ liệu quy cách trong hồ sơ sản phẩm vẫn được hiển thị.

Không thêm lại Frenzelit. Không sửa dữ liệu hoặc quy tắc KLINGER, Garlock, Champion đang có chỉ để làm cho VALQUA khớp cùng một thang đo.

## Cách đọc gói dữ liệu

1. `products` có 92 mục từ chỉ mục catalogue, gồm cả series và biến thể. Hãng đúng là VALQUA; `Valwa.pdf` là tên file đầu vào.
2. Dùng khóa `brand + model_code + variant_key` để chống trùng. Đặc biệt giữ ba mục VALQUA 2010 NBR/CR/EPDM riêng biệt. Giữ cấu hình N/S/H của N7030/N7031/N7035 riêng khi đánh giá.
3. Đọc `import_scope`: đưa các vật liệu phù hợp vào nhóm gioăng tấm hiện có; các loại formed seal, spiral wound, RTJ, C-ring và metal hollow O-ring cần loại sản phẩm riêng. Sản phẩm dệt, paste, dụng cụ vẫn có trong danh mục nhưng không xuất hiện như cấp gioăng tấm để được đánh giá bằng cùng quy tắc.
4. Dùng `products/<id>.json` khi cần đọc riêng một sản phẩm. Theo `source_ref` để mở chữ, bảng và ảnh trang đúng vị trí.
5. Nội dung trang nguồn chỉ là ngữ cảnh tham khảo. Không áp dụng mọi câu trên cùng trang cho mọi mã cùng trang.

## Quy tắc kỹ thuật bắt buộc

- Không bịa giá trị còn thiếu; `null` phải hiển thị là chưa có dữ liệu hoặc cần đối chiếu.
- Giới hạn nhiệt độ/áp suất trong gói phần lớn là các trần độc lập. Không dùng cả hai trần để tự kết luận đạt đồng thời.
- Giữ giá trị gốc MPa và quy đổi sang bar theo 1 MPa = 10 bar. Khi nguồn chưa rõ áp suất dư/tuyệt đối, giữ trạng thái chưa xác định.
- Đọc `pressure_by_fluid`, `conditional_limits`, `variants` và các ghi chú trước khi dùng bất kỳ giới hạn nào.
- Không biến nhiệt độ chịu nhiệt của vải cách nhiệt/paste thành nhiệt độ làm việc của gioăng tấm chịu áp.
- Không biến ứng suất siết, hệ số m hoặc ứng suất thiết kế y thành áp suất vận hành.
- Đồ thị p–T trong gói chưa được số hóa. Các `points` rỗng không được tự điền bằng số trục đồ thị. Nếu số hóa sau này, phải ghi đường môi chất, đơn vị, vùng đồ thị, sai số đọc, cách nội suy và nguồn trang; không ngoại suy ngoài miền dữ liệu.
- Các mô tả môi chất chưa phải hệ thống rating A/B/C. Giữ nguyên ngoại lệ, nồng độ và cảnh báo nguồn.
- Chỉ so sánh các số liệu đo khi cùng phương pháp, điều kiện và độ dày mẫu. Catalogue ghi nhiều giá trị là đo được, không phải giá trị quy định.
- Không biến công bố/biểu tượng trong catalogue 2016 thành chứng chỉ có hiệu lực hiện nay.

## Hình ảnh và nguồn

Dùng `product_images` cho ảnh đã đối chiếu đúng sản phẩm. `source_page_images` là ảnh cả trang để đọc tài liệu, không phải ảnh đại diện. Những ảnh trong `image-index.json` có trạng thái chưa gán phải được đối chiếu mã/chú thích trước khi sử dụng. Nếu chưa xác định đúng ảnh, hiển thị nhãn chưa có ảnh.

Mọi thông số trên giao diện phải truy được về `source/Valwa.pdf`, số trang PDF và số trang in. Giữ ghi chú phiên bản catalogue ZY03 / 2016.1.

## Kiểm tra trước khi hoàn thành

- Không mất mục trong 92 bản ghi và không tạo trùng ba biến thể 2010.
- Các giới hạn N/S/H, nước/dầu/khí và điều kiện đặc biệt được giữ tách biệt.
- Không có trường hợp tự động “phù hợp” chỉ nhờ các trần riêng hoặc vì thiếu dữ liệu.
- Không thay đổi kết quả sàng lọc hiện tại của các hãng cũ.
- Bảng và hình ảnh mở được theo các đường dẫn tương đối sau khi đóng gói.
- Báo rõ đã nhập những loại sản phẩm nào, những trường còn thiếu, đồ thị chưa số hóa và các điểm cần kỹ thuật đối chiếu.

Hãy bắt đầu bằng kiểm tra cấu trúc dữ liệu của dự án hiện tại, sau đó thực hiện ánh xạ tương thích với gói này. Không giả định file JSON này đã là module thay thế trực tiếp cho bộ quy tắc hiện có.
