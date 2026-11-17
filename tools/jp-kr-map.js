'use strict';
/*
 * Ánh xạ 3 gói catalogue TOMBO / VALQUA / TAEHWA sang schema của Material Finder.
 *
 * Nguyên tắc bắt buộc của cả ba gói (PROMPT_ANTIGRAVITY.md + DATA_DICTIONARY.md):
 *  - Chỉ lấy số có trong gói. null là "chưa có dữ liệu", không phải 0 / không giới hạn.
 *  - Không suy đường bao p-T từ Tmax/Pmax, nhãn trục đồ thị hay vùng màu.
 *  - Giới hạn đỉnh ngắn hạn KHÁC giới hạn liên tục.
 *  - Ứng suất ép (m, y, seating stress) KHÔNG phải áp suất lưu chất.
 *  - Điều kiện cấm ưu tiên hơn kết quả thử thuận lợi.
 *  - Không lan truyền cột kháng hóa chất giữa các mã.
 *  - automatic_acceptance_enabled = false cho toàn bộ ba gói.
 */

const KGF_CM2_TO_MPA = 0.0980665;
const r2 = n => (n == null ? null : Math.round(n * 100) / 100);
const r3 = n => (n == null ? null : Math.round(n * 1000) / 1000);

/* ── Phạm vi: chỉ gioăng tấm ──────────────────────────────────────────────
   Các mã dưới đây có import_scope=gasket_material trong gói nhưng KHÔNG phải
   tấm nguyên liệu cắt gioăng, nên bị loại theo yêu cầu "chỉ lấy gasket sheet". */
const DROP = {
  TOMBO: {
    '1880-GR': 'Gioăng CMGC: graphite phủ trên lõi thép 316 DẠNG SÓNG — gioăng bán kim loại ' +
      'định hình sẵn, không phải tấm nguyên liệu cắt được (nguồn: PDF 33, trang in 32).'
  },
  TAEHWA: {
    TH4026: 'PTFE or Material Filled PTFE — "machined products" (sản phẩm gia công cơ khí), ' +
      'không phải tấm cắt gioăng (nguồn: PDF 18, trang in 18).',
    TH4028: 'PTFE Serration Gasket — gioăng PTFE gia công mặt răng, không phải tấm phẳng ' +
      '(nguồn: PDF 18, trang in 18).'
  }
};

/* ── Nhãn loại sản phẩm (tiếng Việt) ─────────────────────────────────────── */
const TYPE_LABEL_VI = {
  compressed_fiber_sheet: 'Gioăng tấm sợi nén không amiăng (CNAF)',
  sheet_gasket: 'Gioăng tấm sợi nén (compressed fiber sheet)',
  fluoropolymer_sheet_gasket: 'Gioăng tấm PTFE / PTFE có chất độn',
  ptfe_sheet_gasket: 'Gioăng tấm PTFE / PTFE có chất độn',
  ptfe_or_filled_ptfe_product: 'Gioăng tấm PTFE / PTFE có chất độn',
  reinforced_or_unreinforced_graphite_gasket: 'Gioăng tấm graphite giãn nở (có/không lõi kim loại)',
  graphite_sheet_gasket: 'Gioăng tấm graphite giãn nở (có/không lõi kim loại)',
  reinforced_mica_sheet_gasket: 'Gioăng tấm mica gia cường thép đục lỗ',
  rubber_sheet_gasket: 'Gioăng tấm cao su cắt định hình',
  fluoropolymer_foam: 'Tấm xốp fluoropolymer cắt định hình (SOFLEX)'
};

/* ── Ảnh đã đối chiếu thủ công với ảnh trang gốc ──────────────────────────
   Gói chỉ gán sẵn một phần ảnh; các ảnh "unassigned" chỉ được dùng sau khi
   đối chiếu tiêu đề mục trên ảnh trang. Mỗi dòng dưới đây đã được xem trang.
   scope cho biết ảnh là của đúng mã hay chỉ đại diện mục/dòng. */
const EXTRA_IMAGES = {
  TOMBO: {
    '1200': ['assets/extracted/page-034-image-01.jpg', 'identified_model',
      'Ảnh cột trái trang in 33 — mục "TOMBO No.1200 GRASEAL gasket".'],
    '1991-NF': ['assets/extracted/page-018-image-01.jpg', 'identified_model',
      'Ảnh cột trái trang in 17 — tấm màu xanh thẫm, mục "1991-NF CLINSIL NF".'],
    '1938': ['assets/extracted/page-018-image-02.jpg', 'identified_model',
      'Ảnh cột phải trang in 17 — tấm màu xanh lam nhạt, mục "1938 CLINSIL UF".'],
    '4140': ['assets/extracted/page-026-image-01.jpg', 'family_or_variant_representation',
      'Ảnh đầu trang in 25 — mục chung "4140 / 4140-NK SOFLEX".'],
    '4140-NK': ['assets/extracted/page-026-image-02.jpg', 'family_or_variant_representation',
      'Ảnh đầu trang in 25 — mục chung "4140 / 4140-NK SOFLEX".'],
    '1120-LN': ['assets/extracted/page-017-image-01.jpg', 'family_or_variant_representation',
      'Ảnh của 1120 (CLINSIL Top). 1120-LN là chính mã 1120 đã qua xử lý nhiệt độ thấp; ' +
      'catalogue không có ảnh riêng.']
  },
  Valqua: {
    '7020': ['assets/extracted/pdf-18-image-03.jpg', 'section_representation',
      'Ảnh mục "VALQUALON Gasket / Black VALQUALON Gasket" trang in 15, gồm cả 7020 và 7026.'],
    '7026': ['assets/extracted/pdf-18-image-03.jpg', 'section_representation',
      'Ảnh mục "VALQUALON Gasket / Black VALQUALON Gasket" trang in 15, gồm cả 7020 và 7026.'],
    '7010': ['assets/extracted/pdf-18-image-02.jpg', 'identified_model',
      'Ảnh có chú thích in "▲No.7010" ở trang in 15.'],
    '7010-EX': ['assets/extracted/pdf-18-image-02.jpg', 'section_representation',
      'Ảnh mục "New VALFLON Gasket / VALFLON Gasket" trang in 15; chú thích in là No.7010.'],
    '7GP61': ['assets/extracted/pdf-18-image-01.jpg', 'section_representation',
      'Ảnh mục "VALFON Soft Sheet" trang in 15, gồm 7GP61/7GP61S/7GP66/7GP66S.'],
    '7GP61S': ['assets/extracted/pdf-18-image-01.jpg', 'section_representation',
      'Ảnh mục "VALFON Soft Sheet" trang in 15, gồm 7GP61/7GP61S/7GP66/7GP66S.'],
    '7GP66': ['assets/extracted/pdf-18-image-01.jpg', 'section_representation',
      'Ảnh mục "VALFON Soft Sheet" trang in 15, gồm 7GP61/7GP61S/7GP66/7GP66S.'],
    '7GP66S': ['assets/extracted/pdf-18-image-01.jpg', 'section_representation',
      'Ảnh mục "VALFON Soft Sheet" trang in 15, gồm 7GP61/7GP61S/7GP66/7GP66S.'],
    '2010': ['assets/extracted/pdf-46-image-02.jpg', 'section_representation',
      'Ảnh mục "Synthetic Rubber Sheet Gasket No.2010/4010/5010" trang in 43; ' +
      'không phân biệt được compound NBR/CR/EPDM trên ảnh.'],
    '4010': ['assets/extracted/pdf-46-image-02.jpg', 'section_representation',
      'Ảnh mục "Synthetic Rubber Sheet Gasket No.2010/4010/5010" trang in 43.'],
    '5010': ['assets/extracted/pdf-46-image-02.jpg', 'section_representation',
      'Ảnh mục "Synthetic Rubber Sheet Gasket No.2010/4010/5010" trang in 43.'],
    'VF-30': ['assets/extracted/pdf-26-image-01.jpg', 'section_representation',
      'Ảnh mục "VALQUAFOIL Gasket No.VF-30/VF-35E" trang in 23.'],
    'VF-35E': ['assets/extracted/pdf-26-image-01.jpg', 'section_representation',
      'Ảnh mục "VALQUAFOIL Gasket No.VF-30/VF-35E" trang in 23.']
  },
  TAEHWA: {
    TH4000W: ['assets/products/photo-15-09.jpg', 'family_representation',
      'Ảnh chung của dòng TH4000 (trang in 15); catalogue không có ảnh riêng cho bản lưới thép.'],
    TH4000M: ['assets/products/photo-15-09.jpg', 'family_representation',
      'Ảnh chung của dòng TH4000 (trang in 15); catalogue không có ảnh riêng cho bản lưới thép.']
  }
};

/* ── Cột kháng hóa chất TaeHwa: chỉ đúng cột của chính mã đó ─────────────── */
const TAEHWA_CHEM_COLUMN = {
  TH3000: 'TH3000', TH3000W: 'TH3000W', TH3200: 'TH3200', TH3200W: 'TH3200W',
  TH3600W: 'TH3600W', TH4027: 'TH4027',
  TH4000: 'TH4000 Series', TH4000T: 'TH4000 Series', TH4000P: 'TH4000 Series',
  TH4000W: 'TH4000 Series', TH4000M: 'TH4000 Series'
  /* TH3600, TH3020, TH4010, TH4029, TH4032…TH4038 KHÔNG có cột riêng trong nguồn.
     Bảng in chỉ có 7 cột; TH3600W không phải cột của TH3600. */
};

/* ── Điều kiện cấm (ưu tiên hơn bảng thử) ────────────────────────────────
   Mỗi mục trích nguyên văn điều kiện trong gói. `media` là các mảnh tên môi
   chất dùng để dò trong lựa chọn STAMP; `temperature_min_c` là ngưỡng bị cấm
   TỪ giá trị đó trở lên. */
const PROHIBITIONS = {
  TOMBO: {
    '1051': [{
      text: 'Catalogue ghi rõ 1051 không phù hợp làm kín khí: lớp gia cường polyester khiến ' +
        'rò rỉ do thẩm thấu dễ xảy ra.',
      fluid_state: 'gas', source: 'PDF trang 59 (trang in 58)'
    }],
    '1133': [{
      text: 'Cấm dùng với axit phosphoric ở nhiệt độ ≥ 100 °C, và với axit cromic (crom hóa trị 6). ' +
        'Bảng thử ngâm cho mức A với H3PO4 85% ở 100 °C nhưng chính trang đó cấm — ' +
        'điều kiện cấm được ưu tiên.',
      media: ['phosphoric acid', 'axit phosphoric', 'h3po4'], temperature_min_c: 100,
      source: 'PDF trang 15 (trang in 14)'
    }, {
      text: 'Cấm dùng với axit cromic (crom hóa trị 6) ở mọi nhiệt độ.',
      media: ['chromic acid', 'axit cromic', 'h2cro4'], source: 'PDF trang 15 (trang in 14)'
    }, {
      text: 'Cấm dùng với NaOH/KOH dạng dung dịch khi nồng độ > 30% VÀ nhiệt độ > 100 °C, ' +
        'hoặc khi nhiệt độ > 120 °C.',
      media: ['sodium hydroxide', 'potassium hydroxide', 'naoh', 'koh', 'caustic soda'],
      temperature_min_c: 120, source: 'PDF trang 15 (trang in 14)'
    }],
    '1993': [{
      text: 'Không dùng 1993 cho môi chất dạng khí khi không cho phép rò rỉ dù rất nhỏ. ' +
        'Catalogue khuyến nghị dùng 1133 hoặc 1120 thay thế.',
      fluid_state: 'gas', source: 'PDF trang 17 (trang in 16)'
    }],
    '9007': [{
      text: 'Không dùng ở 100 °C trở lên: biến dạng creep trở nên lớn. Khuyến nghị mặt bích có rãnh (T&G).',
      temperature_min_c: 100, source: 'PDF trang 23 (trang in 22)'
    }],
    '9007-FD': [{
      text: 'Cấu trúc xốp; catalogue không khuyến nghị cho môi chất dạng khí.',
      fluid_state: 'gas', source: 'PDF trang 22 (trang in 21)'
    }]
  },
  Valqua: {
    '7GP66': [{
      text: 'Không khuyến nghị 7GP66/7GP66S cho khí dễ cháy hoặc khí độc.',
      fluid_state: 'gas', source: 'PDF trang 19 (trang in 16)'
    }],
    '7GP66S': [{
      text: 'Không khuyến nghị 7GP66/7GP66S cho khí dễ cháy hoặc khí độc.',
      fluid_state: 'gas', source: 'PDF trang 19 (trang in 16)'
    }],
    'VF-30': [{
      text: 'Không khuyến nghị cho khí dễ cháy hoặc khí độc (ghi chú đồ thị PDF 27).',
      fluid_state: 'gas', source: 'PDF trang 27 (trang in 24)'
    }],
    'VF-35E': [{
      text: 'Không khuyến nghị cho khí dễ cháy hoặc khí độc (ghi chú đồ thị PDF 27).',
      fluid_state: 'gas', source: 'PDF trang 27 (trang in 24)'
    }]
  },
  TAEHWA: {
    TH3000W: [{
      text: 'Trang sản phẩm loại trừ hơi nước (steam) dù bảng kháng hóa chất chung xếp steam mức B. ' +
        'Loại trừ ghi trên trang sản phẩm được ưu tiên.',
      media: ['steam', 'hơi nước', 'hoi nuoc'], source: 'PDF trang 9 (trang in 9)'
    }],
    TH3020: [{
      text: 'Catalogue loại trừ đường oxy, đường hơi nước, đường khí nổ hoặc khí độc.',
      media: ['oxygen', 'steam', 'oxy', 'hơi nước'], fluid_state: 'gas',
      source: 'PDF trang 14 (trang in 14)'
    }]
  }
};

/* ── Số liệu đọc trực tiếp từ ảnh trang (gói để trống) ────────────────────
   Chỉ dùng cho bảng rõ ràng, đã mở ảnh trang và đọc tay. Mỗi giá trị được
   đánh dấu riêng để kỹ sư soát lại. */
const HAND_READ = {
  TOMBO: {
    '4140': {
      properties: [
        ['density', '0.40 g/cm2', 'Đơn vị in trong nguồn là g/cm2 — giữ nguyên, không tự sửa thành g/cm3.'],
        ['tensile_strength_longitudinal', '1.1 MPa', null],
        ['tensile_strength_transverse', '0.3 MPa', null],
        ['compressibility', '21.0 %', 'Tải 0.05 N/mm2'],
        ['compressibility', '34.0 %', 'Tải 0.10 N/mm2'],
        ['thermal_conductivity', '0.06 W/m·K', 'Ở 200 °C'],
        ['maximum_service_temperature', '260 °C', null]
      ],
      source: 'PDF trang 26 (trang in 25)'
    }
  },
  Valqua: {
    'VF-30': {
      design_criteria: [{ thickness_mm: null, gasket_factor_m: 2.0, seating_stress_y: '26.0 N/mm2', seating_stress_y_mpa: 26.0, tightening_liquid_mpa: 26.0, tightening_gas_mpa: 40.0 }],
      source: 'PDF trang 26 (trang in 23)'
    },
    'VF-35E': {
      design_criteria: [{ thickness_mm: null, gasket_factor_m: 2.0, seating_stress_y: '29.4 N/mm2', seating_stress_y_mpa: 29.4, tightening_liquid_mpa: 30.0, tightening_gas_mpa: 40.0 }],
      source: 'PDF trang 26 (trang in 23)'
    }
  }
};
HAND_READ.TOMBO['4140-NK'] = HAND_READ.TOMBO['4140'];

/* ── Tiện ích ─────────────────────────────────────────────────────────────── */
const srcLabel = ref => (ref && ref.pdf_page != null)
  ? `PDF trang ${ref.pdf_page}${ref.printed_page != null ? ` (trang in ${ref.printed_page})` : ''}`
  : 'chưa nêu trang';

function fmtValue(v, unit) {
  if (v == null) return null;
  const n = Array.isArray(v) ? `${v[0]} – ${v[1]}` : v;
  return unit ? `${n} ${unit}` : String(n);
}

function condText(c) {
  const bits = [];
  if (c.temperature_min_c != null || c.temperature_max_c != null)
    bits.push(`${c.temperature_min_c != null ? c.temperature_min_c : 'chưa nêu'} … ${c.temperature_max_c != null ? c.temperature_max_c : 'chưa nêu'} °C`);
  if (c.temperature_upper_exclusive_c != null) bits.push(`dưới ${c.temperature_upper_exclusive_c} °C`);
  if (c.pressure_max_bar != null) bits.push(`tối đa ${r2(c.pressure_max_bar)} bar`);
  else if (c.pressure_max_mpa != null) bits.push(`tối đa ${r2(c.pressure_max_mpa * 10)} bar`);
  return bits.join(' · ');
}

/* Khi gói không chuẩn hóa được Tmax/Pmax chung, dùng điều kiện KHẮT KHE NHẤT
   trong conditional_limits làm biên sàng lọc, và nói rõ đó là điều kiện nào. */
function conditionalEnvelope(cl) {
  const numeric = (cl || []).filter(c => !c.use_prohibited &&
    (c.temperature_max_c != null || c.pressure_max_bar != null || c.pressure_max_mpa != null));
  if (!numeric.length) return null;
  let best = null;
  for (const c of numeric) {
    const t = c.temperature_max_c != null ? c.temperature_max_c : Infinity;
    if (!best || t < best.t) best = { t, c };
  }
  const c = best.c;
  const others = numeric.filter(x => x !== c)
    .map(x => `"${x.condition}": ${condText(x)}`);
  return {
    condition: c.condition,
    temperature_min_c: c.temperature_min_c != null ? c.temperature_min_c : null,
    temperature_max_c: c.temperature_max_c != null ? c.temperature_max_c : null,
    pressure_max_bar: c.pressure_max_bar != null ? r2(c.pressure_max_bar)
      : c.pressure_max_mpa != null ? r2(c.pressure_max_mpa * 10) : null,
    note: 'Đây là điều kiện khắt khe nhất trong các điều kiện được in; biên này chỉ đúng khi ' +
      'điều kiện đó được thỏa mãn.' + (others.length ? ' Điều kiện khác trong nguồn — ' + others.join('; ') + '.' : '')
  };
}

/* ── limits ───────────────────────────────────────────────────────────────── */
function buildLimits(src, brandMeta, typeLabel) {
  const l = src.limits || {};
  const peak = (l.peak_limits || [])[0] || null;
  const cl = (l.conditional_limits || []).map(c => ({
    condition: c.condition,
    temperature_min_c: c.temperature_min_c != null ? c.temperature_min_c : null,
    temperature_max_c: c.temperature_max_c != null ? c.temperature_max_c
      : c.temperature_upper_exclusive_c != null ? null : null,
    temperature_upper_exclusive_c: c.temperature_upper_exclusive_c != null ? c.temperature_upper_exclusive_c : null,
    pressure_max_bar: c.pressure_max_bar != null ? r2(c.pressure_max_bar)
      : c.pressure_max_mpa != null ? r2(c.pressure_max_mpa * 10) : null,
    use_prohibited: !!c.use_prohibited,
    source: srcLabel(c.source_ref)
  }));

  const pBar = l.pressure_max_bar != null ? r2(l.pressure_max_bar)
    : l.pressure_max_mpa != null ? r2(l.pressure_max_mpa * 10) : null;

  const byFluid = (l.pressure_by_fluid || []).map(f => ({
    fluid_group: f.fluid_group,
    maximum_bar: f.maximum_bar != null ? r2(f.maximum_bar) : f.maximum_mpa != null ? r2(f.maximum_mpa * 10) : null,
    maximum_mpa: f.maximum_mpa != null ? r3(f.maximum_mpa) : null,
    source: srcLabel(f.source_ref)
  }));

  const envelope = conditionalEnvelope(cl.length ? l.conditional_limits : null);

  /* basis: nói đúng những gì nguồn có, và nói rõ những gì nguồn KHÔNG có. */
  const bits = [];
  if (l.temperature_min_c != null || l.temperature_max_c != null)
    bits.push(`Dải nhiệt độ in trong nguồn: ${l.temperature_min_c != null ? l.temperature_min_c : 'chưa nêu'} … ${l.temperature_max_c != null ? l.temperature_max_c : 'chưa nêu'} °C.`);
  if (l.temperature_continuous_c != null) bits.push(`Nhiệt độ liên tục: ${l.temperature_continuous_c} °C.`);
  if (peak) bits.push(`Ngưỡng đỉnh ngắn hạn: ${peak.temperature_max_c != null ? peak.temperature_max_c + ' °C' : 'chưa nêu'}` +
    `${peak.pressure_as_printed ? ' / ' + peak.pressure_as_printed : ''} — không phải định mức vận hành liên tục.`);
  if (pBar != null) bits.push(`Áp suất tối đa: ${l.pressure_as_printed ? l.pressure_as_printed + ' (tương đương ' + pBar + ' bar)' : pBar + ' bar'}.`);
  if (byFluid.length) bits.push('Phân theo nhóm môi chất: ' +
    byFluid.map(f => `${f.fluid_group} ${f.maximum_bar} bar`).join('; ') + '. Không gộp thành một trần chung.');
  for (const c of cl) bits.push(`Điều kiện "${c.condition}": ${condText(c) || (c.use_prohibited ? 'CẤM SỬ DỤNG' : 'chưa nêu số')}.`);
  if (!bits.length) bits.push(`${brandMeta.catalogue_label} chưa chuẩn hóa được trần nhiệt độ/áp suất cho mã này.`);
  bits.push('Các trần là giới hạn ĐỘC LẬP; không áp dụng đồng thời nhiệt độ tối đa và áp suất tối đa.');

  return {
    temperature_min_c: l.temperature_min_c != null ? l.temperature_min_c : null,
    temperature_max_c: l.temperature_max_c != null ? l.temperature_max_c : null,
    temperature_continuous_c: l.temperature_continuous_c != null ? l.temperature_continuous_c : null,
    pressure_max_bar: pBar,
    pressure_max_mpa: l.pressure_max_mpa != null ? r3(l.pressure_max_mpa) : null,
    pressure_as_printed: l.pressure_as_printed || null,
    pressure_reference: l.pressure_reference || 'not_stated',
    peak_temperature_c: peak && peak.temperature_max_c != null ? peak.temperature_max_c : null,
    peak_pressure_bar: peak && peak.pressure_max_bar != null ? r2(peak.pressure_max_bar) : null,
    peak_pressure_as_printed: peak ? (peak.pressure_as_printed || null) : null,
    basis: bits.join(' '),
    scope: `${typeLabel} — ${brandMeta.catalogue_label}.`,
    simultaneous_tp_verified: false,
    conditional_limits: cl,
    conditional_envelope: envelope,
    pressure_by_fluid: byFluid,
    pressure_by_application: []
  };
}

/* ── properties ───────────────────────────────────────────────────────────── */
const QUALIFIER_VI = {
  typical_value: 'Giá trị điển hình (typical) in trong catalogue, không phải cam kết tối thiểu',
  typical_range: 'Khoảng điển hình (typical range) in trong catalogue',
  minimum_as_printed: 'Giá trị TỐI THIỂU in trong catalogue',
  maximum_as_printed: 'Giá trị TỐI ĐA in trong catalogue',
  less_than: 'Giá trị "nhỏ hơn" in trong catalogue',
  greater_than: 'Giá trị "lớn hơn" in trong catalogue',
  measured_not_guaranteed: 'Số đo mẫu thử, KHÔNG phải giá trị bảo đảm',
  measured_not_regulatory: 'Số đo phòng thí nghiệm, không phải giá trị quy định'
};

function condVi(c) {
  if (!c || typeof c !== 'object') return typeof c === 'string' ? c : null;
  const map = {
    sample_thickness_mm: 'chiều dày mẫu (mm)', thickness_mm: 'chiều dày (mm)',
    seating_stress_mpa: 'ứng suất ép (MPa)', applied_stress_mpa: 'ứng suất ép (MPa)',
    fluid: 'môi chất thử', temperature_c: 'nhiệt độ (°C)', temperature: 'nhiệt độ',
    duration_h: 'thời gian (h)', duration_min: 'thời gian (phút)',
    duration_days: 'thời gian (ngày)', load: 'tải',
    temperature_c_range: 'dải nhiệt độ (°C)', alternative_psi_as_printed: 'giá trị psi in kèm',
    temperature_text_as_printed: 'nhiệt độ in nguyên văn'
  };
  const out = Object.entries(c).filter(([, v]) => v != null && v !== '')
    .map(([k, v]) => `${map[k] || k}: ${Array.isArray(v) ? v.join('–') : v}`);
  return out.length ? out.join(', ') : null;
}

function buildProperties(src, brandMeta) {
  const out = [];
  for (const pr of src.properties || []) {
    const name = pr.name || pr.key;
    const unit = pr.unit || null;
    const value = fmtValue(pr.value != null ? pr.value : pr.raw_value, unit);
    if (value == null) continue;
    const q = pr.qualifier || pr.basis || pr.value_type;
    const cond = condVi(pr.conditions) ||
      [pr.sample_thickness_mm != null ? `chiều dày mẫu (mm): ${pr.sample_thickness_mm}` : null, pr.condition]
        .filter(Boolean).join(', ') || null;
    out.push({
      name,
      standard: pr.test_method_as_printed || pr.test_method || 'Chưa nêu phép thử',
      value,
      raw: `${name}: ${pr.value_as_printed != null ? pr.value_as_printed : (pr.raw_value != null ? pr.raw_value : value)}${unit ? ' ' + unit : ''}`,
      condition: cond,
      basis: `${QUALIFIER_VI[q] || 'Số liệu in trong catalogue'}. Nguồn: ${srcLabel(pr.source_ref)}.`
    });
  }
  const hand = (HAND_READ[brandMeta.key] || {})[src.model_code];
  if (hand && hand.properties && !out.length) {
    for (const [name, value, note] of hand.properties) {
      out.push({
        name, standard: 'Chưa nêu phép thử', value, raw: `${name}: ${value}`,
        condition: note,
        basis: `Số đo mẫu thử, KHÔNG phải giá trị bảo đảm (catalogue ghi "measured values, not standard values"). ` +
          `Đọc tay từ ảnh trang nguồn: ${hand.source}.`
      });
    }
  }
  return out;
}

/* ── design_criteria (m, y) — ứng suất ép, KHÔNG phải áp suất lưu chất ────── */
function buildDesignCriteria(src, brandMeta) {
  const rows = [];
  const dc = src.design_criteria || [];
  if (dc.length && dc[0] && dc[0].gasket_factor_m !== undefined) {
    /* VALQUA: một hàng đã gộp đủ m / y / ứng suất siết. */
    for (const d of dc) rows.push({
      thickness_mm: d.thickness_mm != null ? d.thickness_mm : null,
      gasket_factor_m: d.gasket_factor_m != null ? d.gasket_factor_m : null,
      seating_stress_y: d.minimum_design_seating_stress_mpa != null ? `${d.minimum_design_seating_stress_mpa} MPa` : null,
      seating_stress_y_mpa: d.minimum_design_seating_stress_mpa != null ? r3(d.minimum_design_seating_stress_mpa) : null,
      tightening_liquid_mpa: d.recommended_tightening_stress_liquid_mpa != null ? d.recommended_tightening_stress_liquid_mpa : null,
      tightening_gas_mpa: d.recommended_tightening_stress_gas_mpa != null ? d.recommended_tightening_stress_gas_mpa : null,
      conditions: d.note || null,
      is_fluid_pressure_rating: false,
      source: srcLabel(d.source_ref)
    });
  } else if (dc.length) {
    /* TOMBO / TAEHWA: mỗi chỉ tiêu là một bản ghi riêng, gộp theo chiều dày. */
    const byTh = new Map();
    for (const d of dc) {
      const th = d.conditions && d.conditions.thickness_mm != null ? d.conditions.thickness_mm : null;
      const key = `${th}|${srcLabel(d.source_ref)}`;
      if (!byTh.has(key)) byTh.set(key, {
        thickness_mm: th, gasket_factor_m: null, seating_stress_y: null, seating_stress_y_mpa: null,
        tightening_liquid_mpa: null, tightening_gas_mpa: null, conditions: null,
        is_fluid_pressure_rating: false, source: srcLabel(d.source_ref)
      });
      const row = byTh.get(key);
      if (d.name === 'gasket_factor_m') row.gasket_factor_m = d.value;
      else if (/seating_stress|_y$/.test(d.name)) {
        row.seating_stress_y = fmtValue(d.value, d.unit);
        row.seating_stress_y_mpa = d.unit === 'kgf/cm2' ? r3(d.value * KGF_CM2_TO_MPA)
          : /N\/mm2|MPa/i.test(d.unit || '') ? r3(d.value) : null;
        if (d.conditions && d.conditions.alternative_psi_as_printed != null)
          row.conditions = `Catalogue in kèm ${d.conditions.alternative_psi_as_printed} psi; quy đổi theo kgf/cm2, không theo psi làm tròn.`;
      }
    }
    rows.push(...byTh.values());
  }
  const hand = (HAND_READ[brandMeta.key] || {})[src.model_code];
  if (!rows.length && hand && hand.design_criteria) {
    for (const d of hand.design_criteria) rows.push(Object.assign({
      conditions: 'Đọc tay từ bảng "Design Criteria" trên ảnh trang nguồn.',
      is_fluid_pressure_rating: false, source: hand.source
    }, d));
  }
  return rows;
}

/* ── variants ─────────────────────────────────────────────────────────────── */
function buildVariants(src) {
  const out = [];
  for (const v of src.variants || []) {
    const details = [];
    const push = (k, val) => { if (val != null && val !== '') details.push([k, String(val)]); };
    push('Mã in trong nguồn', v.model_code || v.name_en || v.variant_key);
    push('Thành phần', v.composition);
    push('Xử lý', v.treatment);
    if (v.limits) {
      push('Nhiệt độ tối thiểu (°C)', v.limits.temperature_min_c);
      push('Nhiệt độ tối đa (°C)', v.limits.temperature_max_c);
      if (v.limits.pressure_as_printed) push('Áp suất in trong nguồn', v.limits.pressure_as_printed);
      else if (v.limits.pressure_max_bar != null) push('Áp suất tối đa (bar)', r2(v.limits.pressure_max_bar));
    }
    push('Nhiệt độ tối đa (°C)', v.limits ? null : v.temperature_max_c);
    for (const pr of v.properties || []) push(pr.name, fmtValue(pr.value, pr.unit));
    out.push({
      key: v.variant_key || v.model_code || v.name_en || 'biến thể',
      label: v.name_en || v.model_code || v.treatment || v.variant_key,
      details,
      notes: ['Thông số của biến thể chỉ áp dụng cho đúng biến thể này, không áp cho cả dòng.'],
      source: srcLabel(v.source_ref || (v.properties || [])[0] && v.properties[0].source_ref)
    });
  }
  return out;
}

/* ── Cấp vật liệu elastomer (TOMBO 1050 / 1051) ──────────────────────────
   Nhiệt độ của gioăng cắt phụ thuộc compound được chọn — catalogue KHÔNG có
   một dải chung cho cả dòng. Bảng cấp vật liệu của GIOĂNG CẮT tách khỏi bảng
   của O-ring (ví dụ SI gioăng cắt -60…230 °C, SI O-ring -50…200 °C); chỉ đọc
   đúng phạm vi rubber_cut_gasket và đúng danh sách mã được liệt kê cho mã đó. */
function gradeVariants(src, grades) {
  const ids = src.material_grade_ids || [];
  if (!ids.length) return [];
  return ids.map(id => grades.find(g => g.id === id)).filter(Boolean)
    .filter(g => g.application_scope === 'rubber_cut_gasket')
    .map(g => ({
      key: g.material_symbol,
      label: g.material,
      details: [
        ['Ký hiệu vật liệu', g.material_symbol],
        ['Vật liệu', g.material],
        ['Nhiệt độ tối thiểu (°C)', g.temperature_min_c != null ? String(g.temperature_min_c) : 'chưa nêu'],
        ['Nhiệt độ tối đa (°C)', g.temperature_max_c != null ? String(g.temperature_max_c) : 'chưa nêu']
      ],
      notes: [
        'Dải nhiệt độ này chỉ của compound này, không phải của cả dòng sản phẩm.',
        'Catalogue ghi đây là hướng dẫn thô (rough service guide), không phải định mức bảo đảm.',
        'Bảng cấp vật liệu của gioăng cắt khác bảng của O-ring; không dùng lẫn.'
      ],
      source: srcLabel(g.source_ref)
    }));
}

/* ── dimensions ───────────────────────────────────────────────────────────── */
function buildDimensions(src, brandMeta) {
  const opts = (src.dimensions || {}).options || [];
  const th = new Set(); const sizes = []; let range = null;
  for (const o of opts) {
    for (const t of o.nominal_thickness_mm || o.thickness_mm || []) if (typeof t === 'number') th.add(t);
    if (o.thickness_mm_range) range = o.thickness_mm_range;
    const s = o.sheet_mm || o.size_mm;
    if (Array.isArray(s)) {
      if (typeof s[0] === 'number') sizes.push(s);
      else for (const one of s) if (Array.isArray(one)) sizes.push(one);
    }
  }
  return {
    thicknesses_mm: [...th].sort((a, b) => a - b),
    thickness_range_mm: range,
    sheet_sizes_mm: sizes,
    conditions: ((src.dimensions || {}).source_refs || []).map(r => `Quy cách theo ${srcLabel(r)}.`)
      .concat(['Từng nhóm quy cách đi cùng nhau; không suy ra mọi khổ tấm đều có mọi độ dày.']),
    source_url: brandMeta.source_url
  };
}

/* ── chemicals ────────────────────────────────────────────────────────────── */
const RATING_VI = {
  A: 'A — Phù hợp theo bảng', B: 'B — Phụ thuộc điều kiện vận hành', C: 'C — Không phù hợp'
};
const RATING_STATUS = { A: 'recommended', B: 'conditional', C: 'not_recommended' };

function taehwaChemicals(src, matrix) {
  const col = TAEHWA_CHEM_COLUMN[src.model_code];
  if (!col) return { chemicals: [], column: null, note: null };
  const rows = matrix.rows.map(r => {
    const rating = r.ratings[col] || null;
    return {
      title: r.medium_as_printed, name: r.medium_as_printed,
      formula: r.molecular_formula_as_printed || null,
      rating, status: rating ? RATING_STATUS[rating] : null,
      rating_text: rating ? RATING_VI[rating] : 'Ô trống trong nguồn — chưa có mức đánh giá',
      concentration: null, temperature_c: r.temperature_c != null ? r.temperature_c : null,
      source: srcLabel(r.source_ref)
    };
  });
  const rated = rows.filter(r => r.rating).length;
  const seriesNote = col === 'TH4000 Series'
    ? ' Đây là cột của CẢ DÒNG TH4000, không chứng minh cho từng loại gia cường/compound riêng.' : '';
  return {
    chemicals: rows, column: col,
    note: `Bảng kháng hóa chất in trong catalogue — cột "${col}": ${rated}/${rows.length} môi chất có mức A/B/C, ` +
      `phần còn lại để trống đúng như nguồn.${seriesNote}`
  };
}

function tomboChemicals(src) {
  const tr = (src.chemical_compatibility || {}).test_results || [];
  if (!tr.length) return { chemicals: [], column: null, note: null };
  const rows = tr.map(t => ({
    title: t.fluid, name: t.fluid, formula: null,
    rating: t.rating || null, status: t.rating ? RATING_STATUS[t.rating] : null,
    rating_text: t.rating === 'A' ? 'A — Kháng hóa chất tốt trong phép thử'
      : t.rating === 'B' ? 'B — Cần thử nghiệm trên máy thực tế'
      : t.rating === 'C' ? 'C — Không dùng được'
      : (t.rating || 'Chưa có mức'),
    concentration: t.concentration_percent != null ? `${t.concentration_percent}%` : null,
    temperature_c: t.temperature_c != null ? t.temperature_c : null,
    duration_days: t.duration_days != null ? t.duration_days : null,
    source: srcLabel(t.source_ref)
  }));
  return {
    chemicals: rows, column: `Bảng thử ngâm của ${src.model_code}`,
    note: `${rows.length} môi chất đã thử ngâm ${rows[0].duration_days || 7} ngày, có ghi nồng độ và nhiệt độ thử. ` +
      'Phép ngâm 7 ngày KHÔNG bảo đảm tuổi thọ trong ứng dụng, và điều kiện cấm ghi trên trang được ưu tiên hơn mức thử thuận lợi.'
  };
}

/* ── standards / warnings / notes ─────────────────────────────────────────── */
function buildStandards(src) {
  return (src.standards_claims || []).map(s => ({
    label: s.name || s.label,
    scope: s.scope || 'Phạm vi chưa nêu',
    status: s.status || 'historical_catalogue_claim_not_current_certificate',
    source: srcLabel(s.source_ref)
  }));
}

function buildWarnings(src, brandMeta, limits, prohibitions) {
  const w = [];
  w.push(`Giới hạn nhiệt độ và áp suất là các trần ĐỘC LẬP in trong ${brandMeta.catalogue_label}. ` +
    'Không áp dụng đồng thời hai giá trị cực đại (simultaneous_tp_verified = false).');
  if (limits.peak_temperature_c != null || limits.peak_pressure_bar != null)
    w.push('Ngưỡng đỉnh ngắn hạn (short-term peak) khác nhiệt độ/áp suất làm việc liên tục. ' +
      'Không trình bày giá trị đỉnh như định mức vận hành dài hạn.');
  for (const p of prohibitions) w.push('ĐIỀU KIỆN CẤM / LOẠI TRỪ: ' + p.text + ' Nguồn: ' + p.source);
  if ((src.design_criteria || []).length)
    w.push('Hệ số m, ứng suất thiết kế y và ứng suất siết là ứng suất ÉP LÊN GIOĂNG, không phải áp suất lưu chất.');
  w.push(`Đồ thị p–T trong ${brandMeta.catalogue_label} CHƯA được số hóa. Không lấy nhãn trục, vùng màu ` +
    'hay vùng tô làm điểm đường cong; mở ảnh trang nguồn để đối chiếu.');
  w.push(`Dữ liệu chuyển đổi từ tài liệu người dùng cung cấp (${brandMeta.tds_revision}). ` +
    'Chưa xác minh thông số, chứng chỉ hay tình trạng bán hàng còn hiệu lực. ' +
    'Ứng dụng không tự kết luận vật liệu phù hợp (automatic_acceptance_enabled = false).');
  for (const n of src.notes || []) w.push('Ghi chú nguồn: ' + n);
  const cc = src.chemical_compatibility || {};
  for (const n of cc.notes || []) w.push('Ghi chú kháng hóa chất: ' + n);
  return w;
}

function buildNotes(src, brandMeta, chem) {
  const n = [];
  n.push(`Mã catalogue: ${src.model_code}${src.variant_key ? ' (' + src.variant_key + ')' : ''}.`);
  n.push(`Nhà sản xuất: ${brandMeta.manufacturer}.`);
  if (src.name_en) n.push(`Tên in trong nguồn: ${src.name_en}.`);
  if (src.features_en) n.push(`Đặc tính (nguyên văn nguồn): ${src.features_en}`);
  if (src.applications_en) n.push(`Ứng dụng (nguyên văn nguồn): ${src.applications_en}`);
  if (src.color) n.push(`Màu: ${src.color}.`);
  if (src.is_series) n.push('Nguồn ghi đây là một DÒNG sản phẩm (series), chưa phải một cấu hình SKU hoàn chỉnh.');
  const pages = (src.source_pages_pdf || []);
  if (pages.length) n.push(`Trang tài liệu: PDF ${pages.join(', ')}` +
    (src.source_pages_printed ? ` (trang in ${src.source_pages_printed.join(', ')})` : '') + '.');
  const miss = (src.quality || {}).missing_fields || [];
  if (miss.length) n.push('Trường chưa có dữ liệu trong nguồn: ' + miss.join(', ') + '.');
  if (chem.column) n.push('Kháng hóa chất: ' + chem.note);
  return n;
}

module.exports = {
  DROP, TYPE_LABEL_VI, EXTRA_IMAGES, TAEHWA_CHEM_COLUMN, PROHIBITIONS, HAND_READ,
  buildLimits, buildProperties, buildDesignCriteria, buildVariants, buildDimensions, gradeVariants,
  taehwaChemicals, tomboChemicals, buildStandards, buildWarnings, buildNotes,
  srcLabel, conditionalEnvelope, r2, r3
};
