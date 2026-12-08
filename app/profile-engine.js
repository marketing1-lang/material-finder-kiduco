(function (root) {
  'use strict';
  // Nồng độ trong bảng môi chất: chữ, hoặc { percent_as_printed } (JEIL in kèm tên môi chất).
  const concentrationText = c => c && typeof c === 'object' ? (c.percent_as_printed != null ? `${c.percent_as_printed}%` : '') : c;

  function esc(s) {
    if (s == null) return '';
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ── Frenzelit: đường cong P–T số theo từng môi chất (novaDISC) ────────── */
  const fzNorm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
  let fzMediaIndex = null;
  function fzData() { return (root.ADDITIONAL_MATERIALS || {}).frenzelit_pt || null; }
  function fzLookup(p, title) {
    const pt = fzData();
    if (!pt) return null;
    if (!fzMediaIndex) { fzMediaIndex = new Map(); pt.media.forEach((m, i) => { if (!fzMediaIndex.has(m.key)) fzMediaIndex.set(m.key, i); }); }
    const i = fzMediaIndex.get(fzNorm(title));
    if (i == null) return { medium: null, profile: null };
    const row = pt.links[p.id];
    const idx = row ? row[i] : -1;
    return { medium: pt.media[i], profile: idx >= 0 ? pt.profiles[idx] : null };
  }
  /* Nội suy dọc đường cong theo đúng thứ tự điểm gốc; lấy giá trị nhỏ nhất nếu nhiều đoạn phủ t. */
  function fzPressureAt(profile, t) {
    const pts = profile.pts || [];
    let best = null;
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
      if (t < Math.min(x1, x2) || t > Math.max(x1, x2)) continue;
      const y = x2 === x1 ? Math.min(y1, y2) : y1 + (t - x1) * (y2 - y1) / (x2 - x1);
      best = best == null ? y : Math.min(best, y);
    }
    return best;
  }
  const fzRound = n => Math.round(n * 100) / 100;

  /* ── Hãng nhập từ catalogue PDF do người dùng cung cấp ────────────────────
     Bốn hãng dưới đây dùng chung một bộ quy tắc trình bày: các trần nhiệt độ /
     áp suất là giá trị RỜI RẠC in trong catalogue, ngưỡng đỉnh ngắn hạn tách
     khỏi giới hạn liên tục, bảng kháng hóa chất chỉ đọc đúng CỘT của chính mã
     đó, và đường bao p–T chưa được số hóa. */
  const CATALOGUE_BRANDS = ['JEIL', 'TOMBO', 'Valqua', 'TAEHWA'];
  const isCatalogue = b => CATALOGUE_BRANDS.indexOf(b) >= 0;
  const catName = p => p.catalogue_label || ('catalogue ' + (p.brand || ''));
  const vendorName = p => p.vendor_label || p.manufacturer || p.brand || 'hãng';
  const CATALOGUE_GAPS = {
    JEIL: [
      'Chưa xác định ngày phát hành của toàn catalogue; 04/03/2014 chỉ in tại trang JIC 4201-HT.',
      'Chứng chỉ và công bố trong catalogue chưa được xác minh còn hiệu lực.'
    ],
    TOMBO: [
      'Ngày phát hành catalogue chưa được xác nhận; ngày tạo file PDF không phải năm catalogue.',
      'Trang in 66 không có trong file được cung cấp.',
      'Tuyên bố tiêu chuẩn giữ đúng phạm vi như bản in và chưa xác minh hiệu lực hiện tại.'
    ],
    Valqua: [
      'Catalogue ZY03 bản 2016.1 là tài liệu cũ; chưa xác nhận còn bán hoặc thông số hiện hành.',
      'Trường chứng nhận để trống nghĩa là CHƯA xác minh, không phải khẳng định không có chứng chỉ.'
    ],
    TAEHWA: [
      'Rev.201805 là catalogue tháng 05/2018; ngày capture PDF 2026 không phải ngày phát hành.',
      'Certificate công ty (trang 54–55) và ảnh API607 là bằng chứng lịch sử, không phải chứng chỉ hiện hành cho mọi mã.',
      'Nhiều ký tự Hàn và một số tiêu đề tiếng Anh thiếu ánh xạ Unicode, giữ nguyên dạng (cid:…), chưa OCR.'
    ]
  };
  /* Khi catalogue không chuẩn hóa được trần chung, biên sàng lọc là điều kiện
     khắt khe nhất đã in (ví dụ graphite: môi trường oxy hóa). */
  const catCeilings = l => {
    const env = l.conditional_envelope || null;
    return {
      tMin: l.temperature_min_c != null ? l.temperature_min_c : (env ? env.temperature_min_c : null),
      tCeil: l.temperature_continuous_c != null ? l.temperature_continuous_c
        : l.temperature_max_c != null ? l.temperature_max_c : (env ? env.temperature_max_c : null),
      pCeil: l.pressure_max_bar != null ? l.pressure_max_bar : (env ? env.pressure_max_bar : null),
      env
    };
  };

  function getMaterialProfile(p) {
    const brand = p.brand || (p.manufacturer ? 'Garlock' : 'Chưa xác định');
    const l = p.limits || {};
    const dims = p.dimensions || {};
    const facts = p.dimensional_facts || {};

    // 1. Nhận dạng (Identity)
    const code = p.style || p.title || p.id;
    const title = p.title || p.style || p.id;
    const family = p.family || (brand === 'KLINGER' ? 'KLINGERSIL®' : 'Gioăng tấm công nghiệp');
    const productType = p.product_type_label ? p.product_type_label
      : p.product_type === 'diaphragm_material' ? 'Vật liệu màng (Diaphragm material)'
      : p.product_type === 'joint_sealant_tape' ? 'Dây đệm cuộn tự dính (Joint sealant tape)'
      : 'Gioăng tấm phẳng (Flat gasket sheet)';
    
    let identityStatus = p.identity_status || (brand === 'KLINGER' || brand === 'Garlock' ? 'verified' : 'unverified');
    let identityLabel = identityStatus === 'verified' ? 'Đã xác minh chính thức từ tài liệu hãng'
      : identityStatus === 'generic' ? 'Tên vật liệu chung (chưa xác định hãng/mã thương mại)'
      : 'Mã chờ xác minh trong tài liệu hãng';

    // 2. Thành phần & cấu trúc (Composition & Structure)
    let baseMaterial = 'Chưa xác định';
    let binder = 'Chưa xác định';
    let filler = 'Chưa xác định';
    let reinforcement = 'Không kim loại';
    let fullComp = p.composition || '';

    if (brand === 'KLINGER') {
      const structs = p.structures || [];
      const structTitles = structs.map(s => s.title);
      baseMaterial = structTitles.filter(t => !/NBR|Hypalon|Chất kết dính/i.test(t)).join(', ') || 'Sợi nén tổng hợp / PTFE / Graphite';
      binder = structTitles.find(t => /NBR|Hypalon/i.test(t)) || 'Chất kết dính đàn hồi NBR';
      filler = 'Chất độn chức năng vô cơ';
      reinforcement = /metal|reinforce|lưới|lá/i.test(title) ? 'Gia cường kim loại' : 'Không kim loại';
      fullComp = p.structures ? p.structures.map(s => s.title).join('; ') : fullComp;
    } else if (brand === 'Garlock') {
      fullComp = p.composition || '';
      baseMaterial = /PTFE/i.test(fullComp) ? 'PTFE cấu trúc' : /than chì|graphite/i.test(fullComp) ? 'Graphite' : /aramid/i.test(fullComp) ? 'Sợi aramid' : /vô cơ/i.test(fullComp) ? 'Sợi vô cơ' : 'Sợi tổng hợp';
      binder = /nitrile|NBR/i.test(fullComp) ? 'Cao su Nitrile (NBR)' : /SBR/i.test(fullComp) ? 'Cao su SBR' : /không/i.test(fullComp) ? 'Không chất kết dính' : 'Chất kết dính cao su';
      filler = /silica/i.test(fullComp) ? 'Chất độn Silica' : /barium sulfate/i.test(fullComp) ? 'Chất độn Barium Sulfate' : /thủy tinh/i.test(fullComp) ? 'Chất độn vi cầu thủy tinh' : 'Chất độn khoáng chức năng';
      reinforcement = /kim loại|lõi inox|lưới/i.test(fullComp) ? 'Gia cường kim loại' : 'Không kim loại';
    } else if (['Chesterton', 'Flexitallic', 'TEADIT', 'DONIT TESNIT'].includes(brand)) {
      fullComp = p.composition || '';
      baseMaterial = /SBR/i.test(fullComp) ? 'Cao su Styrene Butadiene (SBR)' : /100% PTFE/i.test(fullComp) ? '100% PTFE nguyên sinh giãn nở (ePTFE)' : /Graphite/i.test(fullComp) ? 'Graphite mềm linh hoạt' : /aramid/i.test(fullComp) ? 'Sợi aramid' : /carbon/i.test(fullComp) ? 'Sợi carbon' : 'PTFE biến tính';
      binder = /nitrile|NBR/i.test(fullComp) ? 'Cao su Nitrile (NBR)' : /SBR/i.test(fullComp) ? 'Cao su SBR' : 'Không dùng chất kết dính (homogeneous)';
      filler = /silica/i.test(fullComp) ? 'Silica' : /Barium Sulfate/i.test(fullComp) ? 'Barium Sulfate' : 'Chất độn vi cầu khoáng / Không độn';
      reinforcement = /316/i.test(fullComp) ? 'Lá thép không gỉ inox 316 (316 SS Foil)' : /304/i.test(fullComp) ? 'Lá thép không gỉ inox 304 (304 SS Foil)' : /Niken/i.test(fullComp) ? 'Lá Niken tinh khiết (Nickel Foil)' : 'Không kim loại';
    } else if (brand === 'Flexitallic' || brand === 'TEADIT' || brand === 'DONIT TESNIT') {
      fullComp = p.composition || '';
      baseMaterial = /ePTFE|PTFE nguyên sinh/i.test(fullComp) ? '100% PTFE giãn nở đa hướng (ePTFE)' : /PTFE/i.test(fullComp) ? 'PTFE cấu trúc định hướng' : /vermiculite/i.test(fullComp) ? 'Khoáng Vermiculite giãn nở' : /carbon/i.test(fullComp) ? 'Sợi carbon chọn lọc' : /thủy tinh|glass/i.test(fullComp) ? 'Sợi thủy tinh vô cơ' : /graphite|than chì/i.test(fullComp) ? 'Graphite mềm giãn nở' : /cellulose/i.test(fullComp) ? 'Sợi cellulose & aramid' : 'Sợi aramid tổng hợp';
      binder = /nitrile|NBR/i.test(fullComp) ? 'Cao su Nitrile (NBR)' : /SBR/i.test(fullComp) ? 'Cao su SBR' : /CSM|Hypalon/i.test(fullComp) ? 'Cao su Hypalon (CSM)' : 'Không dùng chất kết dính (cơ học/thuần khiết)';
      filler = /silica/i.test(fullComp) ? 'Chất độn Silica tinh khiết' : /Bari|barium/i.test(fullComp) ? 'Chất độn Barium Sulfate' : /vi cầu thủy tinh|hollow glass/i.test(fullComp) ? 'Chất độn vi cầu thủy tinh rỗng' : 'Chất độn vô cơ chức năng';
      reinforcement = /gai|tanged/i.test(fullComp) ? 'Lõi thép gai không gỉ 316 (Tanged SS316)' : /lưới|wire mesh|lưới thép/i.test(fullComp) ? 'Lưới thép dệt gia cường' : /lá thép|foil/i.test(fullComp) ? 'Lá inox 316 phẳng (SS316 Foil)' : 'Không kim loại';
    } else if (brand === 'FRENZELIT') {
      /* Chỉ đọc đúng chuỗi composition của TDS; không suy diễn thêm lớp cấu tạo. */
      fullComp = p.composition || 'Chưa có dữ liệu';
      baseMaterial = /mica|phlogopite/i.test(fullComp) ? 'Khoáng mica phlogopite tinh chế'
        : /PTFE/i.test(fullComp) ? 'PTFE (nguyên sinh giãn nở hoặc biến tính có chất độn)'
        : /graphite giãn nở|expanded graphite/i.test(fullComp) ? 'Graphite giãn nở'
        : /aramid/i.test(fullComp) ? 'Sợi aramid'
        : /sợi tổng hợp/i.test(fullComp) ? 'Sợi tổng hợp hiệu suất cao'
        : 'Theo mô tả trong TDS';
      binder = /EPDM/i.test(fullComp) ? 'Cao su EPDM'
        : /NBR/i.test(fullComp) ? 'Cao su Nitrile (NBR)'
        : /silicone/i.test(fullComp) ? 'Chất kết dính nhựa silicone'
        : /PTFE/i.test(fullComp) || /graphite giãn nở/i.test(fullComp) ? 'Không dùng chất kết dính cao su'
        : 'TDS chưa nêu riêng chất kết dính';
      filler = /chất độn silica/i.test(fullComp) ? 'Chất độn silica'
        : /barium sulfate/i.test(fullComp) ? 'Chất độn barium sulfate'
        : /vi cầu thủy tinh/i.test(fullComp) ? 'Chất độn vi cầu thủy tinh rỗng'
        : /graphite/i.test(fullComp) && /aramid/i.test(fullComp) ? 'Graphite và chất độn chức năng'
        : /chất độn chức năng/i.test(fullComp) ? 'Chất độn chức năng (TDS không nêu chi tiết)'
        : 'TDS chưa nêu riêng chất độn';
      reinforcement = /lưới thép giãn 316L/i.test(fullComp) ? 'Lưới thép giãn 316L (1.4404)'
        : /lá thép phẳng 316L/i.test(fullComp) ? 'Lá thép phẳng 316L (1.4404)'
        : /nhiều lớp thép phẳng và lưới giãn/i.test(fullComp) ? 'Nhiều lớp lá thép phẳng và lưới giãn 316L (1.4404)'
        : /zigzag 1\.0314/i.test(fullComp) ? 'Lưới dệt thép mạ kẽm zigzag 1.0314'
        : /lưới thép giãn mạ kẽm 1\.0338/i.test(fullComp) ? 'Lưới thép giãn mạ kẽm 1.0338'
        : /không có lõi kim loại|không có lõi/i.test(fullComp) ? 'Không có lõi kim loại'
        : 'Không kim loại';
    } else if (isCatalogue(brand)) {
      /* Chỉ đọc đúng chuỗi composition in trong catalogue; không suy diễn thêm lớp cấu tạo. */
      fullComp = p.composition || 'Chưa có dữ liệu';
      baseMaterial = /aramid/i.test(fullComp) ? 'Sợi aramid'
        : /graphite/i.test(fullComp) ? 'Graphite giãn nở'
        : /PTFE/i.test(fullComp) ? 'PTFE'
        : /mica/i.test(fullComp) ? 'Mica'
        : /ceramic|ceramics/i.test(fullComp) ? 'Sợi ceramic'
        : /rubber|NBR|EPDM|CR|SBR|FKM|IIR|silicone/i.test(fullComp) ? 'Cao su (elastomer)'
        : /SUS|steel|monel|inconel|nickel|titanium|alloy/i.test(fullComp) ? 'Kim loại / hợp kim'
        : 'Theo mô tả in trong catalogue';
      binder = /NBR/i.test(fullComp) ? 'Cao su Nitrile (NBR)'
        : /SBR/i.test(fullComp) ? 'Cao su SBR'
        : /CR|neoprene/i.test(fullComp) ? 'Cao su CR'
        : /synthetic rubber/i.test(fullComp) ? 'Cao su tổng hợp (catalogue không nêu loại cụ thể)'
        : 'Catalogue chưa nêu riêng chất kết dính';
      filler = /filler/i.test(fullComp) ? 'Theo filler in trong mã sản phẩm' : 'Catalogue chưa nêu riêng chất độn';
      reinforcement = /SUS *304/i.test(fullComp) ? 'Kim loại SUS 304'
        : /SUS *316/i.test(fullComp) ? 'Kim loại SUS 316'
        : /winding|jacket|core|insert|tanged|perforated/i.test(fullComp) ? 'Có chi tiết kim loại theo cấu tạo in trong nguồn'
        : 'Catalogue chưa nêu lớp gia cường';
    } else {
      fullComp = p.composition || (p.identity_status === 'generic' ? 'Tên vật liệu chung do người dùng cung cấp; chưa rõ compound' : 'Chưa xác minh');
      baseMaterial = title;
      binder = 'Chưa xác minh';
      filler = 'Chưa xác minh';
      reinforcement = /SS316|kim loại/i.test(title) ? 'Gia cường lưới inox SS316' : 'Không kim loại';
    }

    // 3. Tương thích hóa chất (Chemical Compatibility)
    let chemSystem = '';
    let chemSummary = '';
    let chemNotes = [];
    if (brand === 'KLINGER') {
      chemSystem = 'Danh mục phòng kiểm nghiệm KLINGER';
      chemSummary = `${p.chemicals?.length || 0} môi chất hóa chất được kiểm tra và khuyến nghị`;
      chemNotes = ['Môi chất được kiểm tra trong danh mục chính thức của hãng KLINGER; lưu ý nồng độ và nhiệt độ'];
    } else if (brand === 'Garlock') {
      chemSystem = 'Bảng kháng hóa chất Garlock 2023 (Thang A/B/C)';
      chemSummary = `Đánh giá theo nhóm vật liệu ${p.chemical_group || 'Garlock'}; Thang: A (phù hợp), B (ảnh hưởng nhẹ đến vừa), C (không dùng), – (thiếu dữ liệu)`;
      chemNotes = ['Phải kiểm tra đúng nồng độ, trạng thái và chú thích trong 15 chú thích của Garlock'];
    } else if (['Chesterton', 'Flexitallic', 'TEADIT', 'DONIT TESNIT'].includes(brand)) {
      chemSystem = `Khuyến nghị kỹ thuật & Dải môi chất ${brand}`;
      chemSummary = l.ph_range ? `Kháng hóa chất toàn dải pH ${l.ph_range}` : `Theo khuyến nghị & hướng dẫn kỹ thuật của hãng ${brand}`;
      chemNotes = p.application_bounds ? p.application_bounds.map(b => `${b.status === 'recommended' ? 'Khuyến nghị' : 'Hạn chế/Cấm'}: ${b.media}`) : [];
    } else if (brand === 'FRENZELIT') {
      const pt = fzData();
      chemSystem = 'Đường cong áp suất–nhiệt độ theo từng môi chất (selector novaDISC) — KHÔNG phải thang A/B/C';
      chemSummary = pt
        ? `${pt.media.length} môi chất trong snapshot novaDISC; ${(p.pt_profile_ids || []).length} đường cong số gắn cho ${p.style}.`
        : (p.chemical_scope_note || 'Chưa nạp được dữ liệu novaDISC.');
      chemNotes = [
        'Mỗi môi chất có đường cong riêng. Không có một đường chung cho mọi môi chất, và không quy đổi sang mức A/B/C.',
        'Môi chất không có đường cong sau khi lọc, nguồn không trả dữ liệu, hoặc thiếu phản hồi đều là THIẾU DỮ LIỆU — không phải kết luận không tương thích.',
        'Nhóm môi chất/effective group của novaDISC là nhóm ứng dụng gốc, không phải thang đánh giá hóa chất. pH không thay thế đánh giá hóa chất.',
        'Fluorine có yêu cầu kỹ thuật riêng; oxygen có lưu ý BAM. Giữ nguyên nồng độ, trạng thái và ghi chú của môi chất.'
      ];
      if (pt) chemNotes.push(`Snapshot: novaDISC database ${pt.database_version}/program ${pt.program_version}, ` +
        `${pt.scope?.country || ''}/group ${pt.scope?.country_group ?? ''}, normal range, TA Luft = ${pt.scope?.ta_luft_filter ? 'true' : 'false'}, thu thập ${String(pt.collected_at || '').slice(0, 10)}.`);
      if (pt?.pending_media_ids?.length) chemNotes.push('Thiếu phản hồi cho ' + pt.pending_media_ids.length + ' môi chất (Ammonium carbamide, ID 68) — giữ trạng thái chưa rõ.');
    } else if (isCatalogue(brand)) {
      const rated = (p.chemicals || []).filter(c => c.rating).length;
      chemSystem = p.chemical_column
        ? `Bảng kháng hóa chất ${catName(p)} — cột ${p.chemical_column} (thang A/B/C)`
        : `${catName(p)} không có cột kháng hóa chất riêng cho mã này`;
      chemSummary = p.chemical_scope_note || 'Chưa có bảng kháng hóa chất gắn cho mã này.';
      chemNotes = [
        'Thang đánh giá: A phù hợp theo bảng, B phụ thuộc điều kiện vận hành, C không phù hợp, ô trống là chưa có mức đánh giá.',
        'Nồng độ ghi trong tên môi chất không suy ra cho mọi nồng độ khác.',
        'Không suy mức đánh giá từ cột của mã khác, kể cả giữa bản thường và bản gia cường lưới thép.'
      ];
      if (p.chemical_column) chemNotes.unshift(`${rated}/${(p.chemicals || []).length} môi chất có mức A/B/C; phần còn lại để trống đúng như nguồn.`);
      if (!p.chemical_column) chemNotes.push('Không dùng cột của mã khác thay thế; thiếu bảng là THIẾU DỮ LIỆU, không phải kết luận không tương thích.');
      if (p.unsuitable_fluids_text) chemNotes.push('Môi chất không khuyến nghị (nguyên văn nguồn): ' + p.unsuitable_fluids_text);
      if (p.suitable_fluids_text) chemNotes.push('Môi chất phù hợp (nguyên văn nguồn): ' + p.suitable_fluids_text);
      for (const pr of p.prohibitions || []) chemNotes.push('ĐIỀU KIỆN CẤM (ưu tiên hơn bảng thử): ' + pr.text + ' Nguồn: ' + pr.source);
    } else {
      chemSystem = 'Chưa có bảng tương thích chuẩn hóa cho hàng thực tế';
      chemSummary = 'Không sử dụng bảng hóa chất của hãng khác để gán cho vật liệu chung';
      chemNotes = ['Cần thông số compound và nồng độ hóa chất cụ thể'];
    }

    // 4. Nhiệt độ (Temperature Profile)
    const tMin = l.temperature_min_c != null ? l.temperature_min_c : (brand === 'KLINGER' ? -200 : null);
    const tCont = l.temperature_continuous_c != null ? l.temperature_continuous_c : (l.temperature_operating_limit_c != null ? l.temperature_operating_limit_c : null);
    const tMax = l.temperature_max_c != null ? l.temperature_max_c : null;
    let tConditions = [];
    if (brand === 'KLINGER') tConditions.push('Giới hạn nhiệt độ phụ thuộc đồng thời vào áp suất và môi chất theo đường cong p–T');
    if (brand === 'Garlock') {
      if (l.temperature_operating_limit_c) tConditions.push(`Nhiệt độ vận hành liên tục lý tưởng: ${l.temperature_operating_limit_c} °C`);
      if (l.temperature_max_c) tConditions.push(`Nhiệt độ đỉnh tối đa ngắn hạn: ${l.temperature_max_c} °C`);
    }
    if (brand === 'Chesterton') {
      if (p.notes) tConditions.push(...p.notes);
      if (/Graphite/i.test(family)) tConditions.push('Không oxy hóa: tối đa 870 °C; Oxy hóa: 425 °C – 455 °C');
    }
    if (brand === 'FRENZELIT') {
      if (l.temperature_min_c != null || l.temperature_max_c != null)
        tConditions.push(`Giới hạn tham chiếu trong TDS/trang hãng: ${l.temperature_min_c ?? 'chưa nêu'} … ${l.temperature_max_c ?? 'chưa nêu'} °C.`);
      if (l.temperature_continuous_c != null) tConditions.push(`Nhiệt độ liên tục: ${l.temperature_continuous_c} °C.`);
      if (l.temperature_steam_c != null) tConditions.push(`Với hơi nước: ${l.temperature_steam_c} °C.`);
      if (p.pt_summary) tConditions.push(`Các đường cong P–T của mã này nằm trong dải ${p.pt_summary.curve_t_min_c} … ${p.pt_summary.curve_t_max_c} °C. ${p.pt_summary.note}`);
      tConditions.push('Giới hạn nhiệt độ thực tế phụ thuộc môi chất: tra đúng đường cong của môi chất, không dùng trần nhiệt độ độc lập.');
      if (p.product_type === 'exhaust_gasket_sheet') tConditions.push('600 °C là giới hạn cho ứng dụng khí xả, không phải cho mọi mối ghép mặt bích.');
      if (/mica/i.test(p.family || '')) tConditions.push('1000 °C của mica không bảo đảm cả mối ghép ở mọi áp suất và mọi môi chất.');
    }
    if (isCatalogue(brand)) {
      if (l.temperature_continuous_c != null) tConditions.push(`Nhiệt độ liên tục in trong catalogue: ${l.temperature_continuous_c} °C.`);
      else if (l.temperature_max_c != null) tConditions.push('Catalogue không in riêng nhiệt độ liên tục; giá trị trên là dải được liệt kê.');
      if (l.peak_temperature_c != null) tConditions.push(`Ngưỡng đỉnh ngắn hạn: ${l.peak_temperature_c} °C — không phải nhiệt độ vận hành liên tục.`);
      for (const c of l.conditional_limits || []) {
        if (c.use_prohibited) { tConditions.push(`CẤM SỬ DỤNG — ${c.condition} (${c.source || 'nguồn chưa nêu'}).`); continue; }
        const hi = c.temperature_max_c != null ? `${c.temperature_max_c} °C`
          : c.temperature_upper_exclusive_c != null ? `dưới ${c.temperature_upper_exclusive_c} °C` : 'chưa nêu';
        const lo = c.temperature_min_c != null ? `từ ${c.temperature_min_c} °C ` : '';
        tConditions.push(`Điều kiện "${c.condition}": ${lo}đến ${hi}${c.pressure_max_bar != null ? `, áp suất tối đa ${c.pressure_max_bar} bar` : ''}.`);
      }
      if (l.conditional_envelope && l.temperature_max_c == null)
        tConditions.push(`Biên dùng để sàng lọc là điều kiện "${l.conditional_envelope.condition}". ${l.conditional_envelope.note}`);
      if (l.temperature_max_c == null && l.temperature_continuous_c == null && !l.conditional_envelope)
        tConditions.push('Catalogue chỉ có đồ thị miền sử dụng (chưa số hóa), không in trần nhiệt độ dạng số cho mã này.');
      for (const pr of p.prohibitions || []) if (pr.temperature_min_c != null)
        tConditions.push(`CẤM từ ${pr.temperature_min_c} °C trở lên: ${pr.text}`);
      tConditions.push('Nhiệt độ tối đa và áp suất tối đa không được ghép thành một điểm vận hành.');
    }

    // 5. Áp suất & Quan hệ nhiệt độ – áp suất (Pressure & p–T)
    const pMax = l.pressure_max_bar != null ? l.pressure_max_bar : (brand === 'KLINGER' ? 100 : null);
    let ptType = '';
    let ptDesc = '';
    let ptByThickness = l.pt_by_thickness || null;

    if (brand === 'KLINGER') {
      ptType = 'Đường cong p–T nội suy (Interpolated Curve)';
      ptDesc = 'Áp suất cho phép được nội suy từ đồ thị p–T của sản phẩm theo nhiệt độ và loại môi chất ở độ dày tiêu chuẩn (1 mm, 2 mm).';
    } else if (brand === 'Garlock') {
      ptType = 'Tích số P×T theo độ dày (bar·°C)';
      ptDesc = ptByThickness ? Object.entries(ptByThickness).map(([th, val]) => `${th} mm: tối đa ${Number(val).toLocaleString('vi-VN')} bar·°C`).join('; ')
        : 'Phụ thuộc vào cấp độ dày theo tài liệu GSK 3-1.';
    } else if (brand === 'DONIT TESNIT') {
      ptType = 'Đường cong p–T DonPro 6.0 (Pressure-Temperature Limit Curves)';
      ptDesc = `Áp suất làm việc tối đa theo nhiệt độ được trích xuất từ phần mềm DonPro 6.0 theo từng cấp độ dày (0.5 mm đến 3.0 mm). Trần áp suất phòng: ${pMax != null ? pMax + ' bar' : '100 bar'}.`;
    } else if (['Chesterton', 'Champion', 'Flexitallic', 'TEADIT'].includes(brand)) {
      ptType = 'Trần độc lập từ tài liệu hãng (Independent Ceilings)';
      ptDesc = `Áp suất cực đại riêng: ${pMax != null ? pMax + ' bar' : 'Chưa xác minh'}. Lưu ý: Tài liệu công bố trần T và P độc lập, chưa chứng minh khả năng vận hành đồng thời ở 2 ngưỡng cực đại.`;
    } else if (brand === 'FRENZELIT') {
      const pt = fzData();
      const n = (p.pt_profile_ids || []).length;
      ptType = n ? `Đường cong p–T số theo từng môi chất (selector novaDISC) — ${n} đường cong` : 'Chưa có đường cong p–T trong phạm vi gói';
      const bits = [];
      if (n) {
        bits.push(`Mỗi môi chất có đường cong riêng; chọn môi chất trong STAMP để tra đúng đường cong của ${p.style}.`);
        if (p.pt_summary) bits.push(`Biên của các đường cong: ${p.pt_summary.curve_t_min_c} … ${p.pt_summary.curve_t_max_c} °C, đỉnh cao nhất ${p.pt_summary.curve_p_peak_bar} bar. ${p.pt_summary.note}`);
      }
      if (l.pressure_max_bar != null) bits.push(`Áp suất tham chiếu trong TDS: ${l.pressure_max_bar} bar (không thay đường cong).`);
      else bits.push('TDS không công bố một trần áp suất dùng chung cho mọi môi chất.');
      for (const ch of p.pt_charts || [])
        bits.push(`Biểu đồ trong brochure (trang ${ch.pdf_page ?? '?'}): ${ch.digitized ? 'đã số hóa' : 'CHƯA số hóa'}${ch.conditions ? ' — điều kiện: ' + ch.conditions : ''}.`);
      bits.push('Ứng suất dư / ứng suất ép / áp lực ép trong phép thử nhiệt không phải áp suất lưu chất.');
      if (pt) bits.push(`Các điểm là số gốc từ selector của hãng (database ${pt.database_version}/program ${pt.program_version}), không phải ước lượng từ ảnh brochure.`);
      ptDesc = bits.join(' ');
    } else if (isCatalogue(brand)) {
      ptType = 'Giới hạn rời rạc in trong catalogue — đường bao p–T chưa số hóa';
      const bits = [];
      if (l.pressure_as_printed) bits.push(`Áp suất in trong nguồn: ${l.pressure_as_printed}${l.pressure_max_bar != null ? ` (tương đương khoảng ${l.pressure_max_bar} bar)` : ''}.`);
      else if (pMax != null) bits.push(`Áp suất tối đa: ${pMax} bar.`);
      for (const f of l.pressure_by_fluid || [])
        bits.push(`Nhóm môi chất ${f.fluid_group}: tối đa ${f.maximum_bar} bar (không gộp các nhóm thành một Pmax chung).`);
      if (l.conditional_envelope && l.conditional_envelope.pressure_max_bar != null && l.pressure_max_bar == null)
        bits.push(`Theo điều kiện "${l.conditional_envelope.condition}": tối đa ${l.conditional_envelope.pressure_max_bar} bar.`);
      if (l.peak_pressure_as_printed || l.peak_pressure_bar != null)
        bits.push(`Áp suất đỉnh ngắn hạn: ${l.peak_pressure_as_printed || l.peak_pressure_bar + ' bar'}${l.peak_pressure_as_printed && l.peak_pressure_bar != null ? ` (tương đương khoảng ${l.peak_pressure_bar} bar)` : ''} — không phải định mức vận hành.`);
      if (l.pressure_class_as_printed) bits.push(`Cấp danh nghĩa: ${l.pressure_class_as_printed}. Class/lb không phải psi và không phải bar.`);
      for (const a of l.pressure_by_application || [])
        bits.push(`Theo ứng dụng ${a.application || a.service || 'chưa nêu'}: ${a.pressure_as_printed || (a.pressure_kgf_cm2 != null ? a.pressure_kgf_cm2 + ' kgf/cm2' : 'chưa nêu')} (không gộp thành một Pmax).`);
      if (!bits.length) bits.push('Catalogue chưa nêu trần áp suất cho mã này.');
      bits.push(`Đồ thị p–T: ${p.pt_envelope_status || 'Chưa số hóa'} — đối chiếu bằng ảnh trang nguồn.`);
      bits.push('1 kgf/cm2 = 0.0980665 MPa; 1 MPa = 10 bar. Số kgf/cm2 không phải số bar.');
      ptDesc = bits.join(' ');
    } else {
      ptType = 'Chưa xác minh quy tắc T/P';
      ptDesc = 'Cần thông số p–T của nhà sản xuất cụ thể.';
    }

    // 6. Yêu cầu lắp đặt (Installation Requirements)
    let flangeTypes = 'Mặt bích tiêu chuẩn công nghiệp (ASME B16.5, EN 1092-1)';
    let boltTorque = 'Siết theo quy trình tiêu chuẩn 4 bước (30% - 60% - 100% - kiểm tra)';
    let installationNotes = [];
    if (/ePTFE|PTFE/i.test(fullComp) || /184|185|ECS-B/i.test(code)) {
      flangeTypes = 'Mặt bích thép, bích bọc kính (glass-lined), bích nhựa FRP, bích men sứ, bề mặt rỗ mòn';
      boltTorque = 'Lực siết bu-lông thấp, độ thích ứng bề mặt cao; không cần siết lại khi nóng';
      installationNotes.push('Thích hợp cho mặt bích chịu lực yếu hoặc cong vênh');
    }
    if (/Graphite/i.test(fullComp) || /199|359|459/i.test(code)) {
      flangeTypes = 'Mặt bích ống dẫn, bồn áp lực, nắp van, lò phản ứng, cửa chui manways';
      boltTorque = 'Độ dão thấp (<10%); không bị đông cứng; không cần siết lại khi nóng';
      installationNotes.push('Có thể chịu chu kỳ nhiệt và áp suất cao');
    }
    if (/185/i.test(code)) {
      installationNotes.push('Có dải keo tự dính giữ cố định; cắt dán trực tiếp tại hiện trường không cần cắt khoét tấm');
    }
    if (/diaphragm/i.test(p.product_type)) {
      installationNotes.push('Cảnh báo: Đây là vật liệu màng, cần xác nhận đúng yêu cầu chi tiết trước khi dùng làm gioăng');
    }

    // 7. Quy cách sản phẩm (Dimensions & Variants)
    let thicknesses = dims.thicknesses_mm || [];
    let sheetSizes = dims.sheet_sizes_mm || [];
    if (!thicknesses.length && facts.available_thicknesses) {
      thicknesses = facts.available_thicknesses;
    }
    if (!sheetSizes.length && facts.standard_sheet_dimensions) {
      sheetSizes = facts.standard_sheet_dimensions;
    }

    // 8. Chỉ tiêu kỹ thuật (Physical & Mechanical Test Properties)
    let properties = p.properties || [];
    if (brand === 'KLINGER' && p.tightness) {
      properties = [
        { name: 'Mức hiệu suất làm kín (Tightness)', standard: 'Tiêu chuẩn KLINGER', condition: 'Phòng thử nghiệm KLINGER', value: `Mức ${p.tightness}` },
        { name: 'Quy cách dung sai', standard: 'DIN 28091-1', condition: 'Độ dày / kích thước', value: '±50 mm chiều dài/rộng' }
      ];
    }

    // 9. Chứng nhận và công bố đáp ứng (Certifications & Compliance)
    let certList = [];
    if (brand === 'KLINGER' && p.certificates) {
      certList = p.certificates.map(c => ({
        name: c.title,
        org: c.title.split(' ')[0] || 'Tổ chức độc lập',
        scope: c.description || 'Chứng nhận hợp chuẩn môi trường / an toàn vệ sinh'
      }));
    } else if (['Chesterton', 'Flexitallic', 'TEADIT', 'DONIT TESNIT'].includes(brand)) {
      // Read enriched certificates from DonPro data first (DONIT TESNIT)
      if (p.certificates && Array.isArray(p.certificates) && p.certificates.length) {
        certList = p.certificates.map(c => ({
          name: c.title || c.code || c.name || 'Chứng nhận',
          org: (c.body || c.title || '').split(/[\s(]/)[0] || 'DONIT',
          scope: c.body || 'Công bố đáp ứng'
        }));
      }
      if (/ECS-B/i.test(code)) certList.push({ name: 'FDA 21 CFR 177.1550', org: 'FDA Hoa Kỳ', scope: 'Tiếp xúc thực phẩm và dược phẩm an toàn' });
      if (/184|185/i.test(code)) certList.push({ name: 'FDA Compliant PTFE', org: 'FDA', scope: 'PTFE nguyên sinh trơ hóa học' });
    } else if (brand === 'Garlock') {
      if (p.certifications && Array.isArray(p.certifications)) {
        certList = p.certifications.map(c => ({ name: typeof c === 'string' ? c : c.name, org: 'Hãng Garlock', scope: 'Công bố đáp ứng' }));
      }
    } else if (brand === 'FRENZELIT') {
      /* Tuyên bố trong TDS / trang hãng; chưa xác minh hiệu lực. */
      certList = (p.certification_labels || []).map(c => ({
        name: c.label,
        org: c.verified ? 'Đã xác minh' : 'Tuyên bố của hãng trong TDS (chưa xác minh hiệu lực)',
        scope: (c.scope || 'Phạm vi chưa nêu') + (c.status ? ' · ' + c.status : '')
      }));
    } else if (isCatalogue(brand)) {
      /* Catalogue chỉ nêu tham chiếu tiêu chuẩn có phạm vi, chưa phải chứng chỉ đã xác minh hiệu lực. */
      certList = (p.standards_claims || []).map(s => ({
        name: s.label,
        org: `Tham chiếu in trong ${catName(p)} (chưa xác minh hiệu lực)`,
        scope: (s.scope || 'Phạm vi chưa nêu') + (s.source ? ` · ${s.source}` : '')
      }));
    }

    // 10. Nguồn dữ liệu (Data Provenance & Sources)
    let sources = p.sources || [];
    if (p.source_url && !sources.some(s => s.url === p.source_url)) {
      sources = [{ url: p.source_url, title: `Trang thông tin chính thức của hãng ${brand}` }, ...sources];
    }
    let dataGaps = [];
    if (identityStatus === 'generic') {
      dataGaps.push('Chưa có nhà sản xuất, mã thương mại và compound cụ thể cho vật liệu đang có.');
    }
    if (identityStatus === 'unverified') {
      dataGaps.push('Chưa tìm thấy mã chính thức trong tài liệu gốc của hãng; không tự gán thông số từ mã khác.');
    }
    if (brand === 'Garlock' && !p.limits?.pt_by_thickness) {
      dataGaps.push('Chưa có đủ bảng quy tắc P×T theo độ dày xác minh cho mã này.');
    }
    if ((['Chesterton', 'Champion', 'Flexitallic', 'TEADIT', 'DONIT TESNIT'].includes(brand)) && pMax != null && tMax != null) {
      dataGaps.push('Tài liệu chỉ công bố trần độc lập; chưa có đồ thị p–T chứng minh vận hành đồng thời ở 2 cực đại.');
    }
    if (brand === 'FRENZELIT') {
      dataGaps.push('Snapshot nghiên cứu 15/10/2026; chưa phải lần xác minh hiện hành mới của hãng.');
      dataGaps.push('Chứng nhận là tuyên bố/liên kết trong TDS và trang hãng, chưa xác minh còn hiệu lực. "Planned"/"coming soon" không phải đã đạt.');
      dataGaps.push('Biểu đồ p–T trong brochure chưa số hóa và có điều kiện riêng khác phạm vi của số liệu selector.');
      if (!(p.pt_profile_ids || []).length) dataGaps.push('Mã này chưa có đường cong p–T nào trong phạm vi gói.');
      for (const w of p.warnings || []) dataGaps.push(w);
    }
    if (isCatalogue(brand)) {
      dataGaps.push('Đường bao p–T chưa được số hóa; chỉ đối chiếu được bằng ảnh trang nguồn.');
      for (const g of CATALOGUE_GAPS[brand] || []) dataGaps.push(g);
      if (p.lookup_only) dataGaps.push(p.lookup_only_reason + ' Hồ sơ chỉ dùng để tra cứu.');
      for (const w of p.warnings || []) dataGaps.push(w);
      if (!(p.chemicals || []).length) dataGaps.push('Mã này không có cột riêng trong bảng kháng hóa chất của catalogue.');
      if (!(p.properties || []).length) dataGaps.push('Catalogue chưa nêu bảng cơ tính riêng cho mã này.');
      if (!(p.design_criteria || []).length) dataGaps.push('Catalogue chưa nêu hệ số m / ứng suất ép y cho mã này.');
      if (!(p.local_assets || {}).product_image) dataGaps.push('Chưa xác định được ảnh đúng mã này trong tài liệu nguồn; không dùng ảnh của mã khác thay thế.');
      if (l.temperature_max_c == null && l.temperature_continuous_c == null && l.peak_temperature_c == null && !l.conditional_envelope)
        dataGaps.push('Catalogue không in trần nhiệt độ dạng số cho mã này — chỉ có đồ thị miền sử dụng chưa số hóa.');
      if (l.pressure_max_bar == null && l.peak_pressure_bar == null && !(l.pressure_by_fluid || []).length &&
        !(l.conditional_envelope && l.conditional_envelope.pressure_max_bar != null))
        dataGaps.push('Catalogue không in trần áp suất dạng số cho mã này.');
    }

    /* Catalogue PDF: khi nguồn chỉ in trần KÈM ĐIỀU KIỆN hoặc chỉ in ngưỡng đỉnh,
       ô số phải hiện đúng giá trị đó cùng điều kiện, thay vì "Chưa xác minh". */
    let tMinLabel = null, tContLabel = null, tMaxLabel = null, pMaxLabel = null;
    if (isCatalogue(brand)) {
      const env = l.conditional_envelope || null;
      if (tMin == null && env && env.temperature_min_c != null)
        tMinLabel = `${env.temperature_min_c} °C — theo điều kiện "${env.condition}"`;
      if (tMax == null && l.peak_temperature_c != null)
        tMaxLabel = `${l.peak_temperature_c} °C — ngưỡng ĐỈNH NGẮN HẠN, không phải vận hành liên tục`;
      else if (tMax == null && env && env.temperature_max_c != null)
        tMaxLabel = `${env.temperature_max_c} °C — theo điều kiện "${env.condition}"`;
      if (tCont == null) tContLabel = 'Catalogue không in riêng nhiệt độ liên tục cho mã này';
      if (pMax == null) {
        const bf = (l.pressure_by_fluid || []).filter(f => f.maximum_bar != null);
        pMaxLabel = env && env.pressure_max_bar != null ? `${env.pressure_max_bar} bar — theo điều kiện "${env.condition}"`
          : bf.length ? `Theo nhóm môi chất: ${bf.map(f => f.fluid_group + ' ' + f.maximum_bar + ' bar').join('; ')} — không gộp thành một Pmax chung`
          : l.peak_pressure_bar != null ? `${l.peak_pressure_as_printed || l.peak_pressure_bar + ' bar'} — ĐỈNH NGẮN HẠN, không phải định mức vận hành`
          : l.pressure_class_as_printed ? `${l.pressure_class_as_printed} — cấp danh nghĩa, không phải bar`
          : null;
      }
    }

    return {
      identity: { brand, code, title, family, productType, identityStatus, identityLabel, localAssets: p.local_assets || {} },
      composition_structure: { baseMaterial, binder, filler, reinforcement, fullComp },
      chemical_compatibility: { chemSystem, chemSummary, chemNotes },
      temperature_profile: { tMin, tCont, tMax, tConditions, tMinLabel, tContLabel, tMaxLabel },
      pressure_pt_profile: { pMax, ptType, ptDesc, ptByThickness, pMaxLabel },
      installation_requirements: { flangeTypes, boltTorque, installationNotes },
      dimensions_spec: { thicknesses, sheetSizes, variants: p.variants || [] },
      physical_properties: properties,
      certifications: certList,
      data_sources: { sources, dataGaps, conflicts: p.source_conflicts || [] }
    };
  }

  function evaluateApplication(p, form, catalog) {
    const prof = getMaterialProfile(p);
    const brand = p.brand || (p.manufacturer ? 'Garlock' : 'Chưa xác định');
    const l = p.limits || {};
    const tVal = form.temperature ? +form.temperature.value : null;
    const pVal = form.pressure ? +form.pressure.value : null;
    const medObj = form.medium;
    const appStr = form.application ? String(form.application).trim() : '';

    const rows = [];
    const missingPoints = [];

    // --- TIÊU CHÍ 1: TƯƠNG THÍCH MÔI CHẤT ---
    let c1Req = medObj ? `Môi chất: ${medObj.title}` : 'Chưa xác định (cần chọn môi chất cụ thể)';
    let c1Limit = prof.chemical_compatibility.chemSummary;
    let c1Status = 'nodata';
    let c1Reason = 'Chưa chọn môi chất để đánh giá.';

    if (!medObj) {
      c1Status = 'nodata';
      c1Reason = 'Chưa chọn môi chất trong STAMP; cần chọn để đánh giá độ ăn mòn và tính tương thích.';
      missingPoints.push('Chưa chọn môi chất cụ thể (ô M).');
    } else if (brand === 'KLINGER') {
      const match = p.chemicals && p.chemicals.some(x => x.id === medObj.klinger_id || x.id === medObj.id);
      if (match) {
        c1Status = 'pass';
        c1Limit = 'Môi chất nằm trong danh mục kiểm tra phù hợp của KLINGER';
        c1Reason = `Môi chất "${medObj.title}" được kiểm nghiệm phù hợp theo phòng thử nghiệm KLINGER.`;
      } else if (medObj.klinger_id) {
        c1Status = 'fail';
        c1Limit = 'Không nằm trong danh mục kiểm tra phù hợp của KLINGER';
        c1Reason = `KLINGER không khuyến nghị hoặc chưa công nhận mã này cho "${medObj.title}".`;
      } else {
        c1Status = 'review';
        c1Limit = 'Chưa có dòng đối chiếu tên môi chất này trong KLINGER';
        c1Reason = `Tên môi chất "${medObj.title}" chưa có ánh xạ 1-1 trong cơ sở dữ liệu KLINGER; cần đối chiếu chuyên gia.`;
        missingPoints.push(`Đối chiếu tên "${medObj.title}" với tiêu chuẩn hóa chất KLINGER.`);
      }
    } else if (brand === 'Garlock') {
      const ids = medObj.garlock_ids || [];
      if (!ids.length) {
        c1Status = 'review';
        c1Limit = 'Chưa có dòng môi chất trùng tên trong bảng Garlock';
        c1Reason = `Không tìm thấy dòng tương ứng với "${medObj.title}" trong Bảng hóa chất Garlock 2023.`;
        missingPoints.push(`Tra cứu thêm môi chất "${medObj.title}" trong tài liệu Garlock.`);
      } else {
        const chemRow = catalog?.chemicalById?.get(ids[0]);
        const rating = chemRow?.ratings?.[p.chemical_group];
        if (!rating) {
          c1Status = 'review';
          c1Limit = 'Chưa có rating cho nhóm sản phẩm này';
          c1Reason = `Nhóm ${p.chemical_group} chưa có số liệu cho ${chemRow?.name || medObj.title}.`;
          missingPoints.push(`Xác minh tương thích nhóm ${p.chemical_group} với ${chemRow?.name}.`);
        } else {
          const r = rating.rating || rating.code || '–';
          const fn = rating.footnotes || [];
          c1Limit = `Rating Garlock: ${rating.raw || r} (Trang ${chemRow.page})`;
          if (r === 'A' && !fn.length) {
            c1Status = 'pass';
            c1Reason = `Rating A: Môi chất ít hoặc không ảnh hưởng bất lợi đến vật liệu (theo Garlock trang ${chemRow.page}).`;
          } else if (r === 'C') {
            c1Status = 'fail';
            c1Reason = `Rating C: Hãng Garlock đánh giá không phù hợp cho môi chất này (Trang ${chemRow.page}).`;
          } else {
            c1Status = 'review';
            c1Reason = `Rating ${r}${fn.length ? ' kèm chú thích số ' + fn.join(', ') : ''}; cần đối chiếu điều kiện nồng độ/nhiệt độ thực tế.`;
            if (fn.length) missingPoints.push(`Xác minh các chú thích số ${fn.join(', ')} của Garlock.`);
          }
        }
      }
    } else if (['Chesterton', 'Flexitallic', 'TEADIT', 'DONIT TESNIT'].includes(brand)) {
      const medLower = medObj.title.toLowerCase();
      const bounds = p.application_bounds || [];
      const prohibited = bounds.filter(b => b.status === 'prohibited');
      const isProhib = prohibited.some(b => {
        const bm = b.media.toLowerCase();
        return medLower.includes(bm) || (bm.includes('chlorinated') && (medLower.includes('chlor') || medLower.includes('clo'))) || (bm.includes('fluorine') && (medLower.includes('fluor') || medLower.includes('flo')));
      });

      if (isProhib) {
        c1Status = 'fail';
        c1Limit = 'Môi chất thuộc nhóm cấm / không khuyến nghị của Chesterton';
        c1Reason = `Tài liệu kỹ thuật của hãng nêu rõ không khuyến nghị sử dụng sản phẩm này cho nhóm môi chất liên quan đến "${medObj.title}".`;
      } else {
        const rec = bounds.filter(b => b.status === 'recommended');
        const isRec = rec.some(b => medLower.split(/[\s,–-]+/).some(w => w.length > 3 && b.media.toLowerCase().includes(w)));
        if (isRec) {
          c1Status = 'pass';
          c1Limit = prof.chemical_compatibility.chemSummary;
          c1Reason = `Môi chất phù hợp với khuyến nghị của hãng sản xuất. Dải pH: ${prof.temperature_profile.ph_range || '0–14'}.`;
        } else {
          c1Status = 'review';
          c1Limit = prof.chemical_compatibility.chemSummary;
          c1Reason = `Môi chất "${medObj.title}" cần đối chiếu với bảng hóa chất chi tiết của Chesterton.`;
          missingPoints.push(`Đối chiếu nồng độ môi chất "${medObj.title}" với datasheet chính thức của hãng.`);
        }
      }
    } else if (brand === 'FRENZELIT') {
      const hit = fzLookup(p, medObj.title);
      c1Limit = prof.chemical_compatibility.chemSummary;
      if (!hit) {
        c1Status = 'review';
        c1Reason = 'Chưa nạp được dữ liệu novaDISC để tra môi chất.';
        missingPoints.push('Nạp lại dữ liệu novaDISC của Frenzelit.');
      } else if (!hit.medium) {
        c1Status = 'review';
        c1Reason = `Môi chất "${medObj.title}" không có trong danh sách môi chất của novaDISC. Không suy từ môi chất gần giống.`;
        missingPoints.push(`Tra cứu "${medObj.title}" trực tiếp với Frenzelit / novaDISC.`);
      } else if (!hit.profile) {
        c1Status = 'review';
        c1Reason = `novaDISC không trả đường cong của ${p.style} cho "${hit.medium.name}" (trạng thái nguồn: ${hit.medium.status}). Đây là thiếu dữ liệu, KHÔNG phải kết luận không tương thích.`;
        missingPoints.push(`Yêu cầu Frenzelit xác nhận "${hit.medium.name}" cho ${p.style}.`);
      } else {
        c1Status = 'pass';
        c1Limit = `Đường cong riêng cho "${hit.medium.name}": ${hit.profile.tmin} … ${hit.profile.tmax} °C, đỉnh ${hit.profile.peak} bar`;
        c1Reason = `novaDISC có đường cong áp suất–nhiệt độ riêng cho ${p.style} với "${hit.medium.name}"` +
          (hit.medium.notes?.length ? `. Ghi chú nguồn: ${hit.medium.notes.join(' ')}` : '') +
          '. Có đường cong nghĩa là hãng đã lập phạm vi cho môi chất này, chưa phải chấp nhận ứng dụng.';
        if (hit.medium.notes?.length) missingPoints.push(`Kiểm tra nồng độ/trạng thái theo ghi chú của "${hit.medium.name}".`);
      }
    } else if (isCatalogue(brand)) {
      const normName = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
      const row = (p.chemicals || []).find(x => normName(x.title) === normName(medObj.title));
      c1Limit = prof.chemical_compatibility.chemSummary;
      /* Điều kiện cấm ghi trên trang sản phẩm được ưu tiên hơn mọi mức thử thuận lợi.
         Ngưỡng nhiệt độ đi kèm là điều kiện phụ của chính điều cấm đó. */
      const matched = (p.prohibitions || []).filter(pr => (pr.media || [])
        .some(m => normName(medObj.title).indexOf(normName(m)) >= 0 || normName(m).indexOf(normName(medObj.title)) >= 0));
      const banned = matched.find(pr => pr.temperature_min_c == null || (tVal != null && tVal >= pr.temperature_min_c));
      const nearBan = !banned && matched[0] ? matched[0] : null;
      if (banned) {
        c1Status = 'fail';
        c1Reason = `ĐIỀU KIỆN CẤM trong ${catName(p)}: ${banned.text} Nguồn: ${banned.source}.` +
          (row && row.rating === 'A' ? ' Bảng thử ngâm có mức A ở điều kiện đó, nhưng điều kiện cấm được ưu tiên.' : '');
      } else if (nearBan) {
        c1Status = 'review';
        c1Reason = `Môi chất này có điều kiện cấm trong ${catName(p)}: ${nearBan.text} ` +
          `Điều kiện đang chọn chưa chạm ngưỡng ${nearBan.temperature_min_c} °C, nhưng phải kiểm tra nồng độ và nhiệt độ thực tế. Nguồn: ${nearBan.source}.`;
        missingPoints.push(`Xác nhận nồng độ và nhiệt độ thực tế của "${medObj.title}" so với điều kiện cấm in trong catalogue.`);
      } else if (!p.chemical_column) {
        c1Status = 'review';
        c1Reason = `${catName(p)} không có cột kháng hóa chất riêng cho ${p.style}. Không suy mức đánh giá từ cột của mã khác.` +
          (p.unsuitable_fluids_text ? ` Môi chất bị loại trừ theo nguyên văn nguồn: ${p.unsuitable_fluids_text}` : '');
        missingPoints.push(`Yêu cầu ${vendorName(p)} cung cấp dữ liệu kháng hóa chất riêng cho ${p.style}.`);
      } else if (!row) {
        c1Status = 'review';
        c1Reason = `Môi chất "${medObj.title}" không nằm trong ${(p.chemicals || []).length} dòng của bảng kháng hóa chất ${catName(p)}. Không suy từ môi chất gần giống.`;
        missingPoints.push(`Đối chiếu môi chất "${medObj.title}" trực tiếp với ${vendorName(p)}.`);
      } else if (row.rating === 'A') {
        c1Status = 'pass';
        c1Reason = `Bảng kháng hóa chất cột ${p.chemical_column}: "${row.title}" xếp mức A (phù hợp theo bảng).` +
          (row.concentration || row.temperature_c != null
            ? ` Điều kiện thử in trong nguồn: ${[concentrationText(row.concentration), row.temperature_c != null ? row.temperature_c + ' °C' : null, row.duration_days ? row.duration_days + ' ngày' : null].filter(Boolean).join(', ')}.`
            : ' Catalogue chưa nêu nhiệt độ và nồng độ thử; nồng độ trong tên môi chất không áp dụng cho mọi nồng độ khác.') +
          ` ${row.source || ''}`.trimEnd();
        missingPoints.push(`Xác nhận nồng độ và nhiệt độ thực tế của "${medObj.title}" với ${vendorName(p)}.`);
      } else if (row.rating === 'B') {
        c1Status = 'review';
        c1Reason = `Bảng kháng hóa chất cột ${p.chemical_column}: "${row.title}" xếp mức B — phụ thuộc điều kiện vận hành. ${row.source || ''}`.trim();
        missingPoints.push(`Làm rõ nồng độ, nhiệt độ và thời gian tiếp xúc của "${medObj.title}".`);
      } else if (row.rating === 'C') {
        c1Status = 'fail';
        c1Reason = `Bảng kháng hóa chất cột ${p.chemical_column}: "${row.title}" xếp mức C — không phù hợp. ${row.source || ''}`.trim();
      } else {
        c1Status = 'review';
        c1Reason = `"${row.title}" có trong bảng nhưng ô đánh giá để trống trong nguồn. Giữ nguyên ô trống, không điền thay hãng.`;
        missingPoints.push(`Ô đánh giá của "${row.title}" trống trong catalogue; cần hãng bổ sung.`);
      }
    } else {
      c1Status = 'review';
      c1Limit = 'Chưa có datasheet chính thức';
      c1Reason = 'Vật liệu chung/chưa xác minh hãng; không tự gán khả năng kháng hóa chất mà không có thông số compound.';
      missingPoints.push('Cần datasheet hoặc thông số compound của hàng thực tế.');
    }

    rows.push({
      criterion: '1. Tương thích môi chất',
      requirement: c1Req,
      material_limit: c1Limit,
      status: c1Status,
      status_label: getStatusLabel(c1Status),
      reason_source: c1Reason
    });

    // --- TIÊU CHÍ 2: QUAN HỆ NHIỆT ĐỘ – ÁP SUẤT (p–T) ---
    let c2Req = `T: ${tVal != null ? tVal + ' °C' : 'Chưa xác định'}; P: ${pVal != null ? pVal + ' bar' : 'Chưa xác định'}`;
    let c2Limit = prof.pressure_pt_profile.ptDesc;
    let c2Status = 'nodata';
    let c2Reason = '';

    if (tVal == null && pVal == null) {
      c2Status = 'nodata';
      c2Reason = 'Chưa nhập cả nhiệt độ và áp suất; cần nhập để kiểm tra đường cong p–T.';
      missingPoints.push('Chưa nhập nhiệt độ vận hành (ô T).');
      missingPoints.push('Chưa nhập áp suất vận hành (ô P).');
    } else if (brand === 'KLINGER') {
      const kr = root.KlingerRules;
      const adjustedForm = { ...form, medium: medObj?.klinger_id ? { id: medObj.klinger_id } : null };
      const limit = kr ? kr.pressureLimit(p, adjustedForm) : null;
      const testP = pVal != null ? pVal : 10;
      const testT = tVal != null ? tVal : 20;

      c2Limit = `Đường cong p–T KLINGER; Giới hạn tính được tại ${testT} °C: ${limit != null && Number.isFinite(limit) ? limit.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' bar' : 'Không có dữ liệu p–T'}`;
      if (limit == null || !Number.isFinite(limit)) {
        c2Status = 'fail';
        c2Reason = `Nhiệt độ ${testT} °C vượt quá dải kiểm tra trên đồ thị p–T của KLINGER.`;
      } else if (testP <= limit) {
        c2Status = (tVal != null && pVal != null) ? 'pass' : 'review';
        c2Reason = (tVal != null && pVal != null)
          ? `Áp suất ${testP} bar nằm trong giới hạn cho phép ${limit.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} bar tại ${testT} °C theo đường cong p–T KLINGER.`
          : `Đạt theo giá trị mặc định KLINGER (${testT} °C / ${testP} bar); cần nhập đủ cả T và P thực tế để chốt.`;
        if (tVal == null || pVal == null) missingPoints.push('Cần nhập đủ cả nhiệt độ và áp suất thực tế.');
      } else {
        c2Status = 'fail';
        c2Reason = `Áp suất ${testP} bar vượt quá giới hạn cho phép ${limit.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} bar tại ${testT} °C theo đồ thị p–T KLINGER.`;
      }
    } else if (brand === 'Garlock') {
      const lim = p.limits || {};
      const tMin = lim.temperature_min_c;
      const tMax = lim.temperature_max_c;
      const pMax = lim.pressure_max_bar;
      const th = form.thickness;

      if (tVal != null && Number.isFinite(tMax) && tVal > tMax) {
        c2Status = 'fail';
        c2Reason = `Nhiệt độ ${tVal} °C vượt quá trần tối đa ${tMax} °C của Garlock.`;
      } else if (tVal != null && Number.isFinite(tMin) && tVal < tMin) {
        c2Status = 'fail';
        c2Reason = `Nhiệt độ ${tVal} °C thấp hơn nhiệt độ tối thiểu ${tMin} °C của Garlock.`;
      } else if (pVal != null && Number.isFinite(pMax) && pVal > pMax) {
        c2Status = 'fail';
        c2Reason = `Áp suất ${pVal} bar vượt quá trần cực đại ${pMax} bar của Garlock.`;
      } else if (tVal == null || pVal == null) {
        c2Status = 'review';
        c2Reason = 'Garlock yêu cầu đủ cả T và P cùng độ dày; không dùng giá trị mặc định của KLINGER.';
        missingPoints.push('Nhập đủ cả T và P của ứng dụng.');
      } else if (!th) {
        c2Status = 'review';
        c2Reason = 'Cần chọn độ dày gioăng tại Bước 2 (Đặc thù) để tính tích số P×T theo quy tắc Garlock.';
        missingPoints.push('Chọn độ dày gioăng để tính toán P×T.');
      } else {
        const ptLimit = lim.pt_by_thickness ? lim.pt_by_thickness[String(th)] : null;
        if (!ptLimit || !Number.isFinite(ptLimit)) {
          c2Status = 'review';
          c2Reason = `Chưa có thông số trần P×T cho độ dày ${th} mm trong tài liệu GSK 3-1.`;
          missingPoints.push(`Xác minh trần P×T độ dày ${th} mm với hãng Garlock.`);
        } else {
          const ptActual = pVal * tVal;
          if (ptActual <= ptLimit) {
            c2Status = 'pass';
            c2Reason = `P×T = ${ptActual.toLocaleString('vi-VN')} bar·°C nằm trong giới hạn ${ptLimit.toLocaleString('vi-VN')} bar·°C ở độ dày ${th} mm.`;
            if (ptActual >= ptLimit * 0.5) {
              c2Reason += ' Lưu ý: Đã đạt ≥50% giới hạn P×T; tài liệu Garlock khuyến nghị liên hệ kỹ thuật hỗ trợ.';
            }
          } else {
            c2Status = 'fail';
            c2Reason = `P×T = ${ptActual.toLocaleString('vi-VN')} bar·°C vượt quá giới hạn ${ptLimit.toLocaleString('vi-VN')} bar·°C ở độ dày ${th} mm.`;
          }
        }
      }
    } else if (['Chesterton', 'Champion', 'Flexitallic', 'TEADIT', 'DONIT TESNIT'].includes(brand)) {
      const tMax = l.temperature_max_c;
      const tMin = l.temperature_min_c;
      const pMax = l.pressure_max_bar;

      if (tVal != null && Number.isFinite(tMax) && tVal > tMax) {
        c2Status = 'fail';
        c2Reason = `Nhiệt độ ${tVal} °C vượt quá trần tối đa ${tMax} °C của hãng ${brand}.`;
      } else if (tVal != null && Number.isFinite(tMin) && tVal < tMin) {
        c2Status = 'fail';
        c2Reason = `Nhiệt độ ${tVal} °C thấp hơn nhiệt độ tối thiểu ${tMin} °C của hãng ${brand}.`;
      } else if (pVal != null && Number.isFinite(pMax) && pVal > pMax) {
        c2Status = 'fail';
        c2Reason = `Áp suất ${pVal} bar vượt quá trần áp suất ${pMax} bar của hãng ${brand}.`;
      } else if (tVal != null && pVal != null) {
        c2Status = 'review';
        c2Reason = `Nhiệt độ ${tVal} °C (trần ${tMax} °C) và áp suất ${pVal} bar (trần ${pMax} bar) đều dưới cực đại riêng lẻ. TUY NHIÊN tài liệu chỉ công bố trần độc lập, chưa chứng minh vận hành đồng thời ở 2 cực đại; cần đối chiếu kỹ thuật.`;
        missingPoints.push(`Xác nhận quan hệ p–T kết hợp cho ${prof.identity.title} với hãng ${brand}.`);
      } else {
        c2Status = 'review';
        c2Reason = `Mới kiểm tra một phần điều kiện (T: ${tVal ?? 'chưa rõ'} °C, P: ${pVal ?? 'chưa rõ'} bar); cần nhập đủ cả hai.`;
        missingPoints.push('Cần nhập đủ cả nhiệt độ và áp suất.');
      }
    } else if (brand === 'FRENZELIT') {
      const hit = medObj ? fzLookup(p, medObj.title) : null;
      if (!hit || !hit.medium || !hit.profile) {
        c2Status = 'review';
        c2Limit = prof.pressure_pt_profile.ptType;
        c2Reason = !medObj
          ? 'Frenzelit công bố đường cong p–T RIÊNG cho từng môi chất. Cần chọn môi chất để tra đúng đường cong; không dùng trần T/P độc lập thay đường cong.'
          : 'Chưa có đường cong p–T cho cặp vật liệu / môi chất này, nên không đối chiếu được điều kiện p–T.';
        missingPoints.push(medObj ? `Cần đường cong p–T của ${p.style} cho "${medObj.title}".` : 'Chọn môi chất để tra đường cong p–T của Frenzelit.');
      } else {
        const pr = hit.profile;
        c2Limit = `Đường cong "${hit.medium.name}": ${pr.tmin} … ${pr.tmax} °C, đỉnh ${pr.peak} bar` +
          (pr.pmax_meta != null && pr.pmax_meta !== pr.peak ? ` (pmax metadata ${pr.pmax_meta} bar)` : '');
        if (tVal != null && (tVal < pr.tmin || tVal > pr.tmax)) {
          c2Status = 'fail';
          c2Reason = `${tVal} °C nằm ngoài dải ${pr.tmin} … ${pr.tmax} °C của đường cong novaDISC cho "${hit.medium.name}".`;
        } else if (tVal == null) {
          c2Status = 'review';
          c2Reason = `Có đường cong cho "${hit.medium.name}" (${pr.tmin} … ${pr.tmax} °C, đỉnh ${pr.peak} bar). Cần nhập nhiệt độ để tra điểm cho phép; đỉnh đường cong chỉ đạt trong một khoảng nhiệt độ nhất định.`;
          missingPoints.push('Cần nhập nhiệt độ để tra đúng điểm trên đường cong.');
        } else {
          const allowed = fzPressureAt(pr, tVal);
          if (allowed == null) {
            c2Status = 'review';
            c2Reason = `${tVal} °C nằm trong dải công bố nhưng không rơi vào đoạn nào của đường cong đã lưu; cần tra lại trên novaDISC.`;
            missingPoints.push('Tra lại đường cong trên novaDISC cho nhiệt độ này.');
          } else if (pVal == null) {
            c2Status = 'review';
            c2Reason = `Tại ${tVal} °C đường cong cho phép ${fzRound(allowed)} bar với "${hit.medium.name}". Cần nhập áp suất để đối chiếu.`;
            missingPoints.push('Cần nhập áp suất vận hành để đối chiếu với đường cong.');
          } else if (pVal > allowed) {
            c2Status = 'fail';
            c2Reason = `Tại ${tVal} °C đường cong chỉ cho phép ${fzRound(allowed)} bar với "${hit.medium.name}"; điều kiện đang chọn ${pVal} bar vượt đường cong.`;
          } else {
            c2Status = 'pass';
            c2Reason = `Tại ${tVal} °C đường cong cho phép ${fzRound(allowed)} bar với "${hit.medium.name}"; điều kiện ${pVal} bar nằm trong đường cong. ` +
              'Đường cong là kết quả selector của hãng theo bộ điều kiện đã ghi, chưa phải đánh giá đủ cho mối ghép mặt bích.';
            missingPoints.push('Xác nhận kiểu mặt bích, tải bu-lông và chiều dày thực tế so với điều kiện của đường cong.');
          }
        }
        if ((pr.issues || []).length) {
          if (c2Status === 'pass') c2Status = 'review';
          c2Reason += ` Đường cong này có bất nhất nguồn (${pr.issues.join(', ')}); cần thẩm định, không tự lấy số cao hơn.`;
          missingPoints.push(`Thẩm định bất nhất của đường cong ${pr.id}.`);
        }
      }
    } else if (isCatalogue(brand)) {
      c2Limit = prof.pressure_pt_profile.ptDesc;
      const cc = catCeilings(l);
      const tMin = cc.tMin;
      const tCeil = cc.tCeil;
      const tPeak = l.peak_temperature_c;
      const pCeil = cc.pCeil;
      const pPeak = l.peak_pressure_bar;
      /* Nếu catalogue phân trần theo nhóm môi chất, trần chặt nhất là biên an toàn. */
      const byFluid = (l.pressure_by_fluid || []).filter(f => f.maximum_bar != null);
      const fluidBars = byFluid.map(f => f.maximum_bar);
      const pFluidMin = fluidBars.length ? Math.min.apply(null, fluidBars) : null;
      const pFluidMax = fluidBars.length ? Math.max.apply(null, fluidBars) : null;
      const fluidTxt = byFluid.map(f => f.fluid_group + ' ' + f.maximum_bar + ' bar').join('; ');
      const envTxt = cc.env && l.temperature_max_c == null ? ` (theo điều kiện "${cc.env.condition}")` : '';
      /* Chỉ điều kiện cấm KHÔNG gắn môi chất mới chặn theo nhiệt độ đơn thuần. */
      const banT = (p.prohibitions || []).find(pr => !(pr.media || []).length &&
        pr.temperature_min_c != null && tVal != null && tVal >= pr.temperature_min_c);
      const notes = [];
      if (p.lookup_only) {
        c2Status = 'review';
        c2Reason = `${p.lookup_only_reason} Giới hạn in trong catalogue chỉ để tham chiếu, không dùng để kết luận cho cụm sản phẩm này.`;
        missingPoints.push(`Cần bộ quy tắc riêng cho ${prof.identity.productType} trước khi đánh giá tự động.`);
      } else if (banT) {
        c2Status = 'fail';
        c2Reason = `ĐIỀU KIỆN CẤM: ${banT.text} Điều kiện đang chọn là ${tVal} °C. Nguồn: ${banT.source}.`;
      } else if (tVal != null && Number.isFinite(tMin) && tVal < tMin) {
        c2Status = 'fail';
        c2Reason = `Nhiệt độ ${tVal} °C thấp hơn nhiệt độ tối thiểu ${tMin} °C in trong ${catName(p)}${envTxt}.`;
      } else if (tVal != null && Number.isFinite(tPeak) && tVal > tPeak) {
        c2Status = 'fail';
        c2Reason = `Nhiệt độ ${tVal} °C vượt cả ngưỡng đỉnh ngắn hạn ${tPeak} °C của ${catName(p)}.`;
      } else if (tVal != null && Number.isFinite(tCeil) && tVal > tCeil) {
        c2Status = Number.isFinite(tPeak) ? 'review' : 'fail';
        c2Reason = `Nhiệt độ ${tVal} °C cao hơn trần nhiệt độ ${tCeil} °C in trong ${catName(p)}${envTxt}` +
          (Number.isFinite(tPeak) ? `, chỉ còn nằm trong vùng đỉnh ngắn hạn ${tPeak} °C. Vùng đỉnh không bảo đảm vận hành liên tục.` : '.');
        if (Number.isFinite(tPeak)) missingPoints.push(`Xác nhận chế độ vận hành liên tục hay chu kỳ ngắn hạn với ${vendorName(p)}.`);
      } else if (pVal != null && Number.isFinite(pCeil) && pVal > pCeil) {
        c2Status = 'fail';
        c2Reason = `Áp suất ${pVal} bar vượt trần ${pCeil} bar in trong ${catName(p)}${envTxt}.`;
      } else if (pVal != null && !Number.isFinite(pCeil) && Number.isFinite(pFluidMax) && pVal > pFluidMax) {
        c2Status = 'fail';
        c2Reason = `Áp suất ${pVal} bar vượt cả trần cao nhất ${pFluidMax} bar trong bảng phân theo nhóm môi chất (${fluidTxt}).`;
      } else if (pVal != null && !Number.isFinite(pCeil) && Number.isFinite(pPeak) && pVal > pPeak) {
        c2Status = 'fail';
        c2Reason = `Áp suất ${pVal} bar vượt cả giá trị đỉnh ngắn hạn ${pPeak} bar in trong ${catName(p)}.`;
      } else {
        c2Status = 'review';
        if (tVal != null) notes.push(`T ${tVal} °C so với trần ${Number.isFinite(tCeil) ? tCeil + ' °C' + envTxt : 'chưa nêu trong nguồn'}`);
        if (pVal != null) notes.push(`P ${pVal} bar so với ${Number.isFinite(pCeil) ? 'trần ' + pCeil + ' bar' + envTxt
          : Number.isFinite(pFluidMin) ? (pVal > pFluidMin
            ? `trần theo nhóm môi chất (${fluidTxt}) — chỉ nhóm có trần cao hơn ${pFluidMin} bar mới đạt, phải xác nhận đúng nhóm`
            : `trần theo nhóm môi chất (${fluidTxt}) — nằm trong mọi nhóm`)
          : Number.isFinite(pPeak) ? 'giá trị đỉnh ' + pPeak + ' bar (không phải định mức vận hành)'
          : l.pressure_class_as_printed ? 'cấp danh nghĩa ' + l.pressure_class_as_printed + ' (không phải bar)' : 'chưa có trần áp suất trong nguồn'}`);
        c2Reason = (notes.join('; ') || 'Chưa nhập nhiệt độ hoặc áp suất') +
          `. ${catName(p)} công bố các trần rời rạc, chưa có đường bao p–T đã số hóa; không kết luận phù hợp từ các trần độc lập.`;
        if (tVal == null || pVal == null) missingPoints.push('Cần nhập đủ cả nhiệt độ và áp suất.');
        if (tVal != null && !Number.isFinite(tCeil)) missingPoints.push(`Yêu cầu ${vendorName(p)} cung cấp trần nhiệt độ dạng số cho ${p.style}.`);
        missingPoints.push(`Đối chiếu đường bao p–T của ${p.style} bằng ảnh trang nguồn (chưa số hóa).`);
      }
    } else {
      c2Status = 'review';
      c2Reason = 'Vật liệu chung chưa xác định cấp thương mại; không có căn cứ kết luận phù hợp nhiệt độ–áp suất.';
      missingPoints.push('Cần datasheet của hàng thực tế.');
    }

    rows.push({
      criterion: '2. Quan hệ Nhiệt độ – Áp suất (p–T)',
      requirement: c2Req,
      material_limit: c2Limit,
      status: c2Status,
      status_label: getStatusLabel(c2Status),
      reason_source: c2Reason
    });

    // --- TIÊU CHÍ 3: CHỨNG NHẬN / CÔNG BỐ ĐÁP ỨNG ---
    const reqCerts = form.certificate || [];
    let c3Req = reqCerts.length ? reqCerts.map(c => c.title || c.id).join(', ') : 'Không yêu cầu chứng nhận bắt buộc';
    let c3Limit = prof.certifications.length ? prof.certifications.map(c => c.name).join('; ') : 'Chưa có chứng nhận được ghi nhận';
    let c3Status = 'pass';
    let c3Reason = '';

    if (!reqCerts.length) {
      c3Status = 'pass';
      c3Reason = prof.certifications.length
        ? `Người dùng không yêu cầu chứng nhận bắt buộc. Sản phẩm hiện có ${prof.certifications.length} chứng nhận/công bố đã ghi nhận.`
        : 'Người dùng không yêu cầu chứng nhận bắt buộc.';
      if ((brand === 'FRENZELIT' || isCatalogue(brand)) && prof.certifications.length)
        c3Reason += ' Đây là tuyên bố của hãng trong tài liệu, chưa xác minh còn hiệu lực.';
    } else if (brand === 'KLINGER') {
      const missing = reqCerts.filter(rc => !p.certificates?.some(c => c.id === rc.id || c.title === rc.title));
      if (!missing.length) {
        c3Status = 'pass';
        c3Reason = `Sản phẩm đáp ứng đầy đủ tất cả ${reqCerts.length} chứng nhận đã chọn.`;
      } else {
        c3Status = 'fail';
        c3Reason = `Sản phẩm thiếu chứng nhận: ${missing.map(m => m.title).join(', ')}.`;
      }
    } else if (brand === 'FRENZELIT') {
      const labels = p.certification_labels || [];
      const norm = s => String(s || '').toLowerCase();
      const miss = reqCerts.filter(rc => !labels.some(cl => norm(cl.label).includes(norm(String(rc.title || '').split(' ')[0]))));
      if (miss.length) {
        c3Status = 'fail';
        c3Reason = `TDS của ${p.style} không nêu: ${miss.map(m => m.title).join(', ')}.`;
      } else {
        c3Status = 'review';
        c3Reason = `TDS của ${p.style} có nêu ${reqCerts.map(c => c.title).join(', ')}, nhưng đây là tuyên bố của hãng và liên kết tài liệu, chưa xác minh còn hiệu lực. "Planned"/"coming soon" không phải đã đạt.`;
        missingPoints.push(`Yêu cầu Frenzelit cung cấp chứng chỉ hiện hành cho ${c3Req}.`);
      }
    } else if (isCatalogue(brand)) {
      c3Status = 'review';
      c3Reason = `${catName(p)} chỉ nêu tham chiếu tiêu chuẩn có phạm vi` +
        (prof.certifications.length ? ` (${prof.certifications.map(c => c.name).join(', ')})` : ', và mã này chưa có tuyên bố nào được ghi nhận') +
        ', chưa phải chứng chỉ đã xác minh còn hiệu lực. Chứng chỉ công ty và vendor registration in trong catalogue không gán cho mọi mã.';
      missingPoints.push(`Yêu cầu ${vendorName(p)} cung cấp chứng chỉ hiện hành cho ${c3Req}.`);
    } else {
      c3Status = 'review';
      c3Reason = `Hãng ${brand} chưa liên kết bộ lọc chứng nhận tự động; cần đối chiếu tài liệu kiểm định cụ thể của sản phẩm.`;
      missingPoints.push(`Đối chiếu chứng chỉ ${c3Req} với tài liệu của ${brand}.`);
    }

    rows.push({
      criterion: '3. Chứng nhận / Công bố đáp ứng',
      requirement: c3Req,
      material_limit: c3Limit,
      status: c3Status,
      status_label: getStatusLabel(c3Status),
      reason_source: c3Reason
    });

    // --- TIÊU CHÍ 4: ĐIỀU KIỆN LẮP ĐẶT & ỨNG DỤNG ---
    let c4Req = appStr ? `Ứng dụng: ${appStr}` : 'Chưa xác định loại mặt bích/ứng dụng';
    let c4Limit = prof.installation_requirements.flangeTypes;
    let c4Status = 'pass';
    let c4Reason = '';

    if (!appStr) {
      c4Status = 'nodata';
      c4Reason = 'Chưa chọn loại ứng dụng trong STAMP; ghi nhận thông tin chung.';
      missingPoints.push('Chưa xác định loại mặt bích / thiết bị (ô A).');
    } else {
      if (/màng|diaphragm/i.test(p.product_type)) {
        c4Status = 'review';
        c4Reason = 'Vật liệu màng cần xác nhận thiết kế cơ học trước khi dùng làm gioăng mặt bích.';
        missingPoints.push('Xác nhận kích thước và điều kiện ép màng.');
      } else if (brand === 'FRENZELIT') {
        c4Status = 'review';
        c4Reason = `Tấm nguyên liệu để cắt gioăng (${prof.identity.productType}); TDS không nêu quy tắc lắp đặt theo từng loại ứng dụng. ` +
          (p.product_type === 'exhaust_gasket_sheet' ? 'Dòng novaform dành cho ứng dụng khí xả. ' : '') +
          (p.product_type === 'oval_closure_gasket_sheet' ? 'Tấm dành cho nắp đóng hình oval. ' : '') +
          'Điều kiện của đường cong p–T (chiều dày, kiểu mặt bích) phải khớp với thiết kế thực tế.';
        missingPoints.push(`Xác nhận kiểu mặt bích, chiều dày cắt và tải bu-lông cho ${p.style} với Frenzelit.`);
      } else if (isCatalogue(brand)) {
        const banApp = (p.prohibitions || []).find(pr => pr.fluid_state === 'gas' && /khí|gas/i.test(appStr));
        c4Status = banApp ? 'fail' : 'review';
        c4Reason = banApp
          ? `ĐIỀU KIỆN LOẠI TRỪ: ${banApp.text} Nguồn: ${banApp.source}.`
          : `${catName(p)} chưa nêu quy tắc lắp đặt theo từng loại ứng dụng cho ${prof.identity.productType}. ` +
            (p.lookup_only ? 'Loại này chưa có bộ đánh giá trong ứng dụng; chỉ tra cứu hồ sơ. ' : '') +
            (p.design_criteria?.length
              ? `Có hệ số m và ứng suất ép y theo chiều dày (${p.design_criteria.length} mức) — y là ứng suất ép tối thiểu, không phải áp suất lưu chất.`
              : 'Catalogue chưa nêu hệ số m / ứng suất ép y cho mã này.');
        if (!banApp) for (const pr of p.prohibitions || []) if (pr.fluid_state === 'gas')
          c4Reason += ` Lưu ý loại trừ trong nguồn: ${pr.text}`;
        missingPoints.push(`Xác nhận kiểu mặt bích, tải bu-lông và quy trình lắp cho ${p.style} với ${vendorName(p)}.`);
      } else if (/Bộ trao đổi nhiệt|Nắp thiết bị/i.test(appStr) && /185/i.test(p.style)) {
        c4Status = 'pass';
        c4Reason = 'Dây đệm cuộn ePTFE 185 tối ưu cho nắp thiết bị và bộ trao đổi nhiệt có biên dạng phức tạp.';
      } else if (/hơi nước/i.test(appStr) && (/199|359|457|SSTC/i.test(p.style) || /Graphite/i.test(p.family))) {
        c4Status = 'pass';
        c4Reason = 'Vật liệu than chì / sợi carbon gia cường kim loại chịu nhiệt và áp suất hơi nước tốt.';
      } else {
        c4Status = 'pass';
        c4Reason = `Cấu trúc sản phẩm phù hợp với ${appStr} theo tiêu chuẩn lắp đặt công nghiệp.`;
      }
    }

    rows.push({
      criterion: '4. Điều kiện lắp đặt & Ứng dụng',
      requirement: c4Req,
      material_limit: c4Limit,
      status: c4Status,
      status_label: getStatusLabel(c4Status),
      reason_source: c4Reason
    });

    // --- TIÊU CHÍ 5: DỮ LIỆU CÒN THIẾU ĐỂ CHỐT LỰA CHỌN ---
    let c5Req = 'Bộ tiêu chuẩn kỹ thuật đầy đủ để nghiệm thu thiết kế';
    let c5Status = missingPoints.length ? 'review' : 'pass';
    let c5Limit = missingPoints.length ? `${missingPoints.length} điểm kỹ thuật cần xác minh thêm` : 'Hồ sơ dữ liệu đầy đủ cho các điều kiện đã chọn';
    let c5Reason = missingPoints.length
      ? `Còn ${missingPoints.length} nội dung cần làm rõ: ${missingPoints.join('; ')}.`
      : 'Đã có đủ dữ liệu từ tài liệu hãng để đánh giá các điều kiện người dùng đã nhập.';

    rows.push({
      criterion: '5. Dữ liệu còn thiếu để chốt lựa chọn',
      requirement: c5Req,
      material_limit: c5Limit,
      status: c5Status,
      status_label: getStatusLabel(c5Status),
      reason_source: c5Reason
    });

    // --- KẾT LUẬN TỔNG HỢP (Overall Verdict) ---
    const hasFail = rows.some(r => r.status === 'fail');
    const hasReview = rows.some(r => r.status === 'review');
    const hasNoData = rows.some(r => r.status === 'nodata');
    const isUnfiltered = !form.temperature && !form.pressure && !form.medium && !form.application && !reqCerts.length;

    let overallStatus = 'unfiltered';
    let overallBadge = 'Chưa nhập STAMP';
    let overallSummary = '';

    if (isUnfiltered) {
      overallStatus = 'unfiltered';
      overallBadge = 'Chưa lọc';
      overallSummary = 'Vui lòng nhập các tiêu chí STAMP (Nhiệt độ, Ứng dụng, Môi chất, Áp suất) để hệ thống thực hiện đối chiếu kỹ thuật.';
    } else if (hasFail) {
      overallStatus = 'fail';
      overallBadge = 'Không đáp ứng';
      const failRows = rows.filter(r => r.status === 'fail');
      overallSummary = `Sản phẩm không đáp ứng do: ${failRows.map(r => `${r.criterion} (${r.reason_source})`).join('; ')}.`;
    } else if (hasReview) {
      overallStatus = 'review';
      overallBadge = 'Cần đối chiếu';
      overallSummary = `Sản phẩm có triển vọng nhưng cần đối chiếu thêm: ${missingPoints.slice(0, 3).join('; ')}. Không kết luận phù hợp chỉ vì T và P dưới trần cực đại riêng lẻ.`;
    } else if (hasNoData) {
      overallStatus = 'nodata';
      overallBadge = 'Chưa đủ dữ liệu';
      overallSummary = 'Chưa nhập đủ các thông số cốt lõi để kết luận an toàn. Hãy bổ sung môi chất, nhiệt độ hoặc áp suất.';
    } else {
      overallStatus = 'pass';
      overallBadge = 'Qua điều kiện kiểm tra';
      overallSummary = `Sản phẩm đáp ứng toàn bộ các điều kiện đã kiểm tra (${tVal != null ? tVal + ' °C, ' : ''}${pVal != null ? pVal + ' bar, ' : ''}${medObj ? medObj.title : ''}). Cần kiểm tra lực siết bu-lông và quy cách bích thực tế khi lắp đặt.`;
    }

    return {
      overall_status: overallStatus,
      overall_badge: overallBadge,
      overall_summary: overallSummary,
      missing_data_points: missingPoints,
      criteria_table: rows,
      profile: prof
    };
  }

  function getStatusLabel(st) {
    switch (st) {
      case 'pass': return 'Qua điều kiện kiểm tra';
      case 'fail': return 'Không đáp ứng';
      case 'review': return 'Cần đối chiếu';
      case 'nodata': return 'Chưa có dữ liệu';
      default: return 'Chưa xác định';
    }
  }

  const api = {
    getMaterialProfile,
    concentrationText,
    evaluateApplication,
    getStatusLabel,
    esc
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ProfileEngine = api;

})(typeof window !== 'undefined' ? window : globalThis);
