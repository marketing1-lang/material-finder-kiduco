'use strict';
/*
 * Chuyển gói bàn giao JEIL-Antigravity sang schema sản phẩm bổ sung của Material Finder.
 * Nguyên tắc bắt buộc (PROMPT_ANTIGRAVITY.md / DATA_DICTIONARY.md):
 *  - automatic_acceptance_enabled = false: không bao giờ tự kết luận "phù hợp".
 *  - peak khác continuous; Tmax và Pmax không ghép thành một điểm vận hành.
 *  - null = chưa nêu, không phải 0 / không giới hạn.
 *  - Không copy cột hóa chất giữa các mã; giữ ô trống.
 *  - Không biến family_pattern (mã có ký tự vuông) thành SKU.
 */
const fs = require('fs');
const path = require('path');
const { ROOT, SOURCE_PACKAGES } = require('../lib/workspace-paths.js');

const PKG = SOURCE_PACKAGES.jeil;

const read = f => JSON.parse(fs.readFileSync(path.join(PKG, f), 'utf8'));

/* -- Phân nhóm theo product_type -------------------------------------- */
const TYPE_FAMILY = {
  compressed_fiber_sheet:       'Gioăng tấm sợi nén không amiăng (CNAF)',
  graphite_sheet:               'Gioăng tấm graphite giãn nở',
  graphite_tape:                'Băng / dây graphite',
  ptfe_sheet:                   'Gioăng tấm PTFE',
  ptfe_envelope_gasket:         'Gioăng bọc PTFE (envelope)',
  ptfe_joint_sealant:           'Dây đệm PTFE tự dính (joint sealant)',
  mica_sheet:                   'Gioăng tấm mica',
  spiral_wound_gasket:          'Gioăng xoắn kim loại (spiral wound)',
  metal_jacketed_gasket:        'Gioăng bọc kim loại (metal jacketed)',
  kammprofile_gasket:           'Gioăng Kammprofile',
  ring_joint_gasket:            'Gioăng vòng RTJ (ring joint)',
  metal_gasket:                 'Gioăng kim loại đặc',
  metal_o_ring:                 'Metal O-ring',
  insulation_textile:           'Vật liệu dệt cách nhiệt',
  gland_packing:                'Dây chèn trục (gland packing)',
  hatch_cover_packing:          'Gioăng nắp hầm hàng (hatch cover)',
  rubber_sheet_gasket:          'Gioăng tấm cao su',
  ptfe_rubber_composite_gasket: 'Gioăng composite PTFE - cao su',
  flange_insulation_kit:        'Bộ cách điện mặt bích (insulation kit)',
  insulating_gasket:            'Gioăng cách điện'
};

const TYPE_LABEL_VI = {
  compressed_fiber_sheet:       'Gioăng tấm phẳng - sợi nén',
  graphite_sheet:               'Gioăng tấm phẳng - graphite',
  graphite_tape:                'Băng cuộn graphite (không phải gioăng tấm)',
  ptfe_sheet:                   'Gioăng tấm phẳng - PTFE',
  ptfe_envelope_gasket:         'Gioăng bọc PTFE - cụm nhiều lớp',
  ptfe_joint_sealant:           'Dây đệm tự dính - thi công tại hiện trường',
  mica_sheet:                   'Gioăng tấm phẳng - mica',
  spiral_wound_gasket:          'Gioăng xoắn kim loại - cụm có vỏ/vòng',
  metal_jacketed_gasket:        'Gioăng bọc kim loại - cụm vỏ + lõi',
  kammprofile_gasket:           'Gioăng Kammprofile - lõi răng + lớp phủ',
  ring_joint_gasket:            'Gioăng vòng RTJ - rãnh mặt bích',
  metal_gasket:                 'Gioăng kim loại đặc',
  metal_o_ring:                 'Metal O-ring - vòng kim loại rỗng',
  insulation_textile:           'Vật liệu dệt cách nhiệt (không phải gioăng)',
  gland_packing:                'Dây chèn trục van / bơm',
  hatch_cover_packing:          'Gioăng nắp hầm hàng tàu biển',
  rubber_sheet_gasket:          'Gioăng tấm phẳng - cao su',
  ptfe_rubber_composite_gasket: 'Gioăng composite PTFE - cao su',
  flange_insulation_kit:        'Bộ cách điện mặt bích (kit nhiều chi tiết)',
  insulating_gasket:            'Gioăng cách điện mặt bích'
};

/* Chỉ các loại được gói nguồn gắn import_scope=gasket_material mới đi qua
   bộ sàng gioăng tấm. 130 bản ghi còn lại là loại chưa có bộ đánh giá. */
const SHEET_SCOPE = 'gasket_material';

/* -- Tiện ích ---------------------------------------------------------- */
const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const round = (v, d = 3) => (v == null ? null : Math.round(v * 10 ** d) / 10 ** d);

function pageRef(r) {
  if (!r) return null;
  const printed = r.printed_page != null ? `trang in ${r.printed_page}` : 'chưa gán số in';
  return `PDF trang ${r.pdf_page} (${printed})`;
}

function conditionText(c) {
  if (!c || !Object.keys(c).length) return null;
  const map = {
    sample_thickness_mm: 'chiều dày mẫu (mm)',
    temperature_c_as_printed: 'nhiệt độ in trong nguồn (°C)',
    temperature_f_as_printed: 'nhiệt độ in trong nguồn (°F)',
    duration_min: 'thời gian (phút)',
    duration_h: 'thời gian (giờ)',
    fluid: 'môi chất thử',
    source_unit_pair_inconsistent: 'cặp đơn vị trong nguồn không khớp',
    F_as_printed: 'lực in trong nguồn'
  };
  return Object.entries(c)
    .map(([k, v]) => `${map[k] || k}: ${v === true ? 'có' : v === false ? 'không' : v}`)
    .join(', ');
}

const QUALIFIER_VI = {
  typical_value: 'Giá trị điển hình (typical) in trong catalogue, không phải cam kết tối thiểu.',
  as_printed: 'Giá trị in nguyên trong nguồn, chưa chuẩn hóa.',
  minimum: 'Giá trị tối thiểu in trong nguồn.',
  maximum: 'Giá trị tối đa in trong nguồn.'
};

const LIMIT_BASIS_VI = {
  continuous_temperature_separate_from_short_term_peaks:
    'Nhiệt độ liên tục được in riêng, tách khỏi ngưỡng đỉnh ngắn hạn.',
  service_temperature_and_nominal_class_separate:
    'Nhiệt độ làm việc và Class danh nghĩa in riêng; Class không phải áp suất.',
  maximum_service_as_printed:
    'Giới hạn làm việc tối đa in trong catalogue.',
  test_pressure_only:
    'Chỉ là áp suất thử, không phải định mức vận hành.',
  conditional_service_limit:
    'Giới hạn phụ thuộc môi trường / grade / cấu hình.'
};

/* -- Giới hạn ---------------------------------------------------------- */
function buildLimits(p, warn) {
  const L = p.limits || {};
  const peak = (L.peak_limits || [])[0] || null;
  const parts = [];

  if (L.basis && LIMIT_BASIS_VI[L.basis]) parts.push(LIMIT_BASIS_VI[L.basis]);

  if (num(L.temperature_continuous_c) != null)
    parts.push(`Nhiệt độ liên tục: ${L.temperature_continuous_c} °C.`);
  if (num(L.temperature_max_c) != null)
    parts.push(`Nhiệt độ tối đa in trong nguồn: ${L.temperature_max_c} °C.`);
  if (num(L.temperature_min_c) != null)
    parts.push(`Nhiệt độ tối thiểu: ${L.temperature_min_c} °C.`);

  if (L.pressure_as_printed)
    parts.push(`Áp suất in trong nguồn: ${L.pressure_as_printed}` +
      (num(L.pressure_max_bar) != null ? ` (tương đương khoảng ${round(L.pressure_max_bar, 2)} bar).` : '.'));
  else if (num(L.pressure_max_bar) != null)
    parts.push(`Áp suất tối đa: ${round(L.pressure_max_bar, 2)} bar.`);

  if (L.pressure_class_as_printed)
    parts.push(`Class danh nghĩa in trong nguồn: ${L.pressure_class_as_printed}. Class/lb không phải psi và không phải bar.`);

  if (peak) {
    const bits = [];
    if (num(peak.temperature_max_c) != null) bits.push(`${peak.temperature_max_c} °C`);
    if (peak.pressure_kgf_cm2 != null) bits.push(`${peak.pressure_kgf_cm2} kgf/cm2` +
      (num(peak.pressure_max_bar) != null ? ` (tương đương khoảng ${round(peak.pressure_max_bar, 2)} bar)` : ''));
    else if (num(peak.pressure_max_bar) != null) bits.push(`${round(peak.pressure_max_bar, 2)} bar`);
    if (bits.length) {
      parts.push(`Ngưỡng đỉnh ngắn hạn (short-term peak): ${bits.join(' / ')}. ` +
        'Giá trị đỉnh không bảo đảm chạy liên tục và không áp dụng đồng thời với nhau.');
      warn.push('Ngưỡng đỉnh ngắn hạn khác nhiệt độ/áp suất liên tục. Không trình bày giá trị đỉnh như định mức vận hành dài hạn.');
    }
  }

  for (const c of L.conditional_limits || []) {
    const bits = [];
    if (num(c.temperature_min_c) != null) bits.push(`từ ${c.temperature_min_c} °C`);
    if (num(c.temperature_max_c) != null) bits.push(`đến ${c.temperature_max_c} °C`);
    if (c.pressure_kgf_cm2 != null) bits.push(`${c.pressure_kgf_cm2} kgf/cm2`);
    const basis = c.basis === 'test_pressure_only' ? ' (áp suất thử, không phải định mức vận hành)' : '';
    parts.push(`Giới hạn theo điều kiện "${c.condition}": ${bits.join(' ') || 'chưa nêu số'}${basis}. ${pageRef(c.source_ref) || ''}`.trim());
    if (c.basis === 'test_pressure_only')
      warn.push(`"${c.condition}" là áp suất thử (test pressure), không phải áp suất làm việc.`);
  }

  for (const a of L.pressure_by_application || []) {
    parts.push(`Áp suất riêng theo ứng dụng ${a.application || a.service || 'chưa nêu'}: ` +
      (a.pressure_as_printed || (a.pressure_kgf_cm2 != null ? a.pressure_kgf_cm2 + ' kgf/cm2' : 'chưa nêu')) +
      '. Không gộp các ứng dụng thành một Pmax.');
  }

  parts.push('Không áp dụng đồng thời nhiệt độ tối đa và áp suất tối đa; chưa có đường bao p-T đã số hóa.');

  return {
    temperature_min_c: num(L.temperature_min_c),
    temperature_max_c: num(L.temperature_max_c),
    temperature_continuous_c: num(L.temperature_continuous_c),
    pressure_max_bar: num(L.pressure_max_bar) == null ? null : round(L.pressure_max_bar, 2),
    pressure_max_mpa: num(L.pressure_max_mpa) == null ? null : round(L.pressure_max_mpa, 4),
    pressure_as_printed: L.pressure_as_printed || null,
    pressure_class_as_printed: L.pressure_class_as_printed || null,
    peak_temperature_c: peak ? num(peak.temperature_max_c) : null,
    peak_pressure_bar: peak && num(peak.pressure_max_bar) != null ? round(peak.pressure_max_bar, 2) : null,
    peak_pressure_as_printed: peak && peak.pressure_kgf_cm2 != null ? `${peak.pressure_kgf_cm2} kgf/cm2` : null,
    basis: parts.join(' '),
    scope: `${TYPE_FAMILY[p.product_type] || p.product_type} - catalogue JEIL E&S (JES-SEAL). ` +
      `Nguồn: ${(p.source_pages_pdf || []).map(n => 'PDF ' + n).join(', ') || 'chưa gán trang'}.`,
    simultaneous_tp_verified: false,
    conditional_limits: L.conditional_limits || [],
    pressure_by_application: L.pressure_by_application || []
  };
}

/* -- Kích thước -------------------------------------------------------- */
function buildDimensions(p) {
  const opts = p.dimensions?.options || [];
  const th = new Set(), sizes = [], conds = [];
  for (const o of opts) {
    if (Array.isArray(o.thicknesses_mm)) o.thicknesses_mm.forEach(x => num(x) != null && th.add(x));
    if (num(o.nominal_gasket_thickness_mm) != null) th.add(o.nominal_gasket_thickness_mm);
    if (num(o.thickness_mm) != null) th.add(o.thickness_mm);
    if (o.thickness_mm_as_printed) conds.push(`Chiều dày in trong nguồn: ${o.thickness_mm_as_printed} (giữ nguyên, chưa chuẩn hóa).`);
    if (o.thickness_as_printed) conds.push(`Chiều dày in trong nguồn: ${o.thickness_as_printed} (giữ nguyên, chưa chuẩn hóa).`);
    if (o.thickness_mm_range) conds.push(`Dải chiều dày in trong nguồn: ${Array.isArray(o.thickness_mm_range) ? o.thickness_mm_range.join(' ~ ') : o.thickness_mm_range}.`);
    if (Array.isArray(o.sheet_sizes_mm)) for (const s of o.sheet_sizes_mm) if (Array.isArray(s)) sizes.push(s);
    if (Array.isArray(o.widths_mm)) conds.push(`Khổ rộng: ${o.widths_mm.join(' / ')} mm.`);
    if (num(o.width_mm) != null) conds.push(`Khổ rộng: ${o.width_mm} mm.`);
    if (num(o.length_m) != null) conds.push(`Chiều dài cuộn: ${o.length_m} m.`);
  }
  return {
    thicknesses_mm: [...th].sort((a, b) => a - b),
    thickness_range_mm: null,
    sheet_sizes_mm: sizes,
    conditions: [...new Set(conds)],
    source_url: null
  };
}

/* -- Cơ tính / phép thử ------------------------------------------------ */
function buildProperties(p) {
  return (p.properties || []).map(x => {
    const unit = x.unit ? ' ' + x.unit : '';
    const value = x.value == null
      ? (x.value_as_printed != null ? String(x.value_as_printed) + unit : 'Chưa có dữ liệu')
      : (Array.isArray(x.value) ? '[' + x.value.join(', ') + ']' + unit : String(x.value) + unit);
    const bits = [];
    if (QUALIFIER_VI[x.qualifier]) bits.push(QUALIFIER_VI[x.qualifier]);
    if (x.value == null && x.value_as_printed != null)
      bits.push('Giá trị số chưa chuẩn hóa được; giữ nguyên bản in.');
    const ref = pageRef(x.source_ref);
    if (ref) bits.push('Nguồn: ' + ref + '.');
    return {
      name: x.name,
      standard: x.test_method_as_printed || 'Chưa nêu phép thử',
      value,
      raw: `${x.name}: ${x.value_as_printed != null ? x.value_as_printed : x.value}${unit}`,
      condition: conditionText(x.conditions),
      basis: bits.join(' ')
    };
  });
}

/* -- Biến thể ---------------------------------------------------------- */
const VARIANT_FIELD_VI = {
  description: 'Mô tả',
  value: 'Giá trị',
  options_as_printed: 'Tùy chọn in trong nguồn',
  facing: 'Lớp phủ (facing)',
  temperature_min_c: 'Nhiệt độ tối thiểu (°C)',
  temperature_max_c: 'Nhiệt độ tối đa (°C)',
  minimum_applied_stress_mpa_at_room_temperature: 'Ứng suất ép tối thiểu ở nhiệt độ phòng (MPa)',
  maximum_applied_stress: 'Ứng suất ép tối đa',
  composition: 'Thành phần',
  code_pattern: 'Mẫu mã in trong nguồn',
  hardness_shore_a: 'Độ cứng (Shore A)',
  hardness_tolerance: 'Dung sai độ cứng (±)',
  tensile_strength_min_kgf_cm2: 'Độ bền kéo tối thiểu (kgf/cm2)',
  elongation_min_percent: 'Độ giãn dài tối thiểu (%)'
};

function buildVariants(p) {
  return (p.variants || []).map(v => {
    const label = v.description || v.composition || v.code_pattern ||
      (v.value != null ? String(v.value) : null) || v.facing || v.variant_key;
    const details = [];
    for (const [k, val] of Object.entries(v)) {
      if (k === 'variant_key' || k === 'source_ref' || k === 'is_complete_joint_operating_envelope') continue;
      if (val == null) continue;
      details.push([VARIANT_FIELD_VI[k] || k, Array.isArray(val) ? val.join(' / ') : String(val)]);
    }
    const notes = [];
    if (v.is_complete_joint_operating_envelope === false)
      notes.push('Các số của biến thể này không tạo thành một dải vận hành hoàn chỉnh; không ghép thành điểm vận hành.');
    if (v.temperature_max_c != null)
      notes.push('Nhiệt độ của biến thể chỉ áp dụng cho đúng biến thể này, không phải cho toàn bộ dòng.');
    return { key: v.variant_key, label, details, notes, source: pageRef(v.source_ref) };
  });
}

/* -- m / y ------------------------------------------------------------- */
function buildDesignCriteria(p) {
  return (p.design_criteria || []).map(d => ({
    thickness_mm: num(d.thickness_mm),
    gasket_factor_m: num(d.gasket_factor_m),
    seating_stress_y: d.minimum_seating_stress_y == null ? null : `${d.minimum_seating_stress_y} ${d.y_unit || ''}`.trim(),
    seating_stress_y_mpa: d.y_mpa == null ? null : round(d.y_mpa, 3),
    conditions: conditionText(d.conditions),
    is_fluid_pressure_rating: d.is_fluid_pressure_rating === true,
    source: pageRef(d.source_ref)
  }));
}

/* -- Ma trận hóa chất (chỉ 7 cột đúng mã) ------------------------------ */
const RATING_VI = {
  A: { status: 'recommended', text: 'A - Phù hợp theo bảng' },
  B: { status: 'conditional', text: 'B - Phụ thuộc điều kiện vận hành' },
  C: { status: 'not_recommended', text: 'C - Không phù hợp' }
};

function buildChemicals(p, chem) {
  const norm = s => String(s).replace(/\s+/g, '').toUpperCase();
  const col = chem.columns.find(c => norm(c) === norm(p.model_code));
  if (!col) return { chemicals: [], column: null };
  const rows = chem.rows.map(r => {
    const raw = r.ratings[col];
    const m = raw ? RATING_VI[raw] : null;
    return {
      title: r.medium_as_printed || r.medium_as_extracted,
      name: r.medium_as_printed || r.medium_as_extracted,
      formula: r.formula_text_extracted || null,
      rating: raw || null,
      status: m ? m.status : 'no_rating',
      rating_text: m ? m.text : 'Ô trống trong nguồn - chưa có mức đánh giá',
      concentration: r.concentration || null,
      temperature_c: r.temperature_c == null ? null : r.temperature_c,
      source: pageRef(r.source_ref)
    };
  });
  return { chemicals: rows, column: col };
}

/* -- Tiêu chuẩn -------------------------------------------------------- */
function buildStandards(p) {
  const seen = new Map();
  for (const s of p.standards_claims || []) {
    const k = s.standard_as_printed;
    if (!seen.has(k)) seen.set(k, { label: k, scope: s.scope || null, verified: false, source: pageRef(s.source_ref) });
  }
  return [...seen.values()];
}

/* -- Cảnh báo / ghi chú ------------------------------------------------ */
function buildWarnings(p, issues, extra) {
  const w = [...extra];
  w.push('Dữ liệu lấy từ catalogue JEIL E&S (JES-SEAL) do người dùng cung cấp. Chưa xác minh thông số và chứng chỉ còn hiệu lực ở thời điểm hiện tại.');
  w.push('Ứng dụng không tự kết luận vật liệu phù hợp (automatic_acceptance_enabled = false). Cần kỹ sư xác nhận thiết kế mặt bích, tải bu-lông và quy trình lắp.');
  if (p.record_kind === 'family_pattern')
    w.push('Đây là MẪU MÃ DÒNG còn ký tự chưa xác định alloy/cấu hình, không phải mã bán hàng hoàn chỉnh.');
  if (p.is_series)
    w.push('Mã dòng: còn phải chọn elastomer / alloy / cấu hình trước khi đặt hàng.');
  if (p.import_scope !== SHEET_SCOPE)
    w.push(`Loại "${TYPE_LABEL_VI[p.product_type] || p.product_type}" chưa có bộ quy tắc đánh giá trong ứng dụng. Hồ sơ chỉ dùng để tra cứu; không áp quy tắc gioăng tấm cho loại này.`);
  if (p.limits?.pressure_class_as_printed)
    w.push('Class/lb là cấp danh nghĩa mặt bích, không phải psi và không phải bar.');
  for (const i of p.known_issue_indices || []) {
    const it = issues[i];
    if (it) w.push('Bất nhất nguồn được giữ nguyên: ' + it.issue);
  }
  if (JSON.stringify(p).includes('family_reference_only_not_individually_qualified_model'))
    w.push('rating_scope = tham chiếu dòng: số liệu lấy từ mô tả dòng filler/facing, chưa được đánh giá riêng cho cấu trúc này. Không dùng để tự chấp nhận.');
  return [...new Set(w)];
}

function buildNotes(p) {
  const n = [];
  n.push(`Mã catalogue: ${p.model_code} (model_key ${p.model_key}).`);
  n.push('Nhà sản xuất: JEIL E&S (Hàn Quốc). JES-SEAL là tên tài liệu, không phải hãng thứ hai.');
  if (p.name_en) n.push('Tên tiếng Anh in trong nguồn: ' + p.name_en + '.');
  if (p.color) n.push('Màu: ' + p.color + '.');
  for (const x of p.notes || []) n.push(typeof x === 'string' ? x : (x.text || JSON.stringify(x)));
  for (const g of p.application_guidance || [])
    n.push(`Hướng dẫn ứng dụng (nguyên văn nguồn): ${g.text} ${pageRef(g.source_ref) || ''}`.trim());
  if (p.application_flags_as_printed) {
    const map = { valves: 'Van', centrifugal_pumps: 'Bơm ly tâm', pistons: 'Piston', chemicals: 'Hóa chất', reciprocating_pumps: 'Bơm pittông' };
    const flags = Object.entries(p.application_flags_as_printed)
      .map(([k, v]) => `${map[k] || k}: ${v || '(trống)'}`).join(' · ');
    n.push(`Bảng ứng dụng O/X in trong nguồn - ${flags}. Thang O/X này không đồng nhất với thang A/B/C của bảng hóa chất và có thể khác phần mô tả sản phẩm.`);
  }
  if (p.example_codes_as_printed?.length)
    n.push('Mã ví dụ in trong nguồn: ' + p.example_codes_as_printed.join(', ') + '. Đây là ví dụ đặt hàng, không phải danh sách SKU đầy đủ.');
  if (p.variants?.length)
    n.push('Biến thể in trong nguồn: ' + buildVariants(p).map(v => `${v.key} (${v.label})`).join('; ') +
      '. Biến thể là lựa chọn còn phải chốt, không phải sản phẩm riêng.');
  if (p.quality?.missing_fields?.length)
    n.push('Trường chưa có dữ liệu trong nguồn: ' + p.quality.missing_fields.join(', ') + '.');
  if (p.pt_envelope?.status === 'not_identified')
    n.push('Đồ thị p-T: chưa số hóa. Xem ảnh trang nguồn để đối chiếu đường bao.');
  if (p.description_excerpt_as_extracted)
    n.push('Trích nguyên văn (chưa biên tập, có thể lẫn số của bảng giới hạn - không đọc số trong đoạn này như thông số mới): ' +
      p.description_excerpt_as_extracted.replace(/\s+/g, ' ').trim());
  return n;
}

function buildApplications(p) {
  const a = [];
  if (p.applications_en) a.push(p.applications_en.replace(/\s+/g, ' ').trim());
  for (const g of p.application_guidance || []) a.push(g.text);
  if (!a.length) a.push('Catalogue chưa nêu danh mục ứng dụng riêng cho mã này. Chỉ dùng mô tả dòng sản phẩm để tra cứu.');
  return [...new Set(a)];
}

/* -- Ảnh --------------------------------------------------------------- */
const IMG_SCOPE_VI = {
  exact_product_or_named_group: 'Ảnh đúng sản phẩm hoặc nhóm được nêu tên',
  family_representation: 'Ảnh đại diện dòng sản phẩm - không phải ảnh riêng của mã này',
  generic_spiral_wound_representation: 'Ảnh minh họa gioăng xoắn nói chung',
  ring_configuration_only_filler_not_identified: 'Sơ đồ chỉ minh họa kiểu ring; chưa xác định filler',
  mixed_metal_gasket_group_not_individual_type: 'Ảnh nhóm gioăng kim loại - không phải từng kiểu riêng',
  rubber_gasket_family_representation: 'Ảnh đại diện nhóm gioăng cao su',
  insulation_kit_family_representation: 'Ảnh đại diện nhóm bộ cách điện',
  mixed_insulating_gasket_group_not_individual_model: 'Ảnh nhóm gioăng cách điện - không phải từng mã riêng'
};

function pickImage(p) {
  const imgs = p.product_images || [];
  if (!imgs.length) return null;
  const order = ['exact_product_or_named_group', 'family_representation'];
  return [...imgs].sort((a, b) => {
    const ia = order.indexOf(a.scope), ib = order.indexOf(b.scope);
    return (ia < 0 ? 9 : ia) - (ib < 0 ? 9 : ib);
  })[0];
}

/* -- Bản ghi sản phẩm -------------------------------------------------- */
function convert() {
  const cat = read('jeil-catalog.json');
  const chem = read('chemical-compatibility.json');
  const rubber = read('rubber-properties-compatibility.json');
  const issues = cat.known_issues || [];
  const pdfAbs = path.join(PKG, cat.source.file).replace(/\\/g, '/');

  const products = cat.products.map(p => {
    const warnExtra = [];
    const limits = buildLimits(p, warnExtra);
    const { chemicals, column } = buildChemicals(p, chem);
    const img = pickImage(p);
    const sheet = p.import_scope === SHEET_SCOPE;

    const chemScopeNote = column
      ? `Bảng kháng hóa chất của catalogue có cột riêng cho ${column}: ${chemicals.filter(c => c.rating).length}/${chemicals.length} môi chất có mức A/B/C, phần còn lại để trống đúng như nguồn.`
      : 'Catalogue không có cột kháng hóa chất riêng cho mã này. Không suy ra từ cột của mã khác.';

    return {
      id: p.id,
      brand: 'JEIL',
      manufacturer: 'JEIL E&S',
      title: p.title,
      style: p.model_code,
      family: TYPE_FAMILY[p.product_type] || p.product_type,
      product_type: p.product_type,
      product_type_label: TYPE_LABEL_VI[p.product_type] || p.product_type,
      jeil_model_key: p.model_key,
      record_kind: p.record_kind,
      is_series: !!p.is_series,
      identity_unverified: false,
      identity_status: 'verified',
      identity_basis: 'Mã được nêu trực tiếp trong catalogue JEIL E&S (JES-SEAL) do người dùng cung cấp.',
      aliases: [...new Set([...(p.aliases || []), ...(cat.brand_search_aliases || [])])],
      composition: p.composition || 'Chưa có dữ liệu',
      color: p.color || null,
      source_url: null,
      sources: [{
        title: `JEIL E&S - JES-SEAL catalogue (PDF người dùng cung cấp, ${cat.source.page_count} trang)`,
        url: pdfAbs
      }],
      tds_revision: 'Chưa xác định phiên bản catalogue (chỉ trang JIC 4201-HT in Revised Date 04/03/2014)',
      source_pages_pdf: p.source_pages_pdf || [],
      source_page_images: (p.source_page_images || []).map(f => 'database/sources/jeil/catalogue/' + f),

      limits,
      application_bounds: [],
      dimensions: buildDimensions(p),
      properties: buildProperties(p),
      raw_properties: [],
      design_criteria: buildDesignCriteria(p),
      variants: buildVariants(p),

      chemicals,
      chemical_column: column,
      chemical_scope_note: chemScopeNote,
      chemical_resistance: [],
      unsuitable_fluids_text: p.chemical_compatibility?.unsuitable_fluids_text || null,
      suitable_fluids_text: p.chemical_compatibility?.suitable_fluids_text || null,

      standards_claims: buildStandards(p),
      certification_labels: [],
      pt_envelope_status: 'Chưa số hóa',

      applications: buildApplications(p),
      warnings: buildWarnings(p, issues, warnExtra),
      notes: buildNotes(p),
      segment: [],

      /* Chế độ sàng lọc: chỉ loại gasket_material đi qua bộ sàng gioăng tấm. */
      screening_mode: sheet ? 'sheet_screen' : 'profile_only',
      lookup_only: !sheet,
      lookup_only_reason: sheet ? null
        : `Chưa có bộ quy tắc đánh giá cho loại ${TYPE_LABEL_VI[p.product_type] || p.product_type}.`,
      engineering_review_required: p.engineering_review_required !== false,

      local_assets: { product_image: '', primary_thumbnail: '' },
      image_meta: img ? {
        file: 'database/sources/jeil/catalogue/' + img.file,
        local_file: img.file,
        kind: img.kind,
        scope: img.scope,
        scope_label: IMG_SCOPE_VI[img.scope] || img.scope,
        source: pageRef(img.source_ref)
      } : null
    };
  });

  return { cat, chem, rubber, products };
}

module.exports = { convert, TYPE_FAMILY, TYPE_LABEL_VI, PKG, ROOT, pageRef };
