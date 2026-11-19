# Bảng phân việc giữa các AI

File này là nơi duy nhất để các AI (Claude, ChatGPT/Codex, …) **nhận việc** và biết ai đang làm gì.
Luật dùng bảng nằm trong `AGENTS.md`, mục "Phối hợp giữa các AI".

Chủ dự án là người quyết định cuối cùng. AI không tự giao việc cho AI khác.

## Đọc gì khi bắt đầu phiên

1. Bảng dưới đây (việc đang làm của AI khác — không sửa file trong đó).
2. **3 mục mới nhất** của `NHAT-KY-CLAUDE.md` và **3 mục mới nhất** của `NHAT-KY-CODEX.md` — đặc biệt dòng "Yêu cầu cho bên kia".
3. Việc nghiên cứu / bổ sung dữ liệu: `HUONG-DAN-NGHIEN-CUU-DU-LIEU.md`.

## Việc đang làm / đang chờ

Trạng thái: `chờ` · `đang làm` · `xong` · `tạm dừng`
Chỉ giữ việc chưa xong và ~10 việc xong gần nhất; việc xong cũ hơn chuyển sang `luu-tru/`.

| Việc | Ai làm | Trạng thái | File / thư mục sẽ sửa | Ghi chú |
|---|---|---|---|---|
| Tách nhật ký theo AI, hướng dẫn nghiên cứu dữ liệu, cập nhật luật phối hợp | Claude | xong | `AGENTS.md`, `database/_system/rules/AI-DATA-RULES.md` (1 dòng), `docs/coordination/` (BANG-PHAN-VIEC.md, NHAT-KY-CLAUDE.md, NHAT-KY-CODEX.md, HUONG-DAN-NGHIEN-CUU-DU-LIEU.md, luu-tru/) | Chủ dự án yêu cầu "làm hết đi" |
| Cardan: bảng UJ Tech UC + bảng mô-men catalogue MAINA 250G (Series A, B, C, S/HISHAFT, D-G, F-J) | Claude | xong | `database/_incoming/cardan-shaft/cardan-research.json` (promotedRecordCount, ghi chú bổ sung), `database/catalogs/industrial/cardan-shaft/products.json` (thêm bảng UC, bảng Series S vào HISHAFT, **thêm 5 bản ghi MAINA theo series catalogue**), `tools/tests/cardan-shaft-data.test.js`, `tools/tests/database-foundation.test.js` (số sản phẩm), `tools/build-cardan-shaft-data.js`, `app/cardan-shaft-*.js`, `tools/test-cardan-shaft-*.js`, `Material-Finder.html` | Chủ dự án: "Đọc tiếp" |
| Bổ sung bảng thông số theo cỡ cho Cardan (UJ Tech, MAINA, MAUD) và đưa dòng "Khớp nối Cardan" lên app | Claude | xong | `database/catalogs/industrial/cardan-shaft/products.json` (thêm khóa thông số/cấu hình theo cỡ + ảnh, giữ định dạng), `tools/tests/cardan-*.test.js` (thêm kiểm tra), `tools/build-cardan-shaft-data.js` (mới), `app/cardan-shaft-data.js` (sinh), `app/cardan-shaft-finder.js` (mới), `app/assets/cardan-shaft/`, `app/app.js`, `app/index.template`, `tools/build/build-standalone-html.js` (1 dòng `INLINE_IMAGE_FILES`), `tools/test-cardan-shaft-*.js` (mới), `tools/test-compare-*.js`, `Material-Finder.html` | Chủ dự án: "bổ sung dữ liệu trục cardan"; dữ liệu gốc do Codex làm |
| Bóc tách đầy đủ thông số catalogue VUHŽ | Codex | đang làm | `docs/superpowers/plans/2026-11-19-vuhz-catalogue-extraction.md`, `database/sources/vuhz/`, `database/_incoming/steel-equipment/vuhz-research.json`, `database/catalogs/steel/steel-equipment/products.json`, `tools/tests/vuhz-steel-equipment-data.test.js`, `docs/coordination/BANG-PHAN-VIEC.md` | Giữ 10 dòng/hệ thống hiện có; nhập toàn bộ thông số công khai theo đúng model con và số trang; chỉ database, chưa sửa app/HTML |
| Bổ sung thông số Evertz từ brochure chính hãng 2020 (lưu lượng van, cấu hình hệ thống, dự án tham chiếu) | Claude | xong | `database/catalogs/steel/steel-hydraulics-metallurgy/products.json` (thêm khóa thông số + nguồn brochure, giữ định dạng), `tools/tests/evertz-hydrotechnik-data.test.js` (thêm kiểm tra, không sửa kiểm tra cũ), `tools/build-steel-hydraulics-data.js`, `app/steel-hydraulics-*.js`, `tools/test-steel-hydraulics-*.js`, `Material-Finder.html` | Chủ dự án: "thông số kĩ thuật hơi ít"; dữ liệu gốc do Codex làm |
| Bổ sung ảnh cho dòng Evertz (thủy lực & bôi trơn luyện kim) | Claude | xong | `app/assets/steel-hydraulics/` (mới), `database/catalogs/steel/steel-hydraulics-metallurgy/products.json` (chỉ thêm `images`), `app/steel-hydraulics-data.js` (sinh lại), `tools/build/build-standalone-html.js` (1 dòng `INLINE_IMAGE_FILES`), `tools/test-steel-hydraulics-*.js`, `Material-Finder.html` | Chủ dự án yêu cầu "Bổ sung ảnh" |
| Đưa dòng "Thiết bị thủy lực & Bôi trơn luyện kim" (Evertz, 27 mã) lên app | Claude | xong | `tools/build-steel-hydraulics-data.js` (mới), `app/steel-hydraulics-data.js` (sinh từ database), `app/steel-hydraulics-finder.js` (mới), `app/app.js` (khởi tạo/kích hoạt dòng), `app/index.template`, `app/styles.css` (nếu cần), `Material-Finder.html`, `tools/test-steel-hydraulics-*.js` (mới), `tools/test-compare-pdf-ui.js`, `tools/test-compare-uniform-ui.js` | Chủ dự án: "tiếp tục bổ sung dữ liệu của evertz"; dữ liệu do Codex bàn giao, không sửa database |
| Cân lại cột bảng kích thước/cấu hình trong hộp chi tiết (cáp xích, thiết bị oxy) | Claude | xong | `app/styles.css` (luật riêng cho `.cable-config-table`, `.oxygen-config-table`, `.wide-table-wrap`), `app/cable-drag-chain-finder.js`, `app/oxygen-burning-finder.js`, `Material-Finder.html` | Chủ dự án báo "phân bố kích cỡ chưa hợp lý" |
| Bổ sung dữ liệu thiết bị ngành thép VUHŽ | Codex | xong | `docs/superpowers/specs/2026-11-19-vuhz-steel-equipment-data-design.md`, `docs/superpowers/plans/2026-11-19-vuhz-steel-equipment-data.md`, `database/_system/brands.json`, `database/_incoming/steel-equipment/`, `database/catalogs/steel/steel-equipment/`, `tools/tests/vuhz-steel-equipment-data.test.js`, `tools/tests/database-foundation.test.js` | 10 dòng/hệ thống `needs-review`; chỉ database, chưa đưa lên app; commit dữ liệu `c281391` |
| Bổ sung ảnh cho dòng cáp xích công nghiệp | Claude | xong | `app/assets/cable-drag-chain/` (mới), `database/catalogs/industrial/cable-drag-chain/products.json` (chỉ thêm `images`), `app/cable-drag-chain-data.js` (sinh lại), `tools/build/build-standalone-html.js` (1 dòng `INLINE_IMAGE_FILES`), `tools/test-cable-drag-chain-*.js`, `tools/tests/cable-drag-chain-data.test.js`, `Material-Finder.html` | Chủ dự án yêu cầu "Bổ sung ảnh" |
| Bổ sung dữ liệu khớp nối trục Cardan | Codex | xong | `docs/superpowers/specs/2026-11-19-cardan-shaft-data-design.md`, `docs/superpowers/plans/2026-11-19-cardan-shaft-data.md`, `database/_system/brands.json`, `database/_incoming/cardan-shaft/`, `database/catalogs/industrial/cardan-shaft/`, `tools/tests/cardan-shaft-data.test.js`, `tools/tests/database-foundation.test.js` | 17 dòng sản phẩm, 4 hãng; chỉ database, chưa đưa lên app; commit dữ liệu `fbd1eeb` |
| Đưa dòng "Cáp xích công nghiệp" (CKS + Kasin) lên app | Claude | xong | `tools/build-cable-drag-chain-data.js` (mới), `app/cable-drag-chain-data.js` (sinh từ database), `app/cable-drag-chain-finder.js` (mới), `app/app.js` (khởi tạo/kích hoạt dòng), `app/index.template`, `Material-Finder.html`, `tools/test-cable-drag-chain-*.js` (mới), `tools/test-compare-pdf-ui.js`, `tools/test-compare-uniform-ui.js` | Chủ dự án yêu cầu "Đưa lên app"; chưa có ảnh |
| Đưa dòng khóa trục côn lên app và `Material-Finder.html` | Codex | tạm dừng | `docs/superpowers/specs/2026-11-18-locking-assembly-app-design.md`, `docs/superpowers/plans/2026-11-18-locking-assembly-app.md`, `tools/build-locking-assembly-data.js` (mới), `app/locking-assembly-data.js` (sinh từ database), `app/locking-assembly-finder.js` (mới), `app/app.js`, `app/index.template`, `app/styles.css`, `tools/build/build-standalone-html.js`, `tools/test-locking-assembly-*.js`, `tools/test-compare-uniform-ui.js`, `Material-Finder.html` | Chủ dự án dừng phần Codex vì Claude đã hoàn thiện; bốn file sửa dở của Codex giữ ngoài commit mới |

## Nhật ký bàn giao

Đã tách theo AI từ 2026-11-19: Claude ghi `NHAT-KY-CLAUDE.md`, Codex/ChatGPT ghi `NHAT-KY-CODEX.md`. Không ghi nhật ký vào file này nữa.
Lưu trữ: `luu-tru/`.
