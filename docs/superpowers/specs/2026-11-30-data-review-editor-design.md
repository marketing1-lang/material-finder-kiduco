# Thiết kế: Hệ thống kiểm tra & chỉnh sửa dữ liệu (thay nút bánh răng hiện tại)

Ngày 2026-11-30 · Claude · Chủ dự án: "để vận hành và kiểm chứng cũng như chỉnh sửa, hệ thống kiểm tra và chỉnh sửa cũng cần tối ưu"; đồng ý hướng "phiếu sửa + sửa trực tiếp trên máy + trạng thái kiểm tra".

## 1. Vì sao

App đã trình bày tốt nhưng không có cách vận hành dữ liệu:
- 1.206 / 1.207 sản phẩm ở trạng thái `needs-review`; không có cách nào để người duyệt chuyển thành "đã kiểm tra".
- Phát hiện sai (vd. trang KIDUCO MG135, MG181, HHI30-18-286TS) thì chỉ AI sửa được file JSON.
- Nút bánh răng hiện tại (`initAdmin` trong `app/app.js`):
  - "Lưu" chỉ ghi vào bộ nhớ trình duyệt, tải lại là mất.
  - Chỉ sửa được gioăng tấm, với 9 nhóm trường cố định.
  - Mật khẩu `KIDUCO` nằm ngay trong mã, nay đã công khai trên bản web.
  - Sửa bản dữ liệu hiển thị chứ không phải bản ghi gốc trong `database/`.

## 2. Mục tiêu / không làm / thất bại

**Mục tiêu**
1. Người có thư mục dự án (chủ dự án / kỹ thuật KIDUCO) mở một trình biên tập trên máy, tìm sản phẩm bất kỳ của mọi dòng, sửa giá trị, ghi lý do + nguồn, bấm Lưu.
   - Thay đổi vào `database/`, qua kiểm tra bắt buộc, dựng lại app và bản web, có lịch sử.
2. Mỗi giá trị hiện cạnh nguồn của nó (tài liệu, trang PDF, link) để đối chiếu; mở được PDF đã lưu đúng trang.
3. Đánh dấu sản phẩm "Đã kiểm tra" (người, ngày, ghi chú); app hiện nhãn đó thay cho "Cần xác minh".
4. Người dùng bản online / bản một file (kỹ sư bán hàng) gửi được **phiếu đề xuất sửa** từ trang chi tiết bất kỳ sản phẩm nào, không cần mật khẩu.
5. Sửa không bị mất khi builder dựng lại danh mục.

**Không làm**
- Không có máy chủ trực tuyến, không đăng nhập nhiều người, không sửa trực tiếp trên bản web (có thể làm sau, thiết kế này không chặn).
- Không thêm / xóa sản phẩm hay dòng mới qua giao diện (vẫn theo quy trình nghiên cứu → `_incoming` → builder).
- Không sửa ảnh, không sửa bảng catalogue lớn ô-theo-ô ở giai đoạn 1 (xem §9).

**Thất bại nếu**
- Một thay đổi đã lưu bị builder ghi đè mà không báo.
- Lưu được giá trị làm validator / test bắt buộc thất bại.
- Bản online cho phép sửa dữ liệu thật hoặc chứa mật khẩu.
- Không truy được ai sửa gì, vì sao, theo nguồn nào.

## 3. Các hướng đã cân nhắc

| Hướng | Đánh đổi |
|---|---|
| **A. Trình biên tập trên máy (máy chủ cục bộ) + phiếu đề xuất ở bản online + sổ sửa áp lại sau mỗi lần dựng** (chọn) | Giữ `database/` là nguồn chuẩn; không tốn hạ tầng; nhân viên ở xa vẫn góp ý được. Sửa thật chỉ trên máy có dự án. |
| B. Chỉ phiếu đề xuất, AI áp phiếu | Không có giao diện sửa; vẫn phụ thuộc AI. |
| C. Biên tập trực tuyến (Cloudflare + cơ sở dữ liệu + đăng nhập) | Sửa ở đâu cũng được, nhưng phải viết lại lưu trữ, cần IT; database trên máy không còn là nguồn duy nhất. |

## 4. Kiến trúc

```
Bản online / Material-Finder.html            Máy có thư mục dự án
┌───────────────────────────────┐            ┌──────────────────────────────────────────────┐
│ Chi tiết SP → [Đề xuất sửa]     │  phiếu     │ node tools/editor/serve.js → http://127.0.0.1:4317 │
│ Bánh răng → "Phiếu của tôi"     │ ── .json ─▶│  • Tìm / mở bản ghi database (mọi dòng)          │
│ (lưu tạm localStorage, xuất file)│            │  • Sửa trường + lý do + nguồn → Lưu              │
└───────────────────────────────┘            │  • Nhập phiếu đề xuất → chấp nhận / từ chối     │
                                             │  • Đánh dấu Đã kiểm tra                          │
                                             └───────────────┬──────────────────────────────┘
                                                             ▼
                          database/corrections/<category-id>.json   (sổ sửa — nguồn của mọi thay đổi tay)
                                                             ▼
                          tools/lib/corrections.js apply()  ← gọi bởi trình biên tập VÀ bởi mọi builder danh mục
                                                             ▼
                          products.json → validator + test bắt buộc → builder dữ liệu dòng → Material-Finder.html + dist/web
```

### 4.1 Sổ sửa `database/corrections/<category-id>.json`
Một file cho mỗi danh mục, mảng mục theo thứ tự thời gian:
```json
{ "id": "c-20261130-0001", "type": "set", "productId": "nara-samyang-ns-max",
  "path": "specifications.power_kw.max", "old": 15, "new": 15,
  "reason": "Đối chiếu bảng chọn trang 2", "source": { "document": "database/sources/…pdf", "page": 2, "url": null },
  "by": "Tên người sửa", "at": "2026-11-30T10:12:00+07:00", "proposalId": null }
```
- `type`: `set` (đổi giá trị), `review` (đánh dấu đã kiểm tra: `{status:"reviewed", note}`), `note` (thêm ghi chú vào `notes`).
- `old` bắt buộc: khi áp lại, nếu giá trị hiện tại ≠ `old` **và** ≠ `new` → **xung đột**. Không áp; báo trong trình biên tập và trong output builder (`⚠ 1 sửa tay xung đột ở nara-samyang-ns-max …`). Giá trị hiện tại = `new` → bỏ qua (đã áp).
- Đường dẫn chỉ trỏ vào trường có sẵn; `set` không tạo khóa mới ở giai đoạn 1 (tránh lệch cấu trúc builder đọc).
- Sổ sửa được validator kiểm tra: `productId` tồn tại, `path` hợp lệ, có `reason`, có `by`.

### 4.2 `tools/lib/corrections.js`
- `apply(categoryId, records) → { records, applied, skipped, conflicts }`: thuần, không ghi đĩa.
- `applyToCatalog(categoryId)`: đọc `products.json`, áp, ghi lại (dùng cho dòng không có builder danh mục).
- Mọi builder danh mục đang ghi `products.json` (vd. `tools/build-gear-motor-catalog.js`, `build-valve-pump-catalog.js`, rotary, heat-insulation…) thêm một dòng gọi `apply` ngay trước khi ghi. Danh sách builder liệt kê trong `tools/editor/lines.json`.
- `review` → đặt `status: "reviewed"`, thêm `review: {by, at, note}` vào bản ghi.

### 4.3 Trình biên tập cục bộ `tools/editor/`
- `serve.js`: máy chủ Node không phụ thuộc gói ngoài, chỉ nghe `127.0.0.1`. Phục vụ:
  - `index.html` + `editor.js`. Đây là file phục vụ của công cụ, không phải trang app. Trang nằm trong `tools/editor/` và cần thêm ngoại lệ `.html` vào `AGENTS.md`, cùng kiểu ngoại lệ `dist/web/`; xem §8.
  - API JSON: danh mục, tìm sản phẩm, đọc bản ghi, lưu sửa, nhập phiếu, trạng thái dựng.
- `lines.json`: mỗi danh mục → lệnh builder danh mục (nếu có) và lệnh builder dữ liệu app. Ví dụ `gear-motor: { catalog: "tools/build-gear-motor-catalog.js", data: "tools/build-gear-motor-data.js" }`; dòng migrate cũ: `tools/build/build-runtime-data.js --all`.
- Quy trình Lưu (một nút, chạy tuần tự, hiện từng bước):
  1. Ghi mục vào sổ sửa.
  2. Áp vào `products.json`.
  3. `validate-database.js` + `database-foundation.test.js`.
     - Lỗi → hoàn tác cả sổ sửa lẫn `products.json` về trước khi lưu, hiện lỗi.
  4. Builder dữ liệu dòng → `build-standalone-html.js` → `build-web-folder.js`.
     - Dòng migrate cũ (gioăng tấm, béc phun…, có trong `tools/migration/line-config.js`): chạy thêm `runtime-snapshot.js --write`. Nếu không, test `runtime-parity` báo khác baseline, vì sửa có chủ đích là thay đổi hợp lệ (theo hướng dẫn trong `database/README.md`).
  5. Commit git `[chu-du-an] Sửa <sản phẩm>: <trường>` chỉ gồm file của lần lưu (liệt kê đường dẫn cụ thể, không `git add -A`).
     - Trước bước 1: nếu bảng phân việc có dòng `đang làm` của AI khác chứa thư mục danh mục này, trình biên tập cảnh báo và hỏi tiếp tục hay chờ (tránh hai bên cùng sửa một file).
     - Có thể tắt trong cài đặt trình biên tập; mặc định bật. Đây là quyết định của Claude, chủ dự án chỉnh được.

### 4.4 Phiếu đề xuất (bản online / bản một file)
- Mỗi trang chi tiết (mọi dòng) có nút **"Đề xuất sửa"**. Biểu mẫu gồm:
  - mục / dòng đang hiện (chọn từ các nhãn trong chi tiết, hoặc gõ tự do);
  - giá trị đang hiện (tự điền);
  - giá trị đề xuất;
  - nguồn (link / tài liệu / trang);
  - người đề xuất;
  - ghi chú.
- Phiếu lưu tạm trong `localStorage` (bọc try/catch, mất cũng không hỏng app).
- Nút bánh răng đổi thành **"Phiếu đề xuất của tôi"**: xem / xóa / **xuất file** `phieu-de-xuat-<ngày>.json` để gửi qua Zalo / email.
- Định dạng phiếu chứa `productId`, `lineId`, nhãn hiển thị, giá trị hiện / đề xuất, nguồn, người, thời điểm, phiên bản app.
  - `productId` là id trong app. Dòng mới trùng id database. Dòng migrate cũ dùng id runtime (vd. `2`): trình biên tập tra bản ghi theo `legacy.global` + `legacy.id` (vd. `klinger-2`).
- **Không mật khẩu**, không sửa dữ liệu, không gửi mạng.
- Trình biên tập cục bộ: "Nhập phiếu" → danh sách phiếu. Mỗi phiếu mở bản ghi tương ứng, người duyệt chọn trường đích (trình biên tập gợi ý trường có giá trị bằng "giá trị đang hiện").
  - Chấp nhận → thành mục `set` có `proposalId`.
  - Từ chối → ghi vào `database/corrections/_rejected.json` kèm lý do.

### 4.5 Trạng thái kiểm tra trên app
- Builder dữ liệu truyền `status` + `review`. Nhãn thẻ / chi tiết:
  - `reviewed` → "Đã kiểm tra · <người> · <ngày>";
  - còn lại giữ "Cần xác minh thêm".
- Giai đoạn 1 áp cho các dòng dùng `spec-line-finder` (van, bơm, động cơ & hộp số) và gioăng tấm. Dòng khác cập nhật dần theo bảng việc (finder riêng đang ghi cứng nhãn).

## 5. Màn hình trình biên tập (phác thảo)

```
┌ KIDUCO · Kiểm tra & sửa dữ liệu ─────────────────────── [Nhập phiếu (3)] [Cài đặt] ┐
│ Dòng: [Động cơ & hộp số ▾]  Tìm: [MG1__________]  Trạng thái: [Cần xác minh ▾]  42 mục │
├───────────────────────┬────────────────────────────────────────────────────────────┤
│ ▸ MAX Geared Motor  ⚠ │ MAX Geared Motor · nara-samyang-ns-max · Cần xác minh            │
│   MAX II Geared Motor │ Nguồn: [1] catalogue MAX tr.2 [mở PDF]  [2] KIDUCO [mở]           │
│   Super Max …         │ ── Trường ───────────────── Giá trị ───────── Nguồn ──           │
│   …                   │ name                       MAX Geared Motor     —               │
│                       │ specifications.kind        Động cơ giảm tốc      [1]            │
│                       │ specifications.power_kw    min 0.2  max 15  [sửa] [1] tr.2      │
│                       │ specifications.ratio       min 5    max 900 [sửa]               │
│                       │ notes (3)                  …                 [thêm ghi chú]     │
│                       │ Bảng (3) — chỉ xem ở giai đoạn 1                                 │
│                       │ Lịch sử sửa: 30/11 power_kw.max 15→15 (Minh) …                   │
│                       │ [Đánh dấu Đã kiểm tra]   Lý do* [______] Nguồn* [tr.__] [Lưu]    │
└───────────────────────┴────────────────────────────────────────────────────────────┘
```
- Ô sửa theo kiểu giá trị:
  - số: kiểm tra số, cảnh báo `min > max`;
  - chữ;
  - danh sách chữ: mỗi dòng một mục;
  - đúng / sai.
- Giá trị đổi được tô màu; trước khi lưu có bảng "trước → sau".
- Trường lồng nhau (`power_kw.min`) hiện dạng cây gọn.
- Nhãn trường dùng bảng dịch `tools/editor/labels.vi.json` (khóa → tiếng Việt), thiếu thì hiện tên khóa.

## 6. Bỏ cơ chế cũ
- Xóa khối `initAdmin`, hộp mật khẩu, `adminEditorDialog` khỏi `app/app.js` / `app/index.template` / `app/styles.css` (CSS `admin-*` không dùng nữa).
- Nút bánh răng giữ vị trí, đổi chức năng như §4.4.

## 7. Kiểm tra (test)
- `tools/tests/corrections.test.js`:
  - áp `set` / `review` / `note`;
  - xung đột khi `old` khác;
  - bỏ qua khi đã áp;
  - từ chối `path` không tồn tại;
  - builder giả: dựng lại vẫn giữ sửa.
- `tools/tests/editor-server.test.js`: lưu → sổ sửa + `products.json` đổi; lưu giá trị làm validator lỗi → hoàn tác sạch.
  - Chạy trên bản sao `database/` tạm, không đụng dữ liệu thật.
- `tools/test-proposal-ui.js` (Chrome):
  - mở chi tiết một sản phẩm ở 3 dòng khác nhau → Đề xuất sửa → phiếu vào danh sách → xuất file đúng định dạng;
  - không còn hộp mật khẩu;
  - mã trang không còn chuỗi `KIDUCO'` mật khẩu.
- `validate-database.js` kiểm thêm sổ sửa.

## 8. Ràng buộc / file dùng chung
- File dùng chung phải nhận việc trên bảng trước khi sửa: `app/app.js`, `app/index.template`, `app/styles.css`, `tools/build/*`, `tools/lib/*`, `database/_system/*` (nếu thêm schema sổ sửa), và các builder danh mục của dòng khác (một dòng gọi `apply`).
  - Builder đang do AI khác giữ thì chờ.
- `AGENTS.md`: thêm ngoại lệ `.html` cho `tools/editor/index.html` (công cụ cục bộ, không phải app) và mô tả thư mục `database/corrections/`. Cần chủ dự án duyệt cùng thiết kế này.
- Không thêm gói npm.

## 9. Giai đoạn
1. Sổ sửa + `corrections.js` + móc vào builder + validator + test.
2. Trình biên tập cục bộ: tìm, xem, sửa trường đơn, đánh dấu đã kiểm tra, lưu tuần tự có hoàn tác, commit.
3. Phiếu đề xuất trong app (mọi dòng) + bỏ `initAdmin` + nhập phiếu trong trình biên tập.
4. Nhãn "Đã kiểm tra" trên app (dòng spec-line + gioăng tấm), rồi lan dần.
5. (Sau) Sửa ô bảng catalogue; sửa ảnh; biên tập trực tuyến nếu cần.

## 10. Quyết định của Claude (chủ dự án xem lại)
- Cổng 4317, chỉ `127.0.0.1`.
- Tự commit sau mỗi lần lưu, tiền tố `[chu-du-an]`.
- Phiếu lưu `localStorage`, xuất file JSON (không gửi mạng).
- Giai đoạn 1 không sửa ô bảng / ảnh.
- Tên người sửa nhập một lần trong Cài đặt trình biên tập, lưu ở `tools/editor/.local.json` (git bỏ qua).
