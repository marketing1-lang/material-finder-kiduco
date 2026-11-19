# Thiết kế dữ liệu khớp nối trục Cardan

## Mục tiêu

Bổ sung lô dữ liệu Cardan đầu tiên vào danh mục `industrial/cardan-shaft`, ưu tiên các dòng dùng trong nhà máy thép và thiết bị công nghiệp nặng do KIDUCO giới thiệu, đồng thời đối chiếu bằng nguồn hãng khi có thể.

## Phạm vi

- Thêm bốn hãng đã xác minh vào registry: `uj-tech`, `maud`, `maina`, `green-gear`.
- Lưu inventory nghiên cứu tại `database/_incoming/cardan-shaft/cardan-research.json`.
- Thêm 17 bản ghi cấp dòng sản phẩm:
  - UJ Tech: UB, UP, UD, UC, UE, UH, UK, UT và UL.
  - MAUD: Cardan Shaft for General Industrial, Penetrable Cardan Shaft và Universal Shaft for Cross Rolling Piercing Machine.
  - MAINA: Standard Series, Tunnel Series, Heavy Duty Series và HISHAFT®.
  - Green Gear: Universal Spindles.
- Chuyển metadata category từ `pending` sang `partial`.
- Mọi bản ghi dùng `status: "needs-review"`, có nguồn và ngày truy cập `2026-11-19`.
- Chỉ sửa database, tài liệu quy trình và test; chưa đưa lên app hoặc `Material-Finder.html`.

## Ngoài phạm vi

- Gear spindle, gear coupling, diaphragm coupling và các sản phẩm không phải Cardan dù trang KIDUCO gắn tag `cardan`.
- Tách từng kích thước trong bảng catalogue thành sản phẩm độc lập.
- WiCHMANN và các hãng Cardan khác; có thể bổ sung ở lô sau.
- Tự suy ra mô-men, góc lệch, chiều dài, kiểu mặt bích hoặc mã đặt hàng khi nguồn không nêu rõ.

## Mô hình dữ liệu

Mỗi bản ghi đại diện cho một dòng hoặc họ sản phẩm do hãng đặt tên. `specifications` giữ nguyên cấp độ và đơn vị của nguồn: dữ liệu tổng quan UJ Tech chỉ mô tả kiểu khớp; dữ liệu MAUD chứa dải đường kính quay và mô-men khi trang hãng công bố; MAINA chỉ ghi các dải kích thước tổng quan cho từng họ; Green Gear không có số kỹ thuật công khai nên chỉ ghi loại sản phẩm và đặc tính ứng dụng được hãng nêu.

Nguồn KIDUCO xác nhận tên dòng UJ Tech và quan hệ phân phối tại Việt Nam. Catalogue chính hãng UJ Tech tại `universaljoint.co.kr` được dùng để xác nhận phân nhóm Bearing/Cross-pin/CVJ và ký hiệu kỹ thuật. Ứng dụng được giới thiệu ở cấp công ty không được gán xuống từng dòng nếu không có nguồn riêng. Các dòng MAUD, MAINA và Green Gear phải có ít nhất một nguồn chính hãng.

## Nguồn chuẩn

- Trang Cardan UJ Tech của KIDUCO và catalogue chính hãng UJ Tech tại `universaljoint.co.kr`.
- Trang sản phẩm chính hãng MAUD tại `shmaode.com`.
- Trang Universal Shafts và catalogue 250G chính hãng MAINA tại `maina.it`.
- Trang Products/Application Sectors chính hãng Green Gear tại `greengeartrasmissioni.com` và trang sản phẩm KIDUCO.

## Kiểm thử

- Xác nhận đúng 17 bản ghi Cardan, 4 hãng mới, ID duy nhất, đúng category/brand/status và đủ nguồn.
- Xác nhận đủ 9 model UJ Tech và đúng phân nhóm CVJ, Cross-pin, Bearing.
- Kiểm tra các giá trị đại diện của MAUD: dải đường kính quay, mô-men danh nghĩa và góc trục của Penetrable Cardan Shaft.
- Kiểm tra các họ MAINA không bị tách nhầm thành từng cỡ; Green Gear có nguồn hãng và ứng dụng sắt thép.
- Validator, foundation test và toàn bộ `tools/tests` phải đạt; tổng dự kiến tăng từ 880 lên 897 sản phẩm và từ 31 lên 35 hãng.
