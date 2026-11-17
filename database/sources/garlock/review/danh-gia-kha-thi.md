# Đánh giá dữ liệu Garlock cho Material Finder

Ngày kiểm tra: 14/10/2026. Phạm vi: khảo sát nguồn và thử trích xuất. Chưa thay đổi hay nhập dữ liệu vào phần mềm đang chạy.

## Kết luận

Có thể đưa dữ liệu Garlock vào hệ thống, trước hết với gioăng tấm. Có tài liệu kỹ thuật đủ để xây dựng danh mục, ma trận tương thích hóa chất và một số giới hạn điều kiện vận hành. Cần quy tắc riêng theo nguồn Garlock; không thể dùng các mã hiệu suất hay đường áp suất–nhiệt độ của KLINGER cho Garlock.

## Công cụ tương tự

- Tools and Calculators: https://www.garlock.com/resources/tools
- TUFF-RAIL Manway Gasket Selector: https://www.garlock.com/resources/tools/tuff-rail-manway-gasket-selector
- Document Finder: https://www.garlock.com/resources/document-finder

TUFF-RAIL là công cụ chọn theo thiết kế cửa manway và độ phù hợp kích thước, không phải bộ chọn tổng quát cho toàn bộ gioăng tấm theo năm đầu vào của KLINGER. Gasket Calculator 6.0 hỗ trợ mô-men siết, ứng suất gioăng và thông tin mặt bích. Trong các nguồn đã kiểm tra chưa xác nhận có bộ dữ liệu/API/JSON công khai cho một selector tổng quát tương đương KLINGER.

## Nguồn đã xác nhận

1. **GYLON & Compressed Fiber Chemical Resistance Guide, Rev. October 2023**, 12 trang, từ Garlock Australia:
   https://garlock.com.au/wp-content/uploads/2024/11/Garlock-GYLON-Compressed-Fiber-Gasketing-Chemical-Resistance-Guide.pdf
   Website Australia được liên kết trực tiếp từ trang khu vực chính thức: https://www.garlock.com/company/region/australia
   Có các nhóm style, ma trận mức A/B/C/không đủ dữ liệu và 15 chú thích. Một cột có thể đại diện nhiều style; một môi chất có thể tách theo nhiệt độ hoặc nồng độ. Phải giữ chú thích cùng bản ghi.
2. **GYLON catalogue 21-069**, 16 trang, nguồn Garlock legacy:
   https://legacy.garlock.com/sites/default/files/documents/en/Garlock_Catalog_Gasketing_GYLON_21-069_EN_web.pdf
   Trang 8 có giới hạn nhiệt độ, áp suất, P×T theo độ dày, độ nén, phục hồi, thư giãn, thử độ kín, mật độ và kích thước. Trang 9 có thông số theo DIN EN 13555. Catalogue này dùng cho thử khả năng trích xuất; cần đối chiếu phiên bản hiện hành của thị trường áp dụng trước khi dùng làm dữ liệu lựa chọn.
3. **GRAPH-LOCK Chemical Resistance Guide, Rev. 10/18**, 17 trang:
   https://legacy.garlock.com/sites/default/files/documents/en/Garlock%20GRAPH-LOCK%20Chemical%20Resistance%20Guide%20-%20Oct%202018.pdf
   Có nhiệt độ, nồng độ và rating theo nhóm sản phẩm. Chưa tải/trích bảng hoàn chỉnh trong bước khảo sát này.
4. **MULTI-SWELL 3760 Chemical Resistance Guide**: bản nội dung mở hiện tại ghi Rev. 3/2026:
   https://www.garlock.com/userfiles/documents/products/ga/rl/oc/k-/mu/lt/i-/sw/el/l-/garlock-multi-swell-chemical-resistance-guide.pdf
   Điều kiện đánh giá có phạm vi nhiệt độ môi trường và áp suất nội bộ đến 150 psig, kèm trạng thái trương nở Y/N/M. Không mở rộng rating này sang mọi nhiệt độ/áp suất. Chú ý kết quả tìm kiếm còn mô tả một phiên bản cũ; phải dùng revision trong tài liệu thực tế.

## Thử trích xuất thực tế

- Hướng dẫn hóa chất 2023: 12/12 trang có văn bản. Trang đầu nhận được bảng dữ liệu 48 hàng × 13 cột, bao gồm các hàng tiêu đề; có thêm bảng phần tiêu đề/chú giải.
- Catalogue GYLON 2021: 16/16 trang có văn bản. Trang 8 nhận được bảng thông số 13 hàng × 6 cột và bảng kích thước 9 hàng × 6 cột.
- Đã render và kiểm tra trực quan trang đầu của hướng dẫn hóa chất và trang 8 catalogue.
- `sample-data.json` lưu một số ô mẫu cùng tiêu đề và nhóm style gốc. Đây là mẫu kiểm tra, không phải bộ dữ liệu hoàn chỉnh đã được duyệt để lựa chọn.
- `extraction-trial.json` lưu số trang và cấu trúc bảng thử nghiệm.

## Khả năng đưa vào hệ thống

| Hạng mục | Đánh giá |
|---|---|
| Tên/style, thành phần, kích thước, tài liệu nguồn | Khả thi cao; trích từ catalogue/datasheet và trang sản phẩm |
| Tương thích hóa chất | Khả thi cao với các dòng có bảng; giữ rating và chú thích gốc |
| Giới hạn nhiệt độ/áp suất | Khả thi với từng sản phẩm; cần lưu đơn vị và điều kiện áp dụng |
| P×T phụ thuộc độ dày | Có cho một số dòng GYLON; cần trường độ dày để đánh giá đúng |
| Chứng nhận/tuân thủ | Có tài liệu rời; cần kiểm tra từng style, thị trường, phạm vi và phiên bản |
| Hiệu suất làm kín | Có số liệu thử nghiệm; chưa có phép quy đổi hợp lệ sang mức 1/2/3 KLINGER |
| Tương đương/thay thế KLINGER–Garlock | Không được suy ra từ vài thông số trùng nhau; chưa xác nhận bảng thay thế tổng quát |

## Quy tắc cần giữ khi nhập sau này

- Tách hãng, family/style và phiên bản nguồn. Mỗi thông số/rating phải truy được về tài liệu, trang và chú thích.
- Không chuyển rating A/B/C hóa chất thành mức hiệu suất làm kín 1/2/3.
- Giữ nguyên rating B để đánh giá tác động/điều kiện theo định nghĩa từng tài liệu; dấu thiếu dữ liệu không được coi là đạt.
- Chuẩn hóa tên môi chất nhưng không gộp các hàng khác nồng độ, trạng thái, nhiệt độ hoặc thành phần hỗn hợp.
- Không dùng nhiệt độ tối đa và áp suất tối đa như hai điều kiện độc lập. Catalogue nêu rõ chúng có thể không đạt đồng thời.
- Nếu nguồn có P×T theo độ dày, phải xét đúng độ dày và đơn vị gốc; không tự tạo đường KLINGER `pt2mm` để thay thế.
- Khi thiếu độ dày hoặc điều kiện nguồn, trả trạng thái cần bổ sung thông tin thay vì tự kết luận phù hợp.
- Để so sánh số liệu độ kín, cần cùng tiêu chuẩn thử, môi chất thử, nhiệt độ, áp suất, độ dày và tải ép gioăng.

Đề xuất thứ tự dữ liệu: GYLON và compressed fiber trước; GRAPH-LOCK sau khi chuẩn hóa điều kiện nhiệt độ/nồng độ; các dòng chuyên dụng tiếp theo chỉ khi có nguồn đủ điều kiện. Không có thay đổi phần mềm trong bước kiểm tra này.
