# Bảng phân việc giữa các AI

File này là nơi duy nhất để các AI (Claude, Codex/ChatGPT, Antigravity) **nhận việc** và biết ai đang làm gì.
Luật dùng bảng nằm trong `AGENTS.md`, mục "Phối hợp giữa các AI".

Chủ dự án là người quyết định cuối cùng. AI không tự giao việc cho AI khác.

## Đọc gì khi bắt đầu phiên

1. Bảng dưới đây (việc đang làm của AI khác — không sửa file trong đó).
2. **3 mục mới nhất** của cả ba nhật ký: `NHAT-KY-CLAUDE.md`, `NHAT-KY-CODEX.md`, `NHAT-KY-ANTIGRAVITY.md` — đặc biệt dòng "Yêu cầu cho bên kia".
3. Việc nghiên cứu / bổ sung dữ liệu: `HUONG-DAN-NGHIEN-CUU-DU-LIEU.md`.

## Việc đang làm / đang chờ

Trạng thái: `chờ` · `đang làm` · `xong` · `tạm dừng`
Chỉ giữ việc chưa xong và ~10 việc xong gần nhất; việc xong cũ hơn chuyển sang `luu-tru/`.

| Việc | Ai làm | Trạng thái | File / thư mục sẽ sửa | Ghi chú |
|---|---|---|---|---|
| Đối chiếu catalogue bạc lót tự bôi trơn ngoài KIDUCO | Codex | xong | `database/_incoming/bushing/independent-manufacturer-catalogues.json`, `database/sources/{skf,oiles,igus}/bushing/`, bảng phân việc, nhật ký Codex | 12 PDF chính hãng từ 5 hãng, tải mới 5, có số trang và liên kết tra mã. Commit `8bd1fb3`; chưa bóc hết thông số và ảnh; Claude rà soát. |
| Tìm nguồn và bóc bảng bạc lót tự bôi trơn | Codex | xong | `database/_incoming/bushing/`, `database/sources/{channov,oiles,zob}/bushing/`, bảng phân việc, nhật ký Codex và `docs/coordination/luu-tru/` | 26 dòng, 34 bảng, 732 hàng, 26 bản vẽ, 7 PDF; commit `1fb55eb`; Claude rà soát. |
| Lệnh dựng thư mục web nhiều file `dist/web/` cho Cloudflare Pages (bản một file giữ nguyên) | Claude | xong | `tools/build/build-web-folder.js` (mới), `tools/tests/web-folder.test.js` (mới), `tools/test-web-folder-ui.js` (mới), `tools/run-tests.js`, `tools/tests/workspace-layout.test.js`, `.gitignore`, `AGENTS.md` (ngoại lệ `dist/web/`), `database/README.md` hoặc `app/README.md` | Chủ dự án: đưa lên Cloudflare; file HTML 32 MB vượt giới hạn 25 MB/file; đồng ý thêm ngoại lệ .html cho `dist/web/` |
| Rà soát toàn diện ảnh và thông số van công nghiệp + bơm Yamei: thêm 18 dòng KLINGER Product Overview + Ballostar KHA, ảnh cắt từ PDF cho Garlock / Reineke / SANKING / KLINGER, hiện đủ ví dụ mã / điểm vận hành / ghi chú bơm | Claude | xong | `database/_incoming/industrial-valve/{klinger-overview-2024,klinger-ballostar-kha,valve-images,valve-image-crops}.json`, `database/sources/klinger/industrial-valve/overview/`, `database/catalogs/industrial/{industrial-valve,chemical-pump}/products.json`, `tools/build-valve-pump-*.js`, `tools/import-klinger-valve-overview.py`, `tools/extract-valve-images.py`, `app/valve-pump-data.js`, `app/assets/industrial-valve/`, `tools/build/build-standalone-html.js` (INLINE_IMAGE_FILES), `tools/tests/{valve-pump-data,database-foundation}.test.js`, `tools/test-valve-pump-ui.js`, `Material-Finder.html` | Chủ dự án: "hình ảnh và thông số hình như còn chưa chính xác hoặc thiếu quá nhiều, tiến hành kiểm tra 2 mục trên toàn diện" |
| Van công nghiệp (KLINGER, Garlock, Reineke, SANKING) và bơm hóa chất Yamei lên catalog + app; khung finder dùng chung | Claude | xong | `database/_system/brands.json` (reineke, sanking, yamei), `database/catalogs/industrial/industrial-valve/`, `database/catalogs/industrial/chemical-pump/`, `docs/superpowers/specs/2026-11-27-valve-pump-app-design.md`, `app/spec-line-finder.js` (mới), `app/valve-pump-*.js`, `app/assets/chemical-pump/`, `app/app.js`, `app/index.template`, `app/styles.css`, `tools/build-valve-pump-*.js`, `tools/tests/valve-pump-data.test.js`, `tools/tests/database-foundation.test.js`, `tools/test-valve-pump-ui.js`, `tools/test-compare-*.js`, `tools/test-product-line-menu-ui.js`, `tools/test-detail-citations-ui.js`, `tools/build/build-standalone-html.js`, `Material-Finder.html` | Chủ dự án: "bổ sung 2 nhóm sản phẩm mới mà codex vừa tìm được"; dữ liệu Codex `17d93b4`…`5c75771` |
| Số hóa bơm hóa chất và bơm công nghiệp Yamei | Codex | xong | `database/_incoming/chemical-pump/yamei-pumps-research.json`, `database/sources/yamei/chemical-pump/`, bảng phân việc và nhật ký Codex | 34 họ, 27 trang KIDUCO, 19 ví dụ mã, 34 ảnh hãng ngoài Git. Commit `5fe471a`. Chờ catalogue chọn cỡ và thiết kế app |
| Số hóa catalogue van Garlock, Reineke và SANKING | Codex | xong | `database/_incoming/industrial-valve/{garlock-butterfly-research,reineke-control-valves-research,sanking-plastic-valves-research}.json`, bảng phân việc và nhật ký Codex | 40 dòng van, 39 bảng theo cỡ/phụ kiện với 317 hàng, 27 bảng linh kiện; commit `126bc5c`; chờ thiết kế app |
| Chuyển bảng catalogue van piston KLINGER KVN 2024 thành JSON | Codex | xong | `database/_incoming/industrial-valve/klinger-kvn-2024-catalogue.json`, bảng phân việc và nhật ký Codex | 8 cấu hình, 14 bảng, 91 hàng; commit `e1ce1cf`; chờ thiết kế app |
| Tải catalogue và datasheet van công nghiệp | Codex | xong | `database/sources/{klinger,garlock,reineke,sanking}/industrial-valve/`, bảng phân việc và nhật ký Codex | 7 PDF, 204 trang; nguồn tải ghi trong nhật ký |
| Nghiên cứu Van công nghiệp, đợt 1 van piston KLINGER | Codex | xong | `database/_incoming/industrial-valve/`, `database/sources/klinger/industrial-valve/`, bảng phân việc và nhật ký Codex | 4 cấu hình, 30 mã; commit `17d93b4`; chờ thiết kế app |
| Vật liệu chịu nhiệt (6 danh mục: vải, băng, dây, ống bảo ôn, kính quan sát, áo cách nhiệt) — nguồn trang KIDUCO, lên app | Claude | xong | `database/sources/kiduco/heat-insulation/`, `database/_incoming/heat-insulation/`, `database/catalogs/insulation/*/` (6 danh mục), `docs/superpowers/specs/2026-11-26-heat-insulation-app-design.md`, `tools/build-heat-insulation-*.js`, `tools/tests/heat-insulation-data.test.js`, `tools/tests/database-foundation.test.js`, `app/heat-insulation-*.js`, `app/assets/heat-insulation/`, `app/app.js`, `app/index.template`, `app/styles.css`, `tools/build/build-standalone-html.js` (INLINE_IMAGE_FILES), `tools/test-heat-insulation-*.js`, `tools/test-compare-*.js`, `tools/test-product-line-menu-ui.js`, `tools/test-detail-citations-ui.js`, `Material-Finder.html` | Chủ dự án: "Bổ sung tất cả sản phẩm chịu nhiệt"; nguồn trang KIDUCO; bỏ bông gốm (tấm / chăn / giấy / khối); Claude làm hết |
| Đưa khớp nối xoay (KJC, Tengzhou Daxuan, Deublin — 125 họ) lên catalog và app theo thiết kế; hoàn tất Task 5 nghiên cứu | Claude | xong | `database/_incoming/rotary-joint/index.json`, `database/_system/brands.json` (thêm 3 hãng), `database/catalogs/industrial/rotary-joint/` (`products.json`, `category.json`, `translations.vi.json`), `tools/tests/database-foundation.test.js` (số sản phẩm / hãng), `tools/tests/rotary-joint-data.test.js` (mới), `tools/build-rotary-joint-data.js` (mới), `app/rotary-joint-data.js` (sinh), `app/rotary-joint-finder.js` (mới), `app/assets/rotary-joint/`, `app/app.js`, `app/index.template`, `app/styles.css` (nếu cần), `tools/build/build-standalone-html.js` (1 dòng `INLINE_IMAGE_FILES`), `tools/test-rotary-joint-*.js` (mới), `tools/test-compare-*.js`, `tools/test-product-line-menu-ui.js`, `Material-Finder.html` | Chủ dự án: "Làm nốt phần của codex"; thiết kế `docs/superpowers/specs/2026-11-26-rotary-joint-app-design.md` |

## Nhật ký bàn giao

Đã tách theo AI từ 2026-11-19: Claude ghi `NHAT-KY-CLAUDE.md`, Codex/ChatGPT ghi `NHAT-KY-CODEX.md`. Không ghi nhật ký vào file này nữa.
Lưu trữ: `luu-tru/`.
