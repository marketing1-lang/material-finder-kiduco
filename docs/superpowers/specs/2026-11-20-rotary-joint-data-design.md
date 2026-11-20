# Thiết kế dữ liệu khớp nối xoay KJC, Tengzhou Daxuan và Deublin

## Ý định

Bổ sung một bộ hồ sơ nghiên cứu đầy đủ, có thể truy ngược nguồn, cho category `rotary-joint`. Phạm vi gồm ba hãng có bằng chứng xuất hiện trong danh mục khớp nối xoay của KIDUCO: KJC, Tengzhou Daxuan Machinery và Deublin. Kết quả ở bước này chỉ nằm trong `database/_incoming` và kho tài liệu nguồn để Claude kiểm tra, chuẩn hóa rồi đưa vào catalog/app ở bước sau.

## Mục tiêu

- Xác nhận quan hệ thương mại bằng trang KIDUCO, nhưng lấy thông số kỹ thuật từ catalogue, datasheet hoặc trang chính thức của nhà sản xuất.
- Bóc toàn bộ dòng sản phẩm thuộc phạm vi đã công bố: tên dòng/model, môi chất, số đường truyền, kiểu kết nối, kích thước, áp suất, nhiệt độ, tốc độ, cấu hình lắp, vật liệu, cảnh báo và bảng chọn mã.
- Giữ nguyên từng hàng trong bảng model/kích thước/cấu hình; đồng thời tạo dải số chuẩn hóa chỉ khi nguồn cho phép để phục vụ lọc và so sánh sau này.
- Lưu catalogue/tài liệu gốc, URL, revision, số trang và SHA-256; ghi rõ bảng scan, ô gộp, ảnh kỹ thuật, mâu thuẫn và phần chưa đọc chắc chắn.
- Tách hồ sơ theo hãng để dễ kiểm tra và có một index chung mô tả phạm vi, quan hệ thương mại, nguồn và độ hoàn thiện.

## Không thuộc phạm vi

- Không sửa `database/catalogs/industrial/rotary-joint/products.json`, `category.json`, registry hãng, app, runtime, file generated hoặc `Material-Finder.html`.
- Không tạo ID hãng chính thức ở bước nghiên cứu; chỉ ghi đề xuất registry để bên hoàn thiện quyết định.
- Không biến mỗi cỡ hoặc mỗi mã cấu hình thành một sản phẩm độc lập. Bản ghi chính ở cấp dòng/họ sản phẩm; các mã/cỡ nằm trong bảng nguyên văn.
- Không coi thông tin giới thiệu chung của KIDUCO là nguồn kỹ thuật nếu không gắn được với model cụ thể.
- Không nhập slip ring điện, khớp nối nhanh, expansion joint, ống mềm kim loại hoặc hose swivel chỉ dùng đổi hướng ống.
- Các “swivel joint” trong catalogue KJC chỉ được ghi vào inventory liên quan/excluded; chỉ đưa vào `productFamilies` nếu KIDUCO hoặc tài liệu hãng xác định rõ chúng là fluid rotary joint/union cùng phạm vi category này.

## Cách tiếp cận đã chọn

Tạo ba ledger nghiên cứu độc lập và một index hợp nhất:

- `database/_incoming/rotary-joint/index.json`
- `database/_incoming/rotary-joint/kjc-research.json`
- `database/_incoming/rotary-joint/tengzhou-daxuan-research.json`
- `database/_incoming/rotary-joint/deublin-research.json`

Tài liệu nguồn được lưu theo hãng:

- `database/sources/kjc/`
- `database/sources/tengzhou-daxuan/`
- `database/sources/deublin/`

Cách tách này tránh một file quá lớn, giữ được quy tắc riêng của từng catalogue và cho phép Claude duyệt/tích hợp từng hãng. `index.json` không sao chép bảng kỹ thuật; nó chỉ liên kết ledger, thống kê độ phủ, nguồn thương mại, đề xuất registry, phần loại trừ và các vấn đề còn mở.

## Nguồn và thứ tự ưu tiên

### Bằng chứng KIDUCO

- Trang danh mục `https://www.kiduco.com.vn/khop-noi-xoay` xác nhận KJC, Tengzhou Daxuan và Deublin nằm trong danh mục KIDUCO.
- Trang đại diện Daxuan của KIDUCO được dùng để mô tả chính xác quan hệ KIDUCO–Tengzhou Daxuan.
- Trang danh mục/dòng KJC của KIDUCO được dùng để xác định sáu mục thương mại KIDUCO đang công bố: 1000, 2200, 3000/3200, 3700, 4000 và 5000. Mục 3000/3200 chứa hai series ID nên “sáu mục KIDUCO” không đồng nghĩa “sáu family hãng”.
- Với Deublin, chỉ ghi mức quan hệ đúng theo bằng chứng trang KIDUCO; không tự nâng thành “đại diện độc quyền/chính thức” nếu trang không nói vậy.

### Nguồn kỹ thuật

- **KJC:** catalogue do KJC/Kwang Jin phát hành, nhận diện bằng tên hãng, domain `kwangjin.com`, revision và nội dung catalogue. Bản lưu trên distributor được chấp nhận khi tài liệu thể hiện rõ danh tính nhà sản xuất và được băm SHA-256.
- **Tengzhou Daxuan:** storefront chính thức của Tengzhou Daxuan Machinery trên Made-in-China được coi là trang chính thức của nhà sản xuất theo hướng dẫn nghiên cứu. Mỗi giá trị kỹ thuật phải gắn với đúng trang sản phẩm; không tổng hợp chéo các listing.
- **Deublin:** catalogue và trang hỗ trợ trên domain chính thức `deublin.com`/`deublin.eu`. Catalogue General Industry là nguồn kỹ thuật chính; cảnh báo vận hành và warranty được lưu cùng các giới hạn.

Nếu trang hiện hành và catalogue khác nhau, giữ cả hai giá trị, ghi revision/ngày truy cập và tạo `sourceConflicts`; không tự chọn một giá trị “đúng hơn” khi hãng chưa giải thích.

## Phạm vi theo hãng

### KJC

Phạm vi “đầy đủ” là toàn bộ series rotary joint/union trong catalogue KJC hiện hành, dự kiến gồm 1000, 2200, 2400, 3000, 3200, 3700, 4000, 5000, 6000, 7200 và 8000; danh sách cuối cùng phải lấy từ mục lục và kiểm kê từng trang của bản catalogue đã lưu. Sáu mục KIDUCO được đánh dấu `commerciallyListedByKiduco: true`; các series hãng còn lại vẫn được bóc đầy đủ nhưng ghi rõ chưa có bằng chứng KIDUCO nêu riêng từng dòng.

3000 và 3200 là hai `productFamilies` khi catalogue có tên series, bảng model hoặc cấu tạo riêng. Nếu catalogue chỉ trình bày chúng như một family duy nhất, giữ một family `3000/3200` và giải thích trong `familyBoundaryNotes`; không được vừa gộp vừa tách ở hai ledger khác nhau.

Phụ kiện, lưu lượng, PV, torque, cảnh báo, hướng dẫn lắp và order sheet được giữ ở cấp catalogue/shared tables khi có ích cho việc lựa chọn các dòng chính. Swivel joint không truyền lưu chất liên tục qua trục quay được lập inventory `excluded`; nếu catalogue xác định rõ là fluid rotary joint/union thì bóc như family với subtype tương ứng.

Mỗi family phải giữ toàn bộ model/submodel, kiểu passage/syphon, ren hoặc flange, kích thước, môi chất, áp suất, nhiệt độ, tốc độ, vật liệu và ghi chú vận hành đúng như catalogue.

### Tengzhou Daxuan Machinery

Trước hết lập inventory toàn bộ listing hiện hành trên storefront chính thức mà nhà sản xuất phân loại hoặc mô tả là rotary joint, rotary union hay rotary swivel truyền lưu chất. Ghi URL, product ID, tiêu đề, ngày truy cập và trạng thái truy cập cho từng listing. Tạo family khi trang có tên/model/series ổn định hoặc một cấu trúc sản phẩm đủ phân biệt; các listing trùng được liên kết vào một family bằng `duplicateOrVariantListings`, còn listing chung/custom-built không có series rõ ràng được lưu trong `genericOrCustomListings`, không bịa tên dòng. Chỉ được báo đủ khi mọi listing trong inventory đã được ánh xạ vào family, generic/custom, duplicate hoặc excluded với lý do.

Phạm vi tìm kiếm bao gồm rotary union/joint cho steam, hot oil, hot water, cooling water, air, hydraulic oil; cấu hình một đường, nhiều đường, high-speed và low-speed/flanged khi chính storefront công bố. Mỗi listing giữ nguyên bảng thông số của chính nó và URL trang chứa ảnh. Tên của hãng khác xuất hiện trong tiêu đề “replacement/compatible” chỉ là ngữ cảnh tương thích, không được biến thành series Daxuan.

Phải có ghi chú phân giải danh tính để không nhầm Tengzhou Daxuan Machinery với Tengxuan Technology hoặc một doanh nghiệp khác có tên gần giống. Nếu một trang storefront bị chặn, mất hoặc tải thiếu bảng, chỉ chấp nhận bản archive/cache của chính URL đó hoặc tài liệu chính thức khác của Daxuan làm nguồn kỹ thuật thay thế. Trang KIDUCO hoặc mirror bên thứ ba chỉ dùng làm manh mối; không dùng để lấp thông số. Listing đó giữ `needs-review` và ghi omission, không được tính là đã bóc đủ.

### Deublin

Bóc theo family/section, không tạo hàng trăm bản ghi sản phẩm độc lập. Mỗi family giữ toàn bộ model và hàng kích thước/cấu hình được công bố trong `catalogueTables`, với trang catalogue và ghi chú ô gộp.

Phạm vi “đầy đủ” bắt đầu bằng catalogue General Industry hiện hành và mở rộng tới mọi catalogue/datasheet hiện hành, công khai trên website chính thức Deublin, có rotary union/joint truyền lưu chất thuộc category này. Trước khi bóc phải lập `officialDocumentInventory` từ khu vực products/downloads của hãng; từng tài liệu được phân loại `in-scope`, `duplicate/superseded` hoặc `excluded` với lý do. Các catalogue chuyên ngành như machine tool, paper, steel hoặc ngành khác là bắt buộc nếu chứa family rotary union không có đầy đủ trong General Industry Catalogue. Tài liệu discontinued/archive không thuộc phạm vi hiện hành nhưng phải ghi inventory nếu gặp. Slip ring điện và sản phẩm không truyền lưu chất bị loại trừ.

Chỉ được báo đủ khi mọi tài liệu `in-scope` và mọi family rotary union trong inventory đã được bóc hoặc có omission rõ ràng. Nếu cùng family xuất hiện ở nhiều catalogue, chọn một bảng chuẩn theo revision mới nhất và ghi cross-reference/difference thay vì nhân đôi family.

Giới hạn áp suất, nhiệt độ và tốc độ phải giữ theo đúng model, medium và cấu hình. Không ghép ba giá trị cực đại thành một operating point. Mọi cảnh báo “các cực đại không đồng thời”, hạn chế với hydrocarbon/chất dễ cháy/chất ăn mòn hoặc yêu cầu phê duyệt của hãng phải đi cùng dữ liệu lựa chọn.

## Cấu trúc ledger theo hãng

Mỗi file nghiên cứu có các khối chính:

- `scope`, `manufacturerIdentity`, `researchedAt`, `status`.
- `commercialRelationships`: URL KIDUCO, claim nguyên nghĩa, ngày truy cập và mức bằng chứng.
- `officialSources`: URL gốc, đường dẫn archive, loại nguồn, revision/ngày, số trang, SHA-256, trạng thái tải và ghi chú nhận diện nhà sản xuất.
- `productFamilies`: family/model, `productLevel`, subtype, media, applications, construction, specifications, selection inputs, `catalogueTables`, normalized ranges, warnings, sources, images và omissions.
- `sharedTablesAndGuidance`: bảng dùng chung, flow/PV/torque, installation/order guidance hoặc cảnh báo không nên sao chép xuống từng family.
- `genericOrCustomListings` khi hãng có listing không đủ ổn định để tạo family.
- `sourceConflicts`, `identityNotes`, `excluded`, `unresolved`.

Mọi family ở `_incoming` dùng `status: "needs-review"`. Trường không công bố để `null` và ghi lý do trong `omissions`; không suy ra từ ảnh, tên model, dòng tương tự hoặc phép đổi đơn vị không được kiểm chứng.

## Bảng nguyên văn và dải chuẩn hóa

- Mọi hàng model/cỡ/cấu hình phải được chép đủ, đúng thứ tự cột, ký hiệu, dấu thập phân và đơn vị nguồn.
- Ô gộp được mở rộng chỉ khi quan hệ hàng–cột không mơ hồ; đồng thời lưu `mergedCellNotes` để tái kiểm tra.
- PDF scan hoặc bảng dạng ảnh phải được render và đối chiếu trực quan. Giá trị không đọc chắc được đánh dấu `needs-review`, không đoán.
- `normalizedRanges` chỉ được tạo từ các hàng đã bóc, kèm đơn vị và quy tắc tổng hợp. Giá trị nguyên văn luôn là nguồn chuẩn.
- Chuyển đổi đơn vị, nếu có, phải giữ cả giá trị gốc, công thức/hệ số và độ chính xác; không dùng giá trị chuyển đổi để thay thế dữ liệu gốc.
- Số trang PDF và số trang in được lưu riêng khi khác nhau; nguồn web dùng URL và tiêu đề/mục chứa giá trị, `page: null`.

## Trường lựa chọn chính

Khi nguồn công bố, mỗi family/bảng cần hỗ trợ các đầu vào sau:

- môi chất và trạng thái/chế độ vận hành;
- số passage/port và kiểu flow;
- nominal size, đường kính trục/bore, ren, flange hoặc connection;
- áp suất, nhiệt độ và tốc độ theo đúng model/cấu hình;
- kiểu lắp, hướng lắp, rotor/sleeve/housing và yêu cầu chống xoay;
- vật liệu thân, rotor, seal và bearing;
- kiểu syphon, mono/duo, balanced/unbalanced hoặc đặc điểm cấu tạo hãng công bố;
- flow/Cv hoặc dữ liệu chọn kích thước nếu catalogue có;
- model/order code và phụ kiện bắt buộc/tùy chọn.

Không ép một hãng vào trường không phù hợp. Dữ liệu đặc thù được giữ nguyên ở `manufacturerSpecific` và chỉ ánh xạ sang trường chung khi ý nghĩa tương đương rõ ràng.

## Ảnh minh họa

Mỗi family có ít nhất một ứng viên ảnh đúng dòng hoặc lý do không có. Ứng viên ảnh lưu URL trực tiếp, URL trang/PDF chứa ảnh, caption, page/region, loại ảnh và bằng chứng ghép đúng model. Không dùng ảnh một dòng gần giống để minh họa dòng khác. Ảnh trong catalogue được ghi page/region trước; việc trích file ảnh thực tế chỉ thực hiện nếu cần cho bàn giao và không làm mất ngữ cảnh.

## Chuẩn “đủ”

Một family chỉ được đánh dấu đã bóc đủ ở cấp nghiên cứu khi:

- có nguồn hãng trực tiếp và tham chiếu trang/mục cho mọi nhóm thông số;
- có toàn bộ hàng model/cỡ/cấu hình, hoặc `catalogueTables: null` kèm bằng chứng nguồn không có bảng;
- có media, passage, connection, pressure, temperature, speed, mounting/construction khi hãng công bố;
- có application, vật liệu, cảnh báo, installation/order notes liên quan;
- có ảnh đúng dòng hoặc lý do thiếu;
- có danh sách giá trị không công bố, bảng không đọc chắc, nguồn mâu thuẫn và phần loại trừ;
- không còn trang catalogue thuộc family bị bỏ qua mà không ghi trong `omissions`.

`index.json` phải có ma trận độ phủ theo hãng/family và thống kê số family, bảng, hàng dữ liệu, nguồn, ảnh, conflict và omission để người duyệt biết chính xác phần nào đã hoàn tất.

## Registry và bước hoàn thiện sau

Ba hãng hiện chưa được mặc định coi là đã có ID hợp lệ. Ledger chỉ đưa `registryRecommendations` gồm tên chuẩn, tên hiển thị, aliases, website, quốc gia khi có nguồn và ID đề xuất để Claude/chủ dự án quyết định. Không sửa `brands.json` trong đợt nghiên cứu.

Sau kiểm duyệt, Claude có thể đăng ký hãng, ánh xạ các family đạt yêu cầu sang `database/catalogs/industrial/rotary-joint/products.json`, tạo translation và cập nhật app. Bước đó nằm ngoài thiết kế này.

## Kiểm tra và tiêu chí bàn giao

- Parse bốn JSON và kiểm tra khóa bắt buộc, `needs-review`, nguồn, page/section, archive/hash, ảnh, omissions và trạng thái bảng.
- Đối chiếu trực quan toàn bộ trang catalogue có bảng, bản vẽ hoặc ảnh kỹ thuật; kiểm tra riêng ô gộp và ký hiệu footnote.
- Kiểm tra không có model/hàng cỡ trùng hoặc mất khi tạo normalized ranges.
- Kiểm tra ngẫu nhiên và kiểm tra độc lập theo từng hãng, đặc biệt các giới hạn vận hành Deublin, danh tính Daxuan và sáu dòng thương mại KJC.
- Chạy `node tools/validators/validate-database.js`.
- Chạy `node --test tools/tests/database-foundation.test.js`.
- Chỉ stage/commit các file của nhiệm vụ đã khai báo; không gom thay đổi đang dở của Claude/người dùng.

## Bàn giao

Codex bàn giao bốn ledger `_incoming`, tài liệu nguồn đã lưu, inventory ảnh, bảng mâu thuẫn/phần bỏ qua và nhật ký kiểm tra. Claude kiểm duyệt, đăng ký hãng, chuyển dữ liệu đạt chuẩn vào catalog và xây giao diện theo phân công mặc định. Không báo “đầy đủ” nếu validator hoặc foundation test thất bại, hoặc còn trang/bảng thuộc phạm vi chưa được ghi rõ trạng thái.
