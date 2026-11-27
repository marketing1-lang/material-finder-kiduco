(function () {
  'use strict';
  window.filterChemTable = function(input) {
    const q = input.value.toLowerCase().trim();
    const container = input.closest('.chem-table-container');
    if (!container) return;
    const rows = container.querySelectorAll('tbody tr');
    let matches = 0;
    rows.forEach(tr => {
      const text = tr.textContent.toLowerCase();
      const match = !q || text.includes(q);
      tr.style.display = match ? '' : 'none';
      if (match) matches++;
    });
    const counter = container.querySelector('.chem-match-count');
    if (counter) counter.textContent = q ? `Khớp ${matches} / ${rows.length} môi chất` : `${rows.length} môi chất`;
  };

  /* Hãng nhập từ catalogue PDF do người dùng cung cấp: cùng một cách trình bày
     (trần rời rạc, đỉnh ngắn hạn tách riêng, bảng A/B/C theo đúng cột, p–T chưa số hóa). */
  const CATALOGUE_BRANDS=['JEIL','TOMBO','Valqua','TAEHWA'];
  const SCOPE_VI={
    identified_model:'ảnh đúng mã này',
    family_representation:'ảnh đại diện cả dòng, không phải đúng từng cấp',
    family_or_variant_representation:'ảnh đại diện dòng hoặc biến thể, không khẳng định đúng từng cấp',
    variant_representation:'ảnh đại diện một biến thể',
    section_representation:'ảnh của mục catalogue chứa mã này, không phải ảnh riêng của mã'
  };

  /* ── Dòng sản phẩm ────────────────────────────────────────────────────────
     Đây là công cụ tra cứu NHIỀU dòng sản phẩm. Nguyên lý dùng chung cho mọi
     dòng: chọn ĐẦU VÀO TIÊU CHUẨN ở bảng tiêu chí bên trái, phần mềm trả về
     danh sách sản phẩm tương đương của các hãng để đối chiếu.

     Gioăng tấm và béc phun có catalogue và bộ lọc riêng. Các dòng còn lại
     đã khai báo danh mục nhưng CHƯA có dữ liệu sản phẩm.

     Thêm một dòng mới: thêm một mục vào mảng này. `status:'active'` nghĩa là
     dòng đó đã có dữ liệu và dùng bộ lọc hiện có. */
  const PRODUCT_LINES = [
    {
      id: 'gasket_sheet', label: 'Gioăng tấm (Gasket Sheet)', short: 'Gioăng tấm',
      group: 'sealing', menuLabel: 'Ron làm kín / Gioăng tấm', sourcePath: 'ron-lam-kin-gaskets',
      status: 'active',
      note: 'Đã có dữ liệu. Chọn đầu vào tiêu chuẩn bên dưới để lọc.',
      inputs: ['Môi chất vận hành', 'Nhiệt độ làm việc', 'Áp suất làm việc',
        'Chiều dày tấm', 'Cấp độ kín / chứng nhận', 'Hãng và phân khúc xuất xứ']
    },
    {
      id: 'expansion_joint', label: 'Khớp nối giãn nở (Expansion Joint)', short: 'Khớp nối giãn nở',
      group: 'industrial', sourcePath: 'khop-noi-gian-no',
      status: 'planned',
      note: 'Chưa nạp dữ liệu sản phẩm. Bộ đầu vào tiêu chuẩn dự kiến như dưới đây.',
      inputs: ['Kiểu khớp: cao su / kim loại (bellows) / vải chịu nhiệt',
        'Đường kính danh nghĩa DN hoặc NPS',
        'Tiêu chuẩn mặt bích: ASME B16.5 / EN 1092-1 / JIS B2220',
        'Áp suất thiết kế và áp suất thử',
        'Nhiệt độ làm việc và nhiệt độ đỉnh',
        'Môi chất và yêu cầu vật liệu lớp lót',
        'Chuyển vị cho phép: dọc trục, ngang trục, góc',
        'Kiểu đầu nối và yêu cầu thanh giằng (tie rod)']
    },
    {
      id: 'nozzle', label: 'Béc phun (Nozzle)', short: 'Béc phun',
      group: 'industrial', menuLabel: 'Béc phun làm mát', sourcePath: 'bec-phun-lam-mat',
      status: window.NOZZLE_DATA?.products?.length ? 'active' : 'planned',
      note: 'Chọn kiểu tia, lưu lượng, áp suất, góc phun, đầu nối và vật liệu để đối chiếu béc phun.',
      inputs: ['Kiểu tia phun: nón đặc, nón rỗng, quạt dẹt, tia thẳng, phun sương',
        'Lưu lượng tại áp suất chuẩn (l/min hoặc m³/h)',
        'Áp suất phun làm việc',
        'Góc phun',
        'Kích cỡ và kiểu đầu nối (ren, clamp, hàn)',
        'Vật liệu thân và vật liệu lỗ phun',
        'Môi chất và nhiệt độ',
        'Cỡ hạt / yêu cầu phân bố hạt (nếu có)']
    },
    {
      id: 'gear_motor', label: 'Động cơ hộp số (Gear Motor)', short: 'Động cơ hộp số',
      group: 'industrial', menuLabel: 'Động cơ và hộp số giảm tốc', sourcePath: 'dong-co-va-hop-so-giam-toc',
      status: window.NARA_SAMYANG_DATA?.products?.length ? 'active' : 'planned',
      note: 'Chọn dòng, kiểu truyền động, công suất, tỉ số truyền, kiểu lắp và ứng dụng để đối chiếu động cơ hộp số Nara Samyang.',
      inputs: ['Công suất động cơ (kW)',
        'Tỉ số truyền i và tốc độ đầu ra (vòng/phút)',
        'Mô men đầu ra (Nm)',
        'Kiểu hộp số: trục thẳng (helical), trục vít (worm), côn (bevel), song song',
        'Kiểu lắp: chân đế, mặt bích, trục rỗng, mặt bích B5/B14',
        'Hệ số vận hành fB và chế độ tải',
        'Điện áp / tần số / số cực',
        'Cấp bảo vệ IP, cấp cách điện, môi trường lắp đặt']
    }
  ];
  // Nhóm và tên danh mục đối chiếu với menu kiduco.com.vn.
  // Gioăng tấm và béc phun có dữ liệu kỹ thuật; các danh mục khác chưa có sản phẩm.
  const PRODUCT_GROUPS = [
    { id: 'sealing', label: 'Giải pháp làm kín', sourcePath: 'giai-phap-lam-kin' },
    { id: 'industrial', label: 'Thiết bị công nghiệp', sourcePath: 'thiet-bi-cong-nghiep' },
    { id: 'insulation', label: 'Vật liệu cách nhiệt', sourcePath: 'vat-lieu-cach-nhiet' },
    { id: 'steel', label: 'Thiết bị ngành thép', sourcePath: 'thiet-bi-nganh-thep' }
  ];
  const WEBSITE_PRODUCT_LINES = {
    sealing: [
      ['gland_packing', 'Dây tết chèn (Gland Packing)', 'day-tet-chen-gland-packing'],
      ['spiral_wound_gasket', 'Gioăng xoắn kim loại (Spiral Wound Gasket)', 'gioang-xoan-kim-loai-spiral-wound-gasket'],
      ['seal', 'Phớt làm kín (Seal)', 'phot-lam-kin-seal'],
      ['cinchseal', 'Phớt trục quay (Cinchseal)', 'phot-truc-quay-cinchseal'],
      ['bearing_isolator', 'Phớt cách li ổ trục (Bearing Isolators)', 'phot-cach-li-o-truc-bearing-isolators'],
      ['v_packing', 'Phớt xếp PTFE chữ V (V-Packing Seal)', 'phot-xep-ptfe-chu-v-v-packing-seal'],
      ['sealant_flange_protection', 'Keo làm kín & Bọc bảo vệ mặt bích', 'keo-lam-kin-va-boc-bao-ve-mat-bich'],
      ['metallic_gasket', 'Gioăng kim loại & Bán kim loại (RTJ, Kammprofile, Jacketed)', 'gioang-kim-loai']
      // 'custom_gasket_service' (gia công gioăng phớt) là dịch vụ, không đưa vào app tra cứu / so sánh kỹ thuật.
    ],
    industrial: [
      ['coupling_insert', 'Giảm chấn, đệm hoa mai, đệm cao su', 'giam-chan-dem-hoa-mai-dem-cao-su-cho-khop-noi'],
      ['shaft_coupling', 'Khớp nối trục', 'khop-noi-truc'],
      ['locking_assembly', 'Khóa trục côn', 'khoa-truc-con'],
      ['cardan_shaft', 'Khớp nối Cardan', 'khop-noi-cardan'],
      ['rotary_joint', 'Khớp nối xoay', 'khop-noi-xoay'],
      ['cable_drag_chain', 'Cáp xích công nghiệp (Xích dẫn cáp, xích tải)', 'cap-xich-cong-nghiep-xich-dan-cap'],
      ['bushing', 'Bạc lót tự bôi trơn (Ổ trượt)', 'bac-lot-tu-boi-tron-o-truot-cong-nghiep'],
      ['industrial_valve', 'Van công nghiệp (Valves)', 'van-cong-nghiep'],
      ['chemical_pump', 'Bơm hóa chất & Bơm công nghiệp', 'bom-hoa-chat-cong-nghiep'],
      ['rubber_diaphragm', 'Màng cao su kỹ thuật (Diaphragms)', 'mang-cao-su-diaphragm'],
      ['industrial_gauge', 'Thước đo & Thiết bị đo công nghiệp', 'thuoc-do-thiet-bi-do-cong-nghiep'],
      ['dust_suppression', 'Hệ thống phun sương dập bụi', 'giai-phap-phun-suong-dap-bui-kiduco']
    ],
    insulation: [
      ['heat_resistant_fabric', 'Vải chịu nhiệt & Chống cháy', 'vai-chiu-nhiet-chong-chay-vai-ceramic-vai-silica-vai-thuy-tinh'],
      ['fiber_tape', 'Băng vải & Băng keo chịu nhiệt (Fiber Tape)', 'bang-vai-bang-keo-chiu-nhiet-chong-chay'],
      ['insulation_rope', 'Dây thừng & Dây bện chịu nhiệt', 'day-thung-day-ben-chiu-nhiet-ceramic-thuy-tinh'],
      ['insulation_sleeve', 'Ống bảo ôn chịu nhiệt & Chống cháy (Firesleeve)', 'ong-bao-on-chiu-nhiet-boc-silicone-firesleeve'],
      ['sight_glass', 'Kính quan sát chịu nhiệt', 'kinh-quan-sat-chiu-nhiet'],
      ['insulation_jacket', 'Áo cách nhiệt cho van & bích', 'ao-cach-nhiet']
    ],
    steel: [
      ['oxygen_cutting_nozzle', 'Béc cắt phôi thép / Béc cắt oxy (CCM)', 'bec-cat-phoi-thep-bec-cat-oxy'],
      ['descaling_nozzle', 'Béc phun làm mát & Tẩy gỉ phôi thép', 'bec-phun-tay-gi-bec-phun-lam-mat-nganh-thep'],
      ['oxygen_burning_equipment', 'Thiết bị đốt oxy & An toàn oxy (BEDA)', 'thiet-bi-dot-oxy-va-an-toan-oxy-beda'],
      ['steel_lifting_clamping', 'Thiết bị nâng hạ & Kẹp phôi chuyên dụng (THLE)', 'thiet-bi-nang-ha-kep-phoi-nganh-thep-thle'],
      ['steel_hydraulics_metallurgy', 'Thiết bị thủy lực & Bôi trơn luyện kim', 'thiet-bi-thuy-luc-nganh-thep-evertz-vuhz'],
      ['steel_equipment', 'Thiết bị & Phụ tùng ngành thép khác', 'thiet-bi-nganh-thep']
    ]
  };
  const SHORT_LABELS = {
    coupling_insert:'Giảm chấn / Đệm hoa mai', cinchseal:'Phớt trục quay',
    bearing_isolator:'Phớt cách li ổ trục', v_packing:'Phớt xếp PTFE chữ V',
    sealant_flange_protection:'Keo & Bọc bảo vệ bích', metallic_gasket:'Gioăng kim loại & RTJ',
    cable_drag_chain:'Cáp xích & xích tải',
    bushing:'Bạc lót tự bôi trơn', industrial_valve:'Van công nghiệp', chemical_pump:'Bơm hóa chất',
    rubber_diaphragm:'Màng cao su kỹ thuật', industrial_gauge:'Thước đo & Thiết bị đo',
    dust_suppression:'Phun sương dập bụi', fiber_tape:'Băng vải chịu nhiệt',
    insulation_rope:'Dây thừng chịu nhiệt', insulation_sleeve:'Ống bảo ôn Firesleeve',
    oxygen_cutting_nozzle:'Béc cắt phôi thép', descaling_nozzle:'Béc tẩy gỉ phôi thép',
    oxygen_burning_equipment:'Thiết bị đốt & phun oxy', steel_lifting_clamping:'Thiết bị nâng hạ kẹp phôi',
    steel_hydraulics_metallurgy:'Tẩy gỉ & làm mát trục cán', steel_equipment:'Đúc liên tục & lò thép'
  };
  const ACTIVE_LINE_CONFIG = {
    gland_packing:{global:'GLAND_PACKING_DATA',inputs:['Môi chất vận hành','Nhiệt độ','Áp suất van / bơm','Vận tốc trục','Dải pH','Tiết diện dây','Hãng','Ứng dụng','Tồn kho'],note:'17 dòng dây tết chèn KLINGER, Chesterton, TEADIT và VALQUA.'},
    spiral_wound_gasket:{global:'SPIRAL_WOUND_DATA',inputs:['Tiêu chuẩn','Kích thước','Kiểu kết cấu','Vật liệu','Cấp áp suất','Nhiệt độ','Môi chất','Hãng','Tồn kho'],note:'Danh mục gioăng xoắn kim loại theo tiêu chuẩn, kích thước, cấu tạo và vật liệu.'},
    coupling_insert:{global:'KTR_SPIDER_DATA',inputs:['Dòng và kích cỡ ROTEX','Độ cứng Shore','Mô-men danh định','Mô-men cực đại','Mức giảm chấn','Nhiệt độ','Đường kính trục','Tồn kho'],note:'Đối chiếu đệm KTR ROTEX theo kích cỡ, độ cứng và mô-men.'},
    cinchseal:{global:'CINCHSEAL_DATA',inputs:['Model','Thiết bị lắp','Vật liệu xử lý','Kết cấu','Purge','Nhiệt độ','Đường kính trục','Tồn kho'],note:'Dữ liệu model và giới hạn kỹ thuật CinchSeal.'},
    rubber_diaphragm:{global:'RUBBER_DIAPHRAGM_DATA',inputs:['Hãng / model bơm','Lớp lót','Loại màng','Hãng'],note:'Dữ liệu màng INEM và Garlock (ONE-UP, GYLON ONE-UP, Style 7992 / 8798 / 3522) từ catalogue và trang sản phẩm chính hãng; tra mã màng bơm theo hãng và model bơm.'},
    heat_resistant_fabric:{global:'HEAT_INSULATION_FABRIC_DATA',inputs:['Nhiệt độ làm việc liên tục','Vật liệu nền','Lớp phủ'],note:'Vải chịu nhiệt KIDUCO (thủy tinh, silica, gốm, phủ silicone / nhôm / vermiculite) theo trang sản phẩm kiduco.com.vn; cần nhà cung cấp xác nhận.'},
    fiber_tape:{global:'HEAT_INSULATION_TAPE_DATA',inputs:['Nhiệt độ làm việc liên tục','Vật liệu nền','Lớp phủ'],note:'Băng vải / băng keo chịu nhiệt KIDUCO theo trang sản phẩm kiduco.com.vn; cần nhà cung cấp xác nhận.'},
    insulation_rope:{global:'HEAT_INSULATION_ROPE_DATA',inputs:['Nhiệt độ làm việc liên tục','Vật liệu nền','Lớp phủ'],note:'Dây, chỉ và vòng bện chịu nhiệt KIDUCO theo trang sản phẩm kiduco.com.vn; cần nhà cung cấp xác nhận.'},
    insulation_sleeve:{global:'HEAT_INSULATION_SLEEVE_DATA',inputs:['Nhiệt độ làm việc liên tục','Vật liệu nền','Lớp phủ'],note:'Ống bảo ôn chịu nhiệt KIDUCO theo trang sản phẩm kiduco.com.vn; cần nhà cung cấp xác nhận.'},
    sight_glass:{global:'HEAT_INSULATION_GLASS_DATA',inputs:['Nhiệt độ','Vật liệu'],note:'Kính quan sát chịu nhiệt KIDUCO theo trang sản phẩm kiduco.com.vn; cần nhà cung cấp xác nhận.'},
    insulation_jacket:{global:'HEAT_INSULATION_JACKET_DATA',inputs:['Nhiệt độ','Vật liệu'],note:'Áo cách nhiệt KIDUCO theo trang sản phẩm kiduco.com.vn; cần nhà cung cấp xác nhận.'},
    industrial_valve:{global:'INDUSTRIAL_VALVE_DATA',inputs:['Loại van','Cỡ DN','Áp suất làm việc','Nhiệt độ','Vật liệu','Hãng'],note:'Van piston KLINGER, van bướm Garlock, van điều khiển Reineke, van nhựa SANKING từ catalogue và trang chính hãng.'},
    chemical_pump:{global:'CHEMICAL_PUMP_DATA',inputs:['Loại bơm','Lưu lượng','Cột áp','Nhiệt độ môi chất','Vật liệu'],note:'Bơm hóa chất và bơm công nghiệp Yamei từ trang hãng; thông số trang KIDUCO tách riêng, cần hãng xác nhận.'},
    rotary_joint:{global:'ROTARY_JOINT_DATA',inputs:['Môi chất','Áp suất theo môi chất','Tốc độ quay','Nhiệt độ','Cỡ DN','Số đường','Kiểu đầu nối','Hãng'],note:'Dữ liệu khớp nối xoay KJC (catalogue VOL. 2412), Deublin (catalogue và trang sản phẩm chính hãng) và Tengzhou Daxuan (gian hàng chính thức); giới hạn vận hành tách theo từng môi chất.'},
    steel_equipment:{global:'STEEL_EQUIPMENT_DATA',inputs:['Khu vực công đoạn','Mức thông số công bố','Hãng','Tồn kho'],note:'Dữ liệu thiết bị VUHŽ (đúc liên tục, luyện & xử lý kim loại lỏng, cán thép) từ catalogue và trang sản phẩm chính hãng.'},
    cardan_shaft:{global:'CARDAN_SHAFT_DATA',inputs:['Kiểu khớp / dòng','Mô-men cần truyền','Góc lệch làm việc','Hãng','Tồn kho'],note:'Dữ liệu khớp nối Cardan UJ Tech (bảng theo cỡ từ catalogue 2015), MAUD, MAINA và Green Gear từ nguồn chính hãng.'},
    steel_hydraulics_metallurgy:{global:'STEEL_HYDRAULICS_DATA',inputs:['Ứng dụng','Mức dữ liệu','Chủng loại','Cỡ van DN','Cách điều khiển','Hãng','Tồn kho'],note:'Dữ liệu Evertz Hydrotechnik từ trang sản phẩm chính hãng; mã phụ tùng theo danh sách KIDUCO công bố.'},
    cable_drag_chain:{global:'CABLE_DRAG_CHAIN_DATA',inputs:['Nhóm / dòng xích','Kích thước lòng xích','Bán kính uốn','Tốc độ','Hãng','Tồn kho'],note:'Dữ liệu cáp xích CKS từ trang sản phẩm cks.com.tr và xích tải Kasin từ gian hàng chính thức của hãng.'},
    oxygen_burning_equipment:{global:'OXYGEN_BURNING_DATA',inputs:['Chủng loại thiết bị','Áp suất oxy','Đầu nối DIN EN 560','Hãng','Tồn kho'],note:'Dữ liệu thiết bị đốt oxy và an toàn oxy BEDA từ trang sản phẩm chính hãng beda.com.'},
    seal:{global:'SEAL_DATA',inputs:['Đường kính trục','Nhiệt độ','Loại phớt','Áp suất','Vận tốc bề mặt','Vật liệu','Hãng','Tồn kho'],note:'Dữ liệu phớt dầu, phớt cơ khí, phớt thủy lực Garlock KLOZURE® / CHEVRON® / GARTHANE® và phớt khí nén gia công KIDUCO.'},
    bearing_isolator:{global:'BEARING_ISOLATOR_DATA',inputs:['Thiết bị lắp','Điều kiện cần bảo vệ','Bôi trơn','Kết cấu','Vật liệu','Đường kính trục và tốc độ','Nhiệt độ','Lệch tâm / dịch trục','Tiêu chuẩn'],note:'Dữ liệu 7 dòng Garlock KLOZURE® từ danh mục KIDUCO và tài liệu chính hãng.'},
    shaft_coupling:{global:'SHAFT_COUPLING_DATA',inputs:['Hãng và dòng','Loại khớp nối','Mô-men','Tốc độ','Sai lệch','Bôi trơn','Ứng dụng','Tồn kho'],note:'Dữ liệu khớp nối JAC, KTR và Kyushu Hasec.'},
    locking_assembly:{global:'LOCKING_ASSEMBLY_DATA',inputs:['Đường kính trục','Mô-men','Nhiệt độ','Kiểu khóa','Dịch chuyển dọc trục','Hãng','Tồn kho'],note:'Dữ liệu khóa trục côn và đĩa co ngoài từ database có nguồn đối chiếu.'}
  };
  for (const [group, lines] of Object.entries(WEBSITE_PRODUCT_LINES)) {
    for (const [id, label, sourcePath] of lines) {
      const config=ACTIVE_LINE_CONFIG[id];
      const hasActiveData=!!(config&&window[config.global]?.products?.length);
      PRODUCT_LINES.push({
        id, label, short: SHORT_LABELS[id]||label, group, sourcePath,
        status: hasActiveData ? 'active' : 'planned',
        inputs: hasActiveData ? config.inputs : [],
        note: hasActiveData ? config.note : 'Chưa có dữ liệu kỹ thuật để lọc và so sánh dòng sản phẩm này.'
      });
    }
  }
  /* Menu danh mục (công cụ nội bộ tra / so sánh kỹ thuật): tên ngắn thống nhất theo cách gọi trên kiduco.vn,
     nhóm theo chức năng kỹ thuật, mục chưa có dữ liệu gom xuống cuối mỗi nhóm. ID dòng giữ nguyên. */
  const MENU_LABELS={
    gasket_sheet:'Gioăng tấm (phi kim loại)',spiral_wound_gasket:'Gioăng xoắn kim loại',metallic_gasket:'Gioăng kim loại RTJ, Kammprofile, bọc kim loại',
    gland_packing:'Dây tết chèn',seal:'Phớt làm kín (dầu, cơ khí, thủy lực)',cinchseal:'Phớt trục quay',bearing_isolator:'Phớt cách li ổ trục',
    v_packing:'Phớt xếp PTFE chữ V',sealant_flange_protection:'Keo làm kín & bọc bảo vệ mặt bích',
    shaft_coupling:'Khớp nối trục',coupling_insert:'Đệm giảm chấn khớp nối',locking_assembly:'Khóa trục côn',cardan_shaft:'Khớp nối Cardan',
    gear_motor:'Động cơ & hộp số giảm tốc',cable_drag_chain:'Cáp xích & xích tải',bushing:'Bạc lót tự bôi trơn',
    nozzle:'Béc phun làm mát',dust_suppression:'Hệ thống phun sương dập bụi',industrial_valve:'Van công nghiệp',chemical_pump:'Bơm hóa chất',
    rubber_diaphragm:'Màng cao su (màng bơm)',rotary_joint:'Khớp nối xoay',expansion_joint:'Khớp nối giãn nở',industrial_gauge:'Thước đo mức & thiết bị đo',
    heat_resistant_fabric:'Vải chịu nhiệt & chống cháy',fiber_tape:'Băng vải chịu nhiệt',insulation_rope:'Dây thừng chịu nhiệt',
    insulation_sleeve:'Ống bảo ôn chịu nhiệt',sight_glass:'Kính quan sát chịu nhiệt',insulation_jacket:'Áo cách nhiệt van & bích',
    oxygen_burning_equipment:'Thiết bị đốt & phun oxy (BEDA)',steel_hydraulics_metallurgy:'Tẩy gỉ & làm mát trục cán (Evertz)',
    steel_equipment:'Thiết bị đúc liên tục & lò thép (VUHŽ)',descaling_nozzle:'Béc phun tẩy gỉ phôi thép',
    steel_lifting_clamping:'Thiết bị nâng hạ & kẹp phôi (THLE)',oxygen_cutting_nozzle:'Béc cắt phôi thép (CCM)'
  };
  // Nhóm con trong một nhóm lớn (chỉ nhóm dài mới chia).
  const LINE_SUBGROUPS={
    sealing:[['Gioăng',['gasket_sheet','spiral_wound_gasket','metallic_gasket']],['Dây tết chèn & phớt',['gland_packing','seal','cinchseal','bearing_isolator','v_packing']],['Keo & bảo vệ mặt bích',['sealant_flange_protection']]],
    industrial:[['Truyền động',['shaft_coupling','coupling_insert','locking_assembly','cardan_shaft','gear_motor','cable_drag_chain','bushing']],['Lưu chất & quy trình',['nozzle','dust_suppression','industrial_valve','chemical_pump','rubber_diaphragm','rotary_joint','expansion_joint']],['Đo lường',['industrial_gauge']]]
  };
  const PRODUCT_LINE_ORDER={
    sealing:['gasket_sheet','spiral_wound_gasket','metallic_gasket','gland_packing','seal','cinchseal','bearing_isolator','v_packing','sealant_flange_protection'],
    industrial:['shaft_coupling','coupling_insert','locking_assembly','cardan_shaft','gear_motor','cable_drag_chain','bushing','nozzle','dust_suppression','industrial_valve','chemical_pump','rubber_diaphragm','rotary_joint','expansion_joint','industrial_gauge'],
    insulation:['heat_resistant_fabric','fiber_tape','insulation_rope','insulation_sleeve','sight_glass','insulation_jacket'],
    steel:['oxygen_burning_equipment','steel_hydraulics_metallurgy','steel_equipment','descaling_nozzle','steel_lifting_clamping','oxygen_cutting_nozzle']
  };
  PRODUCT_LINES.sort((a,b)=>PRODUCT_GROUPS.findIndex(group=>group.id===a.group)-PRODUCT_GROUPS.findIndex(group=>group.id===b.group)||(PRODUCT_LINE_ORDER[a.group]||[]).indexOf(a.id)-(PRODUCT_LINE_ORDER[b.group]||[]).indexOf(b.id));
  PRODUCT_LINES.forEach(line=>{if(MENU_LABELS[line.id])line.menuLabel=MENU_LABELS[line.id];});

  const plannedField=(key,label,placeholder,options=[])=>({key,label,placeholder,options});
  const commonBrand=()=>plannedField('brand','Hãng sản xuất','Nhập hoặc chọn hãng sản xuất');
  const commonStock=()=>plannedField('stock_status','Tình trạng tồn kho','Chọn tình trạng tồn kho',['Tồn kho','Không tồn kho','Chưa xác nhận tồn kho']);
  const PLANNED_FILTER_SCHEMA={
    expansion_joint:[
      plannedField('type','Kiểu khớp giãn nở','Chọn kiểu khớp',['Cao su','Kim loại / Bellows','Vải chịu nhiệt','PTFE']),
      plannedField('nominal_size','Kích cỡ danh nghĩa','Chọn hoặc nhập DN / NPS',['DN 25','DN 50','DN 80','DN 100','DN 150','DN 200','DN 300','DN 500']),
      plannedField('connection','Kiểu / tiêu chuẩn đầu nối','Chọn tiêu chuẩn',['Mặt bích ASME B16.5','Mặt bích EN 1092-1','Mặt bích JIS B2220','Đầu hàn','Clamp']),
      plannedField('pressure','Áp suất thiết kế','Nhập áp suất và đơn vị',['1 bar','6 bar','10 bar','16 bar','25 bar','40 bar']),
      plannedField('temperature','Nhiệt độ làm việc','Nhập nhiệt độ °C',['100 °C','200 °C','400 °C','600 °C','800 °C','1.000 °C']),
      plannedField('movement','Chuyển vị yêu cầu','Nhập dọc trục × ngang × góc',['Chỉ dọc trục','Dọc trục + ngang','Dọc trục + ngang + góc']),
      plannedField('medium','Môi chất / vật liệu lớp lót','Nhập môi chất và yêu cầu vật liệu'),commonBrand(),commonStock()
    ],
    gear_motor:[
      plannedField('gear_type','Kiểu hộp số','Chọn kiểu hộp số',['Trục thẳng / Helical','Trục vít / Worm','Côn xoắn / Bevel helical','Trục song song','Hành tinh']),
      plannedField('power','Công suất động cơ','Nhập công suất kW',['0,37 kW','0,75 kW','1,5 kW','2,2 kW','4 kW','7,5 kW','11 kW','22 kW','45 kW']),
      plannedField('ratio_speed','Tỉ số truyền / tốc độ đầu ra','Nhập i hoặc vòng/phút'),
      plannedField('torque','Mô-men đầu ra','Nhập mô-men Nm'),
      plannedField('mounting','Kiểu lắp','Chọn kiểu lắp',['Chân đế','Mặt bích B5','Mặt bích B14','Trục rỗng','Trục đặc']),
      plannedField('electrical','Nguồn điện / tần số / số cực','Nhập thông số điện',['380 V / 50 Hz','400 V / 50 Hz','415 V / 50 Hz','460 V / 60 Hz']),
      plannedField('protection','Cấp bảo vệ / cách điện','Chọn yêu cầu',['IP55 / Class F','IP65 / Class F','IP66 / Class F','Chống cháy nổ']),commonBrand(),commonStock()
    ],
    gland_packing:[
      plannedField('medium','Môi chất vận hành','Nhập môi chất'),
      plannedField('temperature','Nhiệt độ làm việc','Nhập nhiệt độ °C'),
      plannedField('pressure','Áp suất làm việc','Nhập áp suất bar'),
      plannedField('shaft_speed','Tốc độ trục','Nhập m/s hoặc vòng/phút'),
      plannedField('shaft_diameter','Đường kính trục','Nhập mm'),
      plannedField('packing_size','Kích thước tiết diện dây','Chọn hoặc nhập mm',['3 × 3 mm','5 × 5 mm','6 × 6 mm','8 × 8 mm','10 × 10 mm','12 × 12 mm','16 × 16 mm','20 × 20 mm']),
      plannedField('material','Vật liệu / cấu trúc dây','Chọn vật liệu',['Graphite','PTFE','Aramid','Carbon','Acrylic','Sợi thực vật']),commonBrand(),commonStock()
    ],
    seal:[
      plannedField('seal_type','Loại phớt','Chọn loại phớt',['Phớt cơ khí','Phớt dầu','Phớt thủy lực','Phớt khí','Phớt môi / Lip seal','Phớt cartridge']),
      plannedField('shaft_diameter','Đường kính trục','Nhập mm'),
      plannedField('medium','Môi chất vận hành','Nhập môi chất'),
      plannedField('pressure','Áp suất làm việc','Nhập bar'),
      plannedField('temperature','Nhiệt độ làm việc','Nhập °C'),
      plannedField('speed','Tốc độ trục','Nhập vòng/phút hoặc m/s'),
      plannedField('face_material','Vật liệu mặt phớt / elastomer','Chọn vật liệu',['Carbon / Ceramic','SiC / SiC','TC / TC','NBR','EPDM','FKM / Viton','PTFE']),commonBrand(),commonStock()
    ],
    cinchseal:[
      plannedField('equipment','Thiết bị lắp','Chọn thiết bị',['Vít tải','Máy trộn','Máy sấy','Van quay','Băng tải','Thiết bị bột']),
      plannedField('shaft_diameter','Đường kính trục','Nhập mm'),
      plannedField('product_phase','Vật liệu xử lý','Nhập tên bột / hạt / môi chất'),
      plannedField('pressure_vacuum','Áp suất / chân không','Nhập điều kiện vận hành'),
      plannedField('temperature','Nhiệt độ làm việc','Nhập °C'),
      plannedField('speed','Tốc độ trục','Nhập vòng/phút'),
      plannedField('purge','Khí làm kín / purge','Chọn yêu cầu',['Không dùng purge','Có khí purge','Có nước làm mát']),commonBrand(),commonStock()
    ],
    shaft_coupling:[
      plannedField('coupling_type','Loại khớp nối','Chọn loại',['Jaw / Hàm','Gear / Răng','Grid / Lưới','Disc / Đĩa','Tire / Lốp','Chain / Xích','Rigid / Cứng']),
      plannedField('shaft_pair','Đường kính hai trục','Nhập d1 × d2 (mm)'),
      plannedField('torque','Mô-men làm việc / mô-men đỉnh','Nhập Nm'),
      plannedField('speed','Tốc độ quay','Nhập vòng/phút'),
      plannedField('misalignment','Sai lệch cho phép','Nhập góc × song song × dọc trục'),
      plannedField('mounting','Kiểu lắp / then','Chọn kiểu',['Then bằng','Taper bush','Khóa trục côn','Kẹp clamp','Không then']),
      plannedField('environment','Môi trường / vật liệu','Nhập nhiệt độ, ăn mòn, ATEX'),commonBrand(),commonStock()
    ],
    locking_assembly:[
      plannedField('shaft_diameter','Đường kính trục d','Nhập mm'),
      plannedField('hub_bore','Đường kính lỗ hub D','Nhập mm'),
      plannedField('torque','Mô-men truyền','Nhập Nm'),
      plannedField('axial_force','Lực dọc trục','Nhập kN'),
      plannedField('contact_pressure','Áp suất tiếp xúc trục / hub','Nhập N/mm²'),
      plannedField('space','Chiều dài lắp / đường kính ngoài','Nhập L × D ngoài'),
      plannedField('material','Vật liệu / xử lý bề mặt','Chọn yêu cầu',['Thép tiêu chuẩn','Thép không gỉ','Mạ chống ăn mòn']),commonBrand(),commonStock()
    ],
    cardan_shaft:[
      plannedField('length','Chiều dài lắp','Nhập chiều dài đóng / mở (mm)'),
      plannedField('flange','Kích thước mặt bích','Nhập đường kính × vòng bulông'),
      plannedField('torque','Mô-men làm việc / cực đại','Nhập Nm'),
      plannedField('speed','Tốc độ quay','Nhập vòng/phút'),
      plannedField('angle','Góc làm việc','Nhập độ'),
      plannedField('stroke','Hành trình bù chiều dài','Nhập mm'),
      plannedField('connection','Kiểu kết nối','Chọn kiểu',['Mặt bích','Trục then hoa','Đầu hàn']),commonBrand(),commonStock()
    ],
    rotary_joint:[
      plannedField('medium','Môi chất vận hành','Chọn hoặc nhập môi chất',['Nước','Hơi nước','Dầu truyền nhiệt','Dầu thủy lực','Khí nén','Hóa chất']),
      plannedField('passage','Số đường dẫn','Chọn cấu hình',['Một đường','Hai đường','Nhiều đường']),
      plannedField('connection','Kích cỡ / kiểu đầu nối','Nhập ren, mặt bích hoặc clamp'),
      plannedField('pressure','Áp suất làm việc','Nhập bar'),
      plannedField('temperature','Nhiệt độ làm việc','Nhập °C'),
      plannedField('speed','Tốc độ quay','Nhập vòng/phút'),
      plannedField('mounting','Hướng và không gian lắp','Nhập yêu cầu lắp'),commonBrand(),commonStock()
    ],
    heat_resistant_fabric:[
      plannedField('fabric_type','Loại vải','Chọn vật liệu',['Vải sợi thủy tinh','Vải silica','Vải ceramic','Vải aramid','Vải phủ PTFE','Vải phủ silicone']),
      plannedField('temperature','Nhiệt độ liên tục / đỉnh','Nhập °C'),
      plannedField('thickness','Độ dày','Nhập mm'),
      plannedField('dimensions','Kích thước dài × rộng','Nhập dài × rộng (mm hoặc m)'),
      plannedField('weight','Định lượng','Nhập g/m²'),
      plannedField('coating','Lớp phủ / xử lý bề mặt','Chọn yêu cầu',['Không phủ','Phủ silicone','Phủ PTFE','Phủ graphite','Phủ vermiculite']),
      plannedField('application','Ứng dụng / môi trường','Nhập chống cháy, cách nhiệt, rèm hàn...'),commonBrand(),commonStock()
    ],
    sight_glass:[
      plannedField('glass_type','Vật liệu kính','Chọn vật liệu',['Borosilicate','Quartz / Thạch anh','Soda lime','Aluminosilicate']),
      plannedField('shape','Hình dạng','Chọn hình dạng',['Tròn','Chữ nhật','Ống','Theo bản vẽ']),
      plannedField('dimensions','Kích thước dài × rộng','Nhập dài × rộng × dày'),
      plannedField('pressure','Áp suất làm việc','Nhập bar'),
      plannedField('temperature','Nhiệt độ làm việc','Nhập °C'),
      plannedField('medium','Môi chất / yêu cầu kháng hóa chất','Nhập môi chất'),
      plannedField('standard','Tiêu chuẩn / bề mặt','Chọn yêu cầu',['DIN 7080','DIN 7081','DIN 8902','Theo bản vẽ']),commonBrand(),commonStock()
    ],
    insulation_jacket:[
      plannedField('equipment','Thiết bị cần bọc','Chọn thiết bị',['Van','Mặt bích','Đường ống','Bơm','Thiết bị trao đổi nhiệt','Turbine','Thiết bị theo bản vẽ']),
      plannedField('dimensions','Kích thước thiết bị','Nhập dài × rộng × cao / DN'),
      plannedField('temperature','Nhiệt độ bề mặt / môi trường','Nhập °C'),
      plannedField('insulation','Vật liệu cách nhiệt','Chọn vật liệu',['Ceramic fiber','Silica aerogel','Rock wool','Glass wool']),
      plannedField('thickness','Độ dày cách nhiệt','Nhập mm'),
      plannedField('environment','Môi trường lắp','Chọn môi trường',['Trong nhà','Ngoài trời','Chống hóa chất','Chống cháy']),
      plannedField('closure','Kiểu tháo lắp','Chọn kiểu',['Dây đai / buckle','Velcro','Dây rút inox','Theo yêu cầu']),commonBrand(),commonStock()
    ],
    bearing_isolator:[
      plannedField('equipment','Thiết bị lắp đặt','Chọn thiết bị',['Động cơ','Bơm','Hộp số','Quạt','Gối đỡ']),
      plannedField('shaft_od','Đường kính trục (Shaft OD)','Nhập mm'),plannedField('bore_id','Đường kính lỗ gối (Bore ID)','Nhập mm'),
      plannedField('bore_depth','Độ sâu gối','Nhập mm'),plannedField('speed','Tốc độ quay','Nhập vòng/phút'),
      plannedField('lubrication','Kiểu bôi trơn','Chọn kiểu',['Mỡ','Dầu ngập','Phun sương dầu']),
      plannedField('material','Vật liệu thân','Chọn vật liệu',['Đồng thau','Inox SS316','Nhôm','PTFE']),plannedField('temperature','Nhiệt độ làm việc','Nhập °C'),commonBrand(),commonStock()
    ],
    v_packing:[
      plannedField('configuration','Cấu hình bộ phớt','Chọn cấu hình',['Đế + V-ring + Nắp','Bộ 3 vòng','Bộ 5 vòng','Theo bản vẽ']),
      plannedField('dimensions','Kích thước ID × OD × H','Nhập mm'),plannedField('material','Vật liệu','Chọn vật liệu',['Pure PTFE','Glass-filled PTFE','Carbon-filled PTFE','Viton / FKM']),
      plannedField('pressure','Áp suất làm việc','Nhập bar'),plannedField('temperature','Nhiệt độ làm việc','Nhập °C'),plannedField('medium','Môi chất','Nhập môi chất'),commonBrand(),commonStock()
    ],
    sealant_flange_protection:[
      plannedField('type','Chủng loại','Chọn loại',['Keo ren','Keo tạo gioăng yếm khí','Đai inox bọc mặt bích','Đai nhựa có van xả']),
      plannedField('size','Cỡ bích / ren','Nhập DN, NPS hoặc cỡ ren'),plannedField('temperature','Nhiệt độ làm việc','Nhập °C'),
      plannedField('pressure','Áp suất làm việc','Nhập bar'),plannedField('environment','Kháng hóa chất / môi trường','Nhập hóa chất hoặc môi trường biển'),
      plannedField('curing','Thời gian đóng rắn','Nhập phút / giờ'),commonBrand(),commonStock()
    ],
    metallic_gasket:[
      plannedField('type','Chủng loại gioăng','Chọn loại',['RTJ R Oval','RTJ R Octagonal','RTJ RX','RTJ BX','Kammprofile','Metal Jacketed']),
      plannedField('standard','Tiêu chuẩn','Chọn tiêu chuẩn',['ASME B16.20','ASME B16.5','API 6A / 17D','EN 1092']),
      plannedField('size','Kích cỡ DN / NPS','Nhập kích cỡ'),plannedField('pressure_class','Cấp áp suất','Chọn cấp',['Class 150','Class 300','Class 600','Class 900','Class 1500','Class 2500','API 5000 psi','API 10000 psi']),
      plannedField('metal','Vật liệu kim loại','Chọn vật liệu',['Soft Iron','Low Carbon Steel','SS304','SS316','SS321','Duplex','Inconel','Monel']),
      plannedField('facing','Lớp phủ facing','Chọn lớp phủ',['Graphite','PTFE','Mica','Không phủ']),plannedField('temperature','Nhiệt độ làm việc','Nhập °C'),commonBrand(),commonStock()
    ],
    custom_gasket_service:[
      plannedField('method','Phương pháp gia công','Chọn phương pháp',['CNC dao rung','Dập khuôn','Cắt tia nước','Cắt laser']),
      plannedField('material_group','Nhóm vật liệu','Chọn vật liệu',['Gioăng tấm','Cao su','PTFE','Graphite','Kim loại','Vải kỹ thuật']),
      plannedField('standard','Tiêu chuẩn / bản vẽ','Chọn yêu cầu',['ANSI / ASME','DIN / EN','JIS','BS','Theo bản vẽ','Theo mẫu']),
      plannedField('shape','Dạng gioăng','Chọn dạng',['RF','FF','Oval','Khung','Phi tiêu chuẩn']),plannedField('thickness','Độ dày','Nhập mm'),
      plannedField('quantity','Số lượng đặt hàng','Nhập số lượng'),commonStock()
    ],
    cable_drag_chain:[
      plannedField('material','Vật liệu xích','Chọn vật liệu',['PA66 gia cường','Thép mạ kẽm','Inox SS304','Inox SS316','CKS tải nặng']),
      plannedField('inner_height','Chiều cao trong Hi','Nhập mm'),plannedField('inner_width','Chiều rộng trong Bi','Nhập mm'),
      plannedField('bend_radius','Bán kính uốn R','Nhập mm'),plannedField('travel','Hành trình di chuyển','Nhập m'),
      plannedField('construction','Kết cấu mở','Chọn kiểu',['Mở một bên','Mở hai bên','Kín chống bụi','Có vách ngăn']),commonBrand(),commonStock()
    ],
    bushing:[
      plannedField('type','Chủng loại bạc','Chọn loại',['Đồng chèn graphite','DU PTFE / thép','DX','Bimetal']),
      plannedField('geometry','Kết cấu hình học','Chọn kiểu',['Bạc thẳng','Bạc có vành','Đĩa chặn lực','Tấm trượt']),
      plannedField('dimensions','Kích thước ID × OD × L','Nhập mm'),plannedField('load','Tải trọng cực đại','Nhập MPa / kN'),
      plannedField('speed','Vận tốc trượt','Nhập m/s'),plannedField('temperature','Nhiệt độ','Nhập °C'),
      plannedField('environment','Môi trường','Chọn môi trường',['Khô','Ngập nước','Bụi mài mòn','Hóa chất']),commonBrand(),commonStock()
    ],
    industrial_valve:[
      plannedField('type','Chủng loại van','Chọn loại',['Van bi','Van bướm','Van cổng','Van cầu','Van một chiều','Van màng','Van an toàn']),
      plannedField('size','Cỡ DN / NPS','Nhập kích cỡ'),plannedField('connection_class','Kết nối & cấp áp suất','Chọn tiêu chuẩn',['JIS 10K','JIS 20K','ANSI 150','ANSI 300','ANSI 600','PN16','PN25','PN40','Ren','Hàn']),
      plannedField('body','Vật liệu thân','Chọn vật liệu',['Gang cầu','WCB','SS304','SS316','PVDF']),
      plannedField('seat','Vật liệu seat','Chọn vật liệu',['PTFE','EPDM','FKM / Viton','Kim loại']),plannedField('actuation','Vận hành','Chọn kiểu',['Tay gạt','Vô lăng','Khí nén','Điện']),commonBrand(),commonStock()
    ],
    chemical_pump:[
      plannedField('type','Chủng loại bơm','Chọn loại',['AODD','Mag-drive','Bơm định lượng','Ly tâm hóa chất']),
      plannedField('flow','Lưu lượng Q','Nhập m³/h'),plannedField('head','Cột áp H','Nhập m'),
      plannedField('wetted_material','Vật liệu tiếp xúc','Chọn vật liệu',['PP','PVDF','PTFE-lined','SS316','Hastelloy']),
      plannedField('chemical','Hóa chất & nồng độ','Nhập tên và %'),plannedField('temperature_viscosity','Nhiệt độ & độ nhớt','Nhập °C / cP'),plannedField('power','Nguồn cấp','Nhập điện / khí nén'),commonBrand(),commonStock()
    ],
    rubber_diaphragm:[
      plannedField('equipment','Ứng dụng thiết bị','Chọn thiết bị',['Bơm màng AODD','Van màng','Bộ chấp hành']),
      plannedField('diameter','Đường kính ngoài OD','Nhập mm'),plannedField('wet_face','Lớp tiếp xúc','Chọn vật liệu',['PTFE / Teflon','Cao su trần']),
      plannedField('elastomer','Cao su đàn hồi','Chọn vật liệu',['Santoprene','EPDM','Buna-N / NBR','Viton / FKM','Neoprene']),
      plannedField('reinforcement','Lớp bố gia cường','Chọn vật liệu',['Nylon','Polyester','Kevlar']),plannedField('compatible_model','Model / hãng tương thích','Nhập Wilden, ARO, Sandpiper...'),commonBrand(),commonStock()
    ],
    industrial_gauge:[
      plannedField('type','Loại thiết bị đo','Chọn loại',['Đồng hồ áp suất Bourdon','Đồng hồ màng ngăn','Đồng hồ chênh áp','Đồng hồ nhiệt độ','Thước đo độ dày']),
      plannedField('range','Dải đo','Nhập dải và đơn vị'),plannedField('dial','Đường kính mặt','Chọn cỡ',['63 mm','100 mm','150 mm']),
      plannedField('connection','Chân kết nối','Chọn kiểu',['Chân đứng','Chân sau','Màng ngăn']),plannedField('material','Vật liệu chân','Chọn vật liệu',['Đồng thau','Inox 316','PTFE']),
      plannedField('filling','Dầu giảm chấn','Chọn loại',['Glycerin','Silicone','Dry']),commonBrand(),commonStock()
    ],
    dust_suppression:[
      plannedField('area','Khu vực xử lý bụi','Chọn khu vực',['Băng tải','Phễu xả','Trạm nghiền sàng','Nhà máy xi măng','Cảng biển']),
      plannedField('dust','Đặc tính hạt bụi','Chọn loại',['PM2.5','PM10','Bụi than','Bụi xi măng','Bụi quặng']),
      plannedField('technology','Công nghệ phun','Chọn công nghệ',['Nước áp lực cao','Dry Fog hai pha','Súng sương tầm xa']),
      plannedField('pressure','Áp suất nước / khí','Nhập bar'),plannedField('droplet','Cỡ hạt sương','Chọn cỡ',['1–10 µm','10–50 µm','Trên 50 µm']),plannedField('water_flow','Lưu lượng nước','Nhập l/min'),commonBrand(),commonStock()
    ],
    fiber_tape:[
      plannedField('fiber','Vật liệu sợi','Chọn vật liệu',['Sợi thủy tinh','Sợi ceramic','Sợi silica','Cốt inox SS304']),
      plannedField('surface','Bề mặt / keo','Chọn kiểu',['Dệt trần','Keo chịu nhiệt','Phủ nhôm','Phủ silicone']),
      plannedField('width','Bản rộng','Chọn cỡ',['25 mm','38 mm','50 mm','75 mm','100 mm','150 mm']),plannedField('thickness','Độ dày','Chọn cỡ',['1,5 mm','2,0 mm','3,0 mm','5,0 mm']),
      plannedField('temperature','Nhiệt độ liên tục','Nhập °C'),plannedField('roll_length','Chiều dài cuộn','Chọn cỡ',['15 m','30 m','50 m']),commonBrand(),commonStock()
    ],
    insulation_rope:[
      plannedField('construction','Cấu trúc bện','Chọn kiểu',['Bện vuông đặc','Bện tròn','Xoắn nhiều tao','Bện xốp mềm']),
      plannedField('fiber','Vật liệu sợi','Chọn vật liệu',['Ceramic 1260°C','Thủy tinh 550°C','Bio-soluble','Silica 1000°C']),
      plannedField('reinforcement','Lõi gia cường','Chọn loại',['Sợi thủy tinh','SS304','SS310','Không lõi']),plannedField('section','Tiết diện','Nhập mm'),plannedField('temperature','Nhiệt độ cực đại','Nhập °C'),commonBrand(),commonStock()
    ],
    insulation_sleeve:[
      plannedField('type','Chủng loại ống','Chọn loại',['Firesleeve silicone','Ống thủy tinh dệt','Ống bọc nhôm','Ống khóa Velcro']),
      plannedField('inner_diameter','Đường kính trong ID','Nhập mm'),plannedField('coating','Lớp phủ ngoài','Chọn loại',['Silicone đỏ','Silicone đen','Màng nhôm']),
      plannedField('continuous_temperature','Nhiệt độ liên tục','Nhập °C'),plannedField('peak_temperature','Nhiệt độ đỉnh ngắn hạn','Nhập °C / thời gian'),plannedField('protected_item','Đối tượng bảo vệ','Nhập ống, cáp hoặc thiết bị'),commonBrand(),commonStock()
    ],
    oxygen_cutting_nozzle:[
      plannedField('brand_system','Hãng béc / hệ máy','Chọn hãng',['GEGA / Alpine','BEDA','CONTESSI','LECHLER','SWES','SALDO']),
      plannedField('fuel_gas','Khí đốt','Chọn khí',['Propane LPG','Natural Gas','Acetylene','Tetrene']),plannedField('billet_thickness','Chiều dày phôi','Nhập mm'),
      plannedField('cut_speed','Tốc độ cắt','Nhập mm/phút'),plannedField('oxygen_pressure','Áp suất oxy cắt','Nhập bar'),plannedField('nozzle_code','Mã cỡ béc','Nhập mã catalogue'),plannedField('mounting','Kiểu lắp / làm mát','Nhập yêu cầu'),commonBrand(),commonStock()
    ],
    descaling_nozzle:[
      plannedField('system','Hệ thống béc','Chọn hệ thống',['Tẩy gỉ 120–250 bar','Làm mát thứ cấp CCM','Làm mát con lăn','Khí–nước hai pha']),
      plannedField('pressure','Áp suất vận hành','Nhập bar'),plannedField('flow','Lưu lượng chuẩn','Nhập l/min'),
      plannedField('spray_angle','Góc phun / góc bù','Chọn góc',['22°','26°','30°','40°']),plannedField('orifice','Vật liệu lỗ phun','Chọn vật liệu',['Tungsten Carbide','Inox']),plannedField('connection','Đầu kết nối','Nhập kiểu kết nối'),commonBrand(),commonStock()
    ],
    oxygen_burning_equipment:[
      plannedField('type','Chủng loại thiết bị','Chọn loại',['Lance holder','Flashback arrestor','Khớp nối nhanh oxy','Trạm điều áp tự động']),
      plannedField('lance_size','Cỡ ống thổi lance','Nhập OD'),plannedField('pressure','Áp suất oxy','Nhập bar'),plannedField('flow','Lưu lượng oxy','Nhập Nm³/h'),
      plannedField('safety','Tính năng an toàn','Chọn tính năng',['Van một chiều','Màng dập lửa','Cần bóp ngắt']),plannedField('certification','Chứng nhận','Chọn chuẩn',['BAM','DIN EN ISO 5175']),commonBrand(),commonStock()
    ],
    steel_lifting_clamping:[
      plannedField('type','Chủng loại kẹp nâng','Chọn loại',['Billet tong','Slab tong','C-Hook']),plannedField('swl','Tải trọng an toàn SWL','Nhập tấn'),
      plannedField('temperature','Nhiệt độ phôi','Chọn dải',['Nguội','200–500°C','500–900°C']),plannedField('workpiece_range','Dải kích thước phôi','Nhập min–max mm'),
      plannedField('mechanism','Cơ cấu ngàm','Chọn kiểu',['Chốt tự động','Thủy lực']),plannedField('hook_interface','Giao diện móc cẩu','Chọn chuẩn',['DIN 15401','DIN 15402']),commonBrand(),commonStock()
    ],
    steel_hydraulics_metallurgy:[
      plannedField('subsystem','Phân hệ thiết bị','Chọn phân hệ',['Khớp nối xoay','Xi lanh thủy lực','Cảm biến dòng thép','Đo mức xỉ','Bôi trơn']),
      plannedField('fluid','Môi chất','Chọn môi chất',['Dầu khoáng','HFC','HFD-U','Nước làm mát','Mỡ NLGI 1/2']),plannedField('pressure','Áp suất làm việc','Nhập bar'),
      plannedField('temperature','Nhiệt độ môi trường','Nhập °C'),plannedField('seal','Cấp phớt làm kín','Chọn vật liệu',['FKM / Viton','PTFE carbon','SiC / SiC']),commonBrand(),commonStock()
    ],
    steel_equipment:[
      plannedField('equipment_group','Nhóm thiết bị','Chọn nhóm',['Thiết bị lò','Thiết bị đúc liên tục','Thiết bị cán','Thiết bị làm mát','Thiết bị cắt','Thiết bị xử lý bề mặt','Phụ tùng thay thế']),
      plannedField('process','Công đoạn / dây chuyền','Nhập vị trí sử dụng'),
      plannedField('capacity','Công suất / năng suất','Nhập tấn/giờ hoặc thông số thiết kế'),
      plannedField('dimensions','Kích thước / giao diện lắp','Nhập dài × rộng × cao hoặc bản vẽ'),
      plannedField('material','Vật liệu / cấp chịu mài mòn','Nhập yêu cầu vật liệu'),
      plannedField('operating','Điều kiện vận hành','Nhập nhiệt độ, tải, môi trường'),
      plannedField('utilities','Nguồn động lực / tín hiệu','Nhập điện, thủy lực, khí nén, điều khiển'),commonBrand(),commonStock()
    ]
  };
  for(const line of PRODUCT_LINES){
    if(line.status==='active')continue;
    line.criteria=PLANNED_FILTER_SCHEMA[line.id]||[commonBrand(),commonStock()];
    line.inputs=line.criteria.map(field=>field.label);
    line.criteriaSubtitle=`Nhập yêu cầu lựa chọn ${line.short.toLowerCase()}`;
  }
  let currentLine = PRODUCT_LINES[0].id;
  const lineById = id => PRODUCT_LINES.find(x => x.id === id) || PRODUCT_LINES[0];

  const dataset=window.KLINGER_DATA, rules=window.KlingerRules, workflow=window.STAMPWorkflow;
  const garlock=window.GARLOCK_DATA,extra=window.ADDITIONAL_MATERIALS,chesterton=window.CHESTERTON_DATA,catalog=window.MaterialCatalog.create(dataset,garlock,rules,extra,window.AdditionalRules,chesterton);
  const $=id=>document.getElementById(id);
  let nozzleFinder = null;
  let ktrSpiderFinder = null;
  let cinchSealFinder = null;
  let gearMotorFinder = null;
  let shaftCouplingFinder = null;
  let lockingAssemblyFinder = null;
  let bearingIsolatorFinder = null;
  let sealFinder = null;
  let oxygenFinder = null;
  let cableFinder = null;
  let hydraulicsFinder = null;
  let cardanFinder = null;
  let steelEquipmentFinder = null;
  let diaphragmFinder = null;
  let rotaryJointFinder = null;
  // Khung finder dùng chung (app/spec-line-finder.js): mỗi dòng một instance, cấu hình nằm trong dữ liệu
  const SPEC_LINES = { industrial_valve: { global: 'INDUSTRIAL_VALVE_DATA', box: 'valve' }, chemical_pump: { global: 'CHEMICAL_PUMP_DATA', box: 'pump' } };
  const specFinders = {};
  let insulationFinder = null; // một finder dùng chung cho 6 dòng vật liệu cách nhiệt
  const INSULATION_LINES = ['heat_resistant_fabric', 'fiber_tape', 'insulation_rope', 'insulation_sleeve', 'sight_glass', 'insulation_jacket'];
  let glandPackingFinder = null;
  let spiralWoundFinder = null;
  const decoder=document.createElement('textarea');
  const decode=value=>{decoder.innerHTML=String(value??'');return decoder.value;};
  const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const label=value=>escape(decode(value));
  const normalize=value=>decode(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
  const storageKey='material-finder-criteria-v3';
  const plannedCriteriaState={};
  function plannedValues(line){
    return plannedCriteriaState[line.id]||(plannedCriteriaState[line.id]={});
  }
  function selectedPlannedCriteria(line){
    const values=plannedValues(line);
    return (line.criteria||[]).map(field=>({field,value:String(values[field.key]||'').trim()})).filter(item=>item.value);
  }
  function renderPlannedPlaceholder(line){
    const ph=$('linePlaceholder');if(!ph)return;
    const selected=selectedPlannedCriteria(line);
    const summary=selected.length
      ? `<div class="planned-selected-summary"><strong>Đã ghi nhận ${selected.length} / ${(line.criteria||[]).length} tiêu chí</strong><div class="planned-selected-chips">${selected.map(({field,value})=>`<span class="planned-selected-chip"><b>${escape(field.label)}:</b> ${escape(value)}</span>`).join('')}</div></div>`
      : `<div class="planned-selected-summary"><strong>Chưa chọn tiêu chí</strong><span>Nhập yêu cầu ở bảng “Tiêu chí xác định” bên trái để chuẩn bị đối chiếu catalogue.</span></div>`;
    ph.innerHTML=`<div class="line-placeholder-card"><span class="line-placeholder-status">Chờ dữ liệu catalogue</span><h3>${escape(line.label)}</h3><p class="line-placeholder-lead">Bộ tiêu chí lựa chọn đã sẵn sàng. Hệ thống đang ghi nhận yêu cầu nhưng chưa trả sản phẩm tương đương cho đến khi dữ liệu catalogue của dòng này được nạp.</p>${summary}<div class="line-placeholder-actions"><a class="primary-button" href="https://www.kiduco.com.vn/${escape(line.sourcePath)}" target="_blank" rel="noopener noreferrer">Xem danh mục KIDUCO ↗</a><button type="button" class="secondary-button" data-line-id="gasket_sheet">Tra cứu gioăng tấm</button></div></div>`;
  }
  function renderPlannedFilters(line){
    const host=$('plannedFilters');if(!host)return;
    const values=plannedValues(line),criteria=line.criteria||[];
    host._criteriaDropdownCleanup?.();
    const definitions=new Map(criteria.map(field=>[field.key,{options:field.options||[]}]));
    host.innerHTML=`<form class="planned-filter-form" autocomplete="off">${criteria.map(field=>window.CriteriaDropdown.field({id:`planned-${line.id}-${field.key}`,key:field.key,label:field.label,placeholder:field.placeholder||'Chọn hoặc nhập yêu cầu',value:values[field.key]||''})).join('')}</form>`;
    host._criteriaDropdownCleanup=window.CriteriaDropdown.bind(host,definitions,(key,value)=>{values[key]=value;renderPlannedPlaceholder(line);$('liveStatus').textContent=`${line.short}: đã ghi nhận ${selectedPlannedCriteria(line).length} tiêu chí.`;});
  }
  const CHEM_DB = {"Acetaldehyde":["Axetandehit","CH₃CHO"],"Acetamide":["Axetamit","CH₃CONH₂"],"Acetic acid 10%":["Axit axetic 10%","CH₃COOH"],"Acetic acid 20%":["Axit axetic 20%","CH₃COOH"],"Acetic acid 30%":["Axit axetic 30%","CH₃COOH"],"Acetic acid ethylester":["Axit axetic","CH₃COOH"],"Acetone":["Axeton","CH₃COCH₃ / C₃H₆O"],"Acetylene":["Khí axetilen","C₂H₂"],"Adipic acid":["Axit adipic","C₆H₁₀O₄"],"Air":["Không khí","N₂ + O₂"],"Alum":["Phèn chua","KAl(SO₄)₂·12H₂O"],"Aluminium acetate":["Nhôm axetat","Al-CH₃COO"],"Aluminium chlorate":["Nhôm clorat","Al-ClO₃"],"Aluminium chloride":["Nhôm clorua","AlCl₃"],"Aluminium sulphate":["Nhôm sunfat / Phèn nhôm","Al₂(SO₄)₃"],"Ammonia":["Khí amoniac","NH₃"],"Ammonium carbonate":["Amoni cacbonat","NH₄-CO₃"],"Ammonium chloride":["Amoni clorua","NH₄-Cl"],"Ammonium diphosphate":["Amoni photphat","NH₄-PO₄"],"Ammonium hydroxide":["Amoni hydroxide","NH₄OH"],"Amyl acetate":["Amyl axetat","CH₃COOC₅H₁₁"],"Anthrazene":["Antraxen","C₁₄H₁₀"],"Arcton 12":["Môi chất lạnh R12 (Arcton 12)","CCl₂F₂"],"Arcton 22":["Môi chất lạnh R22 (Arcton 22)","CHClF₂"],"Asphalt":["Nhựa đường / Bitum","Bitum dầu mỏ"],"Aviation fuel":["Nhiên liệu hàng không (Jet A-1)","Hỗn hợp Kerosen phản lực"],"Barium chloride":["Bari clorua","BaCl₂"],"Benzene":["Benzen","C₆H₆"],"Benzoic acid":["Axit benzoic","C₇H₆O₂"],"Biodiesel with RME":["Nhiên liệu sinh học Biodiesel","RME"],"Blast furnace gas":["Khí lò cao","CO + N₂ + CO₂"],"Bleaching solution":["Dung dịch tẩy trắng","Dung dịch tẩy"],"Boiler feed water":["Dầu Ber feed water","Dầu công nghiệp"],"Borax":["Hàn the / Borax","Na₂B₄O₇·10H₂O"],"Boric acid":["Axit boric","H₃BO₃"],"Brine":["Nước muối bão hòa","NaCl + H₂O"],"Butane":["Khí butan","C₄H₁₀"],"Butanol":["Butanol","C₄H₉OH"],"Butanone":["Butanon / MEK","C₄H₈O"],"Butyl acetate":["Butyl axetat / Dầu chuối","CH₃COOC₄H₉"],"Butyl alcohol":["Rượu butylic","C₄H₉OH"],"Butyl glykol":["Butyl glycol (BG)","C₆H₁₄O₂"],"Butyric acid":["Axit butyric","C₄H₈O₂"],"Calcium chloride":["Canxi clorua","CaCl₂"],"Calcium hydroxide":["Vôi tôi / Canxi hydroxide","Ca(OH)₂"],"Calcium hypochlorite":["Clorua vôi / Canxi hypoclorit","Ca(ClO)₂"],"Calcium sulphate":["Thạch cao / Canxi sunfat","CaSO₄"],"Carbon dioxide":["Khí cacbonic / Cacbon dioxit","CO₂"],"Carbon disulphide":["Cacbon disunfua","CS₂"],"Carbon tetrachloride":["Cacbon tetraclorua","CCl₄"],"Castor oil":["Dầu thầu dầu","Dầu thầu dầu ricin"],"Chlorine water":["Chlorine water","Hợp chất hữu cơ/vô cơ"],"Chlorine, dry":["Khí clo khô","Cl₂"],"Chlorine, moist":["Khí clo ẩm","Cl₂ + H₂O"],"Chloroform":["Clorofom","CHCl₃"],"Chloromethane":["Clorometan","CH₃Cl"],"Chromic acid":["Axit cromic","H₂CrO₄"],"Citric acid":["Axit xitric / Axit chanh","C₆H₈O₇"],"Coke gas":["Khí Coke","Khí công nghiệp"],"Condensation water":["Condensation water","Hợp chất hữu cơ/vô cơ"],"Copper acetate":["Đồng axetat","Cu-CH₃COO"],"Copper sulphate":["Phèn xanh / Đồng sunfat","CuSO₄"],"Cresol":["Cresol","CH₃C₆H₄OH"],"Crude oil":["Dầu thô","Dầu mỏ thô tự nhiên"],"Cyclohexanol":["Xiclohexanol","C₆H₁₁OH"],"Decahydronaphthalene":["Decalin","C₁₀H₁₈"],"Dibutyl fumarate":["Dibutyl fumarat","C₁₂H₂₀O₄"],"Dibutyl phthalate":["Chất hóa dẻo DBP","C₁₆H₂₂O₄"],"Diesel":["Dầu diesel / Dầu DO","Hỗn hợp C₁₀–C₂₂"],"Diesel oil":["Dầu diesel / Dầu DO","Hỗn hợp C₁₀–C₂₂"],"Diethanolamine":["Dietanolamin (DEA)","C₄H₁₁NO₂"],"Dinitrogen oxide":["Khí gây cười / Đinitơ oxit","N₂O"],"Diphyl":["Chất truyền nhiệt Diphyl","C₁₂H₁₀ + C₁₂H₁₀O"],"Dye bath":["Bể nhuộm dệt may","Dung dịch nhuộm"],"Ester fatty acids":["Axit Ester fatty s","H⁺ (Axit)"],"Ethane":["Khí etan","C₂H₆"],"Ethanol":["Cồn thực phẩm / Rượu etylic","C₂H₅OH"],"Ethyl acetate":["Etyl axetat","CH₃COOC₂H₅"],"Ethyl alcohol":["Rượu etylic / Etanol","C₂H₅OH"],"Ethyl chloride":["Etyl clorua","C₂H₅Cl"],"Ethyl ether":["Ete etylic","(C₂H₅)₂O"],"Ethylbenzene":["Etylbenzen","C₈H₁₀"],"Ethylene":["Khí etilen","C₂H₄"],"Ethylene glycol":["Glycol chống đông / MEG","C₂H₆O₂ / (CH₂OH)₂"],"Formaldehyde":["Focmon / Formaldehit","HCHO"],"Formamide":["Fomamit","HCONH₂"],"Formic acid":["Axit fomic","HCOOH"],"Freon 12":["Môi chất lạnh R12","CCl₂F₂"],"Freon 22":["Môi chất lạnh R22","CHClF₂"],"Generator gas":["Khí Generator","Khí công nghiệp"],"Glacial acetic acid":["Axit axetic","CH₃COOH"],"Glycerin":["Glycerin","C₃H₈O₃"],"Glycol ether acetate":["Glycol ete axetat","Este ete glycol"],"Heating oil":["Dầu Heating","Dầu công nghiệp"],"Heavy water":["Heavy water","Hợp chất hữu cơ/vô cơ"],"Helium":["Khí heli","He"],"Heptane":["Heptan","C₇H₁₆"],"Hydraulic oil":["Dầu thủy lực","Dầu thủy lực ISO VG"],"Hydraulic oil 2":["Dầu Hydraulic  2","Dầu công nghiệp"],"Hydraulic oil 3":["Dầu Hydraulic  3","Dầu công nghiệp"],"Hydrazine hydrate":["Hydrazin hydrat","N₂H₄·H₂O"],"Hydrochloric acid 20%":["Axit clohydric 20%","HCl"],"Hydrofluorosilicic acid":["Axit flohydric","HF"],"Hydrogen":["Khí hydro","H₂"],"Hydrogen chloride":["Khí hydro clorua","HCl"],"Hydrogen peroxide 10%":["Nước oxy già / H₂O₂ 10%","H₂O₂"],"Hydrogen peroxide 20%":["Nước oxy già / H₂O₂ 20%","H₂O₂"],"Hydrogen peroxide 25%":["Nước oxy già / H₂O₂ 25%","H₂O₂"],"Hydrogen peroxide 5%":["Nước oxy già / H₂O₂ 5%","H₂O₂"],"Hydrogen peroxide 6 %":["Nước oxy già / H₂O₂","H₂O₂"],"Isooctane":["Isooctan","C₈H₁₈"],"Isopropyl alcohol":["Cồn y tế IPA","(CH₃)₂CHOH"],"Kerosene":["Dầu hỏa","Hỗn hợp C₁₀–C₁₆"],"Lactic acid":["Axit lactic","C₃H₆O₃"],"Lead acetate":["Chì axetat","Pb(CH₃COO)₂"],"Lead arsenate":["Chì arsenat","Pb₃(AsO₄)₂"],"Linseed oil":["Dầu hạt lanh","Dầu hạt lanh"],"Magnesium sulphate":["Muối Epsom / Magie sunfat","MgSO₄"],"Malic acid":["Axit Malic","H⁺ (Axit)"],"MEK Butanone":["Dung môi MEK / Butanon","CH₃COC₂H₅ / C₄H₈O"],"Methane":["Khí metan","CH₄"],"Methoxypropanol":["Metoxypropanol (PM)","C₄H₁₀O₂"],"Methyl alcohol":["Metanol","CH₃OH"],"Methyl chloride":["Metyl clorua","CH₃Cl"],"Mineral oil no.1":["Dầu Mineral  no.1","Dầu công nghiệp"],"Mineral oil no.2":["Dầu Mineral  no.2","Dầu công nghiệp"],"Monochloroethane":["Monocloroetan","C₂H₅Cl"],"Naphtha":["Naphtha / Phân đoạn nhẹ","C₅–C₁₂"],"Natural gas":["Khí thiên nhiên / Khí tự nhiên","CH₄ (>90%)"],"Nitrogen":["Khí nitơ","N₂"],"Octane":["Octan","C₈H₁₈"],"Oil":["Dầu khoáng công nghiệp","Dầu nhờn / Khoáng"],"Oleic acid":["Axit oleic","C₁₈H₃₄O₂"],"Oxalic acid":["Axit oxalic","C₂H₂O₄"],"Oxygen":["Khí oxy","O₂"],"Palmitic acid":["Axit palmitic","C₁₆H₃₂O₂"],"Pentane":["Pentan","C₅H₁₂"],"Perchloroethylene":["Dung môi giặt khô PCE","C₂Cl₄"],"Petroleum":["Dầu mỏ","Dầu khoáng mỏ"],"Petroleum benzine":["Xăng dung môi Benzin","C₅–C₈"],"Petroleum ether":["Ete dầu mỏ / Dung môi nhẹ","C₅–C₆"],"Phosphoric acid":["Axit photphoric","H₃PO₄"],"Phthalic acid":["Axit phtalic","C₈H₆O₄"],"Polychlorinated biphenyls":["Dầu biến thế PCB","PCB"],"Potassium acetate":["Kali axetat","K-CH₃COO"],"Potassium carbonate":["Kali cacbonat","K₂CO₃"],"Potassium chlorate":["Kali clorat","K-ClO₃"],"Potassium chloride":["Kali clorua","KCl"],"Potassium cyanide":["Kali xianua","KCN"],"Potassium dichromate":["Kali dicromat","K₂Cr₂O₇"],"Potassium hydroxide 10%":["Kali hydroxide 10%","K-OH"],"Potassium hydroxide 20 %":["Kali hydroxide","K-OH"],"Potassium hydroxide 30%":["Kali hydroxide 30%","K-OH"],"Potassium hydroxide 5 %":["Kali hydroxide","K-OH"],"Potassium hypochlorite":["Kali hypoclorit","K-ClO"],"Potassium iodide":["Kali iodua","KI"],"Potassium nitrate":["Diêm tiêu / Kali nitrat","KNO₃"],"Potassium permanganate":["Thuốc tím / Kali pemanganat","KMnO₄"],"Potassium sulphate":["Kali sunfat","K₂SO₄"],"Propane":["Khí propan","C₃H₈"],"R134a":["Môi chất lạnh R134a","CH₂FCF₃"],"R22":["Môi chất lạnh R22","CHClF₂"],"Rapeseed methyl esther":["Metyl este hạt cải (RME)","RME Biodiesel"],"Rapeseed oil":["Dầu Rapeseed","Dầu công nghiệp"],"Salicylic acid":["Axit salicylic","C₇H₆O₃"],"Seawater":["Nước biển","Nước khoáng biển"],"Silicone oil":["Dầu silicon","[R₂SiO]n"],"Soap":["Xà phòng","Muối natri axit béo"],"Soda":["Soda / Natri cacbonat","Na₂CO₃"],"Sodium aluminate":["Natri aluminat","NaAlO₂"],"Sodium bicarbonate":["Muối nở / Natri bicacbonat","NaHCO₃"],"Sodium bisulphite":["Natri bisunfit","NaHSO₃"],"Sodium chloride":["Muối ăn / Natri clorua","NaCl"],"Sodium cyanide":["Natri xianua","NaCN"],"Sodium hydroxide 10%":["Natri hydroxide 10%","Na-OH"],"Sodium hydroxide 20%":["Natri hydroxide 20%","Na-OH"],"Sodium hydroxide 30%":["Natri hydroxide 30%","Na-OH"],"Sodium hydroxide 5%":["Natri hydroxide 5%","Na-OH"],"Sodium silicate":["Thủy tinh lỏng / Natri silicat","Na₂SiO₃"],"Sodium sulphate":["Natri sunfat","Na₂SO₄"],"Sodium sulphide":["Natri sunfua","Na₂S"],"Spinning baths 10%":["Bể kéo sợi dệt 10%","H₂SO₄ + Muối"],"Spirit":["Cồn tinh chế / Cồn thực phẩm","C₂H₅OH"],"Starch":["Tinh bột","(C₆H₁₀O₅)n"],"Steam":["Hơi nước bão hòa / Quá nhiệt","H₂O"],"Stearic acid":["Axit stearic","C₁₈H₃₆O₂"],"Sugar":["Đường ăn / Sacaroza","C₁₂H₂₂O₁₁"],"Sulphur dioxide 10%":["Sulphur dioxide 10%","Hợp chất hữu cơ/vô cơ"],"Sulphur dioxide 100%":["Sulphur dioxide 100%","Hợp chất hữu cơ/vô cơ"],"Sulphurous acid":["Axit sunfurơ","H₂SO₃"],"Table salt":["Table salt","Hợp chất hữu cơ/vô cơ"],"Tannic acid":["Axit Tannic","H⁺ (Axit)"],"Tannin":["Tannin","Hợp chất hữu cơ/vô cơ"],"Tar":["Hắc ín / Nhựa than","Hắc ín than đá"],"Tartaric acid":["Axit tartaric","C₄H₆O₆"],"Tetrachloroethane":["Tetrachloroethane","Hợp chất hữu cơ/vô cơ"],"Tetrahydronaphthalene":["Tetralin","C₁₀H₁₂"],"Titanium tetrachloride":["Titanium tetrachloride","Hợp chất hữu cơ/vô cơ"],"Toluene":["Toluen","C₇H₈"],"Town gas":["Khí Town","Khí công nghiệp"],"Transformer oil":["Dầu biến áp / biến thế","Dầu cách điện"],"Trichloroethylene":["Dung môi TCE / Tricloroetilen","C₂HCl₃"],"Turpentine":["Turpentine","Hợp chất hữu cơ/vô cơ"],"Urea":["Phân đạm / Ure","(NH₂)₂CO"],"Vinyl acetate":["Vinyl axetat","CH₃COOCH=CH₂"],"Water":["Nước","H₂O"],"Water Flask":["Water Flask","Hợp chất hữu cơ/vô cơ"],"Water of lime":["Water of lime","Hợp chất hữu cơ/vô cơ"],"Water vapour":["Hơi nước","H₂O"],"White spirit":["White spirit","Hợp chất hữu cơ/vô cơ"],"Xylene":["Xylen","C₈H₁₀"],"Hydrogen peroxide 30%":["Nước oxy già / H₂O₂ 30%","H₂O₂"],"Sugar sauce":["Sugar sauce","Hợp chất hữu cơ/vô cơ"],"Hydrochloric acid 30%":["Axit clohydric 30%","HCl"],"Hydrochloric acid 37%":["Axit clohydric 37%","HCl"],"Hydrofluoric acid 10%":["Axit flohydric 10%","HF"],"Methylene chloride":["Dichlorometan","CH₂Cl₂"],"Nitric acid 20%":["Axit nitric 20%","HNO₃"],"Potassium hydroxide 100%":["Kali hydroxide 100%","K-OH"],"Potassium hydroxide 50%":["Kali hydroxide 50%","K-OH"],"Potassium hydroxide 60%":["Kali hydroxide 60%","K-OH"],"Pydraul":["Pydraul","Hợp chất hữu cơ/vô cơ"],"Sodium hydroxide 100%":["Natri hydroxide 100%","Na-OH"],"Sodium hydroxide 50%":["Natri hydroxide 50%","Na-OH"],"Sodium hydroxide 60%":["Natri hydroxide 60%","Na-OH"],"Sulphuric acid 20%":["Axit sulfuric 20%","H₂SO₄"],"Sulphuric acid 50%":["Axit sulfuric 50%","H₂SO₄"],"Sulphuric acid 70%":["Axit sulfuric 70%","H₂SO₄"],"Sulphuric acid 90%":["Axit sulfuric 90%","H₂SO₄"],"Sulphuric acid 96%":["Axit sulfuric 96%","H₂SO₄"],"Allylchloride":["Allylchloride","Hợp chất hữu cơ/vô cơ"],"Aluminium formiate":["Aluminium formiate","Hợp chất hữu cơ/vô cơ"],"Aminopentane":["Aminopentane","Hợp chất hữu cơ/vô cơ"],"Aminoxylol":["Aminoxylol","Hợp chất hữu cơ/vô cơ"],"Ammonium fluoride":["Amoni florua","NH₄-F"],"Amyl chloride":["Amyl chloride","Hợp chất hữu cơ/vô cơ"],"Antimony pentachloride":["Antimony pentachloride","Hợp chất hữu cơ/vô cơ"],"Brake fluid":["Dầu phanh / Dầu thắng","Glycol ether / DOT 3, 4"],"Butyl acetyl ricinoleate":["Butyl acetyl ricinoleate","Hợp chất hữu cơ/vô cơ"],"Chloroacetaldehyde":["Chloroacetaldehyde","Hợp chất hữu cơ/vô cơ"],"Chloroethanal":["Chloroethanal","Hợp chất hữu cơ/vô cơ"],"Chloropentane":["Chloropentane","Hợp chất hữu cơ/vô cơ"],"Chloropropene":["Chloropropene","Hợp chất hữu cơ/vô cơ"],"Coal tar":["Coal tar","Hợp chất hữu cơ/vô cơ"],"Copper carbonate":["Đồng cacbonat","Cu-CO₃"],"Cresylic acid":["Axit Cresylic","H⁺ (Axit)"],"Crotonaldehyde":["Crotonaldehyde","Hợp chất hữu cơ/vô cơ"],"Cyclopentane":["Cyclopentane","Hợp chất hữu cơ/vô cơ"],"Diamylamine":["Diamylamine","Hợp chất hữu cơ/vô cơ"],"Diatol":["Diatol","Hợp chất hữu cơ/vô cơ"],"Dichloroacetic acid":["Axit axetic","CH₃COOH"],"Dichlorobutene":["Dichlorobutene","Hợp chất hữu cơ/vô cơ"],"Diethyl carbonate":["Diethyl carbonate","Hợp chất hữu cơ/vô cơ"],"Diethyl phthalate":["Chất hóa dẻo Phthalate (Diethyl phthalate)","Este Phthalate"],"Diethylene dioxide":["Diethylene dioxide","Hợp chất hữu cơ/vô cơ"],"Diisopropylbenzene":["Diisopropylbenzene","Hợp chất hữu cơ/vô cơ"],"Diisopropylidene aceton":["Diisopropylidene aceton","Hợp chất hữu cơ/vô cơ"],"Dimethylaniline":["Dimethylaniline","Hợp chất hữu cơ/vô cơ"],"Dioctylamine":["Dioctylamine","Hợp chất hữu cơ/vô cơ"],"Dioxane":["Dioxan","C₄H₈O₂"],"Dipentylamine":["Dipentylamine","Hợp chất hữu cơ/vô cơ"],"Dodecylbenzene":["Dodecylbenzene","Hợp chất hữu cơ/vô cơ"],"Fluorobenzene":["Fluorobenzene","Hợp chất hữu cơ/vô cơ"],"Glycol monobutyl ether":["Dung môi Ete (Glycol monobutyl ether)","R-O-R (Ete)"],"Hexethylenetriamine":["Hexethylenetriamine","Hợp chất hữu cơ/vô cơ"],"Isopentyl acetate":["Este Axetat (Isopentyl acetate)","CH₃COO-R (Este)"],"Isopropylacetone":["Isopropylacetone","Hợp chất hữu cơ/vô cơ"],"Isopropylamine":["Isopropylamine","Hợp chất hữu cơ/vô cơ"],"Lindol Hydraulic fluid":["Lindol Hydraulic fluid","Hợp chất hữu cơ/vô cơ"],"Methyl iodide":["Methyl iodide","Hợp chất hữu cơ/vô cơ"],"Methyl pentyl ketone":["Methyl pentyl ketone","Hợp chất hữu cơ/vô cơ"],"Monomethylhydrazine":["Monomethylhydrazine","Hợp chất hữu cơ/vô cơ"],"Pentanamine":["Pentanamine","Hợp chất hữu cơ/vô cơ"],"Pentyl acetate":["Este Axetat (Pentyl acetate)","CH₃COO-R (Este)"],"Phorone":["Phorone","Hợp chất hữu cơ/vô cơ"],"Xylidine":["Xylidine","Hợp chất hữu cơ/vô cơ"],"Acetic acid 100%":["Axit axetic 100%","CH₃COOH"],"Aminoethanole":["Aminoethanole","Hợp chất hữu cơ/vô cơ"],"Ammonium persulphate":["Amoni sunfat","NH₄-SO₄"],"Aniline":["Anilin","C₆H₅NH₂"],"Anon, Cyclohexanone":["Anon, Cyclohexanone","Hợp chất hữu cơ/vô cơ"],"Benzyl alcohol":["Rượu benzylic","C₆H₅CH₂OH"],"Butylamine":["Butylamine","Hợp chất hữu cơ/vô cơ"],"Carbolic acid":["Axit Carbolic","H⁺ (Axit)"],"Creosote":["Dầu creosote bảo quản gỗ","Hỗn hợp hắc ín"],"Cyanogen":["Cyanogen","Hợp chất hữu cơ/vô cơ"],"Dibenzyl ether":["Dung môi Ete (Dibenzyl ether)","R-O-R (Ete)"],"Dimethylformamide":["Dung môi DMF","C₃H₇NO"],"Ethylene chloride":["Ethylene chloride","Hợp chất hữu cơ/vô cơ"],"Ethylenediamine":["Ethylenediamine","Hợp chất hữu cơ/vô cơ"],"Hydrochloric acid 100%":["Axit clohydric 100%","HCl"],"Hydrogen peroxide 100%":["Nước oxy già / H₂O₂ 100%","H₂O₂"],"Hydrogen peroxide 85%":["Nước oxy già / H₂O₂ 85%","H₂O₂"],"Nitric acid 100%":["Axit nitric 100%","HNO₃"],"Nitric acid 40%":["Axit nitric 40%","HNO₃"],"Nitric acid 65%":["Axit nitric 65%","HNO₃"],"Nitrobenzene":["Nitrobenzen","C₆H₅NO₂"],"Oleum":["Oleum / Axit sulfuric bốc khói","H₂SO₄·SO₃"],"Ozone 100%":["Ozone 100%","Hợp chất hữu cơ/vô cơ"],"Ozone 50%":["Ozone 50%","Hợp chất hữu cơ/vô cơ"],"Phenol":["Phenol / Axit cacbolic","C₆H₅OH"],"Phosphorus trichloride":["Phosphorus trichloride","Hợp chất hữu cơ/vô cơ"],"Phthalates plasticizers":["Chất hóa dẻo Phthalate (Phthalates plasticizers)","Este Phthalate"],"Pyridine":["Pyridin","C₅H₅N"],"R21":["R21","Hợp chất hữu cơ/vô cơ"],"R23":["R23","Hợp chất hữu cơ/vô cơ"],"R507":["Môi chất lạnh R507","Hỗn hợp HFC"],"Skydrol 500":["Skydrol 500","Hợp chất hữu cơ/vô cơ"],"Sodium hypochlorite 100%":["Natri hypoclorit 100%","Na-ClO"],"Sodium hypochlorite 12%":["Natri hypoclorit 12%","Na-ClO"],"Spinning baths 100%":["Spinning baths 100%","Hợp chất hữu cơ/vô cơ"],"Sulphuric acid 100%":["Axit sulfuric 100%","H₂SO₄"],"Tetrahydrofuran":["Dung môi THF","C₄H₈O"],"Triethanolamine 100%":["Triethanolamine 100%","Hợp chất hữu cơ/vô cơ"],"Triethanolamine 80%":["Triethanolamine 80%","Hợp chất hữu cơ/vô cơ"],"Hydrofluoric Acid 100%":["Axit flohydric 100%","HF"],"Abietic Acid":["Axit Abietic","H⁺ (Axit)"],"Acetic Acid (Crude, Glacial, Pure)":["Axit axetic","CH₃COOH"],"Acetic Anhydride":["Acetic Anhydride","Hợp chất hữu cơ/vô cơ"],"Acetonitrile":["Acetonitrile","Hợp chất hữu cơ/vô cơ"],"Acetophenone":["Acetophenone","Hợp chất hữu cơ/vô cơ"],"2-Acetylaminofluorene":["2-Acetylaminofluorene","Hợp chất hữu cơ/vô cơ"],"Acrolein":["Acrolein","Hợp chất hữu cơ/vô cơ"],"Acrylamide":["Acrylamide","Hợp chất hữu cơ/vô cơ"],"Acrylic Acid":["Axit acrylic","C₃H₄O₂"],"Acrylic Anhydride":["Acrylic Anhydride","Hợp chất hữu cơ/vô cơ"],"Acrylonitrile":["Acrylonitril","C₃H₃N"],"Air, 150°F and below":["Air, 150°F and below","Hợp chất hữu cơ/vô cơ"],"Air, 150°F to 300°F":["Air, 150°F to 300°F","Hợp chất hữu cơ/vô cơ"],"Allyl Acetate":["Este Axetat (Allyl Acetate)","CH₃COO-R (Este)"],"Allyl Methacrylate":["Allyl Methacrylate","Hợp chất hữu cơ/vô cơ"],"Aluminum Chloride":["Nhôm clorua","Al-Cl"],"Aluminum Fluoride":["Nhôm florua","Al-F"],"Aluminum Hydroxide (Solid)":["Nhôm hydroxide","Al-OH"],"Aluminum Nitrate":["Nhôm nitrat","Al-NO₃"],"Aluminum Sulfate":["Nhôm sunfat","Al-SO₄"],"Alums":["Alums","Hợp chất hữu cơ/vô cơ"],"4-Aminodiphenyl":["4-Aminodiphenyl","Hợp chất hữu cơ/vô cơ"],"Ammonia, Gas, 150°F and below":["Khí Ammonia, , 150°F and below","Khí công nghiệp"],"Ammonia Gas, Above 150°F":["Khí Ammonia , Above 150°F","Khí công nghiệp"],"Ammonia Liquid, Anhydrous":["Ammonia Liquid, Anhydrous","Hợp chất hữu cơ/vô cơ"],"Ammonium Nitrate":["Amoni nitrat","NH₄-NO₃"],"Ammonium Phosphate, Monobasic":["Amoni photphat","NH₄-PO₄"],"Ammonium Phosphate, Dibasic":["Amoni photphat","NH₄-PO₄"],"Ammonium Phosphate, Tribasic":["Amoni photphat","NH₄-PO₄"],"Ammonium Sulfate":["Amoni sunfat","NH₄-SO₄"],"Amyl Alcohol":["Rượu amylic","C₅H₁₁OH"],"Aniline, Aniline Oil":["Dầu Aniline, Aniline","Dầu công nghiệp"],"Aniline Dyes":["Aniline Dyes","Hợp chất hữu cơ/vô cơ"],"o-Anisidine":["o-Anisidine","Hợp chất hữu cơ/vô cơ"],"Aqua Regia":["Aqua Regia","Hợp chất hữu cơ/vô cơ"],"Aroclors":["Aroclors","Hợp chất hữu cơ/vô cơ"],"Aviation Gasoline":["Khí Aviation oline","Khí công nghiệp"],"Barium Hydroxide":["Bari hydroxide","Ba(OH)₂"],"Barium Sulfide":["Bari sunfua","Ba-S"],"Baygon":["Baygon","Hợp chất hữu cơ/vô cơ"],"Beer":["Bia","Đồ uống lên men"],"Benzaldehyde":["Benzandehit","C₆H₅CHO"],"Benzene, Benzol":["Benzene, Benzol","Hợp chất hữu cơ/vô cơ"],"Benzidine":["Benzidine","Hợp chất hữu cơ/vô cơ"],"Benzonitrile":["Benzonitrile","Hợp chất hữu cơ/vô cơ"],"Benzotrichloride":["Benzotrichloride","Hợp chất hữu cơ/vô cơ"],"Benzoyl Chloride":["Benzoyl Chloride","Hợp chất hữu cơ/vô cơ"],"Benzyl Chloride":["Benzyl Chloride","Hợp chất hữu cơ/vô cơ"],"Bio-diesel (B100)":["Bio-diesel (B100)","Hợp chất hữu cơ/vô cơ"],"Biphenyl":["Biphenyl","Hợp chất hữu cơ/vô cơ"],"Bis(2-chloroethyl)ether":["Dung môi Ete (Bis(2-chloroethyl)ether)","R-O-R (Ete)"],"Bis(chloromethyl)ether":["Dung môi Ete (Bis(chloromethyl)ether)","R-O-R (Ete)"],"Bis(2-ethylhexyl)phthalate":["Chất hóa dẻo Phthalate (Bis(2-ethylhexyl)phthalate)","Este Phthalate"],"Bitumen":["Bitumen","Hợp chất hữu cơ/vô cơ"],"Black Sulfate Liquor":["Black Sulfate Liquor","Hợp chất hữu cơ/vô cơ"],"Bleach (Sodium Hyprochlorite)":["Bleach (Sodium Hyprochlorite)","Hợp chất hữu cơ/vô cơ"],"Brake Fluid (Mineral Oil)":["Dầu Brake Fluid (Mineral )","Dầu công nghiệp"],"Brake Fluid (Glycol Ether)":["Dung môi Ete (Brake Fluid (Glycol Ether))","R-O-R (Ete)"],"Brine (Sodium Chloride)":["Natri clorua","Na-Cl"],"Bromine":["Brom lỏng","Br₂"],"Bromine Trifluoride":["Bromine Trifluoride","Hợp chất hữu cơ/vô cơ"],"Bromoform":["Bromoform","Hợp chất hữu cơ/vô cơ"],"Bromomethane":["Bromomethane","Hợp chất hữu cơ/vô cơ"],"Butadiene":["Khí butadien","C₄H₆"],"2-Butanone":["2-Butanone","Hợp chất hữu cơ/vô cơ"],"Butyl Alcohol, Butanol":["Rượu / Cồn Butyl , Butanol","R-OH (Cồn)"],"n-Butyl Amine":["n-Butyl Amine","Hợp chất hữu cơ/vô cơ"],"tert-Butyl Amine":["tert-Butyl Amine","Hợp chất hữu cơ/vô cơ"],"Butyl Methacrylate":["Butyl Methacrylate","Hợp chất hữu cơ/vô cơ"],"Calcium Bisulfite":["Canxi sunfit","Ca-SO₃"],"Calcium Chloride <200F":["Canxi clorua","Ca-Cl"],"Calcium Cyanamide":["Calcium Cyanamide","Hợp chất hữu cơ/vô cơ"],"Calcium Nitrate":["Canxi nitrat","Ca(NO₃)₂"],"Calflo AF":["Calflo AF","Hợp chất hữu cơ/vô cơ"],"Calflo FG":["Calflo FG","Hợp chất hữu cơ/vô cơ"],"Calflo HTF":["Calflo HTF","Hợp chất hữu cơ/vô cơ"],"Calflo LT":["Calflo LT","Hợp chất hữu cơ/vô cơ"],"Cane Sugar Liquors":["Cane Sugar Liquors","Hợp chất hữu cơ/vô cơ"],"Caprolactam":["Caprolactam","Hợp chất hữu cơ/vô cơ"],"Captan":["Captan","Hợp chất hữu cơ/vô cơ"],"Carbaryl":["Carbaryl","Hợp chất hữu cơ/vô cơ"],"Carbolic Acid, Phenol":["Axit Carbolic , Phenol","H⁺ (Axit)"],"Carbon Dioxide, Dry":["Khí CO₂ khô","CO₂"],"Carbon Dioxide, Wet":["Khí CO₂ ẩm","CO₂"],"Carbon Disulfide":["Cacbon disunfua","CS₂"],"Carbon Monoxide":["Khí cacbon monoxit (CO)","CO"],"Carbonic Acid":["Axit cacbonic","H₂CO₃"],"Carbonyl Sulfide":["Cacbonyl sunfua","COS"],"Catechol":["Catechol","Hợp chất hữu cơ/vô cơ"],"Caustic Soda":["Xút ăn da / Xút vảy","NaOH"],"Cetane (Hexadecane)":["Cetane (Hexadecane)","Hợp chất hữu cơ/vô cơ"],"China Wood Oil":["Dầu China Wood","Dầu công nghiệp"],"Chloramben":["Chloramben","Hợp chất hữu cơ/vô cơ"],"Chlorazotic Acid (Aqua Regia)":["Axit Chlorazotic  (Aqua Regia)","H⁺ (Axit)"],"Chlordane":["Chlordane","Hợp chất hữu cơ/vô cơ"],"Chlorinated Solvents, Dry":["Chlorinated Solvents, Dry","Hợp chất hữu cơ/vô cơ"],"Chlorinated Solvents, Wet":["Chlorinated Solvents, Wet","Hợp chất hữu cơ/vô cơ"],"Chlorine, Wet":["Khí clo ẩm","Cl₂ + H₂O"],"Chlorine Dioxide":["Clo dioxit","ClO₂"],"Chlorine Trifluoride":["Chlorine Trifluoride","Hợp chất hữu cơ/vô cơ"],"Chloroacetic Acid":["Axit cloroaxetic","ClCH₂COOH"],"2-Chloroacetophenone":["2-Chloroacetophenone","Hợp chất hữu cơ/vô cơ"],"Chloroazotic Acid (Aqua Regia)":["Axit Chloroazotic  (Aqua Regia)","H⁺ (Axit)"],"Chlorobenzene":["Clorobenzen","C₆H₅Cl"],"Chlorobenzilate":["Chlorobenzilate","Hợp chất hữu cơ/vô cơ"],"Chloroethane":["Chloroethane","Hợp chất hữu cơ/vô cơ"],"Chloroethylene":["Chloroethylene","Hợp chất hữu cơ/vô cơ"],"Chloromethyl Methyl Ether":["Dung môi Ete (Chloromethyl Methyl Ether)","R-O-R (Ete)"],"Chloronitrous Acid (Aqua Regia)":["Axit Chloronitrous  (Aqua Regia)","H⁺ (Axit)"],"Chloroprene":["Chloroprene","Hợp chất hữu cơ/vô cơ"],"Chlorosulfonic Acid":["Axit Chlorosulfonic","H⁺ (Axit)"],"Chrome Plating Solutions":["Chrome Plating Solutions","Hợp chất hữu cơ/vô cơ"],"Chromic Anhydride":["Chromic Anhydride","Hợp chất hữu cơ/vô cơ"],"Chromium Trioxide":["Crom oxit","Cr-O"],"Coke Oven Gas":["Khí lò cốc","H₂ + CH₄ + CO"],"Copper Chloride":["Đồng clorua","CuCl₂"],"Copper Sulfate":["Phèn xanh / Đồng sunfat","CuSO₄"],"Corn Oil":["Dầu Corn","Dầu công nghiệp"],"Cotton Seed Oil":["Dầu hạt bông","Dầu hạt bông"],"Cresols, Cresylic Acid":["Axit Cresols, Cresylic","H⁺ (Axit)"],"Crotonic Acid":["Axit Crotonic","H⁺ (Axit)"],"Crude oil, sour":["Dầu Crude , sour","Dầu công nghiệp"],"Cumene":["Cumen / Isopropylbenzen","C₉H₁₂"],"Cyclohexane":["Xiclohexan","C₆H₁₂"],"Cyclohexanone":["Xiclohexanon","C₆H₁₀O"],"2,4-D, Salts and Esters":["2,4-D, Salts and Esters","Hợp chất hữu cơ/vô cơ"],"Detergent Solutions":["Detergent Solutions","Hợp chất hữu cơ/vô cơ"],"Diazomethane":["Diazomethane","Hợp chất hữu cơ/vô cơ"],"Dibenzofuran":["Dibenzofuran","Hợp chất hữu cơ/vô cơ"],"1,2-Dibromo-3-chloropropane":["1,2-Dibromo-3-chloropropane","Hợp chất hữu cơ/vô cơ"],"Dibromoethane":["Dibromoethane","Hợp chất hữu cơ/vô cơ"],"Dibutyl Sebacate":["Dibutyl Sebacate","Hợp chất hữu cơ/vô cơ"],"o-Dichlorobenzene":["o-Dichlorobenzene","Hợp chất hữu cơ/vô cơ"],"1,4-Dichlorobenzene":["1,4-Dichlorobenzene","Hợp chất hữu cơ/vô cơ"],"3,3-Dichlorobenzidene":["3,3-Dichlorobenzidene","Hợp chất hữu cơ/vô cơ"],"Dichloroethane (1,1 or 1,2)":["Dichloroethane (1,1 or 1,2)","Hợp chất hữu cơ/vô cơ"],"1,1-Dichloroethylene":["1,1-Dichloroethylene","Hợp chất hữu cơ/vô cơ"],"Dichloroethyl Ether":["Dung môi Ete (Dichloroethyl Ether)","R-O-R (Ete)"],"Dichloromethane":["Dichlorometan","CH₂Cl₂"],"1,2-Dichloropropane":["1,2-Dichloropropane","Hợp chất hữu cơ/vô cơ"],"1,3-Dichloropropene":["1,3-Dichloropropene","Hợp chất hữu cơ/vô cơ"],"Dichlorvos":["Dichlorvos","Hợp chất hữu cơ/vô cơ"],"Diesel Oil/Fuel":["Dầu Diesel /Fuel","Dầu công nghiệp"],"N,N-Diethylaniline":["N,N-Diethylaniline","Hợp chất hữu cơ/vô cơ"],"Diethyl Sulfate":["Diethyl Sulfate","Hợp chất hữu cơ/vô cơ"],"3,3-Dimethoxybenzidene":["3,3-Dimethoxybenzidene","Hợp chất hữu cơ/vô cơ"],"Dimethylamine":["Dimethylamine","Hợp chất hữu cơ/vô cơ"],"Dimethylaminoazobenzene":["Dimethylaminoazobenzene","Hợp chất hữu cơ/vô cơ"],"N,N-Dimethyl Aniline":["N,N-Dimethyl Aniline","Hợp chất hữu cơ/vô cơ"],"3,3-Dimethylbenzidine":["3,3-Dimethylbenzidine","Hợp chất hữu cơ/vô cơ"],"Dimethyl Carbamoyl Chloride":["Dimethyl Carbamoyl Chloride","Hợp chất hữu cơ/vô cơ"],"Dimethyl Ether":["Dung môi Ete (Dimethyl Ether)","R-O-R (Ete)"],"Dimethyl Hydrazine, Unsymmetrical":["Dimethyl Hydrazine, Unsymmetrical","Hợp chất hữu cơ/vô cơ"],"Dimethyl Phthalate":["Chất hóa dẻo Phthalate (Dimethyl Phthalate)","Este Phthalate"],"Dimethyl Sulfate":["Dimethyl Sulfate","Hợp chất hữu cơ/vô cơ"],"4,6-Dinitro-o-Cresol and Salts":["4,6-Dinitro-o-Cresol and Salts","Hợp chất hữu cơ/vô cơ"],"2,4-Dinitrophenol":["2,4-Dinitrophenol","Hợp chất hữu cơ/vô cơ"],"2,4-Dinitrotoluene":["2,4-Dinitrotoluene","Hợp chất hữu cơ/vô cơ"],"1,2-Diphenylhydrazine":["1,2-Diphenylhydrazine","Hợp chất hữu cơ/vô cơ"],"Diphyl DT":["Diphyl DT","Hợp chất hữu cơ/vô cơ"],"Dowfrost":["Dowfrost","Hợp chất hữu cơ/vô cơ"],"Dowfrost HD":["Dowfrost HD","Hợp chất hữu cơ/vô cơ"],"Dowtherm 4000":["Dowtherm 4000","Hợp chất hữu cơ/vô cơ"],"Dowtherm A":["Dowtherm A","Hợp chất hữu cơ/vô cơ"],"Dowtherm E":["Dowtherm E","Hợp chất hữu cơ/vô cơ"],"Dowtherm G":["Dowtherm G","Hợp chất hữu cơ/vô cơ"],"Dowtherm HT":["Dowtherm HT","Hợp chất hữu cơ/vô cơ"],"Dowtherm J":["Dowtherm J","Hợp chất hữu cơ/vô cơ"],"Dowtherm Q":["Dowtherm Q","Hợp chất hữu cơ/vô cơ"],"Dowtherm SR-1":["Dowtherm SR-1","Hợp chất hữu cơ/vô cơ"],"Dynalene EG":["Dynalene EG","Hợp chất hữu cơ/vô cơ"],"Dynalene PG":["Dynalene PG","Hợp chất hữu cơ/vô cơ"],"Dynalene HC Series <200F":["Dynalene HC Series <200F","Hợp chất hữu cơ/vô cơ"],"Dynalene MV":["Dynalene MV","Hợp chất hữu cơ/vô cơ"],"DynaleneHF-LO":["DynaleneHF-LO","Hợp chất hữu cơ/vô cơ"],"Dynalene Calcium Chloride <200F":["Canxi clorua","Ca-Cl"],"Epichlorohydrin":["Epichlorohydrin","Hợp chất hữu cơ/vô cơ"],"E85 (85% Ethanol, 15% Gas)":["Khí E85 (85% Ethanol, 15% )","Khí công nghiệp"],"1,2-Epoxybutane":["1,2-Epoxybutane","Hợp chất hữu cơ/vô cơ"],"Ethanol, Ethyl Alcohol":["Rượu / Cồn Ethanol, Ethyl","R-OH (Cồn)"],"Ethers":["Dung môi Ete (Ethers)","R-O-R (Ete)"],"Ethyl Acrylate":["Ethyl Acrylate","Hợp chất hữu cơ/vô cơ"],"Ethyl Carbamate":["Ethyl Carbamate","Hợp chất hữu cơ/vô cơ"],"Ethyl Cellulose":["Ethyl Cellulose","Hợp chất hữu cơ/vô cơ"],"Ethyl Hexoate":["Ethyl Hexoate","Hợp chất hữu cơ/vô cơ"],"Ethylene Bromide":["Ethylene Bromide","Hợp chất hữu cơ/vô cơ"],"Ethylene Dibromide":["Ethylene Dibromide","Hợp chất hữu cơ/vô cơ"],"Ethylene Dichloride":["Dicloroetan (EDC)","C₂H₄Cl₂"],"Ethyleneimine":["Ethyleneimine","Hợp chất hữu cơ/vô cơ"],"Ethylene Oxide":["Ethylene Oxide","Hợp chất hữu cơ/vô cơ"],"Ethylene Thiourea":["Ethylene Thiourea","Hợp chất hữu cơ/vô cơ"],"Ethylidine Chloride":["Ethylidine Chloride","Hợp chất hữu cơ/vô cơ"],"Exhaust, engine or combustion":["Exhaust, engine or combustion","Hợp chất hữu cơ/vô cơ"],"Ferric Chloride":["Sắt(III) clorua","FeCl₃"],"Ferric Phosphate":["Sắt(III) photphat","Fe-PO₄"],"Ferric Sulfate":["Sắt(III) sunfat","Fe₂(SO₄)₃"],"Fluorine, Gas":["Khí flo","F₂"],"Fluorine, Liquid":["Fluorine, Liquid","Hợp chất hữu cơ/vô cơ"],"Fluorine Dioxide":["Fluorine Dioxide","Hợp chất hữu cơ/vô cơ"],"Fuel Oil":["Dầu mazut / Dầu FO","Hỗn hợp FO nặng"],"Fuel Oil, Acid":["Axit Fuel Oil","H⁺ (Axit)"],"Furfural":["Furfural","C₅H₄O₂"],"Gasoline, Refined":["Khí oline, Refined","Khí công nghiệp"],"Gasoline, Sour":["Khí oline, Sour","Khí công nghiệp"],"Gelatin":["Gelatin","Hợp chất hữu cơ/vô cơ"],"Glucose":["Glucose","Hợp chất hữu cơ/vô cơ"],"Glue, Protein Base":["Glue, Protein Base","Hợp chất hữu cơ/vô cơ"],"Glycerine, Glycerol":["Glycerine, Glycerol","Hợp chất hữu cơ/vô cơ"],"Glycol":["Glycol (Glycol)","R-(OH)₂ (Glycol)"],"Grain Alcohol":["Rượu / Cồn Grain","R-OH (Cồn)"],"Grease, Petroleum Base":["Grease, Petroleum Base","Hợp chất hữu cơ/vô cơ"],"Green Sulfate Liquor":["Green Sulfate Liquor","Hợp chất hữu cơ/vô cơ"],"Heptachlor":["Heptachlor","Hợp chất hữu cơ/vô cơ"],"Hexachlorobenzene":["Hexachlorobenzene","Hợp chất hữu cơ/vô cơ"],"Hexachlorobutadiene":["Hexachlorobutadiene","Hợp chất hữu cơ/vô cơ"],"Hexachlorocyclopentadiene":["Hexachlorocyclopentadiene","Hợp chất hữu cơ/vô cơ"],"Hexachloroethane":["Hexachloroethane","Hợp chất hữu cơ/vô cơ"],"Hexadecane":["Hexadecane","Hợp chất hữu cơ/vô cơ"],"Hexamethylene Diisocyanate":["Hexamethylene Diisocyanate","Hợp chất hữu cơ/vô cơ"],"Hexamethylphosphoramide":["Hexamethylphosphoramide","Hợp chất hữu cơ/vô cơ"],"Hexane":["Hexan","C₆H₁₄"],"Hexone":["Hexone","Hợp chất hữu cơ/vô cơ"],"Hydraulic Oil, Mineral":["Dầu Hydraulic , Mineral","Dầu công nghiệp"],"Hydraulic Oil, Synthetic (Phosphate Esters)":["Dầu Hydraulic , Synthetic (Phosphate Esters)","Dầu công nghiệp"],"Hydrazine":["Hydrazine","Hợp chất hữu cơ/vô cơ"],"Hydrobromic Acid":["Axit bromhydric","HBr"],"Hydrochloric Acid":["Axit clohydric","HCl"],"Hydrocyanic Acid":["Axit xianhydric","HCN"],"Hydrofluoric Acid, Anhydrous":["Axit flohydric","HF"],"HF Acid, Less than 65%, Above 150°F":["Axit HF , Less than 65%, Above 150°F 65%","H⁺ (Axit)"],"HF Acid, 65% to Anhydrous,Above 150°F":["Axit HF , 65% to Anhydrous,Above 150°F 65%","H⁺ (Axit)"],"HF Acid, Up to Anhydrous,150°F & below":["Axit HF , Up to Anhydrous,150°F & below","H⁺ (Axit)"],"Hydrofluosilicic Acid":["Axit Hydrofluosilicic","H⁺ (Axit)"],"Hydrogen Bromide":["Hydrogen Bromide","Hợp chất hữu cơ/vô cơ"],"Hydrogen Fluoride":["Khí hydro florua","HF"],"Hydrogen Peroxide, 10-90%":["Nước oxy già / H₂O₂ 90%","H₂O₂"],"Hydrogen Sulfide, Dry or Wet":["Hydrogen Sulfide, Dry or Wet","Hợp chất hữu cơ/vô cơ"],"Hydroquinone":["Hydroquinone","Hợp chất hữu cơ/vô cơ"],"Iodine Pentafluoride":["Iodine Pentafluoride","Hợp chất hữu cơ/vô cơ"],"Iodomethane":["Iodomethane","Hợp chất hữu cơ/vô cơ"],"Isobutane":["Khí isobutan","CH(CH₃)₃"],"Isophorone":["Isophorone","Hợp chất hữu cơ/vô cơ"],"Jet Fuels (JP A, B and JP4 thru JP8)":["Jet Fuels (JP A, B and JP4 thru JP8)","Hợp chất hữu cơ/vô cơ"],"Jet Fuels, JP9 and JP10":["Jet Fuels, JP9 and JP10","Hợp chất hữu cơ/vô cơ"],"Lacquer Solvents":["Lacquer Solvents","Hợp chất hữu cơ/vô cơ"],"Lacquers":["Lacquers","Hợp chất hữu cơ/vô cơ"],"Lactic Acid, 150°F and below":["Axit lactic","C₃H₆O₃"],"Lactic Acid, Above 150°F":["Axit lactic","C₃H₆O₃"],"Lime Saltpeter (Calcium Nitrates)":["Canxi nitrat","Ca-NO₃"],"Lindane":["Lindane","Hợp chất hữu cơ/vô cơ"],"Liquified Petroleum Gas (LPG)":["Khí Liquified Petroleum  (LPG)","Khí công nghiệp"],"Lithium Bromide":["Liti bromua","Li-Br"],"Lithium Carbonate":["Liti cacbonat","Li-CO₃"],"Lithium, Elemental":["Lithium, Elemental","Hợp chất hữu cơ/vô cơ"],"Lithium Hydroxide":["Liti hydroxide","Li-OH"],"Lubricating Oils, Refined":["Dầu Lubricating s, Refined","Dầu công nghiệp"],"Lubricating Oils, Mineral or Petroleum Types":["Dầu Lubricating s, Mineral or Petroleum Types","Dầu công nghiệp"],"Lubricating Oils, Sour":["Dầu Lubricating s, Sour","Dầu công nghiệp"],"Lye":["Lye","Hợp chất hữu cơ/vô cơ"],"Magnesium Chloride":["Magie clorua","MgCl₂"],"Magnesium Hydroxide":["Magie hydroxide","Mg(OH)₂"],"Magnesium Sulfate":["Muối Epsom / Magie sunfat","MgSO₄"],"Maleic Acid":["Axit maleic","C₄H₄O₄"],"Maleic Anhydride":["Maleic Anhydride","Hợp chất hữu cơ/vô cơ"],"Mercuric Chloride":["Mercuric Chloride","Hợp chất hữu cơ/vô cơ"],"Mercury":["Mercury","Hợp chất hữu cơ/vô cơ"],"Methanol, Methyl Alcohol":["Rượu / Cồn Methanol, Methyl","R-OH (Cồn)"],"Methoxychlor":["Methoxychlor","Hợp chất hữu cơ/vô cơ"],"Methylacrylic Acid":["Axit Methylacrylic","H⁺ (Axit)"],"2-Methylaziridine":["2-Methylaziridine","Hợp chất hữu cơ/vô cơ"],"Methyl Bromide":["Methyl Bromide","Hợp chất hữu cơ/vô cơ"],"Methyl Chloroform":["Methyl Chloroform","Hợp chất hữu cơ/vô cơ"],"4,4 Methylene Bis(2-chloroaniline)":["4,4 Methylene Bis(2-chloroaniline)","Hợp chất hữu cơ/vô cơ"],"4,4-Methylene Dianiline":["4,4-Methylene Dianiline","Hợp chất hữu cơ/vô cơ"],"Methylene Diphenyldiisocyanate":["Methylene Diphenyldiisocyanate","Hợp chất hữu cơ/vô cơ"],"Methyl Ethyl Ketone":["Dung môi MEK / Butanon","CH₃COC₂H₅ / C₄H₈O"],"Methyl Hydrazine":["Methyl Hydrazine","Hợp chất hữu cơ/vô cơ"],"Methyl Isobutyl Ketone (MIBK)":["Methyl Isobutyl Ketone (MIBK)","Hợp chất hữu cơ/vô cơ"],"Methyl Isocyanate":["Methyl Isocyanate","Hợp chất hữu cơ/vô cơ"],"Methyl Methacrylate":["Metyl metacrylat (MMA)","C₅H₈O₂"],"N-Methyl-2-Pyrrolidone":["N-Methyl-2-Pyrrolidone","Hợp chất hữu cơ/vô cơ"],"Methyl Tert. Butyl Ether (MTBE)":["Dung môi Ete (Methyl Tert. Butyl Ether (MTBE))","R-O-R (Ete)"],"Milk":["Sữa tươi / Sữa","Nhũ tương sữa"],"Mineral Oils":["Dầu Mineral s","Dầu công nghiệp"],"Mobiltherm 600":["Mobiltherm 600","Hợp chất hữu cơ/vô cơ"],"Mobiltherm 603":["Mobiltherm 603","Hợp chất hữu cơ/vô cơ"],"Mobiltherm 605":["Mobiltherm 605","Hợp chất hữu cơ/vô cơ"],"Mobiltherm Light":["Mobiltherm Light","Hợp chất hữu cơ/vô cơ"],"Molten Alkali Metals":["Molten Alkali Metals","Hợp chất hữu cơ/vô cơ"],"Monomethylamine":["Monomethylamine","Hợp chất hữu cơ/vô cơ"],"MultiTherm 100":["MultiTherm 100","Hợp chất hữu cơ/vô cơ"],"MultiTherm 503":["MultiTherm 503","Hợp chất hữu cơ/vô cơ"],"MultiTherm IG-2":["MultiTherm IG-2","Hợp chất hữu cơ/vô cơ"],"MultiTherm PG-1":["MultiTherm PG-1","Hợp chất hữu cơ/vô cơ"],"Muriatic Acid":["Axit clohydric công nghiệp","HCl"],"Naphthalene":["Băng phiến / Naphtalen","C₁₀H₈"],"Naphthols":["Naphthols","Hợp chất hữu cơ/vô cơ"],"Nickel Chloride":["Niken clorua","NiCl₂"],"Nickel Sulfate":["Niken sunfat","NiSO₄"],"Nitric Acid, Less than 30%":["Axit nitric 30%","HNO₃"],"Nitric Acid, Above 30%":["Axit nitric 30%","HNO₃"],"Nitric Acid, Crude":["Axit nitric","HNO₃"],"Nitric Acid, Red Fuming":["Axit nitric","HNO₃"],"4-Nitrobiphenyl":["4-Nitrobiphenyl","Hợp chất hữu cơ/vô cơ"],"2-Nitro-Butanol":["2-Nitro-Butanol","Hợp chất hữu cơ/vô cơ"],"Nitrocalcite (Calcium Nitrate)":["Canxi nitrat","Ca-NO₃"],"Nitrogen Tetroxide":["Nitrogen Tetroxide","Hợp chất hữu cơ/vô cơ"],"Nitrohydrochloric Acid (Aqua Regia)":["Axit clohydric","HCl"],"Nitromethane":["Nitromethane","Hợp chất hữu cơ/vô cơ"],"2-Nitro-2-Methyl Propanol":["2-Nitro-2-Methyl Propanol","Hợp chất hữu cơ/vô cơ"],"Nitromuriatic Acid (Aqua Regia)":["Axit clohydric","HCl"],"4-Nitrophenol":["4-Nitrophenol","Hợp chất hữu cơ/vô cơ"],"2-Nitropropane":["2-Nitropropane","Hợp chất hữu cơ/vô cơ"],"N-Nitrosodimethylamine":["N-Nitrosodimethylamine","Hợp chất hữu cơ/vô cơ"],"N-Nitroso-N-Methylurea":["N-Nitroso-N-Methylurea","Hợp chất hữu cơ/vô cơ"],"N-Nitrosomorpholine":["N-Nitrosomorpholine","Hợp chất hữu cơ/vô cơ"],"Norge Niter (Calcium Nitrate)":["Canxi nitrat","Ca-NO₃"],"Norwegian Saltpeter (Calcium Nitrate)":["Canxi nitrat","Ca-NO₃"],"N-Octadecyl Alcohol":["Rượu / Cồn N-Octadecyl","R-OH (Cồn)"],"Oil, Petroleum":["Dầu Petroleum","Dầu công nghiệp"],"Oils, Animal and Vegetable":["Dầu s, Animal and Vegetable","Dầu công nghiệp"],"Orthodichlorobenzene":["Orthodichlorobenzene","Hợp chất hữu cơ/vô cơ"],"Oxygen, Gas":["Khí oxy","O₂"],"Ozone":["Khí ozon","O₃"],"Paraffin":["Paraffin","Hợp chất hữu cơ/vô cơ"],"Paratherm HE":["Paratherm HE","Hợp chất hữu cơ/vô cơ"],"Paratherm NF":["Paratherm NF","Hợp chất hữu cơ/vô cơ"],"Parathion":["Parathion","Hợp chất hữu cơ/vô cơ"],"Paraxylene":["Paraxylene","Hợp chất hữu cơ/vô cơ"],"Pentachloronitrobenzene":["Pentachloronitrobenzene","Hợp chất hữu cơ/vô cơ"],"Pentachlorophenol":["Pentachlorophenol","Hợp chất hữu cơ/vô cơ"],"Perchloric Acid":["Axit pecloric","HClO₄"],"Petroleum Oils, Crude":["Dầu Petroleum s, Crude","Dầu công nghiệp"],"Petroleum Oils, Refined":["Dầu Petroleum s, Refined","Dầu công nghiệp"],"p-Phenylenediamine":["p-Phenylenediamine","Hợp chất hữu cơ/vô cơ"],"Phosgene":["Phosgene","Hợp chất hữu cơ/vô cơ"],"Phosphate Esters":["Phosphate Esters","Hợp chất hữu cơ/vô cơ"],"Phosphine":["Phosphine","Hợp chất hữu cơ/vô cơ"],"Phosphoric Acid, Crude":["Axit photphoric","H₃PO₄"],"Phosphoric Acid, Less than 45%":["Axit photphoric 45%","H₃PO₄"],"Phosphoric Acid, Above 45%, to 150°F":["Axit photphoric 45%","H₃PO₄"],"Phosphoric Acid, Above 45%, Above 150°F":["Axit photphoric 45%","H₃PO₄"],"Phosphorus, Elemental":["Phosphorus, Elemental","Hợp chất hữu cơ/vô cơ"],"Phosphorus Pentachloride":["Phosphorus Pentachloride","Hợp chất hữu cơ/vô cơ"],"Phthalic Anhydride":["Phthalic Anhydride","Hợp chất hữu cơ/vô cơ"],"Picric Acid, Molten":["Axit Picric , Molten","H⁺ (Axit)"],"Picric Acid, Water Solution":["Axit Picric , Water Solution","H⁺ (Axit)"],"Pinene":["Pinene","Hợp chất hữu cơ/vô cơ"],"Piperidine":["Piperidine","Hợp chất hữu cơ/vô cơ"],"Polyacrylonitrile":["Polyacrylonitrile","Hợp chất hữu cơ/vô cơ"],"Potash, Potassium Carbonate":["Kali cacbonat / Potash","K₂CO₃"],"Potassium Bichromate":["Kali cromat","K-CrO₄"],"Potassium Chromate, Red":["Kali cromat","K-CrO₄"],"Potassium, Elemental":["Potassium, Elemental","Hợp chất hữu cơ/vô cơ"],"Potassium Hydroxide":["Kali hydroxide / Potash","KOH"],"Potassium Sulfate":["Kali sunfat","K₂SO₄"],"Producer Gas":["Khí lò khí hóa","CO + H₂ + N₂"],"1,3-Propane Sultone":["1,3-Propane Sultone","Hợp chất hữu cơ/vô cơ"],"Beta-Propiolactone":["Beta-Propiolactone","Hợp chất hữu cơ/vô cơ"],"Propionaldehyde":["Propionaldehyde","Hợp chất hữu cơ/vô cơ"],"Propoxur (Baygon)":["Propoxur (Baygon)","Hợp chất hữu cơ/vô cơ"],"Propyl Alcohol":["Rượu propylic","C₃H₇OH"],"Propyl Nitrate":["Propyl Nitrate","Hợp chất hữu cơ/vô cơ"],"Propylene":["Khí propilen","C₃H₆"],"Propylene Dichloride":["Propylene Dichloride","Hợp chất hữu cơ/vô cơ"],"Propylene Glycol":["Propylen glycol","C₃H₈O₂"],"Propylene Oxide":["Propylene Oxide","Hợp chất hữu cơ/vô cơ"],"1,2-Propylenimine":["1,2-Propylenimine","Hợp chất hữu cơ/vô cơ"],"Prussic Acid, Hydrocyanic Acid":["Axit Prussic , Hydrocyanic","H⁺ (Axit)"],"Quinoline":["Quinoline","Hợp chất hữu cơ/vô cơ"],"Quinone":["Quinone","Hợp chất hữu cơ/vô cơ"],"Refrigerants":["Refrigerants","Hợp chất hữu cơ/vô cơ"],"R 10":["R 10","Hợp chất hữu cơ/vô cơ"],"R 11":["Môi chất lạnh R11","CCl₃F"],"R 12":["Môi chất lạnh R12","CCl₂F₂"],"R 13":["R 13","Hợp chất hữu cơ/vô cơ"],"R 13B1":["R 13B1","Hợp chất hữu cơ/vô cơ"],"R 31":["R 31","Hợp chất hữu cơ/vô cơ"],"R 32":["R 32","Hợp chất hữu cơ/vô cơ"],"R 112":["R 112","Hợp chất hữu cơ/vô cơ"],"R 113":["R 113","Hợp chất hữu cơ/vô cơ"],"R 114":["R 114","Hợp chất hữu cơ/vô cơ"],"R 114B2":["R 114B2","Hợp chất hữu cơ/vô cơ"],"R 115":["R 115","Hợp chất hữu cơ/vô cơ"],"R 123":["R 123","Hợp chất hữu cơ/vô cơ"],"R 124":["R 124","Hợp chất hữu cơ/vô cơ"],"R 125":["R 125","Hợp chất hữu cơ/vô cơ"],"R 141b":["R 141b","Hợp chất hữu cơ/vô cơ"],"R 142b":["R 142b","Hợp chất hữu cơ/vô cơ"],"R 143a":["R 143a","Hợp chất hữu cơ/vô cơ"],"R 152a":["R 152a","Hợp chất hữu cơ/vô cơ"],"R 218":["R 218","Hợp chất hữu cơ/vô cơ"],"R 290 (Propane)":["R 290 (Propane)","Hợp chất hữu cơ/vô cơ"],"R 410a":["Môi chất lạnh R410a","R32 + R125"],"R 413a":["R 413a","Hợp chất hữu cơ/vô cơ"],"R 414a":["R 414a","Hợp chất hữu cơ/vô cơ"],"R 500":["R 500","Hợp chất hữu cơ/vô cơ"],"R 502":["R 502","Hợp chất hữu cơ/vô cơ"],"R 503":["R 503","Hợp chất hữu cơ/vô cơ"],"R 600a (isobutane)":["R 600a (isobutane)","Hợp chất hữu cơ/vô cơ"],"R 717 (Ammonia)":["Môi chất lạnh NH3 (R717)","NH₃"],"R 744 (Carbon Dioxide)":["Môi chất lạnh R744 (CO₂)","CO₂"],"R1234 yf":["R1234 yf","Hợp chất hữu cơ/vô cơ"],"C316":["C316","Hợp chất hữu cơ/vô cơ"],"C318":["C318","Hợp chất hữu cơ/vô cơ"],"HP62":["HP62","Hợp chất hữu cơ/vô cơ"],"HP80":["HP80","Hợp chất hữu cơ/vô cơ"],"HP81":["HP81","Hợp chất hữu cơ/vô cơ"],"Refrigerant Oil - Polyalphaolefin (PAO)":["Dầu Refrigerant  - Polyalphaolefin (PAO)","Dầu công nghiệp"],"Refrigerant Oil - Polyolester (POE)":["Dầu Refrigerant  - Polyolester (POE)","Dầu công nghiệp"],"Refrigerant Oil - Polyalkylene Glycol (PAG)":["Dầu Refrigerant  - Polyalkylene Glycol (PAG)","Dầu công nghiệp"],"Refrigerant Oil - Mineral Oil":["Dầu Refrigerant  - Mineral","Dầu công nghiệp"],"Salt Water":["Salt Water","Hợp chất hữu cơ/vô cơ"],"Saltpeter, Potassium Nitrate":["Kali nitrat","K-NO₃"],"Sewage":["Sewage","Hợp chất hữu cơ/vô cơ"],"Silver Nitrate":["Bạc nitrat","AgNO₃"],"Skydrols":["Skydrols","Hợp chất hữu cơ/vô cơ"],"Soap Solutions":["Soap Solutions","Hợp chất hữu cơ/vô cơ"],"Soda Ash, Sodium Carbonate":["Soda công nghiệp","Na₂CO₃"],"Sodium Bicarbonate, Baking Soda":["Baking soda / Muối nở","NaHCO₃"],"Sodium Bisulfate (Dry)":["Natri sunfat","Na-SO₄"],"Sodium Bisulfite":["Natri bisunfit","NaHSO₃"],"Sodium Chlorate":["Natri clorat","Na-ClO₃"],"Sodium, Elemental":["Sodium, Elemental","Hợp chất hữu cơ/vô cơ"],"Sodium Hydroxide":["Xút ăn da / Natri hydroxide","NaOH"],"Sodium Hypochlorite":["Nước Javel / Natri hypoclorit","NaClO"],"Sodium Metaborate Peroxyhydrate":["Sodium Metaborate Peroxyhydrate","Hợp chất hữu cơ/vô cơ"],"Sodium Metaphosphate":["Natri photphat","Na-PO₄"],"Sodium Nitrate":["Natri nitrat","NaNO₃"],"Sodium Perborate":["Sodium Perborate","Hợp chất hữu cơ/vô cơ"],"Sodium Peroxide":["Natri oxit","Na-O"],"Sodium Phosphate, Monobasic":["Natri photphat","Na-PO₄"],"Sodium Phosphate, Dibasic":["Natri photphat","Na-PO₄"],"Sodium Phosphate, Tribasic":["Natri photphat","Na-PO₄"],"Sodium Sulfate":["Natri sunfat","Na₂SO₄"],"Sodium Sulfide":["Natri sunfua","Na₂S"],"Sodium Superoxide":["Natri oxit","Na-O"],"Sodium Thiosulfate, “Hypo”":["Natri sunfat","Na-SO₄"],"Soybean Oil":["Dầu đậu nành","Dầu đậu nành"],"Stannic Chloride":["Stannic Chloride","Hợp chất hữu cơ/vô cơ"],"Steam, Saturated, to 150 psig":["Steam, Saturated, to 150 psig","Hợp chất hữu cơ/vô cơ"],"Steam, Superheated":["Hơi nước quá nhiệt","H₂O"],"Stoddard Solvent":["Stoddard Solvent","Hợp chất hữu cơ/vô cơ"],"Styrene":["Stiren","C₈H₈"],"Styrene Oxide":["Styrene Oxide","Hợp chất hữu cơ/vô cơ"],"Sulfur Chloride":["Sulfur Chloride","Hợp chất hữu cơ/vô cơ"],"Sulfur Dioxide":["Khí lưu huỳnh dioxit","SO₂"],"Sulfur, Molten":["Sulfur, Molten","Hợp chất hữu cơ/vô cơ"],"Sulfur Trioxide, Dry":["Sulfur Trioxide, Dry","Hợp chất hữu cơ/vô cơ"],"Sulfur Trioxide, Wet":["Sulfur Trioxide, Wet","Hợp chất hữu cơ/vô cơ"],"Sulfuric Acid, 10%, 150°F and below":["Axit sulfuric 10%","H₂SO₄"],"Sulfuric Acid, 10%, Above 150°F":["Axit sulfuric 10%","H₂SO₄"],"Sulfuric Acid, 10-75%, 500°F and below":["Axit sulfuric 75%","H₂SO₄"],"Sulfuric Acid, 75-98%, 150°F and below":["Axit sulfuric 98%","H₂SO₄"],"Sulfuric Acid, 75-98%, 150°F to 500°F":["Axit sulfuric 98%","H₂SO₄"],"Sulfuric Acid, Fuming":["Oleum / Axit sulfuric bốc khói","H₂SO₄·SO₃"],"Sulfurous Acid":["Axit sunfurơ","H₂SO₃"],"Syltherm 800":["Syltherm 800","Hợp chất hữu cơ/vô cơ"],"Syltherm XLT":["Syltherm XLT","Hợp chất hữu cơ/vô cơ"],"2,3,7,8-TCDB-p-Dioxin":["2,3,7,8-TCDB-p-Dioxin","Hợp chất hữu cơ/vô cơ"],"Tertiary Butyl Amine":["Tertiary Butyl Amine","Hợp chất hữu cơ/vô cơ"],"Tetrabromoethane":["Tetrabromoethane","Hợp chất hữu cơ/vô cơ"],"Tetrachlorethane":["Tetrachlorethane","Hợp chất hữu cơ/vô cơ"],"Tetrachloroethylene":["Dung môi PCE / Tetracloroetilen","C₂Cl₄"],"Tetrahydrofuran, THF":["Tetrahydrofuran, THF","Hợp chất hữu cơ/vô cơ"],"Therminol 44":["Therminol 44","Hợp chất hữu cơ/vô cơ"],"Therminol 55":["Therminol 55","Hợp chất hữu cơ/vô cơ"],"Therminol 59":["Therminol 59","Hợp chất hữu cơ/vô cơ"],"Therminol 60":["Therminol 60","Hợp chất hữu cơ/vô cơ"],"Therminol 66":["Therminol 66","Hợp chất hữu cơ/vô cơ"],"Therminol 75":["Therminol 75","Hợp chất hữu cơ/vô cơ"],"Therminol D12":["Therminol D12","Hợp chất hữu cơ/vô cơ"],"Therminol LT":["Therminol LT","Hợp chất hữu cơ/vô cơ"],"Therminol VP-1":["Therminol VP-1","Hợp chất hữu cơ/vô cơ"],"Therminol XP":["Therminol XP","Hợp chất hữu cơ/vô cơ"],"Thionyl Chloride":["Thionyl Chloride","Hợp chất hữu cơ/vô cơ"],"Titanium Sulfate":["Titanium Sulfate","Hợp chất hữu cơ/vô cơ"],"2,4-Toluenediamine":["2,4-Toluenediamine","Hợp chất hữu cơ/vô cơ"],"2,4-Toluenediisocyanate":["2,4-Toluenediisocyanate","Hợp chất hữu cơ/vô cơ"],"Toluene Sulfonic Acid":["Axit Toluene Sulfonic","H⁺ (Axit)"],"o-Toluidine":["o-Toluidine","Hợp chất hữu cơ/vô cơ"],"Toxaphine":["Toxaphine","Hợp chất hữu cơ/vô cơ"],"Transformer Oil (Mineral Type)":["Dầu Transformer  (Mineral Type)","Dầu công nghiệp"],"Transmission Fluid A":["Transmission Fluid A","Hợp chất hữu cơ/vô cơ"],"Trichloroacetic Acid":["Axit tricloroaxetic","CCl₃COOH"],"1,2,4- Trichlorobenzene":["1,2,4- Trichlorobenzene","Hợp chất hữu cơ/vô cơ"],"1,1,2-Trichloroethane":["1,1,2-Trichloroethane","Hợp chất hữu cơ/vô cơ"],"2,4,5-Trichlorophenol":["2,4,5-Trichlorophenol","Hợp chất hữu cơ/vô cơ"],"2,4,6-Trichlorophenol":["2,4,6-Trichlorophenol","Hợp chất hữu cơ/vô cơ"],"Tricresylphosphate":["Tricresylphosphate","Hợp chất hữu cơ/vô cơ"],"Triethanolamine":["Trietanolamin (TEA)","C₆H₁₅NO₃"],"Triethyl Aluminum":["Triethyl Aluminum","Hợp chất hữu cơ/vô cơ"],"Triethylamine":["Triethylamine","Hợp chất hữu cơ/vô cơ"],"Trifluralin":["Trifluralin","Hợp chất hữu cơ/vô cơ"],"2,2,4-Trimethylpentane":["2,2,4-Trimethylpentane","Hợp chất hữu cơ/vô cơ"],"Tung Oil":["Dầu Tung","Dầu công nghiệp"],"UCON Heat Transfer Fluid 500":["UCON Heat Transfer Fluid 500","Hợp chất hữu cơ/vô cơ"],"UCON Process Fluid WS":["UCON Process Fluid WS","Hợp chất hữu cơ/vô cơ"],"Urea, 150ºF and below":["Urea, 150ºF and below","Hợp chất hữu cơ/vô cơ"],"Urea, above 150ºF":["Urea, above 150ºF","Hợp chất hữu cơ/vô cơ"],"Varnish":["Varnish","Hợp chất hữu cơ/vô cơ"],"Vegetable Oil":["Dầu Vegetable","Dầu công nghiệp"],"Vinegar":["Giấm ăn","CH₃COOH (4–8%)"],"Vinyl Bromide":["Vinyl Bromide","Hợp chất hữu cơ/vô cơ"],"Vinyl Chloride":["Vinyl Chloride","Hợp chất hữu cơ/vô cơ"],"Vinylidene Chloride":["Vinylidene Chloride","Hợp chất hữu cơ/vô cơ"],"Vinyl Methacrylate":["Vinyl Methacrylate","Hợp chất hữu cơ/vô cơ"],"Water, Acid Mine, with Oxidizing Salt":["Axit Water,  Mine, with Oxidizing Salt","H⁺ (Axit)"],"Water, Acid Mine, No Oxidizing Salts":["Axit Water,  Mine, No Oxidizing Salts","H⁺ (Axit)"],"Water, Distilled":["Nước cất","H₂O"],"Water, Return Condensate (<225°F)":["Water, Return Condensate (<225°F)","Hợp chất hữu cơ/vô cơ"],"Water, Seawater":["Water, Seawater","Hợp chất hữu cơ/vô cơ"],"Water, Tap":["Water, Tap","Hợp chất hữu cơ/vô cơ"],"Whiskey and Wines":["Whiskey and Wines","Hợp chất hữu cơ/vô cơ"],"Wood Alcohol":["Rượu / Cồn Wood","R-OH (Cồn)"],"Xceltherm 550":["Xceltherm 550","Hợp chất hữu cơ/vô cơ"],"Xceltherm 600":["Xceltherm 600","Hợp chất hữu cơ/vô cơ"],"Xceltherm MK1":["Xceltherm MK1","Hợp chất hữu cơ/vô cơ"],"Xceltyherm XT":["Xceltyherm XT","Hợp chất hữu cơ/vô cơ"],"Zinc Chloride":["Kẽm clorua","ZnCl₂"],"Zinc Sulfate":["Kẽm sunfat","ZnSO₄"]};
  const unsubMap = {'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9'};
  function getChem(m) {
    if (!m) return { vn: '', formula: '', normFormula: '' };
    const title = decode(m.title).trim();
    const entry = CHEM_DB[title] || null;
    let vn = entry ? entry[0] : '';
    let formula = entry ? entry[1] : '';
    if (!vn && /^Water,/i.test(title)) { vn = 'Nước'; formula = formula || 'H₂O'; }
    else if (!vn && /^Steam,/i.test(title)) { vn = 'Hơi nước'; formula = formula || 'H₂O'; }
    else if (!vn && /^Air,/i.test(title)) { vn = 'Không khí'; formula = formula || 'N₂ + O₂'; }
    else if (!vn && /^Sulfuric Acid/i.test(title)) { vn = 'Axit sulfuric'; formula = formula || 'H₂SO₄'; }
    else if (!vn && /^Oxygen,/i.test(title)) { vn = 'Khí oxy'; formula = formula || 'O₂'; }
    else if (!vn && /^Carbon Dioxide/i.test(title)) { vn = 'Khí CO₂'; formula = formula || 'CO₂'; }
    const normFormula = formula ? formula.replace(/[₀-₉]/g, c => unsubMap[c] || c).toLowerCase().replace(/[^a-z0-9]/g, '') : '';
    return { vn, formula, normFormula };
  }
  const searchAlias = x => getChem(x).vn;
  const searchFormula = x => getChem(x).formula;
  const inputOptions={...dataset.input_options};
  for(const [field,keys] of [['temperature',['temperature_min_c','temperature_max_c','temperature_operating_limit_c']],['pressure',['pressure_max_bar','pressure_operating_limit_bar']]]){const values=new Set(dataset.input_options[field].map(x=>+x.value));for(const p of [...garlock.products,...extra.products])for(const k of keys)if(Number.isFinite(p.limits[k]))values.add(p.limits[k]);inputOptions[field]=[...values].sort((a,b)=>a-b).map(value=>({value}));}
  const media=[...catalog.media].sort((a,b)=>decode(a.title).toUpperCase()<decode(b.title).toUpperCase()?-1:decode(a.title).toUpperCase()>decode(b.title).toUpperCase()?1:0);
  const extraCerts = [
    { id: 'fda', title: 'FDA 21 CFR 177 (Thực phẩm & Dược phẩm)' },
    { id: '9', title: 'TA-Luft (VDI 2440 - Kiểm soát rò rỉ khí)' },
    { id: '12', title: 'Fire Safe (API 607 / ISO 10497)' },
    { id: '5', title: 'BAM / Oxygen-tested (Môi trường oxy cao)' },
    { id: '4', title: 'WRAS (Nước uống Anh Quốc)' },
    { id: '16', title: 'DVGW DIN 3535-6 (Khí gas tự nhiên)' }
  ];
  const certMap = new Map();
  for (const c of extraCerts) certMap.set(c.id, c);
  for (const c of dataset.dictionaries.certificates) {
    if (!certMap.has(c.id)) certMap.set(c.id, c);
  }
  const certificates = [...certMap.values()];

  /* ── DANH MỤC HÀNG TỒN KHO (nguồn: database/kiduco/stock-policy.json) ── */
  /* BEGIN GENERATED: stock-policy */
  /* Sinh từ database/kiduco/stock-policy.json — không sửa tay. Khóa = id sản phẩm runtime. */
  const INVENTORY_DB = {
    "8": {"name":"KLINGERSIL® C-4430","thicknesses":[0.5,1,1.5,2,3,5]},
    "9": {"name":"KLINGERSIL® C-4500","thicknesses":[0.5,0.8,1,1.5,2,3,5]},
    "33": {"name":"KLINGERSIL® C-4400","thicknesses":[0.5,1,1.5,2,3,5]},
    "36": {"name":"KLINGERSIL® C-4300","thicknesses":[0.5,1,1.5,2,3,5]},
    "g-3500": {"name":"GYLON® Style 3500","thicknesses":[0.8,1.2,1.6,3.2]},
    "g-9800": {"name":"Garlock® Style 9800","thicknesses":[0.8,1.2,1.6,3.2]},
    "g-5500": {"name":"IFG® Style 5500","thicknesses":[0.8,1.2,1.6,3.2]},
    "g-3000": {"name":"BLUE-GARD® Style 3000","thicknesses":[0.8,1.2,1.6,3.2]},
    "g-3500-epx": {"name":"GYLON EPIX® Style 3500 EPX","thicknesses":[0.8,1.2,1.6,3.2]},
    "c-af120": {"name":"AF120 GP","thicknesses":[0.5,1,1.5,2,3,3.2,5]},
    "c-af154": {"name":"AF154 Super","thicknesses":[0.5,1,1.5,2]}
  };
  /* END GENERATED: stock-policy */

  function getStockInfo(p) {
    const inv = INVENTORY_DB[String(p.id)] || null;
    const isInStock = !!inv;
    return {
      inStock: isInStock,
      thicknesses: inv ? inv.thicknesses : [],
      status: isInStock ? 'in_stock' : 'order',
      badgeText: isInStock ? 'Tồn kho' : 'Không',
      badgeClass: isInStock ? 'stock-instock' : 'stock-order'
    };
  }

  function stockBadgeHtml(p) {
    const s = getStockInfo(p);
    const tip = s.inStock && s.thicknesses.length 
      ? `Tồn kho sẵn các độ dày: ${s.thicknesses.join(' · ')} mm`
      : s.badgeText;
    return `<span class="stock-badge ${s.badgeClass}" title="${escape(tip)}">${escape(s.badgeText)}</span>`;
  }

  const form={segment:'all',brand:'all',thickness:null,showRejected:false,application:'',medium:null,temperature:null,pressure:null,certificate:[],tightness:null,stockStatus:'all',stockCode:''};
  let step='stamp', view='grid', results=[], currentProduct=null, currentTab='overview', lastResultKey='',assessments=new Map(),compared=[],searchText='';
  const icons={arrow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12"/></svg>',chemical:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6M10 3v7l-6 9c-.6 1 .2 2 1.3 2h13.4c1.1 0 1.9-1 1.3-2l-6-9V3M8 15h8"/></svg>',certificate:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 7 3v6c0 4-7 9-7 9s-7-5-7-9V6l7-3Z"/><path d="m8.5 11 2.5 2.5 4.5-4.5"/></svg>'};
  const PE = window.ProfileEngine;
  let modalDetailTab = 'assessment'; // 'assessment' | 'profile'

  /* ── ProfileEngine-powered Assessment Tab (Tab 1) ── */
  function renderCriteriaTab(p) {
    const ef = effectiveForm();
    const ev = PE.evaluateApplication(p, ef, catalog);
    const e = PE.esc;
    const badgeClass = { pass: 'badge-pass', fail: 'badge-fail', review: 'badge-review', nodata: 'badge-nodata', unfiltered: 'badge-nodata' };
    let html = `<div class="verdict-box verdict-${ev.overall_status}"><h4><span class="verdict-dot dot-${ev.overall_status}"></span>${e(ev.overall_badge)}</h4><p>${e(ev.overall_summary)}</p>`;
    if (ev.missing_data_points.length) {
      html += `<ul class="missing-list">${ev.missing_data_points.map(x => `<li>${e(x)}</li>`).join('')}</ul>`;
    }
    html += `</div>`;
    html += `<div class="criteria-table-wrap"><table class="criteria-table"><thead><tr><th>Tiêu chí</th><th>Yêu cầu ứng dụng</th><th>Dữ liệu/giới hạn của vật liệu</th><th>Kết quả</th><th>Lý do và nguồn</th></tr></thead><tbody>`;
    for (const row of ev.criteria_table) {
      html += `<tr><td class="col-criterion">${e(row.criterion)}</td><td class="col-requirement">${e(row.requirement)}</td><td class="col-limit">${e(row.material_limit)}</td><td class="col-result"><span class="criteria-badge ${badgeClass[row.status] || 'badge-nodata'}">${e(row.status_label)}</span></td><td class="col-reason">${e(row.reason_source)}</td></tr>`;
    }
    html += `</tbody></table></div>`;
    html += `<p class="detail-note">Qua sàng lọc chỉ nói về các điều kiện có dữ liệu đã kiểm tra. Không bao giờ kết luận "phù hợp" chỉ vì T và P dưới trần cực đại độc lập. Cần xác nhận thiết kế mặt bích, tải bu-lông và quy trình lắp đặt trước khi quyết định. Không quy đổi thang rating giữa các hãng hoặc tuyên bố thay thế trực tiếp.</p>`;
    return html;
  }

  /* ── ProfileEngine-powered Technical Profile Tab (Tab 2) ── */
  function renderTechnicalProfileTab(p) {
    const prof = PE.getMaterialProfile(p);
    const e = PE.esc;
    const section = (num, title, bodyHtml, open) => `<details class="profile-section-card"${open ? ' open' : ''}><summary><span class="ps-number">${num}</span>${e(title)}</summary><div class="ps-body">${bodyHtml}</div></details>`;
    const row = (k, v) => `<tr><th>${e(k)}</th><td>${e(v)}</td></tr>`;
    const tbl = rows => `<table>${rows}</table>`;
    const gapTag = t => `<span class="ps-gap">⚠ ${e(t)}</span>`;

    let html = '';
    // 1. Nhận dạng
    html += section(1, 'Nhận dạng', tbl(
      row('Hãng sản xuất', prof.identity.brand) +
      row('Phân khúc hãng', p.brand_segment_name || (catalog.getBrandSegment ? catalog.getBrandSegment(p.brand).name : 'Chưa phân loại')) +
      row('Khu vực xuất xứ', p.brand_origin || (catalog.getBrandSegment ? catalog.getBrandSegment(p.brand).origin : 'Chưa xác minh')) +
      row('Mã sản phẩm', prof.identity.code) +
      row('Dòng / nhóm', prof.identity.family) +
      row('Loại sản phẩm', prof.identity.productType) +
      row('Tình trạng tồn kho', getStockInfo(p).badgeText) +
      row('Trạng thái xác minh', prof.identity.identityLabel)
    ), true);

    // 2. Thành phần & cấu trúc
    html += section(2, 'Thành phần và cấu trúc', tbl(
      row('Vật liệu nền', prof.composition_structure.baseMaterial) +
      row('Chất kết dính', prof.composition_structure.binder) +
      row('Chất độn', prof.composition_structure.filler) +
      row('Lớp gia cường', prof.composition_structure.reinforcement) +
      row('Mô tả đầy đủ', prof.composition_structure.fullComp || 'Chưa có')
    ));

    // 3. Tương thích hóa chất (Full Chemical Table)
    let chemBody = `<p><strong>Hệ thống đánh giá:</strong> ${e(prof.chemical_compatibility.chemSystem)}</p><p>${e(prof.chemical_compatibility.chemSummary)}</p>`;
    if (p.brand === 'KLINGER' && p.chemicals && p.chemicals.length) {
      chemBody += `
      <div class="chem-table-container">
        <div class="chem-table-header">
          <div class="chem-search-wrap">
            <svg class="search-icon" viewBox="0 0 24 24" width="16" height="16"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" fill="none"/><path d="m21 21-4.35-4.35" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            <input type="search" class="chem-filter-input" placeholder="Tìm kiếm nhanh trong ${p.chemicals.length} môi chất..." oninput="filterChemTable(this)">
          </div>
          <span class="chem-match-count">${p.chemicals.length} môi chất được kiểm nghiệm</span>
        </div>
        <div class="chem-table-scroll">
          <table class="chem-table">
            <thead>
              <tr>
                <th style="width:45px">STT</th>
                <th>Tên môi chất (Quốc tế)</th>
                <th>Tên tiếng Việt</th>
                <th style="width:160px">Tương thích</th>
              </tr>
            </thead>
            <tbody>
              ${p.chemicals.map((c, idx) => `
                <tr>
                  <td class="chem-idx">${idx + 1}</td>
                  <td class="chem-name"><strong>${e(c.title)}</strong></td>
                  <td class="chem-vi">${e(searchAlias(c) || '—')}</td>
                  <td><span class="chem-badge-pass">✓ Phù hợp / Đạt</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <p class="chem-note">Danh mục môi chất được kiểm nghiệm theo tiêu chuẩn phòng thí nghiệm KLINGER Dichtungstechnik. Luôn đối chiếu nồng độ, nhiệt độ và áp suất vận hành theo biểu đồ p–T của sản phẩm.</p>
      </div>`;
    } else if (p.brand === 'Garlock' && garlock.chemicals && garlock.chemicals.length) {
      const gGroup = p.chemical_group || p.family;
      chemBody += `
      <div class="chem-table-container">
        <div class="chem-table-header">
          <div class="chem-search-wrap">
            <svg class="search-icon" viewBox="0 0 24 24" width="16" height="16"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" fill="none"/><path d="m21 21-4.35-4.35" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            <input type="search" class="chem-filter-input" placeholder="Tìm kiếm trong 622 môi chất Garlock..." oninput="filterChemTable(this)">
          </div>
          <span class="chem-match-count">Nhóm hóa chất Garlock: ${e(gGroup)}</span>
        </div>
        <div class="chem-table-scroll">
          <table class="chem-table">
            <thead>
              <tr>
                <th style="width:45px">STT</th>
                <th>Tên môi chất (Hóa chất)</th>
                <th style="width:130px">Rating Garlock</th>
                <th style="width:90px">Trang PDF</th>
                <th>Ghi chú điều kiện</th>
              </tr>
            </thead>
            <tbody>
              ${garlock.chemicals.map((c, idx) => {
                const r = c.ratings[gGroup];
                const code = r?.rating || 'nodata';
                const rLabel = code === 'A' ? 'A · Rất tốt' : (code === 'B' ? 'B · Thử nghiệm' : (code === 'C' ? 'C · Không dùng' : '– Chưa thử'));
                const cls = code === 'A' ? 'chem-badge-pass' : (code === 'B' ? 'chem-badge-review' : (code === 'C' ? 'chem-badge-fail' : 'chem-badge-nodata'));
                const note = [c.name_footnotes?.length ? 'Chú thích tên: ' + c.name_footnotes.join(', ') : '', r?.footnotes?.length ? 'Chú thích rating: ' + r.footnotes.join(', ') : ''].filter(Boolean).join('; ');
                return `
                  <tr>
                    <td class="chem-idx">${idx + 1}</td>
                    <td class="chem-name"><strong>${e(c.name)}</strong></td>
                    <td><span class="${cls}">${e(rLabel)}</span></td>
                    <td class="chem-page">Trang ${c.page}</td>
                    <td class="chem-note-td">${e(note || '—')}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        <p class="chem-note">Trích từ Bảng kháng hóa chất Garlock 2023. Rating A: Ít hoặc không ảnh hưởng; Rating B: Ảnh hưởng nhẹ đến vừa, cần thử nghiệm thực tế; Rating C: Không phù hợp; Dấu gạch: Thiếu dữ liệu.</p>
      </div>`;
    } else if (p.brand === 'Chesterton') {
      chemBody += `
      <div class="chem-table-container">
        <div class="chem-table-header">
          <strong>Khuyến nghị môi chất & Dải pH A.W. Chesterton</strong>
          <span class="chem-match-count">Dải pH: ${e(p.limits?.ph_range ? 'pH ' + p.limits.ph_range : 'Xem tài liệu TDS')}</span>
        </div>
        <div class="chem-table-scroll">
          <table class="chem-table">
            <thead>
              <tr>
                <th>Môi chất / Ứng dụng</th>
                <th style="width:180px">Khuyến nghị của hãng</th>
                <th>Phạm vi áp dụng</th>
              </tr>
            </thead>
            <tbody>
              ${(p.application_bounds || []).map(b => `
                <tr>
                  <td><strong>${e(b.media)}</strong></td>
                  <td><span class="${b.status === 'recommended' ? 'chem-badge-pass' : 'chem-badge-fail'}">${b.status === 'recommended' ? '✓ Khuyến nghị sử dụng' : '✗ Hạn chế / Không dùng'}</span></td>
                  <td>${e(p.limits?.ph_range ? 'Toàn dải pH ' + p.limits.ph_range : 'Theo khuyến nghị Chesterton TDS')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <p class="chem-note">Dữ liệu công bố từ tài liệu kỹ thuật chính hãng A.W. Chesterton Company (Mỹ).</p>
      </div>`;
    } else if (p.brand === 'DONIT TESNIT' && p.chemicals && p.chemicals.length) {
      chemBody += `
      <div class="chem-table-container">
        <div class="chem-table-header">
          <div class="chem-search-wrap">
            <svg class="search-icon" viewBox="0 0 24 24" width="16" height="16"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" fill="none"/><path d="m21 21-4.35-4.35" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            <input type="search" class="chem-filter-input" placeholder="Tìm kiếm trong ${p.chemicals.length} môi chất DonPro..." oninput="filterChemTable(this)">
          </div>
          <span class="chem-match-count">${p.chemicals.length} môi chất kiểm nghiệm DonPro 6.0</span>
        </div>
        <div class="chem-table-scroll">
          <table class="chem-table">
            <thead>
              <tr>
                <th style="width:45px">STT</th>
                <th>Tên môi chất (Quốc tế / DonPro)</th>
                <th style="width:170px">Khuyến nghị DonPro</th>
                <th>Điều kiện đánh giá</th>
              </tr>
            </thead>
            <tbody>
              ${p.chemicals.map((c, idx) => `
                <tr>
                  <td class="chem-idx">${idx + 1}</td>
                  <td class="chem-name"><strong>${e(c.title)}</strong></td>
                  <td><span class="${c.status === 'recommended' ? 'chem-badge-pass' : c.status === 'conditional' ? 'chem-badge-review' : 'chem-badge-fail'}">${c.status === 'recommended' ? '✓ Thích hợp (Khuyên dùng)' : c.status === 'conditional' ? '⚠ Tùy điều kiện P, T' : '✗ Không khuyên dùng'}</span></td>
                  <td>${e(c.status === 'recommended' ? 'Kháng hóa chất tốt trong dải p-T cho phép' : c.status === 'conditional' ? 'Cần tính toán nhiệt độ & nồng độ trên DonPro' : 'Tác động ăn mòn hoặc phá hủy vật liệu')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <p class="chem-note">Dữ liệu kiểm nghiệm từ cơ sở dữ liệu hóa chất DonPro 6.0 (DONIT TESNIT d.o.o. - Slovenia). Luôn đối chiếu nồng độ, nhiệt độ và áp suất với biểu đồ p–T của vật liệu.</p>
      </div>`;
    }
    else if (p.brand === 'FRENZELIT' && extra.frenzelit_pt) {
      /* Không có thang A/B/C: liệt kê môi chất kèm đường cong p–T riêng của chính mã này. */
      const fz = extra.frenzelit_pt;
      const link = fz.links[p.id] || [];
      const rows = fz.media.map((m, i) => ({ m, pr: link[i] >= 0 ? fz.profiles[link[i]] : null }));
      const withCurve = rows.filter(r => r.pr).length;
      chemBody += `
      <div class="chem-table-container">
        <div class="chem-table-header">
          <div class="chem-search-wrap">
            <svg class="search-icon" viewBox="0 0 24 24" width="16" height="16"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" fill="none"/><path d="m21 21-4.35-4.35" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            <input type="search" class="chem-filter-input" placeholder="Tìm trong ${fz.media.length} môi chất novaDISC..." oninput="filterChemTable(this)">
          </div>
          <span class="chem-match-count">${withCurve}/${fz.media.length} môi chất có đường cong p–T cho ${e(p.style)}</span>
        </div>
        <div class="chem-table-scroll">
          <table class="chem-table">
            <thead>
              <tr>
                <th style="width:45px">STT</th>
                <th>Môi chất (nguyên văn novaDISC)</th>
                <th style="width:130px">Công thức</th>
                <th style="width:210px">Đường cong p–T cho mã này</th>
                <th>Ghi chú nguồn</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map((r, idx) => `
                <tr>
                  <td class="chem-idx">${idx + 1}</td>
                  <td class="chem-name"><strong>${e(r.m.name)}</strong></td>
                  <td>${e(r.m.formula || '—')}</td>
                  <td>${r.pr
                    ? `<span class="chem-badge-pass">${r.pr.tmin} … ${r.pr.tmax} °C · đỉnh ${r.pr.peak} bar</span>`
                    : `<span class="chem-badge-nodata">Không có đường cong (${e(r.m.status)})</span>`}</td>
                  <td>${e((r.m.notes || []).join(' ') || '—')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <p class="chem-note">Frenzelit KHÔNG dùng thang A/B/C. Mỗi môi chất có đường cong áp suất–nhiệt độ riêng, lấy trực tiếp từ selector novaDISC (database ${e(fz.database_version)}/program ${e(fz.program_version)}, ${e(fz.scope?.country || '')}/group ${e(String(fz.scope?.country_group ?? ''))}, normal range, TA Luft = ${fz.scope?.ta_luft_filter ? 'true' : 'false'}, thu thập ${e(String(fz.collected_at || '').slice(0, 10))}). "Không có đường cong" là THIẾU DỮ LIỆU, không phải kết luận không tương thích. Dải nhiệt độ và đỉnh áp suất của một đường cong không áp dụng đồng thời — chọn môi chất trong STAMP để tra đúng điểm. Giữ nguyên nồng độ, trạng thái và ghi chú của môi chất; fluorine có yêu cầu kỹ thuật riêng, oxygen có lưu ý BAM, pH không thay thế đánh giá hóa chất.</p>
      </div>`;
    }
    else if (CATALOGUE_BRANDS.indexOf(p.brand) >= 0 && p.chemicals && p.chemicals.length) {
      const rated = p.chemicals.filter(c => c.rating).length;
      const catLabel = p.catalogue_label || ('catalogue ' + p.brand);
      /* Bảng thử ngâm của TOMBO có ghi nồng độ/nhiệt độ/thời gian; bảng A/B/C thì không. */
      const hasCond = p.chemicals.some(c => c.concentration || c.temperature_c != null || c.duration_days != null);
      const condCell = c => [c.concentration, c.temperature_c != null ? c.temperature_c + ' °C' : null,
        c.duration_days != null ? c.duration_days + ' ngày' : null].filter(Boolean).join(' · ') || '—';
      const badge = c => c.rating === 'A' ? '<span class="chem-badge-pass">A · Phù hợp theo bảng</span>'
        : c.rating === 'B' ? '<span class="chem-badge-review">B · Phụ thuộc điều kiện</span>'
        : c.rating === 'C' ? '<span class="chem-badge-fail">C · Không phù hợp</span>'
        : '<span class="chem-badge-nodata">— · Ô trống trong nguồn</span>';
      chemBody += `
      <div class="chem-table-container">
        <div class="chem-table-header">
          <div class="chem-search-wrap">
            <svg class="search-icon" viewBox="0 0 24 24" width="16" height="16"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" fill="none"/><path d="m21 21-4.35-4.35" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            <input type="search" class="chem-filter-input" placeholder="Tìm trong ${p.chemicals.length} môi chất của bảng ${e(p.brand)}..." oninput="filterChemTable(this)">
          </div>
          <span class="chem-match-count">Cột ${e(p.chemical_column)} · ${rated}/${p.chemicals.length} ô có mức A/B/C</span>
        </div>
        <div class="chem-table-scroll">
          <table class="chem-table">
            <thead>
              <tr>
                <th style="width:45px">STT</th>
                <th>Tên môi chất (nguyên văn catalogue)</th>
                <th style="width:120px">Công thức trích</th>
                ${hasCond ? '<th style="width:170px">Điều kiện thử in trong nguồn</th>' : ''}
                <th style="width:190px">Mức đánh giá</th>
                <th style="width:150px">Nguồn</th>
              </tr>
            </thead>
            <tbody>
              ${p.chemicals.map((c, idx) => `
                <tr>
                  <td class="chem-idx">${idx + 1}</td>
                  <td class="chem-name"><strong>${e(c.title)}</strong></td>
                  <td>${e(c.formula || '—')}</td>
                  ${hasCond ? `<td>${e(condCell(c))}</td>` : ''}
                  <td>${badge(c)}</td>
                  <td>${e(c.source || '—')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <p class="chem-note">Bảng kháng hóa chất in trong ${e(catLabel)}, đọc theo đúng cột ${e(p.chemical_column)}. Ô trống được giữ nguyên là chưa có mức đánh giá, không phải "phù hợp". ${hasCond ? 'Đây là phép thử ngâm với nồng độ, nhiệt độ và thời gian ghi ở cột bên; phép ngâm KHÔNG bảo đảm tuổi thọ trong ứng dụng thực tế.' : 'Catalogue không nêu nhiệt độ và nồng độ thử chung; nồng độ ghi trong tên môi chất không áp dụng cho mọi nồng độ khác.'} Không suy mức đánh giá sang mã khác. Công thức trích từ chữ có thể sai thứ tự chỉ số — ảnh trang nguồn là bản gốc để đối chiếu.${(p.prohibitions || []).length ? ' <strong>Điều kiện cấm in trên trang sản phẩm được ưu tiên hơn mức thử thuận lợi trong bảng:</strong> ' + p.prohibitions.map(x => e(x.text)).join(' ') : ''}</p>
      </div>`;
    }
    else if (CATALOGUE_BRANDS.indexOf(p.brand) >= 0) {
      chemBody += `<p class="chem-note">${e(p.catalogue_label || 'Catalogue ' + p.brand)} không có cột kháng hóa chất riêng cho ${e(p.style)}. Không dùng cột của mã khác thay thế — thiếu bảng là THIẾU DỮ LIỆU, không phải kết luận không tương thích.` +
        (p.unsuitable_fluids_text ? ` <strong>Môi chất bị loại trừ (nguyên văn nguồn):</strong> ${e(p.unsuitable_fluids_text)}` : '') +
        (p.suitable_fluids_text ? ` <strong>Môi chất phù hợp (nguyên văn nguồn):</strong> ${e(p.suitable_fluids_text)}` : '') +
        ((p.prohibitions || []).length ? ' <strong>Điều kiện cấm:</strong> ' + p.prohibitions.map(x => e(x.text)).join(' ') : '') + '</p>';
    }
    html += section(3, 'Tương thích hóa chất (Bảng tra cứu môi chất chi tiết)', chemBody, true);

    // 4 & 5. Nhiệt độ và Áp suất & Đọc biểu đồ p–T
    let ptChartHtml = '';
    let ptAnalysisHtml = '';
    const hasKlingerChart = p.brand === 'KLINGER' && (p.pt2mm && p.pt2mm.length || p.chart_image || p.local_assets?.chart_image);

    if (hasKlingerChart) {
      const pt2 = (p.pt2mm || []).slice().sort((a,b) => Number(a.key) - Number(b.key));
      const temps = pt2.map(x => Number(x.key));
      const press = pt2.map(x => Number(x.value));
      const tMin = Math.min(...temps);
      const tMax = Math.max(...temps);
      const pMax = Math.max(...press);
      const roomPt = pt2.find(x => Number(x.key) >= 20) || pt2[0];
      const pRoom = roomPt ? Number(roomPt.value) : pMax;

      ptChartHtml = `
      <div class="pt-diagram-card">
        <div class="pt-diagram-header">
          <strong>Biểu đồ nhiệt độ – áp suất chính hãng KLINGER (pT-Diagram)</strong>
          <span>Đường cong chuẩn kiểm nghiệm tại độ dày 2.0 mm</span>
        </div>
        <div class="pt-img-wrap">
          ${image(p, 'chart_image', false)}
        </div>
      </div>
      <div class="pt-areas-grid">
        <div class="pt-area-card area-1">
          <span class="area-badge badge-1">VÙNG 1 · AN TOÀN SỬ DỤNG</span>
          <strong>Sử dụng thông thường</strong>
          <p>Vật liệu gioăng thích hợp sử dụng trong điều kiện kháng hóa chất đối với môi chất vận hành.</p>
        </div>
        <div class="pt-area-card area-2">
          <span class="area-badge badge-2">VÙNG 2 · CẦN ĐÁNH GIÁ</span>
          <strong>Khuyến nghị tính toán</strong>
          <p>Có thể phù hợp, khuyến nghị thực hiện kiểm tra kỹ thuật chuyên sâu bằng phần mềm KLINGER®expert.</p>
        </div>
        <div class="pt-area-card area-3">
          <span class="area-badge badge-3">VÙNG 3 · HẠN CHẾ CỰC ĐẠI</span>
          <strong>Không lắp đặt tùy tiện</strong>
          <p>Không được lắp đặt gioăng nếu chưa có đánh giá kỹ thuật và xác nhận bằng văn bản từ kỹ sư hãng.</p>
        </div>
      </div>
      <div class="pt-curve-table-wrap">
        <h4>Bảng thông số đọc từ đường cong biểu đồ p–T (${label(p.title)} · Độ dày 2.0 mm)</h4>
        <table class="pt-curve-table">
          <thead>
            <tr>
              <th>Nhiệt độ vận hành (°C)</th>
              <th>Áp suất tối đa cho phép (bar)</th>
              <th>Giới hạn vùng biểu đồ</th>
            </tr>
          </thead>
          <tbody>
            ${pt2.filter(pt => Number(pt.value) > 0 || Number(pt.key) === tMax).map(pt => `
              <tr>
                <td><strong>${Number(pt.key) > 0 ? '+' : ''}${pt.key} °C</strong></td>
                <td><strong style="color:var(--g-blue)">${pt.value} bar</strong></td>
                <td><span class="${Number(pt.key) <= 150 ? 'chem-badge-pass' : 'chem-badge-review'}">${Number(pt.key) <= 150 ? 'Vùng 1 (Thích hợp)' : 'Vùng 2 (Cần tính toán)'}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <p class="chem-note"><strong>Quy tắc độ dày theo biểu đồ KLINGER:</strong> Độ dày mỏng hơn (1.0 mm) có diện tích tiếp xúc biên nhỏ hơn, cho khả năng chịu nhiệt và áp suất cao hơn; độ dày 3.0 mm làm tăng lực đẩy thủy tĩnh, yêu cầu giảm áp suất vận hành theo đường cong dưới.</p>`;
    } else if (p.brand === 'Garlock') {
      const ptByThick = p.limits?.pt_by_thickness || {};
      ptChartHtml = `
      <div class="pt-curve-table-wrap">
        <h4>Quy tắc nhiệt độ & áp suất P×T theo độ dày tấm Garlock</h4>
        <table class="pt-curve-table garlock-pt-table">
          <thead>
            <tr>
              <th>Độ dày tấm gioăng</th>
              <th>Tích số P×T tối đa cho phép</th>
              <th>Áp suất trần riêng lẻ</th>
              <th>Nhiệt độ đỉnh tối đa</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>0.8 mm (1/32")</strong></td>
              <td><strong style="color:var(--g-blue)">${ptByThick['0.8'] ? ptByThick['0.8'].toLocaleString('vi-VN') + ' bar·°C' : '12.000 bar·°C'}</strong></td>
              <td><strong>${p.limits?.pressure_max_bar || '—'} bar</strong></td>
              <td><strong>${p.limits?.temperature_max_c || '—'} °C</strong></td>
            </tr>
            <tr>
              <td><strong>1.6 mm (1/16")</strong></td>
              <td><strong style="color:var(--g-blue)">${ptByThick['1.6'] ? ptByThick['1.6'].toLocaleString('vi-VN') + ' bar·°C' : '12.000 bar·°C'}</strong></td>
              <td><strong>${p.limits?.pressure_max_bar || '—'} bar</strong></td>
              <td><strong>${p.limits?.temperature_max_c || '—'} °C</strong></td>
            </tr>
            <tr>
              <td><strong>3.2 mm (1/8")</strong></td>
              <td><strong style="color:var(--g-blue)">${ptByThick['3.2'] ? ptByThick['3.2'].toLocaleString('vi-VN') + ' bar·°C' : '8.600 bar·°C'}</strong></td>
              <td><strong>${p.limits?.pressure_max_bar || '—'} bar</strong></td>
              <td><strong>${p.limits?.temperature_max_c || '—'} °C</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="chem-note">Theo tài liệu kỹ thuật Garlock GSK 3-1, giới hạn P và T riêng lẻ không đạt đồng thời ở hai cực đại. Tích số P (bar) × T (°C) không được vượt quá ngưỡng giới hạn của độ dày tương ứng.</p>`;
    } else if (p.brand === 'Chesterton') {
      ptChartHtml = `
      <div class="pt-curve-table-wrap">
        <h4>Giới hạn nhiệt độ & áp suất chính hãng A.W. Chesterton</h4>
        <table class="pt-curve-table">
          <thead>
            <tr>
              <th>Chỉ tiêu vận hành</th>
              <th>Giá trị công bố hãng</th>
              <th>Điều kiện áp dụng</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Nhiệt độ liên tục</strong></td>
              <td><strong style="color:var(--g-blue)">${p.limits?.temperature_continuous_c != null ? p.limits.temperature_continuous_c + ' °C' : 'Xem datasheet'}</strong></td>
              <td>Vận hành ổn định dài hạn</td>
            </tr>
            <tr>
              <td><strong>Nhiệt độ đỉnh tối đa</strong></td>
              <td><strong style="color:var(--g-blue)">${p.limits?.temperature_max_c != null ? p.limits.temperature_max_c + ' °C' : 'Xem datasheet'}</strong></td>
              <td>Ngắn hạn / Không oxy hóa lên tới 870 °C (với Graphite)</td>
            </tr>
            <tr>
              <td><strong>Áp suất cực đại riêng lẻ</strong></td>
              <td><strong style="color:var(--g-blue)">${p.limits?.pressure_max_bar != null ? p.limits.pressure_max_bar + ' bar' : 'Xem datasheet'}</strong></td>
              <td>Thử áp tĩnh tại nhiệt độ phòng</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="chem-note">Tài liệu Chesterton công bố trần T và P độc lập. Không kết luận phù hợp đồng thời ở 2 cực đại nếu chưa đối chiếu bu-lông và mặt bích.</p>`;
    } else if (p.brand === 'DONIT TESNIT' && (p.pt_diagrams || p.pt_curves || p.pt2mm?.length || p.local_assets?.chart_image)) {
      const pt2 = (p.pt2mm || []).slice().sort((a,b) => Number(a.key) - Number(b.key));
      const ptCurves = p.pt_curves || {};
      const thicknesses = Object.keys(ptCurves).sort((a,b) => Number(a) - Number(b));
      const hasChartImg = !!(p.local_assets?.chart_image || p.chart_image);
      const diag = p.pt_diagrams;
      
      let donitSvgCards = '';
      if (diag && diag.charts && diag.charts.length) {
        function makeSvg(chart, w, h) {
          const padL = 40, padR = 14, padT = 28, padB = 36;
          const plotW = w - padL - padR, plotH = h - padT - padB;
          const tMin = -50, tMax = chart.max_t || 300;
          const pMin = 0, pMax = chart.max_p || 120;
          
          const toX = t => padL + (t - tMin) / (tMax - tMin) * plotW;
          const toY = pr => padT + plotH - (pr - pMin) / (pMax - pMin) * plotH;
          
          const tStep = (tMax - tMin) <= 350 ? 50 : 100;
          const tTicks = [];
          for (let t = tMin; t <= tMax; t += tStep) tTicks.push(t);
          
          const pStep = pMax <= 140 ? 20 : 40;
          const pTicks = [];
          for (let pr = 0; pr <= pMax; pr += pStep) pTicks.push(pr);
          
          let svg = `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" class="donit-pt-svg" xmlns="http://www.w3.org/2000/svg" style="font-family:'Google Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;user-select:none;">`;
          svg += `<rect width="${w}" height="${h}" fill="#ffffff" rx="6" stroke="#e2e8f0" stroke-width="1" />`;
          svg += `<text x="${padL}" y="18" font-size="11.5" font-weight="600" fill="#0f172a" stroke="none">${escape(chart.title)}</text>`;
          if (chart.tightness) {
            svg += `<text x="${w - padR}" y="18" font-size="9" font-weight="400" fill="#64748b" text-anchor="end" stroke="none">${escape(chart.tightness)}</text>`;
          }
          svg += `<rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="#f8fafc" stroke="none" />`;
          
          pTicks.forEach(pr => {
            const y = toY(pr);
            svg += `<line x1="${padL}" y1="${y}" x2="${padL + plotW}" y2="${y}" stroke="#e2e8f0" stroke-width="0.7" fill="none" />`;
            svg += `<text x="${padL - 5}" y="${y + 3}" font-size="8" font-weight="400" fill="#64748b" text-anchor="end" stroke="none">${pr}</text>`;
          });
          tTicks.forEach(t => {
            const x = toX(t);
            svg += `<line x1="${x}" y1="${padT}" x2="${x}" y2="${padT + plotH}" stroke="#e2e8f0" stroke-width="0.7" fill="none" />`;
            svg += `<text x="${x}" y="${padT + plotH + 12}" font-size="8" font-weight="400" fill="#64748b" text-anchor="middle" stroke="none">${t}</text>`;
          });
          
          svg += `<text transform="rotate(-90)" x="-${padT + plotH / 2}" y="11" font-size="8.5" font-weight="500" fill="#475569" text-anchor="middle" stroke="none">Pressure [bar]</text>`;
          svg += `<text x="${padL + plotW / 2}" y="${h - 6}" font-size="8.5" font-weight="500" fill="#475569" text-anchor="middle" stroke="none">Temperature [°C]</text>`;
          
          const cond = chart.conditional || [];
          const gen = chart.general || [];
          
          if (cond && cond.length >= 2) {
            const firstT = cond[0][0];
            const ptsStr = `${toX(firstT)},${toY(0)} ` + cond.map(pt => `${toX(pt[0]).toFixed(1)},${toY(pt[1]).toFixed(1)}`).join(' ') + ` ${toX(firstT)},${toY(0)}`;
            svg += `<polygon points="${ptsStr}" fill="#6892b5" opacity="0.9" stroke="#1e293b" stroke-width="0.8" />`;
          }
          
          if (gen.length && cond.length) {
            const genMaxT = Math.max(...gen.map(pt => pt[0]));
            const condMaxT = Math.max(...cond.map(pt => pt[0]));
            if (condMaxT > genMaxT) {
              const condBeyond = cond.filter(pt => pt[0] >= genMaxT);
              if (condBeyond.length) {
                let pSplit = 0;
                for (let i = 0; i < cond.length - 1; i++) {
                  if (cond[i][0] <= genMaxT && genMaxT <= cond[i + 1][0]) {
                    const [t1, p1] = cond[i], [t2, p2] = cond[i + 1];
                    pSplit = t2 !== t1 ? p1 + (p2 - p1) * (genMaxT - t1) / (t2 - t1) : p1;
                    break;
                  }
                }
                const limPts = [`${toX(genMaxT).toFixed(1)},${toY(0).toFixed(1)}`, `${toX(genMaxT).toFixed(1)},${toY(pSplit).toFixed(1)}`]
                  .concat(condBeyond.map(pt => `${toX(pt[0]).toFixed(1)},${toY(pt[1]).toFixed(1)}`))
                  .concat([`${toX(genMaxT).toFixed(1)},${toY(0).toFixed(1)}`]);
                svg += `<polygon points="${limPts.join(' ')}" fill="#d0dfec" stroke="#1e293b" stroke-width="0.8" />`;
              }
            }
          }
          
          if (gen && gen.length >= 2) {
            const firstT = gen[0][0];
            const ptsStr = `${toX(firstT)},${toY(0)} ` + gen.map(pt => `${toX(pt[0]).toFixed(1)},${toY(pt[1]).toFixed(1)}`).join(' ') + ` ${toX(firstT)},${toY(0)}`;
            svg += `<polygon points="${ptsStr}" fill="#0b3c5d" stroke="#1e293b" stroke-width="0.8" />`;
          }
          
          svg += `<rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="none" stroke="#94a3b8" stroke-width="0.8" />`;
          svg += `</svg>`;
          return svg;
        }

        donitSvgCards = `
        <div class="pt-diagram-card donit-pt-card">
          <div class="pt-diagram-header">
            <div>
              <strong style="font-size:14px;color:#0f172a;">P-T DIAGRAMS (${escape(diag.standard || 'EN 1514-1, Type IBC, PN 40, DIN 28091-2 / 3.8, 2 mm')})</strong>
              <div style="font-size:12px;color:#64748b;margin-top:2px;">Biểu đồ quan hệ nhiệt độ – áp suất cho phép theo tiêu chuẩn kiểm nghiệm châu Âu (Độ dày 2.0 mm)</div>
            </div>
          </div>
          <div class="donit-pt-charts-grid" style="display:grid;grid-template-columns:repeat(auto-fit, minmax(290px, 1fr));gap:14px;margin-top:12px;">
            ${diag.charts.map(c => `
              <div class="donit-chart-wrap" style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:10px;box-shadow:0 1px 3px rgba(0,0,0,0.04);">
                ${makeSvg(c, 320, 230)}
              </div>
            `).join('')}
          </div>
          <div class="donit-pt-legend-box" style="margin-top:16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px 16px;">
            <strong style="display:block;font-size:12px;color:#334155;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:8px;">Legend / Chú giải cấp độ phù hợp:</strong>
            <div style="display:flex;flex-direction:column;gap:8px;font-size:12px;color:#334155;line-height:1.45;">
              <div style="display:flex;align-items:flex-start;gap:8px;">
                <span style="display:inline-block;width:16px;height:16px;border-radius:50%;background:#0b3c5d;flex-shrink:0;margin-top:1px;"></span>
                <div><strong>General suitability (Thích hợp thông thường)</strong> — Vận hành an toàn theo tiêu chuẩn lắp đặt và tương thích hóa chất thông thường.</div>
              </div>
              <div style="display:flex;align-items:flex-start;gap:8px;">
                <span style="display:inline-block;width:16px;height:16px;border-radius:50%;background:#6892b5;flex-shrink:0;margin-top:1px;"></span>
                <div><strong>Conditional suitability (Thích hợp có điều kiện)</strong> — Cần các biện pháp kỹ thuật đảm bảo hiệu suất mối nối gioăng và kiểm soát lực siết. Khuyến nghị tư vấn kỹ thuật.</div>
              </div>
              <div style="display:flex;align-items:flex-start;gap:8px;">
                <span style="display:inline-block;width:16px;height:16px;border-radius:50%;background:#d0dfec;border:1px solid #cbd5e1;flex-shrink:0;margin-top:1px;"></span>
                <div><strong>Limited suitability (Thích hợp hạn chế)</strong> — Bắt buộc phải có tư vấn và phê duyệt kỹ thuật chuyên sâu từ DONIT d.o.o.</div>
              </div>
            </div>
            <p style="margin:12px 0 0;font-size:11px;color:#64748b;line-height:1.4;border-top:1px solid #e2e8f0;padding-top:10px;">
              <strong>Lưu ý kỹ thuật:</strong> Biểu đồ P-T chỉ định sự kết hợp áp suất trong và nhiệt độ vận hành tối đa có thể tác dụng đồng thời lên gioăng ở độ dày tiêu chuẩn 2.0 mm (EN 1514-1, Type IBC, PN 40, DIN 28091-2 / 3.8). Tấm có độ dày mỏng hơn (0.5 mm, 1.0 mm, 1.5 mm) sẽ có đặc tính P-T tốt hơn.
            </p>
          </div>
        </div>`;
      }
      
      ptChartHtml = donitSvgCards + `
      <div class="pt-areas-grid" style="margin-top:16px;">
        <div class="pt-area-card area-1">
          <span class="area-badge badge-1">VÙNG 1 · AN TOÀN VẬN HÀNH</span>
          <strong>Sử dụng thông thường</strong>
          <p>Áp suất và nhiệt độ nằm hoàn toàn dưới đường cong đặc tính của độ dày tương ứng. Vật liệu an toàn khi kháng hóa chất phù hợp.</p>
        </div>
        <div class="pt-area-card area-2">
          <span class="area-badge badge-2">VÙNG 2 · CẦN TÍNH TOÁN DONPRO</span>
          <strong>Kiểm tra kỹ thuật chuyên sâu</strong>
          <p>Tiến gần đến ngưỡng giới hạn trần. Bắt buộc kiểm tra lực siết bu-lông, độ kín khí và tính toán bằng phần mềm DonPro 6.0.</p>
        </div>
        <div class="pt-area-card area-3">
          <span class="area-badge badge-3">VÙNG 3 · KHÔNG ĐƯỢC PHÉP</span>
          <strong>Vượt quá trần vật liệu</strong>
          <p>Vượt quá giới hạn nhiệt độ hoặc áp suất của vật liệu. Nguy cơ rò rỉ hoặc thổi bung gioăng nghiêm trọng.</p>
        </div>
      </div>`;
      
      if (thicknesses.length && pt2.length) {
        ptChartHtml += `
        <div class="pt-curve-table-wrap" style="margin-top:16px;">
          <h4>Bảng giới hạn áp suất tối đa (bar / MPa) theo nhiệt độ & độ dày tấm (Đọc từ DonPro 6.0)</h4>
          <table class="pt-curve-table">
            <thead>
              <tr>
                <th>Nhiệt độ vận hành (°C)</th>
                ${thicknesses.map(th => `<th>Độ dày ${th} mm</th>`).join('')}
                <th>Đánh giá vận hành</th>
              </tr>
            </thead>
            <tbody>
              ${pt2.map(pt => {
                const t = Number(pt.key);
                return `
                <tr>
                  <td><strong>${t > 0 ? '+' : ''}${t} °C</strong></td>
                  ${thicknesses.map(th => {
                    const pts = ptCurves[th] || [];
                    const match = pts.find(x => Math.abs(x.temperature - t) < 1);
                    const val = match ? match.sigma : 0;
                    return `<td><strong style="color:${val > 0 ? 'var(--g-blue)' : '#94a3b8'}">${val > 0 ? val + ' bar' : '—'}</strong></td>`;
                  }).join('')}
                  <td><span class="${t <= 150 ? 'chem-badge-pass' : 'chem-badge-review'}">${t <= 150 ? 'Vùng 1 (An toàn)' : 'Vùng 2 (Kiểm tra DonPro)'}</span></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>`;
      }
      
      ptChartHtml += `<p class="chem-note" style="margin-top:12px;"><strong>Dữ liệu trích xuất chính thức từ phần mềm DonPro 6.0 (DONIT TESNIT d.o.o. - Slovenia):</strong> Đường cong xác định áp suất làm việc tối đa (bar/MPa) tại từng dải nhiệt độ. Khi nhiệt độ tăng, độ bền nén của gioăng giảm dần. Độ dày mỏng hơn (0.5mm, 1.0mm) cho khả năng chịu nhiệt và áp suất cao hơn đáng kể so với tấm dày (3.0mm).</p>`;
    }

    // 4. Nhiệt độ
    html += section(4, 'Nhiệt độ (Giới hạn vận hành & điều kiện)', tbl(
      row('Nhiệt độ tối thiểu (T min)', prof.temperature_profile.tMin != null ? prof.temperature_profile.tMin + ' °C' : (prof.temperature_profile.tMinLabel || 'Chưa xác minh')) +
      row('Nhiệt độ liên tục (T continuous)', prof.temperature_profile.tCont != null ? prof.temperature_profile.tCont + ' °C' : (prof.temperature_profile.tContLabel || 'Chưa xác minh')) +
      row('Nhiệt độ đỉnh ngắn hạn (T max)', prof.temperature_profile.tMax != null ? prof.temperature_profile.tMax + ' °C' : (prof.temperature_profile.tMaxLabel || 'Chưa xác minh')) +
      row('Điều kiện áp dụng nhiệt độ', prof.temperature_profile.tConditions || 'Xem tài liệu hãng')
    ), true);

    // 5. Áp suất & Đọc biểu đồ p–T
    /* Frenzelit: đường cong số của đúng môi chất đang chọn trong STAMP. */
    let fzCurveHtml = '';
    if (p.brand === 'FRENZELIT' && extra.frenzelit_pt) {
      const fz = extra.frenzelit_pt;
      const med = form.medium;
      if (!med) {
        fzCurveHtml = '<p class="detail-note">Chọn môi chất trong STAMP để xem đường cong áp suất–nhiệt độ của đúng môi chất đó. Frenzelit không có một đường cong chung cho mọi môi chất.</p>';
      } else {
        const key = normalize(med.title).replace(/[^a-z0-9]/g, '');
        const idx = fz.media.findIndex(m => m.key === key);
        const pr = idx >= 0 && (fz.links[p.id] || [])[idx] >= 0 ? fz.profiles[fz.links[p.id][idx]] : null;
        if (idx < 0) fzCurveHtml = `<p class="detail-note">Môi chất "${e(med.title)}" không có trong ${fz.media.length} môi chất của novaDISC. Không suy từ môi chất gần giống.</p>`;
        else if (!pr) fzCurveHtml = `<p class="detail-note">novaDISC không trả đường cong của ${e(p.style)} cho "${e(fz.media[idx].name)}" (trạng thái nguồn: ${e(fz.media[idx].status)}). Đây là thiếu dữ liệu, không phải kết luận không tương thích.</p>`;
        else fzCurveHtml =
          `<p style="margin:10px 0 4px"><strong>Đường cong novaDISC cho "${e(fz.media[idx].name)}"</strong> · ${pr.tmin} … ${pr.tmax} °C · đỉnh ${pr.peak} bar` +
          (pr.pmax_meta != null && pr.pmax_meta !== pr.peak ? ` · pmax metadata ${pr.pmax_meta} bar` : '') + '</p>' +
          `<table><tr><th>Nhiệt độ (°C)</th>${pr.pts.map(q => `<td>${q[0]}</td>`).join('')}</tr>` +
          `<tr><th>Áp suất (bar)</th>${pr.pts.map(q => `<td>${q[1]}</td>`).join('')}</tr></table>` +
          ((pr.issues || []).length ? '<p>' + pr.issues.map(x => gapTag('Bất nhất nguồn của đường cong: ' + x)).join(' ') + '</p>' : '') +
          '<p class="detail-note">Điểm số lấy trực tiếp từ selector của hãng, giữ nguyên thứ tự gốc (không sắp xếp lại). Đỉnh áp suất chỉ đạt trong một khoảng nhiệt độ nhất định — không đọc dải nhiệt độ và đỉnh áp suất như một điểm vận hành.</p>';
      }
    }
    html += section(5, 'Áp suất & Quan hệ nhiệt độ – áp suất (Biểu đồ p–T & Quy tắc)', tbl(
      row('Áp suất cực đại riêng lẻ (P max)', prof.pressure_pt_profile.pMax != null ? prof.pressure_pt_profile.pMax + ' bar'
        : (prof.pressure_pt_profile.pMaxLabel || (p.brand === 'FRENZELIT' ? 'Không công bố trần dùng chung — tra theo đường cong của từng môi chất' : 'Chưa xác minh'))) +
      row('Phương pháp xác định quan hệ p–T', prof.pressure_pt_profile.ptType) +
      row('Quy tắc đánh giá', prof.pressure_pt_profile.ptDesc)
    ) + fzCurveHtml + ptChartHtml, true);

    // 6. Yêu cầu lắp đặt
    const toText = v => Array.isArray(v) ? v.join(', ') : (v || '');
    html += section(6, 'Yêu cầu lắp đặt', tbl(
      row('Loại mặt bích', toText(prof.installation_requirements.flangeTypes) || 'Theo tiêu chuẩn EN/ASME') +
      row('Lực siết bu-lông', prof.installation_requirements.boltTorque || 'Theo hướng dẫn hãng')
    ) + (prof.installation_requirements.installationNotes.length ? `<p>${prof.installation_requirements.installationNotes.map(n => e(n)).join('<br>')}</p>` : ''));

    // 7. Quy cách sản phẩm
    let dimBody = tbl(
      row('Độ dày có sẵn', toText(prof.dimensions_spec.thicknesses) || 'Chưa có dữ liệu') +
      row('Khổ tấm', toText(prof.dimensions_spec.sheetSizes) || 'Theo quy cách hãng')
    );
    if (p.dimensions?.conditions?.length) {
      dimBody += `<ul style="padding-left:16px;margin:8px 0">${p.dimensions.conditions.map(c => `<li>${e(c)}</li>`).join('')}</ul>`;
    }
    if (prof.dimensions_spec.variants.length && prof.dimensions_spec.variants[0].label !== undefined) {
      /* Biến thể là lựa chọn còn phải chốt (elastomer / alloy / cấu hình), không phải mã riêng. */
      dimBody += '<p style="margin:10px 0 4px"><strong>Biến thể in trong nguồn</strong> — còn phải chốt trước khi đặt hàng, không phải sản phẩm riêng:</p>';
      dimBody += prof.dimensions_spec.variants.map(v => {
        const det = (v.details || []).map(([k, val]) => row(k, val)).join('');
        const notes = (v.notes || []).map(n => gapTag(n)).join(' ');
        return `<p style="margin:8px 0 2px"><strong>${e(v.key)}</strong> — ${e(v.label)}${v.source ? ' · ' + e(v.source) : ''}</p>` +
          (det ? tbl(det) : '') + (notes ? '<p>' + notes + '</p>' : '');
      }).join('');
    }
    if (CATALOGUE_BRANDS.indexOf(p.brand) >= 0) {
      dimBody += '<p class="detail-note">Bảng kích thước chi tiết được giữ trong gói dữ liệu nguồn để tra cứu, không đưa vào bộ lọc của ứng dụng.</p>';
    }
    html += section(7, 'Quy cách sản phẩm', dimBody);

    // 8. Chỉ tiêu kỹ thuật
    if (prof.physical_properties.length) {
      const propRows = prof.physical_properties.map(pr => row(
        pr.name + (pr.standard ? ' (' + pr.standard + ')' : ''),
        pr.value + (pr.condition ? ' — ' + pr.condition : '') + (CATALOGUE_BRANDS.indexOf(p.brand) >= 0 && pr.basis ? ' · ' + pr.basis : '')
      )).join('');
      html += section(8, 'Chỉ tiêu kỹ thuật', tbl(propRows));
    } else {
      html += section(8, 'Chỉ tiêu kỹ thuật', '<p>Chưa có dữ liệu chỉ tiêu kỹ thuật cho sản phẩm này.</p>');
    }

    // 8b. Ứng suất ép / hệ số m–y (chỉ khi nguồn có bảng thiết kế)
    if (p.design_criteria && p.design_criteria.length) {
      const dcRows = p.design_criteria.map(d => row(
        (d.thickness_mm != null ? 'Chiều dày ' + d.thickness_mm + ' mm' : 'Chiều dày chưa nêu'),
        `m = ${d.gasket_factor_m != null ? d.gasket_factor_m : 'chưa nêu'} · y = ${d.seating_stress_y || 'chưa nêu'}` +
        (d.seating_stress_y_mpa != null && !/MPa|N\/mm2/i.test(String(d.seating_stress_y || '')) ? ` (tương đương khoảng ${d.seating_stress_y_mpa} MPa)` : '') +
        (d.tightening_liquid_mpa != null ? ` · ứng suất siết khuyến nghị: lỏng ${d.tightening_liquid_mpa} MPa` : '') +
        (d.tightening_gas_mpa != null ? `, khí ${d.tightening_gas_mpa} MPa` : '') +
        (d.conditions ? ' · ' + d.conditions : '') + (d.source ? ' · ' + d.source : '')
      )).join('');
      html += section('8b', 'Ứng suất ép & hệ số gioăng (m, y)', tbl(dcRows) +
        '<p class="detail-note">m là hệ số không thứ nguyên; y là ứng suất ép tối thiểu. y không phải áp suất lưu chất và không phải định mức cho toàn cụm. Bảng chi tiết và bảng tổng hợp của catalogue dùng chiều dày khác nhau — các mức được giữ theo đúng trang nguồn.</p>');
    }

    // 9. Chứng nhận
    if (prof.certifications.length) {
      const certRows = prof.certifications.map(c => row(c.name, (c.org || '') + ' — ' + (c.scope || ''))).join('');
      html += section(9, 'Chứng nhận và công bố đáp ứng', tbl(certRows));
    } else {
      html += section(9, 'Chứng nhận và công bố đáp ứng', '<p>Chưa có chứng nhận hoặc công bố đáp ứng nào đã ghi nhận.</p>');
    }

    // 10. Nguồn dữ liệu
    let srcHtml = '';
    if (prof.data_sources.sources.length) {
      srcHtml += `<ul style="padding-left:16px;margin:4px 0">${prof.data_sources.sources.map(s => `<li>${s.url ? `<a href="${e(s.url + (s.pdf_page ? '#page=' + s.pdf_page : ''))}" target="_blank" rel="noopener noreferrer">${e(s.title || 'Tài liệu nguồn')} ↗</a>` : e(s.title || 'Tài liệu nội bộ')}${s.revision ? ' · ' + e(s.revision) : ''}${s.pdf_page ? ' · trang PDF ' + s.pdf_page : ''}</li>`).join('')}</ul>`;
    }
    if (prof.data_sources.dataGaps.length) {
      srcHtml += prof.data_sources.dataGaps.map(g => gapTag(g)).join('<br>');
    }
    if (prof.data_sources.conflicts.length) {
      srcHtml += `<p><strong>Xung đột nguồn:</strong></p><ul style="padding-left:16px;margin:4px 0">${prof.data_sources.conflicts.map(c => `<li>${e(typeof c === 'string' ? c : JSON.stringify(c))}</li>`).join('')}</ul>`;
    }
    if (CATALOGUE_BRANDS.indexOf(p.brand) >= 0) {
      if (p.source_pages_pdf?.length) {
        srcHtml += `<p><strong>Trang tham chiếu trong catalogue:</strong> PDF ${p.source_pages_pdf.join(', ')}.` +
          (p.brand === 'JEIL' ? ' PDF trang 7 là trang in 08; từ PDF trang 8 trở đi số in = số PDF + 2 do thiếu trang in 09.' : '') + '</p>';
      }
      /* Danh sách file ảnh trang / ảnh sản phẩm trong database là thông tin nội bộ (đường dẫn file), không hiện cho người đọc. */
      if (p.notes?.length) {
        srcHtml += `<p><strong>Ghi chú nguồn:</strong></p><ul style="padding-left:16px;margin:4px 0">${p.notes.map(n => `<li>${e(n)}</li>`).join('')}</ul>`;
      }
      srcHtml += '<p class="detail-note">PDF, chữ trích và ảnh trang là dữ liệu tham chiếu. Ứng dụng không tự kết luận vật liệu phù hợp từ dữ liệu danh mục.</p>';
    }
    html += section(10, 'Nguồn dữ liệu', srcHtml || '<p>Chưa có thông tin nguồn.</p>');

    return html;
  }

  function category(product){
    if(product.brand!=='KLINGER')return product.family;
    if(product.structures.some(x=>/PTFE/.test(x.title)))return 'PTFE';
    if(product.structures.some(x=>/Graphite/.test(x.title)))return 'Graphite';
    if(product.structures.some(x=>/Mica/.test(x.title)))return 'Mica';
    return 'Gioăng sợi';
  }
  function productName(product){
    if(!['KLINGER','Garlock'].includes(product.brand))return {brand:product.brand,name:product.title};
    if(product.brand==='Garlock')return {brand:'GARLOCK · '+product.family,name:product.style};
    const title=decode(product.title);
    const match=title.match(/^(KLINGERSIL®|KLINGER®)\s*(.*)$/);
    return match?{brand:match[1],name:match[2]}:{brand:'KLINGER',name:title};
  }
  function image(product,kind='product_image',lazy=true){
    /* "asset:<khóa>" trỏ vào window.EMBEDDED_ASSETS của bản 1 file: mỗi ảnh dùng chung
       chỉ nhúng base64 một lần thay vì lặp lại cho từng mã dùng chung ảnh đó. */
    let localSrc=product.local_assets?.[kind];
    if(localSrc&&localSrc.indexOf('asset:')===0)localSrc=(window.EMBEDDED_ASSETS||{})[localSrc.slice(6)]||'';
    else if(localSrc&&window.EMBEDDED_ASSETS?.[localSrc])localSrc=window.EMBEDDED_ASSETS[localSrc];
    if(localSrc){
      const altText=kind==='chart_image'?`${label(product.title)} — biểu đồ p-T chính hãng ${escape(product.brand)}`:`${label(product.title)} — ảnh sản phẩm ${escape(product.brand)}`;
      return `<img src="${escape(localSrc)}" data-brand="${escape(product.brand)}" alt="${altText}" title="Bấm để phóng to" class="zoomable-img" width="220" height="150" ${lazy?'loading="lazy"':''} decoding="async">`;
    }
    if(!['KLINGER','Garlock'].includes(product.brand))return `<div class="additional-material" aria-hidden="true"><span>${escape(product.brand)}</span><strong>${escape(product.title)}</strong><small>${escape(product.family)}</small></div>`;
    if(product.brand==='Garlock'){
      return `<div class="garlock-no-image"><span>GARLOCK</span><strong>${escape(product.style)}</strong><small>Chưa có ảnh đã xác minh</small></div>`;
    }
    return '<div class="material-fallback" aria-hidden="true"></div>';
  }
  function option(field,value){return inputOptions[field].find(x=>String(x.value)===String(value))||null;}
  function effectiveForm(){return { ...form, certificate: Array.isArray(form.certificate)?form.certificate:[], tightness: form.tightness||null, thickness: form.thickness||null };}
  function hasFilters(){const active=effectiveForm();return !!(active.medium||active.temperature||active.pressure||active.certificate.length||active.tightness||active.thickness);}
  function saveForm(){
    try{localStorage.setItem(storageKey,JSON.stringify(workflow.serialize(form,step,view)));}catch{}
  }
  function restoreForm(){
    try{
      const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
      const restored=workflow.restore(saved,{medium:id=>media.find(x=>x.id===id)||null,option,certificates:ids=>certificates.filter(x=>ids.includes(x.id))});
      Object.assign(form,restored.form);step=restored.step;view=restored.view;
    }catch{}
  }
  function synchronizeFields(){
    if($('stampApplication')&&$('stampApplication').value!==form.application)$('stampApplication').value=form.application;
    if($('mediumSearch'))$('mediumSearch').value=form.medium?.id||'';
    if($('mediumInput')){
      if(form.medium){
        const chem = getChem(form.medium);
        const formStr = chem.formula && !chem.formula.includes('Hợp chất') ? ' [' + chem.formula + ']' : '';
        const vnStr = chem.vn && chem.vn !== decode(form.medium.title) ? ' · ' + chem.vn : '';
        $('mediumInput').value = decode(form.medium.title) + formStr + vnStr;
      }else{
        $('mediumInput').value='';
      }
    }
    if($('clearMediumBtn'))$('clearMediumBtn').style.display=form.medium?'flex':'none';
    if($('stockStatusSelect'))$('stockStatusSelect').value=form.stockStatus||'all';
    if($('temperature'))$('temperature').value=form.temperature?.value??'';
    if($('pressure'))$('pressure').value=form.pressure?.value??'';
    if($('performance'))$('performance').value=form.tightness?.value??'';
    if($('certificate'))$('certificate').value=form.certificate.length?form.certificate[0].id:'';
    const oneMissing=!!form.temperature!==!!form.pressure;
    if($('defaultNote')){
      $('defaultNote').hidden=!oneMissing;
      $('defaultNote').textContent=form.temperature?'Áp suất đang dùng mặc định 10 bar theo KLINGER.':'Nhiệt độ đang dùng mặc định 20 °C theo KLINGER.';
    }
    if($('gridBtn')){$('gridBtn').classList.toggle('active',view==='grid');$('gridBtn').setAttribute('aria-pressed',String(view==='grid'));}
    if($('tableBtn')){$('tableBtn').classList.toggle('active',view==='table');$('tableBtn').setAttribute('aria-pressed',String(view==='table'));}
    if($('segmentSelect'))$('segmentSelect').value=form.segment;
    document.querySelectorAll('[data-segment-filter]').forEach(el=>el.classList.toggle('active',el.dataset.segmentFilter===form.segment));
    if($('brandSelect'))$('brandSelect').value=form.brand;
    document.querySelectorAll('[data-brand-filter]').forEach(el=>el.classList.toggle('active',el.dataset.brandFilter===form.brand));
    if($('garlockThickness'))$('garlockThickness').value=form.thickness||'';
    if($('showRejected'))$('showRejected').checked=form.showRejected;
  }
  function renderContext(){
    const fields=workflow.context(form);
    if($('stampProgress'))$('stampProgress').textContent=`${fields.filter(x=>x.value).length} / ${fields.length} nhóm thông tin`;
    if($('contextValues'))$('contextValues').innerHTML=fields.map(x=>`<div class="context-item${x.value?' filled':''}"><span class="stamp-letter">${x.letter}</span><div><strong>${x.name}</strong><p>${x.value?(x.key==='medium'?label(x.value):escape(x.value)):'<span class="not-entered">Chưa nhập</span>'}</p>${x.value&&!x.evaluated?'<small>Đã ghi nhận · Chưa đánh giá</small>':''}</div></div>`).join('');
    if($('stampSummary'))$('stampSummary').innerHTML=fields.map(x=>`<div><dt>${x.letter} · ${x.name}</dt><dd>${x.value?(x.key==='medium'?label(x.value):escape(x.value)):'Chưa nhập'}</dd></div>`).join('');
    let note='Ứng dụng được ghi nhận. T/M/P dùng quy tắc riêng của từng hãng. Garlock cần đúng dòng môi chất và độ dày để kiểm tra P×T; thiếu thông tin được giữ ở trạng thái cần đối chiếu.';
    if(!!form.temperature!==!!form.pressure&&['all','KLINGER'].includes(form.brand))note+=form.temperature?' Riêng KLINGER dùng áp suất mặc định 10 bar.':' Riêng KLINGER dùng nhiệt độ mặc định 20 °C.';
    if($('assessmentNote'))$('assessmentNote').textContent=note;
  }
  function chip(key,text,id){return `<button type="button" class="filter-chip" data-clear-filter="${key}" ${id?`data-id="${id}"`:''} aria-label="Bỏ điều kiện ${escape(text)}">${escape(text)}<span aria-hidden="true">×</span></button>`;}
  function renderActiveFilters(){
    const active=effectiveForm();
    let chips=[];
    if(form.medium){
      const chem = getChem(form.medium);
      const formStr = chem.formula && !chem.formula.includes('Hợp chất') ? ' [' + chem.formula + ']' : '';
      chips.push(chip('medium', decode(form.medium.title) + formStr + (chem.vn ? ' (' + chem.vn + ')' : '')));
    }
    if(form.stockStatus&&form.stockStatus!=='all'){
      const lbl=form.stockStatus==='in_stock'?'Tồn kho':'Không';
      chips.push(chip('stockStatus','Tồn kho: '+lbl));
    }
    if(form.temperature)chips.push(chip('temperature',form.temperature.value+' °C'));
    if(form.pressure)chips.push(chip('pressure',form.pressure.value+' bar'));
    if(form.thickness)chips.push(chip('thickness',`Độ dày: ${form.thickness==='other'?'khác':form.thickness+' mm'}`));
    for(const cert of (active.certificate||[]))chips.push(chip('certificate',decode(cert.title),cert.id));
    if(active.tightness)chips.push(chip('tightness',`Hiệu suất ≤ ${active.tightness.value}`));
    if($('activeFilters')){$('activeFilters').hidden=!chips.length;$('activeFilters').innerHTML=chips.join('');}
  }
  const KLINGER_SPECS = {
    '8':  { tMin: -100, tMax: 400, tIdeal: 250, pMax: 100 },
    '33': { tMin: -100, tMax: 400, tIdeal: 250, pMax: 100 },
    '36': { tMin: -50,  tMax: 350, tIdeal: 200, pMax: 100 },
    '9':  { tMin: -100, tMax: 450, tIdeal: 250, pMax: 130 },
    '2':  { tMin: -100, tMax: 400, tIdeal: 250, pMax: 100 },
    '3':  { tMin: -50,  tMax: 200, tIdeal: 150, pMax: 63 },
    '4':  { tMin: -100, tMax: 500, tIdeal: 300, pMax: 100 },
    '6':  { tMin: -100, tMax: 400, tIdeal: 250, pMax: 100 },
    '7':  { tMin: -50,  tMax: 200, tIdeal: 150, pMax: 63 },
    '10': { tMin: -100, tMax: 400, tIdeal: 300, pMax: 100 },
    '11': { tMin: -200, tMax: 260, tIdeal: 200, pMax: 100 },
    '12': { tMin: -200, tMax: 260, tIdeal: 200, pMax: 80 },
    '13': { tMin: -200, tMax: 200, tIdeal: 150, pMax: 60 },
    '14': { tMin: -200, tMax: 260, tIdeal: 200, pMax: 80 },
    '15': { tMin: -200, tMax: 260, tIdeal: 200, pMax: 80 },
    '16': { tMin: -200, tMax: 550, tIdeal: 450, pMax: 100 },
    '17': { tMin: -200, tMax: 550, tIdeal: 450, pMax: 140 },
    '18': { tMin: -200, tMax: 550, tIdeal: 450, pMax: 140 },
    '20': { tMin: 20,   tMax: 900, tIdeal: 800, pMax: 20 },
    '25': { tMin: -100, tMax: 200, tIdeal: 150, pMax: 63 },
    '29': { tMin: -50,  tMax: 250, tIdeal: 180, pMax: 100 },
    '30': { tMin: -50,  tMax: 250, tIdeal: 200, pMax: 100 },
    '31': { tMin: -100, tMax: 150, tIdeal: 100, pMax: 63 },
    '32': { tMin: -50,  tMax: 400, tIdeal: 250, pMax: 130 },
    '49': { tMin: -100, tMax: 200, tIdeal: 150, pMax: 63 },
  };

  function getCardLimits(p) {
    const brand = p.brand;
    const l = p.limits || {};
    let tMin = l.temperature_min_c;
    let tMax = l.temperature_max_c;
    let tIdeal = l.temperature_operating_limit_c ?? l.temperature_continuous_c ?? null;
    let pMax = l.pressure_max_bar;
    let note = 'P×T phụ thuộc độ dày và tài liệu nguồn';

    if (brand === 'KLINGER') {
      const kSpec = KLINGER_SPECS[String(p.id)];
      if (kSpec) {
        tMin = kSpec.tMin;
        tMax = kSpec.tMax;
        tIdeal = kSpec.tIdeal;
        pMax = kSpec.pMax;
      } else {
        const pt = (p.pt2mm && p.pt2mm.length) ? p.pt2mm : (p.pt1mm || []);
        const temps = pt.map(x => Number(x.key)).filter(n => !isNaN(n) && n > -300);
        const press = pt.map(x => Number(x.value)).filter(n => !isNaN(n));
        tMin = temps.length ? Math.min(...temps) : -100;
        tMax = temps.length ? Math.max(...temps) : 400;
        tIdeal = Math.round(tMax * 0.7);
        pMax = press.length ? Math.max(...press) : 100;
      }
      note = 'Đường cong p–T kiểm nghiệm tiêu chuẩn KLINGER';
    } else if (brand === 'Garlock') {
      const a = assessments.get(p.id);
      const r = a?.chemical?.rating;
      if (r) {
        note = 'Hóa chất: ' + (r.raw || r.rating || 'thiếu dữ liệu');
      } else {
        note = 'P×T phụ thuộc độ dày và tài liệu nguồn';
      }
    } else if (brand === 'DONIT TESNIT') {
      note = 'Đường cong p–T kiểm nghiệm DonPro 6.0';
    } else if (brand === 'Champion') {
      note = 'Tiêu chuẩn thử nghiệm IS 2712 / BS 7531';
    } else if (brand === 'Chesterton') {
      note = 'Thông số chính hãng A.W. Chesterton (Mỹ)';
    }

    let pMaxOverride = null;
    if (brand === 'FRENZELIT') {
      /* Áp suất của Frenzelit phụ thuộc môi chất: không hiển thị một con số Pmax chung. */
      const s = p.pt_summary;
      if (tMin == null && s) tMin = s.curve_t_min_c;
      if (tMax == null && s) tMax = s.curve_t_max_c;
      if (pMax == null) pMaxOverride = s ? `theo môi chất (đỉnh ${s.curve_p_peak_bar} bar)` : 'theo môi chất';
      note = (p.product_line ? p.product_line + ' · ' : '') +
        (s ? `${s.profiles} đường cong p–T theo môi chất (novaDISC)` : 'chưa có đường cong p–T') +
        ' · dải nhiệt độ là biên các đường cong, không phải điểm vận hành';
    }
    if (CATALOGUE_BRANDS.indexOf(brand) >= 0) {
      /* Catalogue tách nhiệt độ liên tục khỏi đỉnh ngắn hạn; nhãn thẻ phải nói rõ.
         Khi nguồn chỉ có trần kèm điều kiện (ví dụ graphite: môi trường oxy hóa),
         dùng đúng biên đó và ghi tên điều kiện. */
      const env = l.conditional_envelope || null;
      let envNote = '';
      if (tMax == null && l.peak_temperature_c != null) tMax = l.peak_temperature_c;
      if (tMax == null && env && env.temperature_max_c != null) {
        tMax = env.temperature_max_c;
        if (tMin == null && env.temperature_min_c != null) tMin = env.temperature_min_c;
        envNote = ` · biên theo điều kiện "${env.condition}"`;
      }
      if (pMax == null) {
        const byFluid = (l.pressure_by_fluid || []).filter(x => x.maximum_bar != null);
        pMaxOverride = env && env.pressure_max_bar != null ? `${env.pressure_max_bar} bar (${env.condition})`
          : byFluid.length ? `theo nhóm môi chất (${byFluid.map(x => x.fluid_group + ' ' + x.maximum_bar + ' bar').join('; ')})`
          : l.peak_pressure_as_printed ? `đỉnh ${l.peak_pressure_as_printed}`
          : l.peak_pressure_bar != null ? `đỉnh ${l.peak_pressure_bar} bar`
          : l.pressure_class_as_printed ? `${l.pressure_class_as_printed} (danh nghĩa)`
          : 'chưa nêu trong nguồn';
      }
      note = (p.product_type_label || p.family || brand) +
        (p.lookup_only ? ' · chỉ tra cứu, chưa có bộ đánh giá' : '') + envNote +
        ` · ${p.catalogue_label || 'catalogue ' + brand}, Tmax và Pmax không áp dụng đồng thời`;
    }

    const tRangeStr = (tMin != null ? `${tMin} … ` : '') + (tMax != null ? `${tMax} °C` : (tMin != null ? '°C' : 'Chưa xác minh'));
    const pMaxStr = pMax != null ? `${pMax} bar` : (pMaxOverride || 'chưa xác minh');
    const tIdealStr = tIdeal != null ? `${tIdeal} °C`
      : (CATALOGUE_BRANDS.indexOf(brand) >= 0 ? 'Chưa nêu T liên tục'
      : brand === 'FRENZELIT' ? 'Theo đường cong từng môi chất'
      : tMax != null ? `${tMax} °C` : 'Xem datasheet');

    return { tRangeStr, pMaxStr, tIdealStr, note };
  }

  function renderLimitsBoxHtml(p) {
    const lim = getCardLimits(p);
    return `<div class="garlock-limits">
      <span class="limit-row"><span class="limit-lbl">T min / đỉnh:</span> <strong>${escape(lim.tRangeStr)}</strong></span>
      <span class="limit-row"><span class="limit-lbl">P riêng lẻ:</span> <strong>${escape(lim.pMaxStr)}</strong></span>
      <span class="limit-row"><span class="limit-lbl">T lý tưởng:</span> <strong>${escape(lim.tIdealStr)}</strong></span>
      <small>${escape(lim.note)}</small>
    </div>`;
  }

  function renderCard(product){
    if(!['KLINGER','Garlock'].includes(product.brand))return renderAdditionalCard(product);
    if(product.brand==='Garlock')return renderGarlockCard(product);
    const name=productName(product);
    const inStock=getStockInfo(product).inStock;
    return `<article class="material-card${inStock?' is-in-stock':''}"><div class="material-image" data-product="${product.id}" title="Xem chi tiết ${escape(name.name)}"><span class="material-category">${category(product)}</span>${image(product)}</div><div class="card-content">${assessmentBadge(product)}<div class="product-brand-row"><div class="product-brand">${escape(name.brand)}</div>${stockBadgeHtml(product)}</div><h3 data-product="${product.id}" title="Xem chi tiết ${escape(name.name)}">${escape(name.name)}</h3><div class="structure-tags">${product.structures.slice(0,2).map(x=>`<span class="structure-tag">${label(x.title)}</span>`).join('')}${product.structures.length>2?`<span class="structure-tag">+${product.structures.length-2}</span>`:''}</div>${renderLimitsBoxHtml(product)}</div><div class="card-actions">${compareButton(product)}</div></article>`;
  }
  
  function brandSegmentBadge(p) {
    const segId = p.brand_segment_id || (catalog.getBrandSegment ? catalog.getBrandSegment(p.brand).id : 'other');
    const segShort = p.brand_segment_short || (catalog.getBrandSegment ? catalog.getBrandSegment(p.brand).short : p.brand);
    const segName = p.brand_segment_name || (catalog.getBrandSegment ? catalog.getBrandSegment(p.brand).name : p.brand);
    const origin = p.brand_origin || (catalog.getBrandSegment ? catalog.getBrandSegment(p.brand).origin : '');
    const cls = segId === 'eu_g7_high' ? 'segment-eu-g7' : segId === 'eu_mid' ? 'segment-eu-mid' : 'segment-asian';
    return `<span class="brand-segment-badge ${cls}" title="${escape(segName)} · ${escape(origin)}">${escape(segShort)}</span>`;
  }
  function assessmentBadge(p){if(!hasFilters())return '';const a=assessments.get(p.id)||catalog.assess(p,effectiveForm());if(!a||a.status==='unfiltered')return '';const text={pass:'Qua điều kiện sàng lọc',review:'Cần đối chiếu thêm',fail:'Không đáp ứng'}[a.status];if(!text)return '';return `<span class="assessment-badge status-${a.status}" title="${escape(a.checks.filter(c=>c.status!=='pass').map(c=>c.text).join(' '))}">${text}</span>`;}
  function compareButton(p){return `<button type="button" data-compare="${p.id}" class="compare-button${compared.includes(p.id)?' selected':''}" aria-pressed="${compared.includes(p.id)}">${compared.includes(p.id)?'✓ Đã chọn so sánh':'+ So sánh'}</button>`;}
  function renderGarlockCard(p){const inStock=getStockInfo(p).inStock;return `<article class="material-card garlock-card${inStock?' is-in-stock':''}"><div class="material-image" data-product="${p.id}" title="Xem chi tiết ${escape(p.style)}"><span class="material-category">${escape(p.family)}</span>${image(p)}</div><div class="card-content">${assessmentBadge(p)}<div class="product-brand-row"><div class="product-brand">GARLOCK · ${escape(p.family)}</div>${stockBadgeHtml(p)}</div><h3 data-product="${p.id}" title="Xem chi tiết ${escape(p.style)}">${escape(p.style)}</h3><div class="structure-tags"><span class="structure-tag">${escape(p.composition)}</span></div>${renderLimitsBoxHtml(p)}</div><div class="card-actions">${compareButton(p)}</div></article>`;}
  function renderAdditionalCard(p){const inStock=getStockInfo(p).inStock;return `<article class="material-card additional-card${inStock?' is-in-stock':''}"><div class="material-image" data-product="${p.id}" title="Xem chi tiết ${escape(p.title)}"><span class="material-category">${escape(p.family)}</span>${image(p)}</div><div class="card-content">${assessmentBadge(p)}<div class="product-brand-row"><div class="product-brand">${escape(p.brand)}</div>${stockBadgeHtml(p)}</div><h3 data-product="${p.id}" title="Xem chi tiết ${escape(p.title)}">${escape(p.title)}</h3><div class="structure-tags"><span class="structure-tag">${escape(p.composition||'Chờ xác minh cấp vật liệu')}</span></div>${renderLimitsBoxHtml(p)}</div><div class="card-actions">${compareButton(p)}</div></article>`;}
  function openRequestedList(){const rows=extra.requested_materials.map(row=>{const p=catalog.products.find(p=>p.id===row.product_id),text=row.action==='existing'?'Đã có · không tạo trùng':p.identity_status==='verified'?'Đã thêm · có TDS':p.identity_status==='generic'?'Đã thêm tên chung · chờ hãng/cấp':'Đã thêm tên · chờ xác minh mã';return `<tr><td>${escape(row.name)}</td><td><strong>${escape(p.brand)}</strong><br>${label(p.title)}</td><td><span class="${row.action==='existing'||p.identity_status==='verified'?'status-pass':'status-review'}">${text}</span></td><td><button type="button" class="table-detail" data-product="${p.id}">Xem ↗</button></td></tr>`;}).join('');$('requestedContent').innerHTML=`<p class="detail-note">18 mục trong ảnh · 8 mục đã có · 10 mục bổ sung. IFG-5500 dùng cùng hồ sơ Style 5500 hiện có. Graphite/PTFE chung không được đồng nhất với các cấp thương mại đã có.</p><div class="comparison-scroll"><table class="material-table requested-table"><thead><tr><th>Tên trong ảnh</th><th>Hồ sơ trong phần mềm</th><th>Kết quả đối chiếu</th><th>Chi tiết</th></tr></thead><tbody>${rows}</tbody></table></div>`;$('requestedDialog').showModal();}
  function openAdditionalDetail(p){currentProduct=p;currentTab='overview';const l=p.limits||{},tds=(p.sources||[]).find(x=>x.url?.endsWith('.pdf')),dims=p.dimensions||{},isCh=p.brand==='Chesterton';const facts=[['Trạng thái nhận dạng',p.identity_status==='verified'?(isCh?'Tài liệu kỹ thuật chính hãng A.W. Chesterton':'Có tài liệu chính thức cho cấp cơ sở'):p.identity_status==='generic'?'Tên chung; chưa xác định hãng/cấp':'Mã chờ xác minh'],['Hãng',p.brand],['Nhóm vật liệu',p.family],['Thành phần',p.composition||'Chưa xác minh'],['Nhiệt độ tối thiểu',l.temperature_min_c==null?'Chưa xác minh':l.temperature_min_c+' °C'],['Nhiệt độ liên tục',l.temperature_continuous_c==null?'Chưa xác minh':l.temperature_continuous_c+' °C'],['Nhiệt độ tối đa / ngắn hạn',l.temperature_max_c==null?'Chưa xác minh':l.temperature_max_c+' °C'],['Áp suất cực đại riêng lẻ',l.pressure_max_bar==null?'Chưa xác minh':l.pressure_max_bar+' bar'],['Độ kháng hóa chất / pH',l.ph_range?'pH '+l.ph_range:'Xem tài liệu kỹ thuật'],['Độ dày theo nguồn',dims.thicknesses_mm?.length?dims.thicknesses_mm.join(' / ')+' mm':(dims.thickness_range_mm?dims.thickness_range_mm.join(' – ')+' mm':'Chưa có dữ liệu hàng thực tế')],['Khổ tấm theo nguồn',dims.sheet_sizes_mm?.length?dims.sheet_sizes_mm.map(x=>x.join(' × ')+' mm').join('; '):'Quy cách tiêu chuẩn của hãng']];
    $('detailContent').innerHTML=`<div class="detail-top"><div class="modal-heading"><div><div class="eyebrow">${escape(p.brand)} / ${escape(p.family)}</div><h2 id="detailTitle">${escape(p.title)}</h2></div><button type="button" class="icon-button" data-close="detailDialog" aria-label="Đóng chi tiết sản phẩm">×</button></div><p class="detail-subtitle">${isCh?'Sản phẩm gioăng tấm chính hãng A.W. Chesterton (Mỹ)':'Bổ sung từ danh mục vật liệu do người dùng cung cấp'}</p></div><div class="detail-layout"><aside class="detail-sidebar"><div class="detail-sidebar-image">${image(p)}</div>${tds?`<a class="primary-button" href="${escape(tds.url)}" target="_blank" rel="noopener noreferrer">Datasheet hãng ↗</a>`:''}${p.source_url?`<a class="secondary-button" href="${escape(p.source_url)}" target="_blank" rel="noopener noreferrer">${isCh?'Trang sản phẩm Chesterton':p.identity_status==='generic'?'Tham khảo loại vật liệu':'Trang nguồn'} ↗</a>`:''}<small>${isCh?'Dữ liệu thu thập từ cổng tài liệu chính thức của A.W. Chesterton Company.':p.identity_status==='generic'?'Nguồn tham khảo không xác nhận hãng hay cấp của tấm đang có.':'Thông số chỉ áp dụng đúng cấp và biến thể nêu trong TDS.'}</small></aside><section>${assessmentDetail(p)}<h3>Thông tin đã ghi nhận</h3><div class="detail-facts">${facts.map(([k,v])=>`<div class="fact-row"><span>${escape(k)}</span><strong>${escape(v)}</strong></div>`).join('')}</div>${p.description?`<div class="recorded-context"><strong>Mô tả & ứng dụng</strong><p>${escape(p.description)}</p></div>`:''}${(p.notes||[]).length?`<div class="recorded-context"><strong>Ghi chú kỹ thuật</strong>${p.notes.map(n=>`<p>${escape(n)}</p>`).join('')}</div>`:''}${p.properties?.length?`<div class="recorded-context"><strong>Đặc tính kỹ thuật chính</strong><ul style="margin:4px 0 0 18px;padding:0;">${p.properties.map(pr=>`<li><b>${escape(pr.name)}:</b> ${escape(pr.value)}</li>`).join('')}</ul></div>`:''}${p.application_bounds?.length?`<div class="recorded-context"><strong>Khuyến nghị môi chất</strong><ul style="margin:4px 0 0 18px;padding:0;">${p.application_bounds.map(b=>`<li><span class="${b.status==='recommended'?'status-pass':'status-fail'}">${b.status==='recommended'?'Khuyến nghị':'Hạn chế / không dùng'}:</span> ${escape(b.media)}</li>`).join('')}</ul></div>`:''}${p.sources?.length?`<h3>Tài liệu nguồn</h3><div class="product-sources">${p.sources.filter(x=>x.url).map(x=>`<p><a href="${escape(x.url+(x.pdf_page?'#page='+x.pdf_page:''))}" target="_blank" rel="noopener noreferrer">${escape(x.title||'Tài liệu nguồn')} ↗</a>${x.revision?' · '+escape(x.revision):''}${x.pdf_page?' · trang PDF '+x.pdf_page:''}</p>`).join('')}</div>`:''}</section></div>`;if(!$('detailDialog').open)$('detailDialog').showModal();}
  function renderTable(products){return `<div class="material-table-wrap"><table class="material-table"><thead><tr><th>Hãng / Vật liệu</th><th>Tồn kho</th><th>Nhóm</th><th>Trạng thái</th><th>Chỉ tiêu riêng</th><th>So sánh</th><th>Chi tiết</th></tr></thead><tbody>${products.map(p=>`<tr class="${getStockInfo(p).inStock?'row-in-stock':''}"><td>${label(p.title)}</td><td>${stockBadgeHtml(p)}</td><td>${escape(category(p))}</td><td>${assessmentBadge(p)||'—'}</td><td>${p.brand==='KLINGER'?'Hiệu suất KLINGER: '+p.tightness:'Giới hạn P: '+(p.limits?.pressure_max_bar??'chưa xác minh')+' bar'}</td><td>${compareButton(p)}</td><td><button type="button" class="table-detail" data-product="${p.id}">Chi tiết ↗</button></td></tr>`).join('')}</tbody></table></div>`;}
  function update(){
    const needle=normalize(searchText).replace(/[^a-z0-9]/g,'');
    const stockNeedle=normalize(form.stockCode||'').replace(/[^a-z0-9]/g,'');
    const scoped=catalog.products.filter(p=>{
      if(form.brand!=='all'&&p.brand!==form.brand)return false;
      if(form.segment!=='all'){
        const seg=p.brand_segment_id||(catalog.getBrandSegment?catalog.getBrandSegment(p.brand).id:null);
        if(seg&&seg!==form.segment)return false;
      }
      const stockInfo=getStockInfo(p);
      if(form.stockStatus==='in_stock'&&!stockInfo.inStock)return false;
      if(form.stockStatus==='order'&&stockInfo.inStock)return false;
      if(needle){
        const pSearch=[p.brand+' '+p.title,p.title,p.style||'',p.code||'',p.id||'',...(p.aliases||[])].join(' ');
        if(!normalize(pSearch).replace(/[^a-z0-9]/g,'').includes(needle))return false;
      }
      return true;
    }),active=effectiveForm();
    assessments=new Map(scoped.map(p=>[p.id,catalog.assess(p,active)]));
    const counts={pass:0,review:0,fail:0,unfiltered:0};for(const a of assessments.values())counts[a.status]++;
    results = scoped.filter(p => form.showRejected || assessments.get(p.id).status !== 'fail').sort((a, b) => {
      const stockA = getStockInfo(a).inStock ? 0 : 1;
      const stockB = getStockInfo(b).inStock ? 0 : 1;
      if (stockA !== stockB) return stockA - stockB; // Hàng có dấu tồn kho luôn ưu tiên hiển thị trước
      const statusRank = { pass: 0, unfiltered: 0, review: 1, fail: 2 };
      const statusA = statusRank[assessments.get(a.id).status] ?? 1;
      const statusB = statusRank[assessments.get(b.id).status] ?? 1;
      if (statusA !== statusB) return statusA - statusB;
      return 0;
    });
    synchronizeFields();renderActiveFilters();renderContext();saveForm();
    if($('resultsTitle'))$('resultsTitle').innerHTML=`${hasFilters()?'Vật liệu đáp ứng tiêu chí':'Danh mục vật liệu'} <span class="count-pill">${results.length}</span>`;
    if($('resultsEyebrow'))$('resultsEyebrow').textContent='DANH MỤC VẬT LIỆU';
    const summaryText=hasFilters()?`${counts.pass} vật liệu phù hợp · ${counts.review} cần đối chiếu thêm · ${counts.fail} không đáp ứng.`:`${scoped.length} vật liệu từ ${form.brand==='all'?'tất cả các hãng trong danh mục':form.brand}. Chọn tiêu chí bên trái để lọc nhanh.`;
    if($('resultSummary'))$('resultSummary').textContent=summaryText;
    if($('matchLabel'))$('matchLabel').textContent=`Đang hiển thị ${results.length} / ${scoped.length} vật liệu`;
    if($('matchedCountValue'))$('matchedCountValue').textContent=results.length;
    $('materials').className=view==='grid'?'material-grid':'';
    const resultKey=view+':'+JSON.stringify(active)+':'+compared.join(',')+':'+searchText+':'+(form.stockStatus||'')+':'+(form.stockCode||'');
    if(resultKey!==lastResultKey){$('materials').innerHTML=view==='grid'?results.map(renderCard).join(''):results.length?renderTable(results):'';$('liveStatus').textContent=summaryText;lastResultKey=resultKey;}
    $('emptyState').hidden=!!results.length;$('compareTray').hidden=!compared.length;$('compareCount').textContent=`Đã chọn ${compared.length} / 4 sản phẩm`;
  }
  /* ── Chuyển dòng sản phẩm ────────────────────────────────────────────────
     Dòng đã có dữ liệu dùng nguyên bộ lọc hiện tại. Dòng chưa có dữ liệu chỉ
     hiện bộ đầu vào tiêu chuẩn dự kiến; KHÔNG tạo sản phẩm giả để lấp chỗ. */
  function productLineStatus(line){
    if(line.status!=='active')return `${line.inputs.length} tiêu chí · Chưa dữ liệu`;
    const sources={nozzle:'NOZZLE_DATA',coupling_insert:'KTR_SPIDER_DATA',cinchseal:'CINCHSEAL_DATA',gear_motor:'NARA_SAMYANG_DATA',shaft_coupling:'SHAFT_COUPLING_DATA',locking_assembly:'LOCKING_ASSEMBLY_DATA',gland_packing:'GLAND_PACKING_DATA',spiral_wound_gasket:'SPIRAL_WOUND_DATA',bearing_isolator:'BEARING_ISOLATOR_DATA',seal:'SEAL_DATA',oxygen_burning_equipment:'OXYGEN_BURNING_DATA',cable_drag_chain:'CABLE_DRAG_CHAIN_DATA',steel_hydraulics_metallurgy:'STEEL_HYDRAULICS_DATA',cardan_shaft:'CARDAN_SHAFT_DATA',steel_equipment:'STEEL_EQUIPMENT_DATA',rubber_diaphragm:'RUBBER_DIAPHRAGM_DATA',rotary_joint:'ROTARY_JOINT_DATA',industrial_valve:'INDUSTRIAL_VALVE_DATA',chemical_pump:'CHEMICAL_PUMP_DATA',heat_resistant_fabric:'HEAT_INSULATION_FABRIC_DATA',fiber_tape:'HEAT_INSULATION_TAPE_DATA',insulation_rope:'HEAT_INSULATION_ROPE_DATA',insulation_sleeve:'HEAT_INSULATION_SLEEVE_DATA',sight_glass:'HEAT_INSULATION_GLASS_DATA',insulation_jacket:'HEAT_INSULATION_JACKET_DATA'};
    const count=sources[line.id]?window[sources[line.id]]?.products?.length:catalog.products.length;
    return `${count||0} mã`;
  }
  function renderProductLineMenu(){
    const groups=$('productLineGroups');if(!groups)return;
    const option=line=>`<button type="button" class="product-line-option" data-line-id="${line.id}" aria-pressed="false">
          <span class="product-line-option-name">${escape(line.menuLabel||line.short)}</span>
          <small class="product-line-option-status${line.status==='active'?' has-data':''}">${productLineStatus(line)}</small>
          <span class="product-line-check" aria-hidden="true">✓</span>
        </button>`;
    groups.innerHTML=PRODUCT_GROUPS.map(group=>{
      const lines=PRODUCT_LINES.filter(line=>line.group===group.id);
      const active=lines.filter(line=>line.status==='active'),planned=lines.filter(line=>line.status!=='active');
      const subgroups=LINE_SUBGROUPS[group.id];
      // Mục có dữ liệu: chia nhóm con (nếu có); nhóm con không có mục nào có dữ liệu thì không hiện tiêu đề.
      const activeHtml=subgroups
        ?subgroups.map(([title,ids])=>{const items=active.filter(line=>ids.includes(line.id));return items.length?`<p class="product-line-subgroup">${escape(title)}</p>${items.map(option).join('')}`:'';}).join('')
        :active.map(option).join('');
      // Mục chưa có dữ liệu: gom thành một khối thu gọn ở cuối nhóm (vẫn chọn được để xem bộ tiêu chí dự kiến).
      const plannedHtml=planned.length?`<details class="product-line-planned"><summary><span class="product-line-planned-title">Chưa có dữ liệu (${planned.length})</span><span class="product-line-planned-names">${escape(planned.map(line=>line.menuLabel||line.short).join(' · '))}</span></summary><div class="product-line-options">${planned.map(option).join('')}</div></details>`:'';
      return `<section class="product-line-group" aria-labelledby="line-group-${group.id}">
        <h2 id="line-group-${group.id}">${escape(group.label)}</h2>
        <div class="product-line-options">${activeHtml}</div>
        ${plannedHtml}
        ${group.id==='steel'?'<p class="product-line-group-note">CEBA · LECHLER · BEDA · EVERTZ HYDROTECHNIK · THLE · GEGA ALPINE METAL TECH · VUHZ</p>':''}
      </section>`;
    }).join('');
  }
  function setProductLineMenu(open,returnFocus=false){
    const menu=$('productLineMenu'),toggle=$('productLineToggle');if(!menu||!toggle)return;
    menu.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
    if(returnFocus)toggle.focus({preventScroll:true});
  }
  function applyLine(){
    const l=lineById(currentLine),empty=l.status!=='active',isPlanned=empty,isNozzle=l.id==='nozzle'&&!empty,isKtrSpider=l.id==='coupling_insert'&&!empty,isCinchSeal=l.id==='cinchseal'&&!empty,isGearMotor=l.id==='gear_motor'&&!empty,isShaftCoupling=l.id==='shaft_coupling'&&!empty,isLockingAssembly=l.id==='locking_assembly'&&!empty,isBearingIsolator=l.id==='bearing_isolator'&&!empty,isSeal=l.id==='seal'&&!empty,isOxygen=l.id==='oxygen_burning_equipment'&&!empty,isCable=l.id==='cable_drag_chain'&&!empty,isHydraulics=l.id==='steel_hydraulics_metallurgy'&&!empty,isCardan=l.id==='cardan_shaft'&&!empty,isSteelEquipment=l.id==='steel_equipment'&&!empty,isDiaphragm=l.id==='rubber_diaphragm'&&!empty,isRotary=l.id==='rotary_joint'&&!empty,isInsulation=INSULATION_LINES.includes(l.id)&&!empty,isSpec=!!SPEC_LINES[l.id]&&!empty,isGlandPacking=l.id==='gland_packing'&&!empty,isSpiralWound=l.id==='spiral_wound_gasket'&&!empty,isGasket=l.id==='gasket_sheet';
    currentLine=l.id;
    const toggle=$('productLineToggle');
    if(toggle)toggle.setAttribute('aria-label','Dòng sản phẩm: '+l.short);
    const selectedLabel=$('currentLineLabel');if(selectedLabel)selectedLabel.textContent=l.short;
    document.querySelectorAll('[data-line-id]').forEach(button=>{
      button.setAttribute('aria-pressed',String(button.dataset.lineId===currentLine));
    });
    // Dòng đang chọn nằm trong khối "Chưa có dữ liệu" thì mở khối đó.
    document.querySelectorAll('.product-line-planned').forEach(details=>{if(details.querySelector('[aria-pressed="true"]'))details.open=true;});
    const show=(sel,on)=>{const el=typeof sel==='string'?document.querySelector(sel):sel;if(el)el.style.display=on?'':'none';};
    show('.segment-field',isGasket);show('.brand-field',isGasket);show('#filterForm',isGasket);
    show('.results-header-container',isGasket);show('.catalog-tools',isGasket);show('#materialsPane',isGasket);
    $('nozzleFilters').hidden=!isNozzle;$('nozzleResults').hidden=!isNozzle;
    $('couplingInsertFilters').hidden=!isKtrSpider;$('couplingInsertResults').hidden=!isKtrSpider;
    $('cinchSealFilters').hidden=!isCinchSeal;$('cinchSealResults').hidden=!isCinchSeal;
    $('gearMotorFilters').hidden=!isGearMotor;$('gearMotorResults').hidden=!isGearMotor;
    $('shaftCouplingFilters').hidden=!isShaftCoupling;$('shaftCouplingResults').hidden=!isShaftCoupling;
    $('lockingAssemblyFilters').hidden=!isLockingAssembly;$('lockingAssemblyResults').hidden=!isLockingAssembly;
    $('bearingIsolatorFilters').hidden=!isBearingIsolator;$('bearingIsolatorResults').hidden=!isBearingIsolator;
    $('sealFilters').hidden=!isSeal;$('sealResults').hidden=!isSeal;
    $('oxygenFilters').hidden=!isOxygen;$('oxygenResults').hidden=!isOxygen;
    $('cableFilters').hidden=!isCable;$('cableResults').hidden=!isCable;
    $('hydraulicsFilters').hidden=!isHydraulics;$('hydraulicsResults').hidden=!isHydraulics;
    $('cardanFilters').hidden=!isCardan;$('cardanResults').hidden=!isCardan;
    $('steelEquipmentFilters').hidden=!isSteelEquipment;$('steelEquipmentResults').hidden=!isSteelEquipment;
    $('diaphragmFilters').hidden=!isDiaphragm;$('diaphragmResults').hidden=!isDiaphragm;
    $('rotaryFilters').hidden=!isRotary;$('rotaryResults').hidden=!isRotary;
    $('insulationFilters').hidden=!isInsulation;$('insulationResults').hidden=!isInsulation;
    for(const [lineId,{box}] of Object.entries(SPEC_LINES)){const on=isSpec&&l.id===lineId;$(`${box}Filters`).hidden=!on;$(`${box}Results`).hidden=!on;}
    $('glandPackingFilters').hidden=!isGlandPacking;$('glandPackingResults').hidden=!isGlandPacking;
    $('spiralWoundFilters').hidden=!isSpiralWound;$('spiralWoundResults').hidden=!isSpiralWound;
    $('plannedFilters').hidden=!isPlanned;
    if(isPlanned)renderPlannedFilters(l);
    document.querySelector('.workspace').classList.toggle('is-nozzle',isNozzle||isKtrSpider||isCinchSeal||isGearMotor||isShaftCoupling||isLockingAssembly||isGlandPacking||isSpiralWound||isBearingIsolator||isSeal||isOxygen||isCable||isHydraulics||isCardan||isSteelEquipment||isDiaphragm||isRotary||isInsulation||isSpec);
    document.querySelector('.criteria-subtitle').textContent=isNozzle?'Lọc béc phun theo thông số catalogue của hãng':isKtrSpider?'Lọc đệm ROTEX theo kích cỡ, độ cứng, mô-men và điều kiện vận hành':isCinchSeal?'Lọc phớt CinchSeal theo thiết bị, vật liệu, nhiệt độ, kích thước và purge':isGearMotor?'Lọc động cơ hộp số Nara Samyang theo dòng, kiểu truyền động, công suất, tỉ số truyền và kiểu lắp':isShaftCoupling?'Lọc khớp nối trục JAC, KTR và Kyushu Hasec theo loại, mô-men, tốc độ và điều kiện lắp':isLockingAssembly?'Lọc khóa trục côn theo đường kính trục, mô-men, nhiệt độ, kiểu khóa và điều kiện lắp':isSeal?'Lọc phớt làm kín theo STAMP (đường kính trục, nhiệt độ, loại phớt, áp suất) và vận tốc bề mặt':isOxygen?'Lọc thiết bị đốt oxy theo chủng loại, áp suất oxy và đầu nối DIN EN 560':isCable?'Lọc cáp xích theo kích thước lòng xích, bán kính uốn và tốc độ; xích tải theo loại xích':isHydraulics?'Lọc thiết bị Evertz theo ứng dụng (tẩy gỉ, làm mát trục cán), chủng loại, cỡ van và cách điều khiển':isCardan?'Lọc khớp nối Cardan theo kiểu khớp, mô-men cần truyền và góc lệch làm việc':isDiaphragm?'Tra màng bơm theo hãng và model bơm, lọc màng theo loại và hãng':isSteelEquipment?'Lọc thiết bị VUHŽ theo khu vực công đoạn (đúc liên tục, luyện & xử lý kim loại lỏng, cán thép) và mức thông số hãng công bố':isBearingIsolator?'Lọc phớt cách li ổ trục Garlock KLOZURE® theo thiết bị, điều kiện, bôi trơn, đường kính trục, tốc độ và nhiệt độ':isGlandPacking?'Lọc dây tết chèn theo STAMP (tiết diện, nhiệt độ, ứng dụng, môi chất, áp suất) và tốc độ trục':isSpiralWound?'Lọc gioăng xoắn theo tiêu chuẩn, kích thước, kết cấu, vật liệu và cấp áp suất':isGasket?'Lọc theo STAMP (độ dày, nhiệt độ, ứng dụng, môi chất, áp suất) và chứng chỉ':l.criteriaSubtitle||'Nhập yêu cầu lựa chọn sản phẩm';
    const tray=$('compareTray');if(tray&&!isGasket)tray.hidden=true;
    const resetButton=$('resetBtn');if(resetButton)resetButton.hidden=false;
    const adminButton=$('adminFab');if(adminButton)adminButton.hidden=!isGasket;
    const foot=$('footerLines');if(foot)foot.textContent='Dòng sản phẩm: '+l.short;
    const ph=$('linePlaceholder');
    if(ph){
      ph.hidden=!isPlanned;
      if(isPlanned)renderPlannedPlaceholder(l);
    }
    if(isNozzle){nozzleFinder?.activate();$('liveStatus').textContent='Danh mục béc phun Lechler, CYCO và PNR Italia.';}
    else nozzleFinder?.deactivate();
    if(isKtrSpider){ktrSpiderFinder?.activate();$('liveStatus').textContent='Danh mục 51 biến thể đệm KTR ROTEX Standard.';}
    else ktrSpiderFinder?.deactivate();
    if(isCinchSeal){cinchSealFinder?.activate();$('liveStatus').textContent='Danh mục 10 dòng phớt trục quay CinchSeal từ nguồn chính hãng.';}
    else cinchSealFinder?.deactivate();
    if(isGearMotor){gearMotorFinder?.activate();$('liveStatus').textContent='Danh mục 6 dòng động cơ hộp số Nara Samyang.';}
    else gearMotorFinder?.deactivate();
    if(isShaftCoupling){shaftCouplingFinder?.activate();$('liveStatus').textContent=`Danh mục ${window.SHAFT_COUPLING_DATA.products.length} dòng khớp nối JAC, KTR và Kyushu Hasec.`;}
    else shaftCouplingFinder?.deactivate();
    if(isLockingAssembly){lockingAssemblyFinder?.activate();$('liveStatus').textContent=`Danh mục ${window.LOCKING_ASSEMBLY_DATA.products.length} dòng khóa trục côn.`;}
    else lockingAssemblyFinder?.deactivate();
    if(isBearingIsolator){bearingIsolatorFinder?.activate();$('liveStatus').textContent=`Danh mục ${window.BEARING_ISOLATOR_DATA.products.length} dòng phớt cách li ổ trục Garlock KLOZURE®.`;}
    else bearingIsolatorFinder?.deactivate();
    if(isDiaphragm){diaphragmFinder?.activate();$('liveStatus').textContent=`Danh mục ${window.RUBBER_DIAPHRAGM_DATA.products.length} dòng màng, ${window.RUBBER_DIAPHRAGM_DATA.pump_rows.length} dòng tra mã màng bơm.`;}
    else diaphragmFinder?.deactivate();
    if(isRotary){rotaryJointFinder?.activate();$('liveStatus').textContent=`Danh mục ${window.ROTARY_JOINT_DATA.products.length} họ khớp nối xoay.`;}
    else rotaryJointFinder?.deactivate();
    if(isInsulation){insulationFinder?.activate(l.id);$('liveStatus').textContent=`Danh mục ${window[ACTIVE_LINE_CONFIG[l.id].global].products.length} mã ${l.short.toLowerCase()} (nguồn KIDUCO).`;}
    else insulationFinder?.deactivate();
    for(const [lineId,finder] of Object.entries(specFinders)){if(isSpec&&l.id===lineId){finder.activate();$('liveStatus').textContent=`Danh mục ${finder.catalog.products.length} ${finder.catalog.config.unit}.`;}else finder.deactivate();}
    if(isSteelEquipment){steelEquipmentFinder?.activate();$('liveStatus').textContent=`Danh mục ${window.STEEL_EQUIPMENT_DATA.products.length} thiết bị VUHŽ.`;}
    else steelEquipmentFinder?.deactivate();
    if(isCardan){cardanFinder?.activate();$('liveStatus').textContent=`Danh mục ${window.CARDAN_SHAFT_DATA.products.length} dòng khớp nối Cardan.`;}
    else cardanFinder?.deactivate();
    if(isHydraulics){hydraulicsFinder?.activate();$('liveStatus').textContent=`Danh mục ${window.STEEL_HYDRAULICS_DATA.products.length} thiết bị Evertz Hydrotechnik.`;}
    else hydraulicsFinder?.deactivate();
    if(isCable){cableFinder?.activate();$('liveStatus').textContent=`Danh mục ${window.CABLE_DRAG_CHAIN_DATA.products.length} mã cáp xích và xích tải.`;}
    else cableFinder?.deactivate();
    if(isOxygen){oxygenFinder?.activate();$('liveStatus').textContent=`Danh mục ${window.OXYGEN_BURNING_DATA.products.length} thiết bị đốt oxy.`;}
    else oxygenFinder?.deactivate();
    if(isSeal){sealFinder?.activate();$('liveStatus').textContent=`Danh mục ${window.SEAL_DATA.products.length} dòng phớt làm kín.`;}
    else sealFinder?.deactivate();
    if(isGlandPacking){glandPackingFinder?.activate();$('liveStatus').textContent=`Danh mục ${window.GLAND_PACKING_DATA.products.length} sản phẩm dây tết chèn.`;}
    else glandPackingFinder?.deactivate();
    if(isSpiralWound){spiralWoundFinder?.activate();$('liveStatus').textContent=`Danh mục ${window.SPIRAL_WOUND_DATA.products.length} sản phẩm gioăng xoắn kim loại.`;}
    else spiralWoundFinder?.deactivate();
    if(isGasket)update();
    else if(isPlanned)$('liveStatus').textContent=l.short+': bộ tiêu chí đã sẵn sàng, chưa có dữ liệu catalogue.';
  }
  function closeCertificates(){/* no-op — popup removed, using <select> */}
  function reset(){if(currentLine==='nozzle'){nozzleFinder?.reset();return;}if(currentLine==='coupling_insert'){ktrSpiderFinder?.reset();return;}if(currentLine==='cinchseal'){cinchSealFinder?.reset();return;}if(currentLine==='gear_motor'){gearMotorFinder?.reset();return;}if(currentLine==='shaft_coupling'){shaftCouplingFinder?.reset();return;}if(currentLine==='locking_assembly'){lockingAssemblyFinder?.reset();return;}if(currentLine==='bearing_isolator'){bearingIsolatorFinder?.reset();return;}if(currentLine==='seal'){sealFinder?.reset();return;}if(currentLine==='oxygen_burning_equipment'){oxygenFinder?.reset();return;}if(currentLine==='cable_drag_chain'){cableFinder?.reset();return;}if(currentLine==='steel_hydraulics_metallurgy'){hydraulicsFinder?.reset();return;}if(currentLine==='cardan_shaft'){cardanFinder?.reset();return;}if(currentLine==='steel_equipment'){steelEquipmentFinder?.reset();return;}if(currentLine==='rubber_diaphragm'){diaphragmFinder?.reset();return;}if(currentLine==='rotary_joint'){rotaryJointFinder?.reset();return;}if(INSULATION_LINES.includes(currentLine)&&insulationFinder){insulationFinder.reset();return;}if(specFinders[currentLine]){specFinders[currentLine].reset();return;}if(currentLine==='gland_packing'){glandPackingFinder?.reset();return;}if(currentLine==='spiral_wound_gasket'){spiralWoundFinder?.reset();return;}const activeLine=lineById(currentLine);if(activeLine.status!=='active'){plannedCriteriaState[currentLine]={};renderPlannedFilters(activeLine);renderPlannedPlaceholder(activeLine);$('liveStatus').textContent=activeLine.short+': đã xóa toàn bộ tiêu chí.';return;}searchText='';$('productSearch').value='';form.segment='all';form.brand='all';form.thickness=null;form.showRejected=false;form.application='';form.medium=null;form.temperature=null;form.pressure=null;form.certificate=[];form.tightness=null;form.stockStatus='all';form.stockCode='';step='stamp';update();}
  function goStep(next){step=next;update();$('filterTitle').setAttribute('tabindex','-1');$('filterTitle').focus({preventScroll:true});document.querySelector('.filter-panel').scrollIntoView({block:'start',behavior:'smooth'});}

  function detailOverview(p){
    const active=effectiveForm();
    const recorded=workflow.context(form).filter(x=>x.value&&!x.evaluated);
    const recordedBox=recorded.length?`<div class="recorded-context"><strong>Thông tin ứng dụng đã ghi nhận</strong>${recorded.map(x=>`<p><b>${x.name}:</b> ${escape(x.value)}</p>`).join('')}<small>Chưa có quy tắc dữ liệu để đánh giá Application cho sản phẩm này.</small></div>`:'';
    const match=assessmentDetail(p);
    const facts=[['Nhóm vật liệu',category(p)],['Mức hiệu suất',p.tightness?`Mức ${p.tightness} theo KLINGER`:'Chưa có dữ liệu'],['Kích thước tấm',p.dimensional_facts.standard_sheet_dimensions||'Xem datasheet'],['Độ dày có sẵn',p.dimensional_facts.available_thicknesses||'Xem datasheet'],['Dung sai',p.dimensional_facts.tolerances||'Xem datasheet']];
    return `${recordedBox}${match}<h3>Thông số & kích thước</h3><div class="detail-facts">${facts.map(([key,value])=>`<div class="fact-row"><span>${escape(key)}</span><strong>${escape(value)}</strong></div>`).join('')}</div><h3>Thành phần / cấu trúc</h3><div class="detail-tags">${p.structures.map(x=>`<span>${label(x.title)}</span>`).join('')}</div><h3>Ngành ứng dụng</h3><div class="detail-tags">${p.industries.map(x=>`<span>${label(x.title)}</span>`).join('')}</div><p class="detail-note">Các thông số được trích từ danh mục KLINGER. Khả năng làm và duy trì độ kín còn phụ thuộc thiết kế mặt bích, tải bu lông và cách lắp đặt. Xem datasheet để đánh giá ứng dụng cụ thể.</p>`;
  }
  function renderDetailTab(){
    const p=currentProduct;
    if(!p)return;
    document.querySelectorAll('[data-tab]').forEach(el=>{el.classList.toggle('active',el.dataset.tab===currentTab);el.setAttribute('aria-selected',String(el.dataset.tab===currentTab));});
    const pane=$('detailTab');pane.setAttribute('aria-labelledby','tab-'+currentTab);
    if(currentTab==='overview')pane.innerHTML=detailOverview(p);
    else if(currentTab==='medium'){
      pane.innerHTML=`<input type="search" id="detailMediumSearch" class="detail-medium-search" placeholder="Tìm trong ${p.chemicals.length} môi chất..." aria-label="Tìm môi chất của sản phẩm"><div id="detailMediumList" class="medium-grid"></div><p class="detail-note">Danh sách tương thích theo dữ liệu của công cụ. Khi đánh giá ứng dụng, cần xét cả nồng độ, nhiệt độ và áp suất.</p>`;
      renderDetailMedia();$('detailMediumSearch').addEventListener('input',renderDetailMedia);
    }else if(currentTab==='certificates')pane.innerHTML=`<div class="certification-list">${p.certificates.map(x=>`<div class="certification-item">${icons.certificate}<span>${label(x.title)}</span></div>`).join('')||'<p>Chưa có nhãn chứng nhận trong dữ liệu.</p>'}</div><p class="detail-note">Danh sách là nhãn chứng nhận đã ghi nhận trong dữ liệu; thời hạn và phạm vi áp dụng chưa được đối chiếu với chứng chỉ gốc.</p>`;
    else{
      const limit=rules.pressureLimit(p,form);
      const chosen=!!(form.pressure||form.temperature);
      pane.innerHTML=`${chosen&&Number.isFinite(limit)?`<div class="pressure-info">Điều kiện hiện tại: ${form.temperature?.value??20} °C · ${form.pressure?.value??10} bar. Giới hạn theo bộ lọc: ${limit.toLocaleString('vi-VN',{maximumFractionDigits:2})} bar.</div>`:''}<div class="chart-image">${image(p,'chart_image',false)}</div><p class="detail-note">Đây là đồ thị gốc của KLINGER. Bộ lọc dùng các điểm áp suất–nhiệt độ riêng theo môi chất khi có; đồ thị hiển thị có thể là đường tổng quát. Giá trị nhiệt độ tối đa và áp suất tối đa không được dùng độc lập để kết luận phù hợp.</p>${p.id==='25'?'<p class="detail-note">Một điểm áp suất trong dữ liệu riêng theo môi chất của CompenSil chứa giá trị không phải số. Giá trị gốc được giữ nguyên và không được suy đoán.</p>':''}`;
    }
  }
  function renderDetailMedia(){
    if(currentProduct.brand==='Garlock'){renderGarlockMedia();return;}
    const query=normalize($('detailMediumSearch').value);
    const items=[...currentProduct.chemicals].sort((a,b)=>decode(a.title).localeCompare(decode(b.title))).filter(x=>normalize(x.title).includes(query)||normalize(aliases[decode(x.title)]||'').includes(query));
    $('detailMediumList').innerHTML=items.length?items.map(x=>`<div class="medium-item${x.id===form.medium?.id?' chosen':''}">${label(x.title)}</div>`).join(''):'<div class="no-options">Không tìm thấy môi chất trong danh sách này.</div>';
  }
  function openDetail(id){
    const p=catalog.products.find(x=>x.id===id);if(!p)return;
    currentProduct=p;modalDetailTab='assessment';
    const prof=PE.getMaterialProfile(p);
    const brandEyebrow=p.brand==='KLINGER'?`VẬT LIỆU KLINGER / ${category(p).toUpperCase()}`:p.brand==='Garlock'?`GARLOCK / ${escape(p.family)}`:`${escape(p.brand)} / ${escape(p.family)}`;
    const subtitle=p.brand==='KLINGER'?`Mức hiệu suất ${label(p.tightness)} <span class="footer-divider">/</span> ${p.chemicals.length} môi chất <span class="footer-divider">/</span> ${p.certificates.length} chứng nhận`:p.brand==='Garlock'?'Thông số, điều kiện và tài liệu nguồn của Garlock':p.brand==='Chesterton'?'Sản phẩm gioăng tấm chính hãng A.W. Chesterton (Mỹ)':'Bổ sung từ danh mục vật liệu';
    /* Sidebar links */
    let sidebarLinks='';
    if(p.brand==='KLINGER'){
      if(p.document_urls?.pdf)sidebarLinks+=`<a class="primary-button" href="${escape(p.document_urls.pdf)}" target="_blank" rel="noopener noreferrer">Datasheet kỹ thuật ↗</a>`;
      if(p.document_urls?.pdf_safety)sidebarLinks+=`<a class="secondary-button" href="${escape(p.document_urls.pdf_safety)}" target="_blank" rel="noopener noreferrer">Tài liệu an toàn ↗</a>`;
      if(p.source_url)sidebarLinks+=`<a class="sidebar-link" href="${escape(p.source_url)}" target="_blank" rel="noopener noreferrer">Xem trên KLINGER ↗</a>`;
      sidebarLinks+='<small>Tài liệu mở từ website KLINGER. Cần kết nối mạng để xem PDF.</small>';
    }else if(p.brand==='Garlock'){
      sidebarLinks+=`<a class="primary-button" href="${escape(p.source_url)}" target="_blank" rel="noopener noreferrer">Tài liệu sản phẩm ↗</a>`;
      sidebarLinks+=`<a class="secondary-button" href="${escape(garlock.chemical_source.url)}" target="_blank" rel="noopener noreferrer">Bảng hóa chất 2023 ↗</a>`;
      sidebarLinks+='<small>Dữ liệu hóa chất theo nhóm style của Garlock.</small>';
    }else if(p.brand==='DONIT TESNIT'){
      const tds=p.document_urls?.pdf||(p.sources||[]).find(x=>x.url?.includes('printtechnicaldocument')||x.url?.endsWith('.pdf'))?.url;
      if(tds)sidebarLinks+=`<a class="primary-button" href="${escape(tds)}" target="_blank" rel="noopener noreferrer">Datasheet kỹ thuật ↗</a>`;
      sidebarLinks+='<small>Tài liệu kỹ thuật chính thức từ DONIT d.o.o.</small>';
    }else if(p.brand==='FRENZELIT'){
      const docs=p.documents||[];
      const tds=docs.find(d=>/Technical Data Sheet/i.test(d.title))||docs.find(d=>d.url?.endsWith('.pdf'));
      if(tds)sidebarLinks+=`<a class="primary-button" href="${escape(tds.url)}" target="_blank" rel="noopener noreferrer">Datasheet kỹ thuật ↗</a>`;
      const bro=docs.find(d=>/Brochure/i.test(d.title));
      if(bro)sidebarLinks+=`<a class="secondary-button" href="${escape(bro.url)}" target="_blank" rel="noopener noreferrer">Brochure ↗</a>`;
      if(p.source_url)sidebarLinks+=`<a class="sidebar-link" href="${escape(p.source_url)}" target="_blank" rel="noopener noreferrer">Trang sản phẩm Frenzelit ↗</a>`;
      const others=docs.filter(d=>d!==tds&&d!==bro);
      if(others.length)sidebarLinks+=others.map(d=>`<a class="sidebar-link" href="${escape(d.url)}" target="_blank" rel="noopener noreferrer">${escape(d.title)} ↗</a>`).join('');
      sidebarLinks+=`<small>${escape(p.tds_revision||'')}. Chứng nhận và liên kết là tuyên bố của hãng tại thời điểm thu thập 15/10/2026, chưa xác minh còn hiệu lực.</small>`;
    }else{
      const tds=(p.sources||[]).find(x=>x.url?.endsWith('.pdf')||x.url?.includes('printtechnicaldocument'));
      if(tds)sidebarLinks+=`<a class="primary-button" href="${escape(tds.url)}" target="_blank" rel="noopener noreferrer">Datasheet hãng ↗</a>`;
      if(p.source_url)sidebarLinks+=`<a class="secondary-button" href="${escape(p.source_url)}" target="_blank" rel="noopener noreferrer">${p.brand==='Chesterton'?'Trang sản phẩm Chesterton':'Trang nguồn'} ↗</a>`;
      sidebarLinks+=`<small>${p.brand==='Chesterton'?'Dữ liệu thu thập từ cổng tài liệu chính thức của A.W. Chesterton Company.':'Thông số chỉ áp dụng đúng cấp và biến thể nêu trong TDS.'}</small>`;
    }
    const imgSrc=p.brand==='KLINGER'?image(p,'product_image',false):image(p);
    const imgCredit=p.brand==='Garlock'&&p.image_source?.status==='verified'?`<a class="image-credit" href="${escape(p.image_source.page_url)}" target="_blank" rel="noopener noreferrer">Ảnh: Garlock ↗</a>`:'';
    $('detailContent').innerHTML=`<div class="detail-top"><div class="modal-heading"><div><div class="eyebrow">${brandEyebrow}</div><h2 id="detailTitle">${label(p.title)}</h2></div><button type="button" class="icon-button" data-close="detailDialog" aria-label="Đóng chi tiết sản phẩm">×</button></div><div class="detail-subtitle">${subtitle}</div></div><div class="detail-layout"><aside class="detail-sidebar"><div class="detail-sidebar-image">${imgSrc}${imgCredit}</div>${sidebarLinks}</aside><section class="detail-main-content"><div id="modalTabContent">${renderTechnicalProfileTab(p)}</div></section></div>`;
    if(!$('detailDialog').open)$('detailDialog').showModal();
  }
  function renderModalTab(){
    const p=currentProduct;if(!p)return;
    document.querySelectorAll('[data-modal-tab]').forEach(el=>{el.classList.toggle('active',el.dataset.modalTab===modalDetailTab);});
    const pane=$('modalTabContent');
    if(modalDetailTab==='assessment')pane.innerHTML=renderCriteriaTab(p);
    else pane.innerHTML=renderTechnicalProfileTab(p);
  }
  function assessmentDetail(p){if(!hasFilters())return '';const a=catalog.assess(p,effectiveForm());if(!a||a.status==='unfiltered'||!a.checks.length)return '';return `<div class="match-box assessment-detail">${assessmentBadge(p)}<ul>${a.checks.map(c=>`<li class="check-${c.status}">${escape(c.text)}</li>`).join('')}</ul><p class="detail-note">Qua sàng lọc chỉ nói về các điều kiện có dữ liệu. Cần xác nhận thiết kế, tải ép và cách lắp đặt.</p></div>`;}
  function garlockFacts(p){const l=p.limits||{};return [['Loại sản phẩm',p.product_type==='diaphragm_material'?'Vật liệu màng / cần xác nhận ứng dụng':'Vật liệu gioăng tấm'],['Thành phần',p.composition],['Nhiệt độ cực đại / đỉnh',l.temperature_max_c==null?'Chưa xác minh':l.temperature_max_c+' °C'],['Nhiệt độ vận hành lý tưởng / liên tục',l.temperature_operating_limit_c==null?'Chưa nhập':l.temperature_operating_limit_c+' °C'],['Nhiệt độ tối thiểu',l.temperature_min_c==null?'Cần đối chiếu':l.temperature_min_c+' °C'],['Áp suất cực đại riêng lẻ',l.pressure_max_bar==null?'Chưa xác minh / xem xung đột nguồn':l.pressure_max_bar+' bar'],['Áp suất vận hành lý tưởng',l.pressure_operating_limit_bar==null?'Chưa nhập':l.pressure_operating_limit_bar+' bar'],['P×T theo độ dày',Object.entries(l.pt_by_thickness||{}).map(([t,v])=>t+' mm: '+v.toLocaleString('vi-VN')+' bar·°C').join('; ')||'Chưa có quy tắc đã xác minh']];}
  function openGarlockDetail(p){openDetail(p.id);}
  function openAdditionalDetail(p){openDetail(p.id);}
  function renderGarlockMedia(){const query=normalize($('detailMediumSearch').value),rows=garlock.chemicals.filter(x=>normalize(x.name).includes(query));$('detailMediumList').innerHTML=rows.map(x=>{const r=x.ratings[currentProduct.chemical_group];return `<div class="garlock-chemical-row"><span>${escape(x.name)}${x.name_footnotes?.length?' · chú thích '+x.name_footnotes.join(', '):''}</span><b class="rating-${r?.rating||'unknown'}">${escape(r?.raw||'–')}</b><small>Trang ${x.page}${r?.footnotes?.length?' · chú thích '+r.footnotes.join(', '):''}</small></div>`;}).join('')||'<p>Không có dòng phù hợp.</p>';}
  function comparisonField(p,field){
    if(field==='composition')return escape(p.brand==='KLINGER'?p.structures.map(x=>decode(x.title)).join('; '):p.composition||'Chưa xác minh');
    if(field==='temperature'){if(p.brand==='KLINGER')return 'Theo đường p–T riêng của sản phẩm / môi chất';if(p.brand==='Garlock')return escape('T min / đỉnh: '+(p.limits.temperature_min_c??'chưa rõ')+' … '+(p.limits.temperature_max_c??'chưa rõ')+' °C; lý tưởng '+(p.limits.temperature_operating_limit_c??'chưa rõ')+' °C');return p.identity_status==='verified'?escape('Liên tục '+p.limits.temperature_continuous_c+' °C; ngắn hạn '+p.limits.temperature_max_c+' °C (trần riêng)'):'Chưa xác minh cấp và phạm vi nhiệt độ';}
    if(field==='pressure'){if(p.brand==='KLINGER')return 'Dùng nội suy đường p–T KLINGER, không dùng cực đại độc lập';if(p.brand==='Garlock')return escape('P cực đại riêng: '+(p.limits.pressure_max_bar??'chưa xác minh')+' bar; P×T: '+Object.entries(p.limits.pt_by_thickness||{}).map(([t,v])=>t+' mm → '+v).join('; '));return p.identity_status==='verified'?'Trần P riêng lẻ: '+p.limits.pressure_max_bar+' bar; chưa có quy tắc T/P kết hợp':'Chưa có giới hạn áp suất của hàng thực tế';}
    if(field==='specific')return p.brand==='KLINGER'?'Mức hiệu suất '+escape(p.tightness)+'; '+p.certificates.length+' nhãn chứng nhận':p.brand==='Garlock'?'P×T theo độ dày; không quy đổi hiệu suất KLINGER':p.identity_status==='verified'?'Cấp cơ sở không kim loại; cần đối chiếu biến thể và dữ liệu ứng dụng':'Cần hãng, mã/compound và datasheet';
  }
  function openComparison(){
    const ps=compared.map(id=>catalog.products.find(p=>p.id===id)).filter(Boolean);
    if(!ps.length)return;
    const profs=ps.map(p=>PE.getMaterialProfile(p));
    const e=PE.esc;
    const toText=v=>Array.isArray(v)?(v.length?v.join(', '):'—'):(v||'—');
    const colCount=ps.length+1;
    const hdr=`<tr><th>Thông số</th>${ps.map(p=>`<th><span class="cmp-brand">${escape(p.brand)}</span>${label(p.title)}</th>`).join('')}</tr>`;
    const secRow=title=>`<tr class="compare-section-header"><td colspan="${colCount}">${title}</td></tr>`;
    const row=(lbl,fn)=>`<tr><th>${lbl}</th>${ps.map((p,i)=>`<td>${fn(p,profs[i])}</td>`).join('')}</tr>`;
    const allProps=[...new Set(profs.flatMap(prof=>prof.physical_properties.map(pr=>pr.name)))];
    let tbody='';
    /* Image row */
    tbody+=`<tr class="compare-image-row"><th>Ảnh sản phẩm</th>${ps.map(p=>`<td>${image(p,'product_image',false)}</td>`).join('')}</tr>`;
    /* Khuôn chung với các dòng khác (app/compare-table.js): nhóm 1 luôn là "Nhận dạng", bắt đầu bằng hãng. */
    tbody+=secRow('1 · Nhận dạng');
    tbody+=row('Hãng sản xuất',(p,prof)=>e(p.brand));
    tbody+=row('Phân khúc hãng',(p,prof)=>brandSegmentBadge(p));
    tbody+=row('Khu vực xuất xứ',(p,prof)=>e(p.brand_origin||'—'));
    tbody+=row('Tình trạng tồn kho',(p,prof)=>stockBadgeHtml(p));
    tbody+=secRow('2 · Thành phần và cấu trúc');
    tbody+=row('Vật liệu nền',(p,prof)=>e(prof.composition_structure.baseMaterial));
    tbody+=row('Chất kết dính',(p,prof)=>e(prof.composition_structure.binder));
    tbody+=row('Chất độn',(p,prof)=>e(prof.composition_structure.filler));
    tbody+=row('Lớp gia cường',(p,prof)=>e(prof.composition_structure.reinforcement));
    tbody+=row('Mô tả đầy đủ',(p,prof)=>e(prof.composition_structure.fullComp||'—'));
    tbody+=secRow('3 · Tương thích hóa chất');
    tbody+=row('Hệ thống đánh giá',(p,prof)=>e(prof.chemical_compatibility.chemSystem));
    tbody+=row('Tóm tắt khả năng tương thích',(p,prof)=>e(prof.chemical_compatibility.chemSummary));
    tbody+=secRow('4 · Nhiệt độ');
    tbody+=row('T tối thiểu',(p,prof)=>e(prof.temperature_profile.tMin!=null?prof.temperature_profile.tMin+' °C':'Chưa xác minh'));
    tbody+=row('T liên tục',(p,prof)=>e(prof.temperature_profile.tCont!=null?prof.temperature_profile.tCont+' °C':'Chưa xác minh'));
    tbody+=row('T đỉnh ngắn hạn (T max)',(p,prof)=>e(prof.temperature_profile.tMax!=null?prof.temperature_profile.tMax+' °C':'Chưa xác minh'));
    tbody+=row('Điều kiện áp dụng',(p,prof)=>e(prof.temperature_profile.tConditions||'Xem tài liệu hãng'));
    tbody+=secRow('5 · Áp suất & Quan hệ p–T');
    tbody+=row('P tối đa riêng lẻ',(p,prof)=>e(prof.pressure_pt_profile.pMax!=null?prof.pressure_pt_profile.pMax+' bar':'Chưa xác minh'));
    tbody+=row('Phương pháp xác định p–T',(p,prof)=>e(prof.pressure_pt_profile.ptType));
    tbody+=row('Quy tắc đánh giá',(p,prof)=>e(prof.pressure_pt_profile.ptDesc));
    tbody+=secRow('6 · Yêu cầu lắp đặt');
    tbody+=row('Loại mặt bích',(p,prof)=>e(toText(prof.installation_requirements.flangeTypes)||'Theo tiêu chuẩn EN/ASME'));
    tbody+=row('Lực siết bu-lông',(p,prof)=>e(prof.installation_requirements.boltTorque||'Theo hướng dẫn hãng'));
    tbody+=row('Ghi chú lắp đặt',(p,prof)=>prof.installation_requirements.installationNotes.length?prof.installation_requirements.installationNotes.map(n=>e(n)).join('<br>'):'—');
    tbody+=secRow('7 · Quy cách sản phẩm');
    tbody+=row('Độ dày có sẵn',(p,prof)=>e(toText(prof.dimensions_spec.thicknesses)||'Chưa có dữ liệu'));
    tbody+=row('Khổ tấm',(p,prof)=>e(toText(prof.dimensions_spec.sheetSizes)||'Theo quy cách hãng'));
    tbody+=secRow('8 · Chỉ tiêu kỹ thuật');
    if(allProps.length){
      for(const name of allProps){
        tbody+=row(name,(p,prof)=>{const pr=prof.physical_properties.find(x=>x.name===name);return pr?e(pr.value+(pr.condition?' — '+pr.condition:'')+(pr.standard?' ('+pr.standard+')':'')):'—';});
      }
    }else{tbody+=`<tr><td colspan="${colCount}" style="text-align:center;color:var(--text-secondary)">Chưa có dữ liệu chỉ tiêu kỹ thuật</td></tr>`;}
    tbody+=secRow('9 · Chứng nhận và công bố đáp ứng');
    tbody+=row('Chứng nhận',(p,prof)=>prof.certifications.length?prof.certifications.map(c=>e(c.name+(c.org?' · '+c.org:''))).join('<br>'):'Chưa ghi nhận');
    /* 10 · Thông tin bổ sung: thông tin riêng của từng hãng (KLINGER, Garlock, Frenzelit, catalogue…) chưa có ở 9 mục trên.
       Hàng chỉ hiện khi ít nhất một sản phẩm có dữ liệu (app/compare-table.js). */
    const ptPoints=points=>(points||[]).map(x=>({t:Number(x.key),p:Number(x.value)})).filter(x=>Number.isFinite(x.t)&&Number.isFinite(x.p)&&x.p>0).sort((a,b)=>a.t-b.t).map(x=>`${x.t} °C: ${x.p} bar`).join(' · ');
    const gasketExtra=p=>{
      const prof=profs[ps.indexOf(p)],l=p.limits||{},ptByTh=l.pt_by_thickness||l.pt_by_th;
      const docs=[];
      const du=p.document_urls||{};
      [['pdf','Datasheet kỹ thuật'],['pdf_safety','Tài liệu an toàn (MSDS)'],['pdf_manual','Hướng dẫn lắp đặt'],['pdf_shelf','Hạn lưu kho']].forEach(([k,t])=>du[k]&&docs.push({title:t,url:du[k]}));
      (p.documents||[]).forEach(d=>docs.push({title:d.title,url:d.url}));
      (p.sources||[]).forEach(s=>docs.push({title:s.title||(s.revision?`Tài liệu kỹ thuật ${s.revision}`:'Tài liệu hãng'),url:s.url,page:s.printed_page||s.page}));
      if(p.source_url)docs.push({title:`Trang sản phẩm ${p.brand}`,url:p.source_url});
      const chart=p.brand==='KLINGER'&&(p.chart_image||p.local_assets?.chart_image)?image(p,'chart_image',false):'';
      return [
        ['Mô tả',p.description],
        ['Màu sắc',p.color],
        ['Ngành ứng dụng',(p.industries||[]).map(x=>decode(x.title)).concat(p.segment||[])],
        ['Ứng dụng',p.applications],
        ['Môi chất khuyến nghị / hạn chế',prof.chemical_compatibility.chemNotes,{lines:true}],
        ['Giới hạn vận hành khuyến nghị',[l.temperature_operating_limit_c!=null?`Nhiệt độ ${l.temperature_operating_limit_c} °C`:'',l.pressure_operating_limit_bar!=null?`Áp suất ${l.pressure_operating_limit_bar} bar`:''].filter(Boolean)],
        ['P×T tối đa theo độ dày',ptByTh?Object.entries(ptByTh).map(([th,v])=>`${th} mm: ${Number(v).toLocaleString('vi-VN')} bar·°C`):''],
        ['Điểm p–T đọc từ đồ thị (độ dày 1 mm)',ptPoints(p.pt1mm)],
        ['Điểm p–T đọc từ đồ thị (độ dày 2 mm)',ptPoints(p.pt2mm)],
        ['Điểm p–T đọc từ đồ thị (độ dày 3 mm)',ptPoints(p.pt3mm)],
        ['Đồ thị p–T của hãng',chart,{html:true}],
        ['Tóm tắt đường cong p–T',p.pt_summary?.note||p.pt_envelope_status],
        ['Phiên bản tài liệu',p.tds_revision||p.catalogue_label],
        ['Tài liệu hãng',window.CompareTable.links(docs),{html:true}],
        ['Ghi chú của hãng',p.notes,{lines:true}],
        ['Lưu ý / dữ liệu còn thiếu',prof.data_sources.dataGaps,{lines:true}]
      ];
    };
    tbody+=window.CompareTable.extraSection(ps,gasketExtra,10);
    $('compareTitle').textContent='So sánh gioăng tấm';
    $('compareContent').innerHTML=`<p class="detail-note">${e(window.CompareTable.NOTE)} Bảng không khẳng định tương đương hay thay thế trực tiếp.</p><div class="comparison-scroll"><table class="comparison-table"><thead>${hdr}</thead><tbody>${tbody}</tbody></table></div>`;
    $('compareDialog').showModal();
  }

    function handleHash(){const match=location.hash.match(/^#material\/([a-zA-Z0-9_-]+)$/);if(match)openDetail(match[1]);else if($('detailDialog').open)$('detailDialog').close();}

  for(const item of media){
    const node=document.createElement('option');node.value=item.id;
    node.textContent=decode(item.title)+(searchAlias(item)?' · '+searchAlias(item):'');
    $('mediumSearch').append(node);
  }
  $('mediumSearch').addEventListener('change',event=>{form.medium=media.find(x=>x.id===event.target.value)||null;update();});

  /* ── Searchable Medium Modal Table Logic ── */
  function renderModalMediumTable(searchQuery = '') {
    const q = normalize(searchQuery);
    const tbody = $('modalMediumTbody');
    if (!tbody) return;

    let matchCount = 0;
    const rowsHtml = media.map((item, index) => {
      const title = decode(item.title);
      const alias = searchAlias(item);
      const sources = (item.sources || []).join(' + ');
      const isSelected = form.medium?.id === item.id;
      
      const textToSearch = normalize(`${title} ${alias}`);
      const isMatch = !q || textToSearch.includes(q);
      if (isMatch) matchCount++;

      return `
        <tr class="modal-medium-row${isSelected ? ' is-selected' : ''}" data-medium-id="${escape(item.id)}" style="${isMatch ? '' : 'display:none;'}">
          <td class="cell-idx">${index + 1}</td>
          <td class="cell-title">
            <strong>${escape(title)}</strong>
            ${isSelected ? '<span class="selected-tag">Đang chọn</span>' : ''}
          </td>
          <td class="cell-alias">${alias ? `<span class="alias-pill">${escape(alias)}</span>` : '<span class="cell-dim">—</span>'}</td>
          <td class="cell-action">
            <button type="button" class="select-medium-btn ${isSelected ? 'btn-selected' : 'btn-primary-sm'}" data-medium-select="${escape(item.id)}">
              ${isSelected ? '✓ Đã chọn' : 'Chọn'}
            </button>
          </td>
        </tr>
      `;
    }).join('');

    tbody.innerHTML = rowsHtml;
    if ($('modalMediumCount')) {
      $('modalMediumCount').textContent = q ? `Khớp ${matchCount} / ${media.length} môi chất` : `${media.length} môi chất`;
    }
  }

  let focusedDropdownIndex = -1;
  let currentDropdownItems = [];

  function hideMediumDropdown() {
    const dd = $('mediumDropdown');
    if (dd) {
      dd.style.display = 'none';
      dd.innerHTML = '';
    }
    focusedDropdownIndex = -1;
    currentDropdownItems = [];
  }

  function selectMedium(mediumId) {
    form.medium = media.find(x => x.id === mediumId) || null;
    if ($('mediumInput')) {
      if (form.medium) {
        const chem = getChem(form.medium);
        const formStr = chem.formula && !chem.formula.includes('Hợp chất') ? ' [' + chem.formula + ']' : '';
        const vnStr = chem.vn && chem.vn !== decode(form.medium.title) ? ' · ' + chem.vn : '';
        $('mediumInput').value = decode(form.medium.title) + formStr + vnStr;
      } else {
        $('mediumInput').value = '';
      }
    }
    if ($('clearMediumBtn')) $('clearMediumBtn').style.display = form.medium ? 'flex' : 'none';
    hideMediumDropdown();
    if ($('mediumTableDialog')?.open) $('mediumTableDialog').close();
    update();
  }

  const popularMediaTitles = [
    'Water', 'Water vapour', 'Steam', 'Air', 'Nitrogen', 'Oxygen', 'Hydrogen',
    'Natural gas', 'Oil', 'Diesel oil', 'Diesel', 'Seawater', 'Sulphuric acid',
    'Hydrochloric acid', 'Nitric acid', 'Sodium hydroxide', 'Ammonia', 'Acetone'
  ];

  function renderMediumDropdown(query = '') {
    const dd = $('mediumDropdown');
    if (!dd) return;
    const qRaw = query.trim();
    const qNorm = normalize(qRaw).replace(/[^a-z0-9]/g, '');
    const qPure = qRaw.toLowerCase().replace(/[^a-z0-9]/g, '');
    let items = [];
    let headerText = '';

    if (!qRaw) {
      items = media.filter(m => {
        const t = decode(m.title);
        return popularMediaTitles.some(pop => t.toLowerCase() === pop.toLowerCase() || t.toLowerCase().startsWith(pop.toLowerCase() + ','));
      });
      if (!items.length) items = media.slice(0, 16);
      headerText = `Gợi ý phổ biến (gõ tên, công thức CO₂, H₂O, HCl... trong ${media.length} môi chất)`;
    } else {
      items = media.filter(m => {
        const title = decode(m.title);
        const chem = getChem(m);
        if (chem.normFormula && (chem.normFormula === qPure || chem.normFormula.includes(qPure) || chem.normFormula === qNorm || chem.normFormula.includes(qNorm))) {
          return true;
        }
        if (normalize(title).replace(/[^a-z0-9]/g, '').includes(qNorm) || title.toLowerCase().includes(qRaw.toLowerCase())) {
          return true;
        }
        if (normalize(chem.vn).replace(/[^a-z0-9]/g, '').includes(qNorm)) {
          return true;
        }
        return false;
      });
      headerText = items.length ? `Khớp ${items.length} / ${media.length} môi chất` : '';
    }

    currentDropdownItems = items.slice(0, 50);
    focusedDropdownIndex = -1;

    if (!items.length) {
      dd.innerHTML = `<div class="medium-dropdown-empty">Không tìm thấy môi chất khớp "${escape(query)}"</div>`;
      dd.style.display = 'flex';
      return;
    }

    let html = headerText ? `<div class="medium-dropdown-header">${escape(headerText)}</div>` : '';
    html += currentDropdownItems.map((item, idx) => {
      const title = decode(item.title);
      const chem = getChem(item);
      const isSelected = form.medium?.id === item.id;
      const vnName = chem.vn || '';
      const formulaBadge = chem.formula && !chem.formula.includes('Hợp chất')
        ? `<span class="medium-item-formula" title="Thành phần / Công thức hóa học">${escape(chem.formula)}</span>`
        : '';
      return `
        <div class="medium-dropdown-item${isSelected ? ' is-selected' : ''}" data-idx="${idx}" data-medium-id="${escape(item.id)}" role="option" aria-selected="${isSelected}">
          <div class="medium-item-row-top">
            <span class="medium-item-title">${escape(title)}</span>
            ${formulaBadge}
          </div>
          ${vnName ? `
          <div class="medium-item-row-bottom">
            <span class="medium-item-vn">${escape(vnName)}</span>
          </div>` : ''}
        </div>
      `;
    }).join('');

    dd.innerHTML = html;
    dd.style.display = 'flex';
  }

  if ($('mediumInput')) {
    $('mediumInput').addEventListener('input', (e) => {
      const val = e.target.value;
      if (!val.trim()) {
        form.medium = null;
        if ($('clearMediumBtn')) $('clearMediumBtn').style.display = 'none';
        update();
      } else {
        if ($('clearMediumBtn')) $('clearMediumBtn').style.display = 'flex';
      }
      renderMediumDropdown(val);
    });

    $('mediumInput').addEventListener('focus', () => {
      renderMediumDropdown($('mediumInput').value);
    });

    $('mediumInput').addEventListener('click', () => {
      renderMediumDropdown($('mediumInput').value);
    });

    $('mediumInput').addEventListener('keydown', (e) => {
      const dd = $('mediumDropdown');
      if (!dd || dd.style.display === 'none' || !currentDropdownItems.length) return;

      const renderedItems = dd.querySelectorAll('.medium-dropdown-item');
      if (!renderedItems.length) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        focusedDropdownIndex = (focusedDropdownIndex + 1) % renderedItems.length;
        renderedItems.forEach((el, i) => el.classList.toggle('is-focused', i === focusedDropdownIndex));
        renderedItems[focusedDropdownIndex]?.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        focusedDropdownIndex = (focusedDropdownIndex - 1 + renderedItems.length) % renderedItems.length;
        renderedItems.forEach((el, i) => el.classList.toggle('is-focused', i === focusedDropdownIndex));
        renderedItems[focusedDropdownIndex]?.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (focusedDropdownIndex >= 0 && currentDropdownItems[focusedDropdownIndex]) {
          selectMedium(currentDropdownItems[focusedDropdownIndex].id);
        } else if (currentDropdownItems.length > 0) {
          selectMedium(currentDropdownItems[0].id);
        }
      } else if (e.key === 'Escape') {
        hideMediumDropdown();
      }
    });
  }

  if ($('mediumDropdown')) {
    $('mediumDropdown').addEventListener('mousedown', (e) => {
      const itemEl = e.target.closest('[data-medium-id]');
      if (itemEl) {
        e.preventDefault();
        selectMedium(itemEl.dataset.mediumId);
      }
    });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.medium-autocomplete-wrap')) {
      hideMediumDropdown();
    }
  });

  if ($('clearMediumBtn')) {
    $('clearMediumBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      form.medium = null;
      if ($('mediumInput')) {
        $('mediumInput').value = '';
        $('mediumInput').focus();
      }
      $('clearMediumBtn').style.display = 'none';
      hideMediumDropdown();
      update();
    });
  }

  if ($('modalMediumSearch')) {
    $('modalMediumSearch').addEventListener('input', (e) => {
      const val = e.target.value;
      if ($('modalMediumSearchClear')) $('modalMediumSearchClear').style.display = val ? 'block' : 'none';
      renderModalMediumTable(val);
    });
  }

  if ($('modalMediumSearchClear')) {
    $('modalMediumSearchClear').addEventListener('click', () => {
      $('modalMediumSearch').value = '';
      $('modalMediumSearchClear').style.display = 'none';
      renderModalMediumTable('');
      $('modalMediumSearch').focus();
    });
  }

  if ($('modalClearSelectionBtn')) {
    $('modalClearSelectionBtn').addEventListener('click', () => {
      form.medium = null;
      renderModalMediumTable($('modalMediumSearch')?.value || '');
      update();
    });
  }

  if ($('modalMediumTbody')) {
    $('modalMediumTbody').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-medium-select]');
      if (btn) {
        selectMedium(btn.dataset.mediumSelect);
        return;
      }
      const row = e.target.closest('.modal-medium-row');
      if (row && row.dataset.mediumId) {
        selectMedium(row.dataset.mediumId);
      }
    });
  }

  /* ── Stock Inventory Filter Listeners ── */
  if ($('stockStatusSelect')) {
    $('stockStatusSelect').addEventListener('change', (e) => {
      form.stockStatus = e.target.value;
      update();
    });
  }

  $('stampApplication').addEventListener('change',event=>{form.application=event.target.value;update();});
  for(const id of ['nextStep','specificStepBtn','backStep','editStamp','stampStepBtn','clearSpecific','viewResults']){
    const el=$(id);if(el)el.addEventListener('click',()=>{update();});
  }
  for(const field of ['temperature','pressure']){
    for(const item of inputOptions[field]){
      const node=document.createElement('option');node.value=item.value;node.textContent=item.value+(field==='temperature'?' °C':' bar');$(field).append(node);
    }
    $(field).addEventListener('change',event=>{form[field]=option(field,event.target.value);update();});
  }
  $('performance').addEventListener('change',event=>{form.tightness=option('performance',event.target.value);update();});
  $('filterForm').addEventListener('submit',event=>event.preventDefault());
  $('certificate').addEventListener('change',event=>{
    const val=event.target.value;
    form.certificate=val?[certificates.find(x=>x.id===val)].filter(Boolean):[];
    update();
  });
  $('resetBtn').addEventListener('click',reset);
  $('emptyReset').addEventListener('click',()=>{form.thickness=null;form.medium=null;form.temperature=null;form.pressure=null;form.certificate=[];form.tightness=null;form.stockStatus='all';form.stockCode='';update();});
  $('footerAbout').addEventListener('click',()=>$('aboutDialog').showModal());
  $('gridBtn').addEventListener('click',()=>{view='grid';update();});$('tableBtn').addEventListener('click',()=>{view='table';update();});
  document.addEventListener('click',event=>{
    const product=event.target.closest('[data-product]');if(product){if($('requestedDialog').open)$('requestedDialog').close();openDetail(product.dataset.product);try{history.replaceState(null,'',`#material/${product.dataset.product}`);}catch(e){location.hash=`material/${product.dataset.product}`;}}
    const close=event.target.closest('[data-close]');if(close)$(close.dataset.close).close();
    const chip=event.target.closest('[data-clear-filter]');if(chip){
      const key=chip.dataset.clearFilter;
      if(key==='certificate')form.certificate=[];
      else if(key==='segment')form.segment='all';
      else if(key==='brand')form.brand='all';
      else if(key==='stockStatus')form.stockStatus='all';
      else if(key==='stockCode')form.stockCode='';
      else form[key]=null;
      update();
    }
    const segChip=event.target.closest('[data-segment-filter]');if(segChip){
      form.segment=segChip.dataset.segmentFilter;
      if(form.segment!=='all'&&form.brand!=='all'){
        const seg=catalog.getBrandSegment?catalog.getBrandSegment(form.brand):null;
        if(seg&&seg.id!==form.segment)form.brand='all';
      }
      update();
    }
    const brandChip=event.target.closest('[data-brand-filter]');if(brandChip){
      form.brand=brandChip.dataset.brandFilter;
      if(form.brand!=='all'){
        const seg=catalog.getBrandSegment?catalog.getBrandSegment(form.brand):null;
        if(seg&&seg.id&&form.segment!=='all'&&form.segment!==seg.id)form.segment=seg.id;
      }
      update();
    }
    const tab=event.target.closest('[data-tab]');if(tab){currentTab=tab.dataset.tab;renderDetailTab();}
    const modalTab=event.target.closest('[data-modal-tab]');if(modalTab){modalDetailTab=modalTab.dataset.modalTab;renderModalTab();}
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){synchronizeFields();}
    if(event.target.matches('[data-tab]')&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){
      event.preventDefault();const tabs=[...document.querySelectorAll('[data-tab]')];let index=tabs.indexOf(event.target);index=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[index].click();tabs[index].focus();
    }
  });
  for(const dialog of [$('detailDialog'),$('aboutDialog'),$('compareDialog'),$('requestedDialog')])dialog.addEventListener('click',event=>{if(event.target===dialog){const bounds=dialog.getBoundingClientRect();if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)dialog.close();}});
  $('detailDialog').addEventListener('close',()=>{currentProduct=null;if(location.hash.startsWith('#material/'))history.replaceState(null,'',location.pathname+location.search+'#results');});
  document.addEventListener('error',event=>{if(event.target.tagName==='IMG'){event.target.hidden=true;event.target.insertAdjacentHTML('afterend',event.target.dataset.brand==='Garlock'?'<div class="garlock-no-image"><span>GARLOCK</span><small>Ảnh chưa tải được</small></div>':'<div class="material-fallback" aria-hidden="true"></div>');}},true);
  window.addEventListener('hashchange',handleHash);
  $('productSearch').addEventListener('input',e=>{searchText=e.target.value;update();});
  $('productLineToggle').addEventListener('click',()=>setProductLineMenu($('productLineMenu').hidden));
  $('productLineClose').addEventListener('click',()=>setProductLineMenu(false,true));
  $('productLineToggle').addEventListener('keydown',event=>{
    if(!['ArrowDown','ArrowUp'].includes(event.key))return;
    event.preventDefault();setProductLineMenu(true);
    const options=[...$('productLineGroups').querySelectorAll('[data-line-id]')];
    const selected=options.find(button=>button.dataset.lineId===currentLine);
    (selected||(event.key==='ArrowUp'?options[options.length-1]:options[0]))?.focus();
  });
  $('productLineMenu').addEventListener('keydown',event=>{
    if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key)||!event.target.matches('[data-line-id]'))return;
    event.preventDefault();
    const options=[...$('productLineGroups').querySelectorAll('[data-line-id]')];
    const index=options.indexOf(event.target);
    const next=event.key==='Home'?0:event.key==='End'?options.length-1:(index+(event.key==='ArrowDown'?1:-1)+options.length)%options.length;
    options[next].focus();
  });
  document.addEventListener('click',event=>{
    const option=event.target.closest('[data-line-id]');
    if(option&&PRODUCT_LINES.some(line=>line.id===option.dataset.lineId)){
      currentLine=option.dataset.lineId;applyLine();setProductLineMenu(false,true);return;
    }
    if(!event.target.closest('.product-line-nav'))setProductLineMenu(false);
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!$('productLineMenu').hidden){event.preventDefault();setProductLineMenu(false,true);}
  });
  document.addEventListener('focusin',event=>{
    if(!event.target.closest('.product-line-nav'))setProductLineMenu(false);
  });
  if($('segmentSelect'))$('segmentSelect').addEventListener('change',e=>{
    form.segment=e.target.value;
    if(form.segment!=='all'&&form.brand!=='all'){
      const seg=catalog.getBrandSegment?catalog.getBrandSegment(form.brand):null;
      if(seg&&seg.id!==form.segment)form.brand='all';
    }
    update();
  });
  if($('brandSelect'))$('brandSelect').addEventListener('change',e=>{
    form.brand=e.target.value;
    if(form.brand!=='all'){
      const seg=catalog.getBrandSegment?catalog.getBrandSegment(form.brand):null;
      if(seg&&seg.id&&form.segment!=='all'&&form.segment!==seg.id)form.segment=seg.id;
    }
    update();
  });
  $('garlockThickness').addEventListener('change',e=>{form.thickness=e.target.value||null;update();});
  $('showRejected').addEventListener('change',e=>{form.showRejected=e.target.checked;update();});
  $('compareOpen').addEventListener('click',openComparison);
  $('compareClear').addEventListener('click',()=>{compared=[];update();});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-compare]');if(!b)return;const id=b.dataset.compare;if(compared.includes(id))compared=compared.filter(x=>x!==id);else if(compared.length<4)compared.push(id);else{$('liveStatus').textContent='Chỉ so sánh tối đa 4 sản phẩm. Hãy bỏ một lựa chọn trước.';return;}update();});
  if($('catalogTotal'))$('catalogTotal').textContent=catalog.products.length;$('garlockTotal').textContent=garlock.products.length;$('garlockChemTotal').textContent=garlock.chemicals.length;if($('chestertonTotal'))$('chestertonTotal').textContent=(chesterton?.products?.length||12);
  $('garlockSources').innerHTML=garlock.sources.map(x=>`<p><a href="${escape(x.url)}" target="_blank" rel="noopener noreferrer">${escape(x.title)} ↗</a> · ${escape(x.revision||'Phiên bản theo trang nguồn')}</p>`).join('');
  if(window.NOZZLE_DATA){
    const sourceSection=document.createElement('section');
    sourceSection.id='nozzleSourcesAbout';
    sourceSection.innerHTML=`<h3>Béc phun · Lechler, CYCO và PNR Italia</h3><p>${window.NOZZLE_DATA.products.length} mã/biến thể catalogue, ${window.NOZZLE_DATA.sources.length} tài liệu nguồn. Đây là phạm vi đã nhập, chưa phải toàn bộ catalogue hoặc danh sách tồn kho. Bảng lưu lượng, góc theo áp suất và cấu hình được dẫn đến trang nguồn trong từng hồ sơ.</p>${window.NOZZLE_DATA.sources.map(source=>`<p><a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.title)} ↗</a></p>`).join('')}${window.STANDALONE_BUILD?'':`<p><a class="secondary-button" href="nozzle-data.json" download>Dữ liệu béc phun ↓</a></p>`}`;
    $('aboutDialog').querySelector('.data-note').before(sourceSection);
  }
  /* ── Image Zoom / Lightbox Controller (Default 80% Screen Modal) ── */
  window.openImageZoom = function(src, title, subtitle) {
    const dialog = $('imageZoomDialog');
    const img = $('zoomImage');
    if (!dialog || !img) return;
    img.src = src;
    if ($('zoomTitle')) $('zoomTitle').textContent = title || 'Biểu đồ kỹ thuật';
    if ($('zoomSubtitle')) $('zoomSubtitle').textContent = subtitle || 'Chi tiết biểu đồ nhiệt độ – áp suất';
    if (!dialog.open) dialog.showModal();
  };

  window.closeImageZoom = function() {
    const dialog = $('imageZoomDialog');
    if (dialog && dialog.open) {
      dialog.close();
    }
  };

  if ($('zoomCloseBtn')) {
    $('zoomCloseBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      window.closeImageZoom();
    });
  }

  if ($('imageZoomDialog')) {
    $('imageZoomDialog').addEventListener('click', (e) => {
      if (e.target === $('imageZoomDialog')) {
        const bounds = $('imageZoomDialog').getBoundingClientRect();
        if (e.clientX < bounds.left || e.clientX > bounds.right || e.clientY < bounds.top || e.clientY > bounds.bottom) {
          window.closeImageZoom();
        }
      }
    });
  }

  // Click delegation for zoomable images
  document.addEventListener('click', (e) => {
    // 1. p-T chart image or wrap
    const chartWrap = e.target.closest('.pt-img-wrap');
    if (chartWrap) {
      const img = chartWrap.querySelector('img');
      if (img && img.src) {
        const p = currentProduct;
        const title = p ? `${p.title} — Biểu đồ nhiệt độ – áp suất (p–T Diagram)` : (img.alt || 'Biểu đồ nhiệt độ – áp suất');
        const subtitle = p?.brand === 'DONIT TESNIT' ? 'Đường cong kiểm nghiệm p–T đa chiều dày chính thức từ DonPro 6.0' : 'Đường cong p–T kiểm nghiệm độ dày 2.0 mm';
        window.openImageZoom(img.src, title, subtitle);
        return;
      }
    }
    // 2. detail sidebar image
    const sidebarImgWrap = e.target.closest('.detail-sidebar-image');
    if (sidebarImgWrap) {
      const img = sidebarImgWrap.querySelector('img');
      if (img && img.src) {
        const p = currentProduct;
        const title = sidebarImgWrap.dataset.zoomTitle || (p ? `${p.title} — Ảnh nhận dạng sản phẩm` : (img.alt || 'Ảnh sản phẩm'));
        const subtitle = sidebarImgWrap.dataset.zoomSubtitle || (p?.brand ? `Sản phẩm làm kín chính hãng ${p.brand}` : '');
        window.openImageZoom(img.src, title, subtitle);
        return;
      }
    }
    // 3. compare table image
    const cmpImg = e.target.closest('.compare-image-row img');
    if (cmpImg && cmpImg.src) {
      window.openImageZoom(cmpImg.src, cmpImg.alt || 'Ảnh sản phẩm', 'So sánh sản phẩm');
      return;
    }
  });

  restoreForm();
  if(form.application&&![...$('stampApplication').options].some(x=>x.value===form.application)){
    const saved=document.createElement('option');saved.value=form.application;saved.textContent='Đã lưu: '+form.application;
    $('stampApplication').append(saved);
  }
  if(window.NozzleFinder&&window.NOZZLE_DATA)nozzleFinder=window.NozzleFinder.create({data:window.NOZZLE_DATA,filters:$('nozzleFilters'),results:$('nozzleResults'),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.KTRSpiderFinder&&window.KTR_SPIDER_DATA)ktrSpiderFinder=window.KTRSpiderFinder.create({data:window.KTR_SPIDER_DATA,filters:$('couplingInsertFilters'),results:$('couplingInsertResults'),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.CinchSealFinder&&window.CINCHSEAL_DATA)cinchSealFinder=window.CinchSealFinder.create({data:window.CINCHSEAL_DATA,filters:$('cinchSealFilters'),results:$('cinchSealResults'),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.NaraSamyangFinder&&window.NARA_SAMYANG_DATA)gearMotorFinder=window.NaraSamyangFinder.create({data:window.NARA_SAMYANG_DATA,filters:$('gearMotorFilters'),results:$('gearMotorResults'),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.SpecLineFinder)for(const [lineId,{global,box}] of Object.entries(SPEC_LINES))if(window[global])specFinders[lineId]=window.SpecLineFinder.create({data:window[global],filters:$(`${box}Filters`),results:$(`${box}Results`),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.HeatInsulationFinder&&window.HEAT_INSULATION_DATA)insulationFinder=window.HeatInsulationFinder.create({data:window.HEAT_INSULATION_DATA,filters:$('insulationFilters'),results:$('insulationResults'),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.RotaryJointFinder&&window.ROTARY_JOINT_DATA)rotaryJointFinder=window.RotaryJointFinder.create({data:window.ROTARY_JOINT_DATA,filters:$('rotaryFilters'),results:$('rotaryResults'),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.RubberDiaphragmFinder&&window.RUBBER_DIAPHRAGM_DATA)diaphragmFinder=window.RubberDiaphragmFinder.create({data:window.RUBBER_DIAPHRAGM_DATA,filters:$('diaphragmFilters'),results:$('diaphragmResults'),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.SteelEquipmentFinder&&window.STEEL_EQUIPMENT_DATA)steelEquipmentFinder=window.SteelEquipmentFinder.create({data:window.STEEL_EQUIPMENT_DATA,filters:$('steelEquipmentFilters'),results:$('steelEquipmentResults'),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.CardanShaftFinder&&window.CARDAN_SHAFT_DATA)cardanFinder=window.CardanShaftFinder.create({data:window.CARDAN_SHAFT_DATA,filters:$('cardanFilters'),results:$('cardanResults'),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.SteelHydraulicsFinder&&window.STEEL_HYDRAULICS_DATA)hydraulicsFinder=window.SteelHydraulicsFinder.create({data:window.STEEL_HYDRAULICS_DATA,filters:$('hydraulicsFilters'),results:$('hydraulicsResults'),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.CableDragChainFinder&&window.CABLE_DRAG_CHAIN_DATA)cableFinder=window.CableDragChainFinder.create({data:window.CABLE_DRAG_CHAIN_DATA,filters:$('cableFilters'),results:$('cableResults'),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.OxygenBurningFinder&&window.OXYGEN_BURNING_DATA)oxygenFinder=window.OxygenBurningFinder.create({data:window.OXYGEN_BURNING_DATA,filters:$('oxygenFilters'),results:$('oxygenResults'),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.SealFinder&&window.SEAL_DATA)sealFinder=window.SealFinder.create({data:window.SEAL_DATA,filters:$('sealFilters'),results:$('sealResults'),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.BearingIsolatorFinder&&window.BEARING_ISOLATOR_DATA)bearingIsolatorFinder=window.BearingIsolatorFinder.create({data:window.BEARING_ISOLATOR_DATA,filters:$('bearingIsolatorFilters'),results:$('bearingIsolatorResults'),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.ShaftCouplingFinder&&window.SHAFT_COUPLING_DATA)shaftCouplingFinder=window.ShaftCouplingFinder.create({data:window.SHAFT_COUPLING_DATA,filters:$('shaftCouplingFilters'),results:$('shaftCouplingResults'),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.LockingAssemblyFinder&&window.LOCKING_ASSEMBLY_DATA)lockingAssemblyFinder=window.LockingAssemblyFinder.create({data:window.LOCKING_ASSEMBLY_DATA,filters:$('lockingAssemblyFilters'),results:$('lockingAssemblyResults'),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.GlandPackingFinder&&window.GLAND_PACKING_DATA)glandPackingFinder=window.GlandPackingFinder.create({data:window.GLAND_PACKING_DATA,filters:$('glandPackingFilters'),results:$('glandPackingResults'),announce:message=>{$('liveStatus').textContent=message;}});
  if(window.SpiralWoundFinder&&window.SPIRAL_WOUND_DATA)spiralWoundFinder=window.SpiralWoundFinder.create({data:window.SPIRAL_WOUND_DATA,filters:$('spiralWoundFilters'),results:$('spiralWoundResults'),announce:message=>{$('liveStatus').textContent=message;}});
  renderProductLineMenu();applyLine();handleHash();

  /* ═══════════════════════════════════════════════════════════════════════
     ADMIN PANEL — Chỉnh sửa thông số sản phẩm trực tiếp (mật khẩu KIDUCO)
     ═══════════════════════════════════════════════════════════════════════ */
  (function initAdmin() {
    const ADMIN_PASS = 'KIDUCO';
    let adminUnlocked = false;
    let adminChanges = new Map(); // productId -> { fieldPath: newValue }
    let adminCurrentProductId = null;

    const fab = $('adminFab');
    const authDialog = $('adminAuthDialog');
    const editorDialog = $('adminEditorDialog');
    if (!fab || !authDialog || !editorDialog) return;

    /* ── Toast ── */
    function toast(msg) {
      const el = $('adminToast');
      if (!el) return;
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(el._timer);
      el._timer = setTimeout(() => el.classList.remove('show'), 2800);
    }

    /* ── Auth ── */
    fab.addEventListener('click', () => {
      if (adminUnlocked) {
        openEditor();
      } else {
        $('adminPassInput').value = '';
        $('adminPassError').textContent = '';
        authDialog.showModal();
        setTimeout(() => $('adminPassInput').focus(), 100);
      }
    });

    $('adminAuthCancel').addEventListener('click', () => authDialog.close());
    authDialog.addEventListener('click', e => { if (e.target === authDialog) authDialog.close(); });

    function tryLogin() {
      const val = $('adminPassInput').value.trim();
      if (val === ADMIN_PASS) {
        adminUnlocked = true;
        authDialog.close();
        fab.classList.add('admin-active');
        fab.title = 'Quản trị đã mở — Bấm để chỉnh sửa sản phẩm';
        toast('✓ Đã mở chế độ quản trị — Bấm ⚙ để chỉnh sửa');
        openEditor();
      } else {
        $('adminPassError').textContent = 'Sai mật khẩu. Vui lòng thử lại.';
        $('adminPassInput').value = '';
        $('adminPassInput').focus();
      }
    }

    $('adminAuthSubmit').addEventListener('click', tryLogin);
    $('adminPassInput').addEventListener('keydown', e => { if (e.key === 'Enter') tryLogin(); });

    /* ── Editor ── */
    function openEditor() {
      if (!adminUnlocked) return;
      populateProductSelect();
      if (!editorDialog.open) editorDialog.showModal();
      const sel = $('adminProductSelect');
      if (sel.value) loadProductFields(sel.value);
    }

    $('adminEditorClose').addEventListener('click', () => editorDialog.close());
    editorDialog.addEventListener('click', e => {
      if (e.target === editorDialog) {
        const b = editorDialog.getBoundingClientRect();
        if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) editorDialog.close();
      }
    });

    function populateProductSelect() {
      const sel = $('adminProductSelect');
      const prev = sel.value;
      sel.innerHTML = '<option value="">— Chọn sản phẩm —</option>';
      const brands = {};
      for (const p of catalog.products) {
        if (!brands[p.brand]) brands[p.brand] = [];
        brands[p.brand].push(p);
      }
      for (const [brand, prods] of Object.entries(brands).sort((a, b) => a[0].localeCompare(b[0]))) {
        const grp = document.createElement('optgroup');
        grp.label = brand + ' (' + prods.length + ' sản phẩm)';
        for (const p of prods) {
          const opt = document.createElement('option');
          opt.value = p.id;
          opt.textContent = (p.style || p.title) + (p.composition ? ' — ' + p.composition.substring(0, 40) : '');
          grp.appendChild(opt);
        }
        sel.appendChild(grp);
      }
      if (prev && sel.querySelector('option[value="' + prev + '"]')) sel.value = prev;
    }

    $('adminProductSelect').addEventListener('change', e => {
      if (e.target.value) loadProductFields(e.target.value);
      else $('adminFields').innerHTML = '<p style="padding:20px;color:var(--text-secondary);text-align:center;">Chọn sản phẩm để bắt đầu chỉnh sửa</p>';
    });

    /* ── Field definitions ── */
    const FIELD_GROUPS = [
      {
        title: '1 · Nhận dạng',
        fields: [
          { key: 'title', label: 'Tên sản phẩm', type: 'text' },
          { key: 'style', label: 'Mã / Style', type: 'text' },
          { key: 'brand', label: 'Hãng sản xuất', type: 'text' },
          { key: 'family', label: 'Dòng / Nhóm', type: 'text' },
        ]
      },
      {
        title: '2 · Thành phần',
        fields: [
          { key: 'composition', label: 'Thành phần vật liệu', type: 'text', full: true },
        ]
      },
      {
        title: '3 · Giới hạn nhiệt độ (°C)',
        fields: [
          { key: 'limits.temperature_min_c', label: 'T tối thiểu (°C)', type: 'number' },
          { key: 'limits.temperature_continuous_c', label: 'T liên tục (°C)', type: 'number' },
          { key: 'limits.temperature_max_c', label: 'T tối đa (°C)', type: 'number' },
          { key: 'limits.temperature_operating_limit_c', label: 'T vận hành lý tưởng (°C)', type: 'number' },
        ]
      },
      {
        title: '4 · Giới hạn áp suất (bar)',
        fields: [
          { key: 'limits.pressure_max_bar', label: 'P cực đại (bar)', type: 'number' },
          { key: 'limits.pressure_operating_limit_bar', label: 'P vận hành lý tưởng (bar)', type: 'number' },
        ]
      },
      {
        title: '5 · Hóa chất & pH',
        fields: [
          { key: 'limits.ph_range', label: 'Dải pH', type: 'text' },
          { key: 'chemical_group', label: 'Nhóm hóa chất', type: 'text' },
        ]
      },
      {
        title: '6 · Quy cách & Kích thước',
        fields: [
          { key: 'dimensions.thicknesses_mm', label: 'Độ dày có sẵn (mm, phân cách bởi /)', type: 'text', full: true },
          { key: 'dimensions.sheet_sizes_mm', label: 'Khổ tấm (mm, ví dụ: 1500x1500)', type: 'text', full: true },
        ]
      },
      {
        title: '7 · Hiệu suất & Chứng nhận',
        fields: [
          { key: 'tightness', label: 'Mức hiệu suất (KLINGER)', type: 'text' },
          { key: 'identity_status', label: 'Trạng thái nhận dạng', type: 'text' },
        ]
      },
      {
        title: '8 · Mô tả & Ghi chú',
        fields: [
          { key: 'description', label: 'Mô tả sản phẩm', type: 'textarea', full: true },
        ]
      },
      {
        title: '9 · URL & Liên kết',
        fields: [
          { key: 'source_url', label: 'URL trang nguồn', type: 'text', full: true },
          { key: 'document_urls.pdf', label: 'URL Datasheet PDF', type: 'text', full: true },
        ]
      }
    ];

    /* ── Deep get/set ── */
    function deepGet(obj, path) {
      const parts = path.split('.');
      let cur = obj;
      for (const p of parts) {
        if (cur == null) return undefined;
        cur = cur[p];
      }
      return cur;
    }

    function deepSet(obj, path, value) {
      const parts = path.split('.');
      let cur = obj;
      for (let i = 0; i < parts.length - 1; i++) {
        if (cur[parts[i]] == null) cur[parts[i]] = {};
        cur = cur[parts[i]];
      }
      cur[parts[parts.length - 1]] = value;
    }

    /* ── Render fields for selected product ── */
    function loadProductFields(productId) {
      adminCurrentProductId = productId;
      const p = catalog.products.find(x => x.id === productId);
      if (!p) return;

      const container = $('adminFields');
      container.innerHTML = '';

      const changes = adminChanges.get(productId) || {};

      for (const group of FIELD_GROUPS) {
        const groupDiv = document.createElement('div');
        groupDiv.className = 'admin-field-group';
        groupDiv.innerHTML = '<div class="admin-field-group-title">' + group.title + '</div>';

        const row = document.createElement('div');
        row.className = 'admin-field-row';

        for (const field of group.fields) {
          const orig = deepGet(p, field.key);
          const current = changes[field.key] !== undefined ? changes[field.key] : formatValue(orig);

          const fieldDiv = document.createElement('div');
          fieldDiv.className = 'admin-field' + (field.full ? ' full-width' : '');

          const labelEl = document.createElement('label');
          labelEl.textContent = field.label;
          labelEl.setAttribute('for', 'admin-f-' + field.key);
          fieldDiv.appendChild(labelEl);

          let input;
          if (field.type === 'textarea') {
            input = document.createElement('textarea');
            input.value = current ?? '';
          } else {
            input = document.createElement('input');
            input.type = field.type === 'number' ? 'text' : 'text';
            input.value = current ?? '';
          }
          input.id = 'admin-f-' + field.key;
          input.dataset.field = field.key;
          input.dataset.original = formatValue(orig) ?? '';
          input.placeholder = orig == null ? 'Chưa có dữ liệu' : '';

          if (changes[field.key] !== undefined && changes[field.key] !== (formatValue(orig) ?? '')) {
            input.classList.add('admin-changed');
          }

          input.addEventListener('input', onFieldInput);
          fieldDiv.appendChild(input);
          row.appendChild(fieldDiv);
        }

        groupDiv.appendChild(row);
        container.appendChild(groupDiv);
      }

      updateChangeCount();
    }

    function formatValue(val) {
      if (val == null) return '';
      if (Array.isArray(val)) {
        if (val.length && Array.isArray(val[0])) return val.map(x => x.join(' × ')).join('; ');
        return val.join(' / ');
      }
      return String(val);
    }

    function parseValue(key, strVal) {
      if (strVal === '') return null;
      // Numeric fields
      if (key.includes('temperature_') || key.includes('pressure_') || key === 'tightness') {
        const num = Number(strVal);
        if (!isNaN(num)) return num;
      }
      // Array fields (thicknesses)
      if (key === 'dimensions.thicknesses_mm') {
        return strVal.split(/[\/,;]/).map(s => {
          const n = Number(s.trim());
          return isNaN(n) ? s.trim() : n;
        }).filter(Boolean);
      }
      // Array of arrays (sheet sizes)
      if (key === 'dimensions.sheet_sizes_mm') {
        return strVal.split(/[;]/).map(s => s.trim().split(/[×xX,]/).map(n => Number(n.trim()) || 0)).filter(a => a.some(n => n > 0));
      }
      return strVal;
    }

    function onFieldInput(e) {
      const input = e.target;
      const field = input.dataset.field;
      const original = input.dataset.original;
      const current = input.value;

      if (!adminCurrentProductId) return;
      if (!adminChanges.has(adminCurrentProductId)) adminChanges.set(adminCurrentProductId, {});
      const changes = adminChanges.get(adminCurrentProductId);

      if (current === original) {
        delete changes[field];
        input.classList.remove('admin-changed');
      } else {
        changes[field] = current;
        input.classList.add('admin-changed');
      }

      if (Object.keys(changes).length === 0) adminChanges.delete(adminCurrentProductId);
      updateChangeCount();
    }

    function updateChangeCount() {
      let total = 0;
      for (const [, changes] of adminChanges) total += Object.keys(changes).length;
      $('adminChangeCount').textContent = total ? total + ' thay đổi chưa lưu' : 'Chưa có thay đổi';
      $('adminSaveBtn').disabled = total === 0;
    }

    /* ── Save ── */
    $('adminSaveBtn').addEventListener('click', () => {
      let totalApplied = 0;
      for (const [productId, changes] of adminChanges) {
        const p = catalog.products.find(x => x.id === productId);
        if (!p) continue;
        for (const [fieldPath, strValue] of Object.entries(changes)) {
          const parsed = parseValue(fieldPath, strValue);
          deepSet(p, fieldPath, parsed);
          totalApplied++;
        }
      }
      adminChanges.clear();

      // Refresh UI
      lastResultKey = '';
      update();
      if (adminCurrentProductId) loadProductFields(adminCurrentProductId);

      // If detail dialog is open with a product, refresh it
      if (currentProduct && $('detailDialog').open) {
        openDetail(currentProduct.id);
      }

      toast('✓ Đã lưu ' + totalApplied + ' thay đổi vào bộ nhớ phiên làm việc');
    });

    /* ── Reset ── */
    $('adminResetBtn').addEventListener('click', () => {
      if (!adminChanges.size) return;
      adminChanges.clear();
      if (adminCurrentProductId) loadProductFields(adminCurrentProductId);
      updateChangeCount();
      toast('Đã hoàn tác tất cả thay đổi');
    });
  })();

  /* ── Sticky header scroll detection ── */
  (function() {
    const headers = document.querySelectorAll('.results-header-container');
    if (!headers.length) return;
    let ticking = false;
    window.addEventListener('scroll', function() {
      if (!ticking) {
        requestAnimationFrame(function() {
          document.querySelectorAll('.results-header-container').forEach(header=>header.classList.toggle('is-scrolled', window.scrollY > 20));
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  })();

})();
