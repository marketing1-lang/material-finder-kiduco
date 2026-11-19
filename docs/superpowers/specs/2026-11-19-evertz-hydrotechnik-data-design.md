# Thiết kế dữ liệu Evertz Hydrotechnik cho ngành thép

## Mục tiêu

Bổ sung lô dữ liệu đầu tiên của Evertz Hydrotechnik vào danh mục `steel-hydraulics-metallurgy`, phục vụ tra cứu hệ thống thủy lực nước, tẩy gỉ cao áp và làm mát trục cán trong nhà máy thép.

## Phạm vi

- Thêm hãng `evertz-hydrotechnik` với nhãn `Evertz Hydrotechnik` vào registry. ID đầy đủ được dùng để phân biệt công ty này với các đơn vị Evertz khác.
- Lưu inventory nghiên cứu trong `database/_incoming/steel-hydraulics-metallurgy/evertz-hydrotechnik-research.json`.
- Thêm 27 bản ghi vào `database/catalogs/steel/steel-hydraulics-metallurgy/products.json`:
  - 17 dòng/hệ thống có trang chính hãng: HP²duraseal, HP²compact, HP²scaledown, EHT Min-Flow, ESD, System 01, System 02, EHSd, EPSd, EPSr, Coolectro®, Coolectro®PRO, Phragmspray®, Phragmspray®PRO, Pistonspray®, Pistonspray®PRO và i-Jet®.
  - 10 mã phụ tùng được KIDUCO công bố tại Việt Nam: HE003255, HE010554, HE011628, HE011629, HE011654, HE011655, HE011656, HE011657, HV000025 và SD008840.
- Chuyển metadata category từ `pending` sang `partial`.
- Tất cả bản ghi dùng `status: "needs-review"`, có nguồn đối chiếu và ngày truy cập `2026-11-19`.
- Chỉ sửa database, tài liệu quy trình và test; không đưa dữ liệu lên app hoặc `Material-Finder.html`.

## Ngoài phạm vi

- Thiết bị mài, cắt gọt, scarfing, khuôn đúc, nam châm nâng và các sản phẩm khác của Evertz Group không thuộc Evertz Hydrotechnik.
- Công nghệ đài phun nước và hệ thống lái xe thử nghiệm của Evertz Hydrotechnik.
- Tự suy ra mã đặt hàng, áp suất, vật liệu hoặc khả năng tương thích khi nguồn không công bố.
- Ảnh sản phẩm và giao diện tra cứu.

## Cách tiếp cận

1. **Chỉ nhập 10 mã phụ tùng KIDUCO:** hữu ích cho tồn kho Việt Nam nhưng thiếu bức tranh dòng sản phẩm chính hãng.
2. **Chỉ nhập 17 dòng chính hãng:** nguồn mạnh nhưng bỏ mất các mã hàng cụ thể đang có giá trị tra cứu thực tế.
3. **Kết hợp 17 dòng chính hãng và 10 mã KIDUCO — chọn:** giữ được cấu trúc sản phẩm của hãng và bổ sung mã hàng cụ thể; nguồn và độ chắc chắn của hai lớp dữ liệu được ghi tách bạch.

## Mô hình dữ liệu

Mỗi bản ghi chính hãng đại diện cho một công nghệ hoặc hệ thống do Evertz Hydrotechnik đặt tên. `specifications` chỉ chứa thông tin xuất hiện trên trang hoặc brochure chính hãng, như loại hệ thống, môi chất, cách điều khiển, cỡ danh nghĩa, tần số chuyển mạch và công suất pilot.

Mỗi bản ghi KIDUCO đại diện cho đúng một part number. Thông số part number chỉ lấy từ trang tồn kho KIDUCO; nguồn Evertz đi kèm chỉ xác nhận bối cảnh dòng thiết bị, không được xem là datasheet cho part number đó. Các bản ghi này phải có ghi chú nêu rõ cần đối chiếu datasheet hoặc xác nhận của hãng trước khi chọn hàng.

## Nguồn chuẩn

- Trang giới thiệu và trang sản phẩm Evertz Hydrotechnik tại `evertz-hydro.com`.
- Brochure chính hãng “Descaling Systems / Special Valves / Roll Cooling Systems”.
- Trang KIDUCO xác nhận đại diện Evertz Hydrotechnik và trang sản phẩm tồn kho công bố 10 part number.

## Kiểm thử

- Test chuyên biệt xác nhận đúng 27 bản ghi Evertz Hydrotechnik, ID duy nhất, đúng category/brand/status và đủ nguồn.
- Kiểm tra đúng 17 model/dòng chính hãng và đúng 10 part number KIDUCO.
- Kiểm tra các giá trị đại diện có nguy cơ nhập sai: HP²compact, HP²scaledown, ESD, Coolectro®PRO, Phragmspray®, Pistonspray®PRO và SD008840.
- Các bản ghi part number phải có nguồn KIDUCO và ghi chú xác minh; bản ghi dòng chính hãng phải có ít nhất một nguồn `evertz-hydro.com`.
- Validator và `database-foundation.test.js` phải đạt; tổng sản phẩm tăng từ 772 lên 799 và số hãng từ 28 lên 29.

