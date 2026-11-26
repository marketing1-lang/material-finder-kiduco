'use strict';
/*
 * Nhập lại TOMBO / VALQUA / TAEHWA từ ba gói catalogue gốc.
 *
 * Lần nhập trước giữ đúng tên tiếng Việt và phân khúc, nhưng:
 *   - đặt thêm Tmin/Tmax/nhiệt độ liên tục và phân nhóm áp suất nước/dầu/khí
 *     KHÔNG có trong gói (đọc từ nhãn trục đồ thị — điều cả ba gói đều cấm);
 *   - sao cột kháng hóa chất của mã khác (TH3600W → TH3600; TH4027 → TH4026/28/29);
 *   - bỏ trống toàn bộ ảnh sản phẩm, m/y, điều kiện cấm, biến thể, tiêu chuẩn.
 *
 * Tool này giữ lại phần trình bày tiếng Việt đã có (title, family, segment,
 * applications) và dựng lại toàn bộ phần có bằng chứng từ gói.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const M = require('./jp-kr-map');
const { rebuild } = require('./build-single-file');
const { ROOT, APP: MOD, SOURCE_PACKAGES, REPORT_FILES } = require('../lib/workspace-paths.js');

const DATA = path.join(MOD, 'materials-data.json');
const ASSETS = path.join(MOD, 'assets');

const BRANDS = [
  {
    key: 'TOMBO', brand: 'TOMBO', dir: SOURCE_PACKAGES.tombo, catalog: 'tombo-catalog.json',
    manufacturer: 'NICHIAS Corporation',
    catalogue_label: 'catalogue TOMBO (NICHIAS)',
    vendor_label: 'NICHIAS Corporation',
    tds_revision: 'NICHIAS Gaskets English Catalogue, 121 trang',
    source_title: 'NICHIAS Gaskets English Catalogue',
    source_pdf: 'source/TOMBO-Gaskets-English.pdf',
    source_url: 'https://www.nichias.co.jp/products/gasket/',
    prefix: 'tb', asset_prefix: 'tombo',
    gaps: [
      'Đồ thị miền sử dụng (service range) in trong catalogue CHƯA số hóa; nhãn trục không phải điểm đường cong.',
      'Ngày phát hành catalogue chưa được xác nhận; ngày tạo file PDF không phải năm catalogue.',
      'Trang in 66 không có trong file được cung cấp.'
    ]
  },
  {
    key: 'Valqua', brand: 'Valqua', dir: SOURCE_PACKAGES.valqua, catalog: 'valqua-catalog.json',
    manufacturer: 'NIPPON VALQUA INDUSTRIES, LTD.',
    catalogue_label: 'catalogue VALQUA ZY03 (2016.1)',
    vendor_label: 'NIPPON VALQUA',
    tds_revision: 'Catalogue VALQUA ZY03, phiên bản 2016.1',
    source_title: 'VALQUA Gasket Catalogue ZY03 (2016.1)',
    source_pdf: 'source/Valwa.pdf',
    source_url: 'https://www.valqua.com/product/',
    prefix: 'vq', asset_prefix: 'valqua',
    gaps: [
      'Đồ thị p–T trong catalogue CHƯA số hóa; các điểm rỗng không được điền bằng số trên trục.',
      'Catalogue 2016.1 là bản cũ; chưa xác nhận còn bán hoặc chứng chỉ còn hiệu lực.',
      'Trường certifications để trống nghĩa là CHƯA xác minh, không phải khẳng định không có chứng chỉ.'
    ]
  },
  {
    key: 'TAEHWA', brand: 'TAEHWA', dir: SOURCE_PACKAGES.taehwa, catalog: 'taehwa-catalog.json',
    manufacturer: 'TaeHwa Kalpa Seal Co., Ltd. (Busan, Hàn Quốc)',
    catalogue_label: 'catalogue TaeHwa Kalpa Seal (Rev.201805)',
    vendor_label: 'TaeHwa Kalpa Seal',
    tds_revision: 'TaeHwa Kalpa Seal Catalogue Rev.201805 (tháng 05/2018)',
    source_title: 'TaeHwa Kalpa Seal Gasket Catalogue Rev.201805',
    source_pdf: 'source/TAEHWA-Catalogue-Rev201805.pdf',
    source_url: 'http://www.taehwaseal.com/',
    prefix: 'th', asset_prefix: 'taehwa',
    chem_matrix: 'chemical-compatibility.json',
    gaps: [
      'Miền Normal / Maximum trên đồ thị p–T CHƯA số hóa; nhãn trục không phải đường cong.',
      'Rev.201805 là catalogue tháng 05/2018, không phải phiên bản hiện hành. Ngày capture PDF 2026 không phải ngày phát hành.',
      'Certificate công ty (trang 54–55) và ảnh API607 chỉ là bằng chứng lịch sử trong nguồn, không phải chứng chỉ hiện hành cho mọi mã.',
      'Nhiều ký tự Hàn và một số tiêu đề tiếng Anh thiếu ánh xạ Unicode, giữ nguyên dạng (cid:…), chưa OCR.'
    ]
  }
];

const norm = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const sourceRelative = cfg => path.relative(ROOT, cfg.dir).replace(/\\/g, '/');
const report = {
  generated_at: new Date().toISOString().slice(0, 10),
  brands: {}, dropped: [], images: { converted: [], reused: [], missing: [] },
  limits_corrected: [], chemical_columns_corrected: [], conflicts: [], gaps: []
};

/* ── 1. Ảnh: gom file cần dùng, chuyển WebP một lần cho mỗi file nguồn ────── */
function collectImages(cfg, src) {
  const extra = M.EXTRA_IMAGES[cfg.brand] || {};
  const own = (src.product_images || []).map(im => ({
    rel: im.file || im.path,
    scope: im.scope || 'identified_model',
    note: im.caption || im.caption_context || null
  })).filter(x => x.rel);
  if (own.length) return own;
  const e = extra[src.model_code];
  return e ? [{ rel: e[0], scope: e[1], note: e[2] }] : [];
}

function webpName(cfg, rel) {
  return `${cfg.asset_prefix}-${path.basename(rel).replace(/\.[^.]+$/, '')}.webp`;
}

function convert(cfg, rel) {
  const absSrc = path.join(cfg.dir, rel);
  const out = webpName(cfg, rel);
  const absOut = path.join(ASSETS, out);
  if (!fs.existsSync(absSrc)) { report.images.missing.push(sourceRelative(cfg) + '/' + rel); return null; }
  if (fs.existsSync(absOut)) { report.images.reused.push('assets/' + out); return 'assets/' + out; }
  const py = `import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert('RGB')\nim.save(sys.argv[2],'WEBP',quality=82,method=6)\n`;
  const tmp = path.join(require('os').tmpdir(), 'jpkr-webp.py');
  fs.writeFileSync(tmp, py);
  execFileSync('python', ['-I', tmp, absSrc, absOut], { stdio: 'pipe' });
  report.images.converted.push({
    file: 'assets/' + out,
    from: sourceRelative(cfg) + '/' + rel,
    kb: Math.round(fs.statSync(absOut).size / 1024)
  });
  return 'assets/' + out;
}

/* ── 2. Dựng một bản ghi ──────────────────────────────────────────────────── */
function buildRecord(cfg, src, old, matrix, grades) {
  const typeLabel = M.TYPE_LABEL_VI[src.product_type] || 'Gioăng tấm phẳng (Flat gasket sheet)';
  const prohibitions = ((M.PROHIBITIONS[cfg.brand] || {})[src.model_code] || []);
  const limits = M.buildLimits(src, cfg, typeLabel);
  const chem = cfg.key === 'TAEHWA' ? M.taehwaChemicals(src, matrix)
    : cfg.key === 'TOMBO' ? M.tomboChemicals(src)
    : { chemicals: [], column: null, note: null };

  const imgs = collectImages(cfg, src);
  const assets = imgs.map(i => ({ i, web: convert(cfg, i.rel) })).filter(x => x.web);
  const cc = src.chemical_compatibility || {};

  const sources = [{ title: cfg.source_title, url: `${cfg.dir.replace(/\\/g, '/')}/${cfg.source_pdf}` }];
  for (const r of (src.source_refs || []).slice(0, 8)) {
    const t = `${cfg.source_title} — ${M.srcLabel(r)}`;
    if (!sources.some(s => s.title === t)) sources.push({
      title: t,
      url: `${cfg.dir.replace(/\\/g, '/')}/${cfg.source_pdf}`,
      pdf_page: r.pdf_page, printed_page: r.printed_page != null ? r.printed_page : null
    });
  }

  return Object.assign({}, old, {
    id: old.id,
    brand: cfg.brand,
    manufacturer: cfg.manufacturer,
    catalogue_label: cfg.catalogue_label,
    vendor_label: cfg.vendor_label,
    title: old.title,
    style: old.style,
    family: old.family,
    product_type: 'flat_gasket_sheet',
    product_type_label: typeLabel,
    identity_unverified: false,
    identity_status: 'verified',
    identity_basis: src.identity_basis || 'catalogue_index',
    aliases: src.aliases || [],
    is_series: !!src.is_series,
    composition: src.composition || old.composition || 'Chưa có dữ liệu',
    color: src.color || null,
    source_url: cfg.source_url,
    sources,
    tds_revision: cfg.tds_revision,
    source_pages_pdf: src.source_pages_pdf || [],
    source_page_images: (src.source_page_images || []).map(p => `${sourceRelative(cfg)}/${p}`),
    limits,
    prohibitions,
    application_bounds: [],
    dimensions: M.buildDimensions(src, cfg),
    properties: M.buildProperties(src, cfg),
    raw_properties: [],
    design_criteria: M.buildDesignCriteria(src, cfg),
    variants: M.buildVariants(src).concat(grades ? M.gradeVariants(src, grades) : []),
    chemicals: chem.chemicals,
    chemical_column: chem.column,
    chemical_scope_note: chem.note,
    chemical_resistance: [],
    unsuitable_fluids_text: cc.unsuitable_fluids_text || null,
    suitable_fluids_text: cc.suitable_fluids_text || null,
    standards_claims: M.buildStandards(src),
    certification_labels: [],
    pt_envelope_status: (src.pt_envelope || {}).status === 'chart_present_not_digitized'
      ? 'Có đồ thị trong catalogue nhưng CHƯA số hóa'
      : (src.pt_envelope || {}).status === 'not_identified'
      ? 'Chưa chỉ định được đồ thị riêng cho đúng mã/biến thể'
      : 'Chưa số hóa',
    applications: old.applications || [],
    warnings: M.buildWarnings(src, cfg, limits, prohibitions),
    notes: M.buildNotes(src, cfg, chem),
    segment: old.segment || [],
    screening_mode: 'catalogue_independent_limits',
    engineering_review_required: true,
    local_assets: {
      product_image: assets.length ? assets[0].web : '',
      primary_thumbnail: ''
    },
    image_meta: assets.map(a => ({ file: a.web, scope: a.i.scope, note: a.i.note }))
  });
}

/* ── 3. Chạy ──────────────────────────────────────────────────────────────── */
function run() {
  const app = JSON.parse(fs.readFileSync(DATA, 'utf8'));
  const keep = [];
  const byBrand = {};
  for (const p of app.products) (byBrand[p.brand] = byBrand[p.brand] || []).push(p);

  for (const cfg of BRANDS) {
    const src = JSON.parse(fs.readFileSync(path.join(cfg.dir, cfg.catalog), 'utf8'));
    const matrix = cfg.chem_matrix
      ? JSON.parse(fs.readFileSync(path.join(cfg.dir, cfg.chem_matrix), 'utf8')) : null;
    const gradesPath = path.join(cfg.dir, 'material-grades.json');
    const grades = fs.existsSync(gradesPath) ? JSON.parse(fs.readFileSync(gradesPath, 'utf8')) : null;
    const sheets = src.products.filter(p => p.import_scope === 'gasket_material');
    const drops = M.DROP[cfg.brand] || {};
    const stat = { source_gasket_material: sheets.length, dropped: 0, rebuilt: 0, not_matched: [], with_image: 0 };

    for (const old of (byBrand[cfg.brand] || [])) {
      const s = sheets.find(x => norm(x.model_code + (x.variant_key || '')) === norm(old.style));
      if (!s) { stat.not_matched.push(old.style); keep.push(old); continue; }
      if (drops[s.model_code]) {
        stat.dropped++;
        report.dropped.push({ brand: cfg.brand, style: old.style, title: old.title, reason: drops[s.model_code] });
        continue;
      }
      /* Ghi nhận những gì được sửa so với bản cũ. */
      const ol = old.limits || {};
      const rec = buildRecord(cfg, s, old, matrix, grades);
      const nl = rec.limits;
      const fixes = [];
      for (const [k, label] of [['temperature_min_c', 'Tmin'], ['temperature_max_c', 'Tmax'],
        ['temperature_continuous_c', 'T liên tục'], ['pressure_max_bar', 'Pmax (bar)']]) {
        const o = ol[k] == null ? null : ol[k], n = nl[k] == null ? null : nl[k];
        if (o === n) continue;
        /* Giá trị cũ có thể vẫn còn trong nguồn nhưng thuộc một trường KHÁC
           (ngưỡng đỉnh ngắn hạn, trần kèm điều kiện, trần theo nhóm môi chất). */
        let became = null;
        if (n == null) {
          const env = nl.conditional_envelope;
          if (k === 'temperature_max_c' && nl.peak_temperature_c === o) became = `giữ lại ở trường "ngưỡng đỉnh ngắn hạn" ${o} °C (không còn là trần vận hành liên tục)`;
          else if (k === 'pressure_max_bar' && nl.peak_pressure_bar != null) became = `nguồn chỉ có áp suất đỉnh ngắn hạn ${nl.peak_pressure_as_printed || nl.peak_pressure_bar + ' bar'}`;
          else if (k === 'pressure_max_bar' && (nl.pressure_by_fluid || []).length) became = `nguồn phân trần theo nhóm môi chất (${nl.pressure_by_fluid.map(f => f.fluid_group + ' ' + f.maximum_bar + ' bar').join('; ')}), không có một Pmax chung`;
          else if (env && k === 'temperature_max_c' && env.temperature_max_c === o) became = `chỉ đúng theo điều kiện "${env.condition}" (${o} °C)`;
          else if (env && k === 'temperature_min_c' && env.temperature_min_c === o) became = `chỉ đúng theo điều kiện "${env.condition}" (${o} °C)`;
          else if (env && k === 'pressure_max_bar' && env.pressure_max_bar === o) became = `chỉ đúng theo điều kiện "${env.condition}" (${o} bar)`;
        }
        fixes.push(`${label}: ${o == null ? '—' : o} → ${n != null ? n : became || 'KHÔNG có trong nguồn'}`);
      }
      const of_ = (ol.pressure_by_fluid || []).length, nf = (nl.pressure_by_fluid || []).length;
      if (of_ !== nf)
        fixes.push(nf ? `phân nhóm áp suất theo môi chất: giữ đúng ${nf} nhóm của nguồn thay cho 1 trần gộp`
          : `bỏ ${of_} nhóm áp suất theo môi chất vì nguồn không phân nhóm cho mã này`);
      if (fixes.length) report.limits_corrected.push({ brand: cfg.brand, style: old.style, fixes });

      const oldChem = (old.chemicals || []).length;
      if (oldChem !== rec.chemicals.length)
        report.chemical_columns_corrected.push({
          brand: cfg.brand, style: old.style,
          before: `${oldChem} dòng`,
          after: rec.chemical_column ? `${rec.chemicals.length} dòng — cột "${rec.chemical_column}"` : 'không có cột riêng trong nguồn'
        });

      if (rec.local_assets.product_image) stat.with_image++;
      stat.rebuilt++;
      keep.push(rec);
    }
    report.brands[cfg.brand] = stat;
    report.gaps.push({ brand: cfg.brand, items: cfg.gaps });
  }

  /* Giữ nguyên mọi hãng khác. */
  const touched = new Set(BRANDS.map(b => b.brand));
  const out = app.products.filter(p => !touched.has(p.brand)).concat(keep.filter(p => touched.has(p.brand)));
  /* Giữ đúng thứ tự cũ của danh sách. */
  const order = new Map(app.products.map((p, i) => [p.id, i]));
  out.sort((a, b) => (order.has(a.id) ? order.get(a.id) : 1e9) - (order.has(b.id) ? order.get(b.id) : 1e9));

  app.products = out;
  app.total_supplementary_products = out.length;
  const today = new Date().toISOString().slice(0, 10);
  for (const cfg of BRANDS) {
    app[cfg.key.toLowerCase() + '_reimported_at'] = today;
    app[cfg.key.toLowerCase() + '_data_policy'] = {
      automatic_acceptance_enabled: false,
      simultaneous_tp_verified: false,
      pt_envelope_digitized: false,
      source: cfg.tds_revision,
      limitations: cfg.gaps
    };
  }
  fs.writeFileSync(DATA, JSON.stringify(app, null, 2));

  report.total_products = out.length;
  const counts = {};
  for (const p of out) counts[p.brand] = (counts[p.brand] || 0) + 1;
  report.by_brand = counts;
  report.build = rebuild();
  fs.writeFileSync(REPORT_FILES.jpKrReimport, JSON.stringify(report, null, 2));
  return report;
}

if (require.main === module) {
  const r = run();
  console.log(JSON.stringify({
    by_brand: r.by_brand, total: r.total_products,
    dropped: r.dropped.map(d => d.brand + ' ' + d.style),
    limits_corrected: r.limits_corrected.length,
    chem_corrected: r.chemical_columns_corrected.length,
    images: { converted: r.images.converted.length, reused: r.images.reused.length, missing: r.images.missing },
    brands: r.brands, build_counts: r.build.counts, build_total: r.build.total
  }, null, 2));
}
module.exports = { run };
