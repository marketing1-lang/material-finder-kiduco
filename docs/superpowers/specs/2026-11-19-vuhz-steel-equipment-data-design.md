# Thiết kế dữ liệu thiết bị ngành thép VUHŽ

## Mục tiêu

Bổ sung lô dữ liệu VUHŽ đầu tiên vào `steel/steel-equipment`, tập trung vào thiết bị đúc liên tục, luyện kim thứ cấp, cán và đúc ly tâm có giá trị tra cứu trực tiếp cho nhà máy thép.

## Phạm vi

- Thêm hãng `vuhz`, nhãn `VUHŽ`, vào registry.
- Lưu inventory nghiên cứu tại `database/_incoming/steel-equipment/vuhz-research.json`.
- Thêm 10 bản ghi cấp dòng/hệ thống:
  1. Electromagnetic Mold Level Measuring System.
  2. Stopper Rod Drive.
  3. Wire and Cored Wire Feeders.
  4. MAWIS Treatment Station.
  5. Purging Plug Testing Equipment.
  6. Gas Regulation and Control Systems.
  7. Roller Conveyors for Rolling Mills.
  8. Cooling Beds for Rolling Mills.
  9. Special Rolled Sections.
  10. Centrifugally Cast Reduction and Sizing Rolls.
- Chuyển metadata `steel-equipment` từ `pending` sang `partial`.
- Tất cả bản ghi dùng `status: "needs-review"`, nguồn chính hãng VUHŽ và ngày truy cập `2026-11-19`.
- Trang KIDUCO chỉ xác nhận quan hệ đại diện tại Việt Nam; không dùng làm datasheet vì trang thương hiệu hiện chưa có SKU.
- Chỉ sửa database, tài liệu và test; chưa đưa lên app hoặc `Material-Finder.html`.

## Ngoài phạm vi

- Dịch vụ phòng thí nghiệm, anod hóa, phủ PVD/PACVD/CVD, chế tạo và sửa chữa dụng cụ.
- Profile chuyên cho bản lề ô tô, trục nghiền thực phẩm và các sản phẩm không gắn trực tiếp với nhà máy thép.
- Tách từng vật liệu, kích thước hoặc cấu hình đặt hàng thành sản phẩm độc lập.
- Tự suy ra model, lưu lượng, áp suất, công suất hoặc kích thước khi nguồn không công bố.

## Mô hình dữ liệu và độ trung thực nguồn

Mỗi bản ghi đại diện cho một dòng hoặc hệ thống có tên trong trang/brochure hãng. Thông số chỉ được nhập khi ánh xạ rõ tới dòng đó.

- Mold Level Measuring System giữ các đặc tính đo được brochure nêu rõ và hai biến thể bộ đánh giá `SH-D`/`3SH-D`; không suy diễn các dòng trong bảng bị trích xuất mơ hồ.
- Wire Feeder giữ song song `1–2 strands` từ trang web hiện tại và `1–6 strands` từ brochure 11/2023, kèm ghi chú cần hãng xác nhận cấu hình hiện hành.
- Special Rolled Sections giữ song song khối lượng một chi tiết tối đa `250 kg` từ trang web và `350 kg` từ brochure 11/2023; các giới hạn khác được ghi là định hướng vì hãng nói phụ thuộc hình dạng.
- Các thiết bị chỉ có mô tả cấp dòng như Purging Plug Testing hoặc Gas Regulation giữ `specifications` tối giản, không tự bổ sung số kỹ thuật.

## Nguồn chuẩn

- Trang và brochure chính hãng tại `vuhz.cz` cho Equipment for CCM, Mold Level Measuring System, Single-purpose Machines, Special Rolled Sections, Centrifugal Casts và Reduction Rolls.
- Trang KIDUCO “đại diện thương hiệu VUHZ tại Việt Nam” để xác nhận quan hệ thương mại, không thay thế nguồn kỹ thuật.

## Kiểm thử

- Xác nhận đúng 10 bản ghi, một hãng mới, ID duy nhất, đúng category/status và đủ nguồn.
- Xác nhận toàn bộ bản ghi có ít nhất một nguồn chính hãng `vuhz.cz`.
- Khóa các giá trị đại diện của Mold Level Measuring System, Wire Feeder, Special Rolled Sections và Reduction Rolls.
- Kiểm tra hai cặp mâu thuẫn nguồn được giữ nguyên và có ghi chú review.
- Validator, foundation test và toàn bộ `tools/tests` phải đạt; tổng dự kiến tăng từ 897 lên 907 sản phẩm và từ 35 lên 36 hãng.
