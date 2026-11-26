'use strict';
/*
 * Chuyển gói FRENZELIT-Gasket-Sheet-Antigravity sang schema sản phẩm bổ sung
 * của Material Finder, kèm payload P–T gọn.
 *
 * Nguyên tắc bắt buộc (PROMPT_ANTIGRAVITY.md / DATA_DICTIONARY.md):
 *  - Chỉ nhập 22 bản ghi trong products[]; không sinh thêm mã từ source/ hay excluded_records.
 *  - automatic_acceptance_enabled = false.
 *  - Không ghép Tmax/Pmax độc lập thành đường bao; đường cong P–T native là nguồn chính.
 *  - Nhóm môi chất novaDISC KHÔNG phải thang A/B/C.
 *  - no-data / thiếu phản hồi không tự thành "không tương thích".
 *  - Residual stress / áp lực ép thử không phải áp suất lưu chất.
 *  - null = chưa nêu / chưa chuẩn hóa, không phải 0 hay vô hạn.
 */
const fs = require('fs');
const path = require('path');
const { ROOT, SOURCE_PACKAGES } = require('../lib/workspace-paths.js');

const PKG = SOURCE_PACKAGES.frenzelitGasketSheet;
const read = f => JSON.parse(fs.readFileSync(path.join(PKG, f), 'utf8'));

/* -- Nhóm vật liệu (tiếng Việt, theo cách đặt của các hãng khác trong app) -- */
const FAMILY_VI = {
  'novapress': 'Gioăng tấm sợi nén không amiăng (CNAF)',
  'novaone': 'Gioăng tấm sợi tổng hợp liên kết EPDM',
  'novatec': 'Gioăng tấm sợi aramid & graphite nén',
  'novaphit': 'Gioăng tấm graphite giãn nở',
  'novaflon': 'Gioăng tấm PTFE & Filled PTFE',
  'novamica': 'Gioăng tấm khoáng mica chịu nhiệt độ cao',
  'novaform': 'Gioăng tấm khí xả có gia cường lưới thép'
};

const TYPE_LABEL_VI = {
  flat_gasket_sheet: 'Gioăng tấm phẳng - nguyên liệu cắt gioăng',
  oval_closure_gasket_sheet: 'Tấm nguyên liệu cho nắp đóng hình oval',
  exhaust_gasket_sheet: 'Tấm nguyên liệu gioăng khí xả'
};

const IMG_SCOPE_VI = {
  exact_named_product: 'Ảnh đúng mã sản phẩm',
  SSTC_family_representation_not_specific_grade: 'Ảnh đại diện nhóm SSTC - không phải ảnh riêng của grade này',
  novaphit_family_representation_not_exact_VS: 'Ảnh đại diện dòng novaphit - không phải ảnh riêng của VS',
  novamica_family_representation_not_exact_individual_sheet: 'Ảnh đại diện dòng novamica - không phải ảnh riêng của tấm này'
};

const QUERY_STATUS_VI = {
  profiles_returned: 'Nguồn trả về đường cong P–T cho môi chất này',
  source_no_data: 'Nguồn không trả dữ liệu cho môi chất này - không phải kết luận không tương thích',
  missing_response: 'Chưa thu thập được phản hồi cho môi chất này - giữ trạng thái chưa rõ',
  no_in_scope_sheet_profiles_returned: 'Không có đường cong của tấm trong phạm vi sau khi lọc'
};

const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

function revText(r) {
  if (!r) return null;
  if (typeof r === 'string') return r;
  const bits = [];
  if (r.number) bits.push('TDS số ' + r.number);
  if (r.version != null) bits.push('phiên bản ' + r.version);
  if (r.valid_from) bits.push('hiệu lực từ ' + r.valid_from);
  return bits.join(', ') || null;
}

function srcRefText(r) {
  if (!r) return null;
  const bits = [];
  if (r.source_id) bits.push(r.source_id);
  if (r.pdf_page != null) bits.push('trang ' + r.pdf_page);
  return bits.join(' · ') || null;
}

/* -- Giới hạn --------------------------------------------------------- */
function buildLimits(p) {
  const L = p.limits || {};
  const parts = [];
  parts.push('Giới hạn trong catalogue/TDS là giá trị tham chiếu, KHÔNG phải đường bao vận hành kết hợp. ' +
    'Đường cong áp suất–nhiệt độ theo từng môi chất của novaDISC mới là cơ sở tra cứu chính.');
  if (num(L.temperature_min_c) != null) parts.push(`Nhiệt độ tối thiểu: ${L.temperature_min_c} °C.`);
  if (num(L.temperature_max_c) != null) parts.push(`Nhiệt độ tối đa tham chiếu: ${L.temperature_max_c} °C.`);
  if (num(L.temperature_continuous_c) != null) parts.push(`Nhiệt độ liên tục: ${L.temperature_continuous_c} °C.`);
  if (num(L.temperature_steam_c) != null) parts.push(`Nhiệt độ với hơi nước: ${L.temperature_steam_c} °C.`);
  if (num(L.pressure_max_bar) != null) parts.push(`Áp suất tối đa tham chiếu: ${L.pressure_max_bar} bar.`);
  if (num(L.temperature_max_c) == null && num(L.pressure_max_bar) == null)
    parts.push('TDS không công bố một trần nhiệt độ/áp suất dùng chung cho mọi môi chất.');
  for (const c of L.conditional_limits || []) {
    parts.push(`Giới hạn theo điều kiện "${c.condition || c.scope || 'chưa nêu'}": ` +
      [num(c.temperature_min_c) != null ? `từ ${c.temperature_min_c} °C` : '',
       num(c.temperature_max_c) != null ? `đến ${c.temperature_max_c} °C` : '',
       num(c.pressure_max_bar) != null ? `${c.pressure_max_bar} bar` : ''].filter(Boolean).join(' ') + '.');
  }
  if (p.product_type === 'exhaust_gasket_sheet')
    parts.push('600 °C của novaform là giới hạn cho ứng dụng khí xả, không phải cho mọi mối ghép mặt bích.');
  if (/novamica/.test(p.family || ''))
    parts.push('1000 °C của mica không bảo đảm cả mối ghép ở mọi áp suất và mọi môi chất.');
  parts.push('Ứng suất dư, ứng suất ép và áp lực ép trong phép thử nhiệt KHÔNG phải áp suất lưu chất.');

  return {
    temperature_min_c: num(L.temperature_min_c),
    temperature_max_c: num(L.temperature_max_c),
    temperature_continuous_c: num(L.temperature_continuous_c),
    temperature_steam_c: num(L.temperature_steam_c),
    pressure_max_bar: num(L.pressure_max_bar),
    pressure_max_mpa: num(L.pressure_max_mpa),
    basis: parts.join(' '),
    scope: `${FAMILY_VI[p.family] || p.family} - tấm nguyên liệu cắt gioăng của Frenzelit GmbH. ` +
      `Nguồn: ${revText(p.tds_revision) || 'TDS chưa nêu phiên bản'}.`,
    simultaneous_tp_verified: false,
    conditional_limits: L.conditional_limits || []
  };
}

/* -- Cơ tính ---------------------------------------------------------- */
function buildProperties(p) {
  return (p.properties || []).map(x => {
    const unit = x.unit ? ' ' + x.unit : '';
    const value = x.value == null
      ? (x.value_as_printed != null ? String(x.value_as_printed) + unit : 'Chưa có dữ liệu')
      : (Array.isArray(x.value) ? '[' + x.value.join(', ') + ']' + unit : String(x.value) + unit);
    const cond = [];
    const c = x.conditions || {};
    if (c.sample_thickness_mm != null) cond.push(`chiều dày mẫu ${c.sample_thickness_mm} mm`);
    for (const [k, v] of Object.entries(c)) {
      if (k === 'sample_thickness_mm' || v == null) continue;
      cond.push(`${k}: ${v}`);
    }
    const bits = [];
    if (x.qualifier === 'typical_value') bits.push('Giá trị điển hình (typical/modal) của mẫu thử, không phải giá trị tối thiểu bảo đảm.');
    else if (x.qualifier) bits.push('Qualifier nguồn: ' + x.qualifier + '.');
    if (x.value == null && x.value_as_printed != null) bits.push('Giá trị số chưa chuẩn hóa được; giữ nguyên bản in.');
    if (x.column_mapping_status && x.column_mapping_status !== 'matched_to_thickness_header')
      bits.push('Chưa gán chắc chắn vào cột chiều dày (' + x.column_mapping_status + ').');
    const ref = srcRefText(x.source_ref);
    if (ref) bits.push('Nguồn: ' + ref + '.');
    return {
      name: x.label_as_extracted ? x.label_as_extracted.trim() : x.name,
      standard: x.test_method_as_printed || 'Chưa nêu phép thử',
      value,
      raw: `${x.name}: ${x.value_as_printed != null ? x.value_as_printed : x.value}${unit}`,
      condition: cond.join(', ') || null,
      basis: bits.join(' ')
    };
  });
}

/* -- Ghi chú / cảnh báo ------------------------------------------------ */
function buildWarnings(p, cat) {
  const w = [];
  w.push('Dữ liệu thu thập 15/10/2026 từ tài liệu Frenzelit; chưa phải lần xác minh hiện hành mới. ' +
    'Ngày đóng gói không phải ngày hãng phát hành.');
  w.push('Ứng dụng không tự kết luận vật liệu phù hợp (automatic_acceptance_enabled = false). ' +
    'Gói dữ liệu là tra cứu, chưa phải bộ đánh giá đầy đủ mối ghép mặt bích.');
  w.push('Tấm nguyên liệu để cắt gioăng. Không phải gioăng xoắn, Kammprofile, bọc kim loại hay RTJ thành phẩm; ' +
    'tấm có lá/lưới/lõi kim loại gia cường vẫn là nguyên liệu cắt được.');
  w.push('Nhóm môi chất của novaDISC là nhóm ứng dụng gốc, KHÔNG phải thang A/B/C. ' +
    'Môi chất không có đường cong sau khi lọc không đồng nghĩa không tương thích.');
  w.push('Biểu đồ P–T trong brochure chưa số hóa và có điều kiện riêng; các điểm số đến trực tiếp từ selector novaDISC.');
  if ((p.certification_labels || []).length)
    w.push('Chứng nhận chỉ là tuyên bố/liên kết trong TDS và trang hãng, chưa xác minh còn hiệu lực. ' +
      '"Planned"/"coming soon" không phải đã đạt.');
  for (const c of p.source_conflicts || [])
    w.push(`Xung đột nguồn được giữ nguyên (${c.field}): ${c.summary}`);
  for (const k of cat.known_issues || []) {
    if (k.product_id && k.product_id !== p.id) continue;
    if (k.product_id) continue; /* đã nằm trong source_conflicts */
    w.push('Hạn chế của gói dữ liệu: ' + k.issue);
  }
  return [...new Set(w)];
}

function buildNotes(p) {
  const n = [];
  n.push(`Mã: ${p.model_code || p.model_key}. Nhà sản xuất: Frenzelit GmbH.`);
  if (p.color_as_printed) n.push('Màu in trong TDS: ' + p.color_as_printed + '.');
  if (p.composition_source_text) n.push('Thành phần (nguyên văn nguồn): ' + String(p.composition_source_text).replace(/\s+/g, ' ').trim());
  for (const x of p.notes || []) n.push(typeof x === 'string' ? x : (x.text || JSON.stringify(x)));
  if ((p.tds_sample_thicknesses_mm || []).length)
    n.push('Chiều dày mẫu thử trong TDS: ' + p.tds_sample_thicknesses_mm.join(' / ') + ' mm. ' +
      'Chiều dày thử không áp chung cho mọi chiều dày cung cấp.');
  if ((p.native_grade_aliases || []).length)
    n.push('Tên grade trong novaDISC: ' + p.native_grade_aliases.join(', ') + '.');
  if (p.legacy_id) n.push('ID cũ trong ứng dụng: ' + p.legacy_id + '.');
  for (const v of p.variants || [])
    n.push('Biến thể: ' + (typeof v === 'string' ? v : JSON.stringify(v)) + '.');
  for (const b of p.application_bounds || [])
    n.push('Phạm vi ứng dụng (nguồn): ' + (typeof b === 'string' ? b : (b.media || b.text || JSON.stringify(b))));
  if (p.quality?.missing_fields?.length)
    n.push('Trường chưa có dữ liệu: ' + p.quality.missing_fields.join(', ') + '.');
  return n;
}

function buildApplications(p) {
  const a = [];
  for (const b of p.application_bounds || []) {
    const t = typeof b === 'string' ? b : (b.text || b.media);
    if (t) a.push((b.status === 'prohibited' ? 'Không khuyến nghị: ' : '') + t);
  }
  if (p.product_type === 'exhaust_gasket_sheet') a.push('Ứng dụng khí xả (exhaust) theo mô tả của hãng.');
  if (p.product_type === 'oval_closure_gasket_sheet') a.push('Tấm nguyên liệu cho nắp đóng hình oval (oval closure).');
  if (!a.length) a.push('TDS không nêu danh mục ứng dụng riêng; tra cứu theo môi chất bằng đường cong P–T của novaDISC.');
  return [...new Set(a)];
}

/* -- Payload P–T gọn --------------------------------------------------- */
function buildPtPayload(cat, chem, curves, products) {
  const profileIds = Object.keys(curves.profiles);
  const pIdx = new Map(profileIds.map((id, i) => [id, i]));
  const issuesById = new Map((curves.known_profile_issues || []).map(x => [x.profile_id, x.issues]));

  const profiles = profileIds.map(id => {
    const pr = curves.profiles[id];
    const pts = pr.points_without_native_zero_padding || pr.points || [];
    return {
      id,
      grade: pr.grade_id,
      grade_name: pr.native_grade_name || null,
      group: pr.effective_group ?? null,
      tmin: num(pr.min_temperature_c),
      tmax: num(pr.max_temperature_c),
      pmax_meta: num(pr.source_pmax_metadata_bar),
      peak: num(pr.curve_peak_pressure_bar),
      pts: pts.map(q => [q.x, q.y]),
      issues: issuesById.get(id) || []
    };
  });

  const media = chem.media.map(m => ({
    name: m.name,
    key: norm(m.name),
    formula: m.formula || null,
    group: m.source_group ?? null,
    notes: m.notes || [],
    status: m.query_status
  }));

  /* links[productId][mediaIndex] = chỉ số profile, -1 nếu không có. */
  const links = {};
  for (const p of products) links[p.id] = new Array(media.length).fill(-1);
  chem.media.forEach((m, i) => {
    const dp = m.documented_product_profiles || {};
    for (const [pid, prof] of Object.entries(dp)) {
      if (!links[pid]) continue;
      const idx = pIdx.get(prof);
      if (idx != null) links[pid][i] = idx;
    }
  });

  return {
    rating_system: 'novaDISC_medium_specific_pt_profiles',
    not_abc_scale: true,
    collected_at: chem.source_collected_at,
    database_version: chem.database_version,
    program_version: chem.program_version,
    scope: chem.scope,
    counts: chem.counts,
    pending_media_ids: chem.pending_media_ids || [],
    notes: [...(chem.notes || []), ...(curves.usage_notes || [])],
    profiles,
    media,
    links
  };
}

/* -- Chuyển đổi -------------------------------------------------------- */
function convert() {
  const cat = read('frenzelit-catalog.json');
  const chem = read('chemical-compatibility.json');
  const curves = read('pt-curves.json');

  const imgByProduct = new Map();
  for (const img of read('image-index.json').product_images || [])
    for (const pid of img.product_ids || []) if (!imgByProduct.has(pid)) imgByProduct.set(pid, img);

  const products = cat.products.map(p => {
    const img = imgByProduct.get(p.id) || (p.product_images || [])[0] || null;
    const profileIds = (p.pt_envelope?.profile_ids) || [];

    /* Dải nhiệt độ/áp suất xuất hiện TRONG các đường cong của chính mã này.
       Chỉ để hiển thị phạm vi tra cứu — không phải điểm vận hành, không thay đường cong. */
    const own = profileIds.map(id => curves.profiles[id]).filter(Boolean);
    const tAll = own.flatMap(x => (x.points_without_native_zero_padding || []).map(q => q.x));
    const pAll = own.flatMap(x => (x.points_without_native_zero_padding || []).map(q => q.y));
    const ptSummary = own.length ? {
      profiles: own.length,
      curve_t_min_c: Math.min(...tAll),
      curve_t_max_c: Math.max(...tAll),
      curve_p_peak_bar: Math.max(...pAll),
      note: 'Dải này là biên của các đường cong P–T theo môi chất, không phải điểm vận hành và không thay thế việc tra đúng môi chất.'
    } : null;
    return {
      id: p.id,
      brand: 'FRENZELIT',
      manufacturer: 'Frenzelit GmbH',
      title: 'Frenzelit ' + (p.model_code || p.model_key),
      style: p.model_code || p.model_key,
      family: FAMILY_VI[p.family] || p.family,
      product_line: p.family,
      product_type: p.product_type,
      product_type_label: TYPE_LABEL_VI[p.product_type] || p.product_type,
      frenzelit_model_key: p.model_key,
      legacy_id: p.legacy_id || null,
      identity_unverified: false,
      identity_status: 'verified',
      identity_basis: 'TDS riêng của Frenzelit trong gói nghiên cứu đã lưu (snapshot 15/10/2026).',
      aliases: [...new Set([...(p.aliases || []), ...(p.native_grade_aliases || []), p.legacy_id, p.model_key, 'Frenzelit'].filter(Boolean))],
      composition: p.composition || 'Chưa có dữ liệu',
      color: p.color_as_printed || null,
      source_url: p.source_url || null,
      sources: (p.sources || []).map(s => ({
        title: s.title || 'Tài liệu nguồn',
        url: s.url || null,
        pdf_page: s.pdf_page ?? null,
        revision: revText(s.revision)
      })),
      documents: (p.documents || []).map(d => ({
        title: d.title,
        url: d.url,
        verified: d.certificate_validity_verified === true,
        in_package: d.downloaded_in_package === true
      })),
      tds_revision: revText(p.tds_revision) || 'TDS chưa nêu phiên bản',

      limits: buildLimits(p),
      application_bounds: p.application_bounds || [],
      dimensions: {
        thicknesses_mm: p.dimensions?.thicknesses_mm || [],
        thickness_range_mm: p.dimensions?.thickness_range_mm ?? null,
        sheet_sizes_mm: p.dimensions?.sheet_sizes_mm || [],
        conditions: [
          ...(p.dimensions?.conditions || []),
          p.dimensions?.raw ? 'Nguyên văn TDS: ' + String(p.dimensions.raw).replace(/\s+/g, ' ').trim() : null,
          'Chỉ nhập dạng tấm (sheet_only); roll/REEL và gioăng thành phẩm không thuộc phạm vi.'
        ].filter(Boolean),
        source_url: p.source_url || null
      },
      properties: buildProperties(p),
      raw_properties: [],
      tds_sample_thicknesses_mm: p.tds_sample_thicknesses_mm || [],

      /* Hóa chất: không có thang A/B/C — tra theo đường cong P–T của từng môi chất. */
      chemicals: [],
      chemical_scope_note: 'Frenzelit không dùng thang A/B/C. Tra cứu theo đường cong áp suất–nhiệt độ ' +
        'riêng cho từng môi chất từ selector novaDISC (snapshot 15/10/2026).',
      chemical_resistance: [],
      frenzelit_grade_id: p.novadisc_grade_id ?? null,
      pt_profile_ids: profileIds,
      pt_summary: ptSummary,
      pt_envelope_status: profileIds.length
        ? `${profileIds.length} đường cong P–T số theo môi chất (novaDISC)`
        : 'Chưa có đường cong P–T trong phạm vi gói',
      pt_charts: (p.pt_charts || []).map(ch => ({
        url: ch.source_url, pdf_page: ch.pdf_page ?? null,
        digitized: ch.digitized === true, conditions: ch.conditions || null
      })),

      certification_labels: (p.certification_labels || []).map(c => ({
        label: c.label,
        status: c.status || null,
        scope: c.scope || null,
        verified: c.verified_certificate === true,
        url: c.source?.url || null
      })),
      standards_claims: (p.standards_claims || []).map(s => ({
        label: s.label, scope: s.scope || null,
        verified: s.current_validity_verified === true,
        source: srcRefText(s.source_ref)
      })),

      applications: buildApplications(p),
      warnings: buildWarnings(p, cat),
      notes: buildNotes(p),
      source_conflicts: p.source_conflicts || [],
      segment: [],

      screening_mode: 'sheet_screen',
      lookup_only: false,
      engineering_review_required: p.engineering_review_required !== false,

      local_assets: { product_image: '', primary_thumbnail: '' },
      image_meta: img ? {
        local_file: img.file,
        kind: img.kind,
        scope: img.scope,
        scope_label: IMG_SCOPE_VI[img.scope] || img.scope,
        source: srcRefText(img.source_ref)
      } : null
    };
  });

  return { cat, chem, curves, products, pt: buildPtPayload(cat, chem, curves, products), QUERY_STATUS_VI };
}

module.exports = { convert, FAMILY_VI, TYPE_LABEL_VI, QUERY_STATUS_VI, PKG, ROOT, norm };
