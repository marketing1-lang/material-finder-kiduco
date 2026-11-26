'use strict';
/*
 * Nhập 22 tấm nguyên liệu cắt gioăng của Frenzelit vào Material Finder.
 *
 * Chạy:  node tools/frenzelit-import.js
 *  - Hợp nhất vào app/materials-data.json
 *  - Gắn payload P–T gọn (1.196 môi chất, 125 đường cong) vào khóa frenzelit_pt
 *  - Nén ảnh sang WebP, copy sang assets/
 *  - Dựng lại 4 file .js, 2 bản 1 file và mọi số đếm qua tools/build-single-file.js
 *  - Ghi báo cáo frenzelit-import-report.json
 *
 * Khử trùng theo brand + model_key + variant_key; legacy_id dùng để đối chiếu ID cũ.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { convert, QUERY_STATUS_VI } = require('./frenzelit-map.js');
const { rebuild, MOD, ROOT } = require('./build-single-file.js');
const { SOURCE_PACKAGES, REPORT_FILES } = require('../lib/workspace-paths.js');

const PKG = SOURCE_PACKAGES.frenzelitGasketSheet;
const PYTHON = process.env.FRENZELIT_PYTHON || 'python';
const WEBP_CACHE = path.join(ROOT, 'tools', '.webp-cache-frenzelit');

const report = {
  generated_at: new Date().toISOString().slice(0, 10),
  source_package: 'FRENZELIT-Gasket-Sheet-Antigravity (snapshot nghiên cứu 15/10/2026)',
  added: [], updated: [], skipped_duplicate: [], legacy_id_matches: [],
  by_family: {}, by_product_type: {},
  images: { mapped: 0, unique_files: 0, missing: [], by_scope: {} },
  pt: {}, conflicts_retained: [], excluded_from_source: [], missing_data: [],
  files_written: []
};

/* -- 1. Chuyển đổi ----------------------------------------------------- */
const { cat, chem, products: fz, pt } = convert();

for (const p of fz) {
  report.by_family[p.family] = (report.by_family[p.family] || 0) + 1;
  report.by_product_type[p.product_type] = (report.by_product_type[p.product_type] || 0) + 1;
  if (p.image_meta) {
    report.images.mapped++;
    report.images.by_scope[p.image_meta.scope] = (report.images.by_scope[p.image_meta.scope] || 0) + 1;
  } else report.images.missing.push(p.style);
  for (const c of p.source_conflicts || []) report.conflicts_retained.push(`${p.style} · ${c.field}: ${c.summary}`);
  if (!p.properties.length) report.missing_data.push(p.style + ': chưa có bảng cơ tính chuẩn hóa');
  if (!p.pt_profile_ids.length) report.missing_data.push(p.style + ': chưa có đường cong p–T trong phạm vi gói');
  if (!p.certification_labels.length) report.missing_data.push(p.style + ': TDS không nêu nhãn chứng nhận');
}
report.excluded_from_source = (cat.excluded_records || []).map(x => `${x.model_code} — ${x.reason}`);
report.pt = {
  media: pt.media.length,
  media_with_saved_response: chem.counts.media_with_saved_response,
  pending_media: pt.pending_media_ids,
  profiles: pt.profiles.length,
  grade_medium_links: chem.counts.grade_medium_records,
  query_status: pt.media.reduce((a, m) => (a[m.status] = (a[m.status] || 0) + 1, a), {}),
  query_status_vi: QUERY_STATUS_VI,
  profiles_with_issues: pt.profiles.filter(x => (x.issues || []).length).map(x => x.id + ' (' + x.issues.join(', ') + ')'),
  payload_kb: +(JSON.stringify(pt).length / 1024).toFixed(1)
};

/* -- 2. Hợp nhất ------------------------------------------------------- */
const dataPath = path.join(MOD, 'materials-data.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const dedupKey = p => [
  String(p.brand || '').toLowerCase(),
  String(p.frenzelit_model_key || p.jeil_model_key || p.style || p.title || '').toLowerCase().replace(/\s+/g, ' ').trim(),
  String((p.variants || []).map(v => (v.key || v.variant_key || '') + '=' + (v.label != null ? v.label : v.value)).join('|')).toLowerCase()
].join('|');

const existing = new Map(data.products.map(p => [dedupKey(p), p]));
const byId = new Map(data.products.map(p => [p.id, p]));

for (const p of fz) {
  /* legacy_id: đối chiếu ID cũ để không tạo trùng do khác tiền tố. */
  if (p.legacy_id && byId.has(p.legacy_id)) report.legacy_id_matches.push({ style: p.style, legacy_id: p.legacy_id });
  const k = dedupKey(p);
  const prev = existing.get(k) || byId.get(p.id) || (p.legacy_id ? byId.get(p.legacy_id) : null);
  if (prev && prev.brand === 'FRENZELIT') {
    Object.assign(prev, p, { id: prev.id, local_assets: prev.local_assets });
    report.updated.push(p.style);
  } else if (prev) {
    report.skipped_duplicate.push({ style: p.style, clashes_with: prev.brand + ' ' + (prev.style || prev.title) });
  } else {
    data.products.push(p);
    existing.set(k, p);
    byId.set(p.id, p);
    report.added.push(p.style);
  }
}

/* -- 3. Payload P–T ---------------------------------------------------- */
data.frenzelit_pt = pt;

/* -- 4. Ảnh ------------------------------------------------------------ */
execFileSync(PYTHON, ['-I', path.join(ROOT, 'tools', 'to-webp.py'), path.join(PKG, 'assets', 'products'), WEBP_CACHE], { stdio: 'pipe' });
const used = new Set();
for (const p of data.products) {
  if (p.brand !== 'FRENZELIT' || !p.image_meta) continue;
  const base = path.basename(p.image_meta.local_file, path.extname(p.image_meta.local_file));
  const src = path.join(WEBP_CACHE, base + '.webp');
  if (!fs.existsSync(src)) { report.images.missing.push(p.style + ' (thiếu file ' + p.image_meta.local_file + ')'); continue; }
  const rel = 'assets/' + base + '.webp';
  if (!used.has(rel)) { fs.copyFileSync(src, path.join(MOD, rel)); used.add(rel); }
  p.local_assets = { product_image: rel, primary_thumbnail: '' };
}
report.images.unique_files = used.size;

/* -- 5. Metadata ------------------------------------------------------- */
data.total_supplementary_products = data.products.length;
data.frenzelit_imported_at = report.generated_at;
data.frenzelit_source_catalogue =
  `Frenzelit GmbH — ${cat.counts.product_record_count || cat.counts.product_records} tấm nguyên liệu cắt gioăng ` +
  `(${cat.counts.families} dòng), snapshot nghiên cứu ${cat.source_collection_date}, ` +
  `${cat.counts.source_pdfs} tài liệu PDF / ${cat.counts.source_pdf_pages} trang, ` +
  `${cat.counts.chemical_media} môi chất novaDISC và ${cat.counts.native_pt_profiles} đường cong p–T số. ` +
  `Chỉ dạng tấm (sheet_only); facing/filler, tape, băng REEL và gioăng thành phẩm không thuộc phạm vi.`;
data.frenzelit_data_policy = {
  automatic_acceptance_enabled: false,
  brand: 'FRENZELIT',
  manufacturer: 'Frenzelit GmbH',
  dedup_key: ['brand', 'model_key', 'variant_key_if_any'],
  native_groups_are_ABC_chemical_ratings: false,
  independent_maxima_are_joint_operating_envelope: false,
  source_current_status_verified: false,
  excluded_from_scope: report.excluded_from_source
};
for (const lim of [
  'Frenzelit: không có thang A/B/C — tra theo đường cong áp suất–nhiệt độ riêng của từng môi chất (novaDISC).',
  'Frenzelit: môi chất không có đường cong, nguồn no-data hoặc thiếu phản hồi là thiếu dữ liệu, không phải không tương thích.',
  'Frenzelit: snapshot 15/10/2026; chứng nhận là tuyên bố của hãng, chưa xác minh còn hiệu lực.',
  'Frenzelit: biểu đồ p–T trong brochure chưa số hóa và có điều kiện riêng khác số liệu selector.'
]) if (!data.limitations.includes(lim)) data.limitations.push(lim);

fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
report.files_written.push('app/materials-data.json');

/* -- 6. Dựng lại ------------------------------------------------------- */
const built = rebuild();
report.rebuild = built;
report.files_written.push(...built.files);

report.images.missing = [...new Set(report.images.missing)];
report.totals = {
  package_records: cat.counts.product_records,
  added: report.added.length,
  updated: report.updated.length,
  skipped_duplicate: report.skipped_duplicate.length,
  supplementary_products_after: data.products.length,
  catalogue_total_after: built.total,
  brands_after: built.counts
};
fs.writeFileSync(REPORT_FILES.frenzelitImport, JSON.stringify(report, null, 2));
report.files_written.push('database/reports/imports/frenzelit-import-report.json');

console.log(JSON.stringify({
  added: report.added.length,
  updated: report.updated.length,
  skipped: report.skipped_duplicate.length,
  legacy_id_matches: report.legacy_id_matches,
  by_family: report.by_family,
  by_product_type: report.by_product_type,
  images: { mapped: report.images.mapped, unique_files: report.images.unique_files, missing: report.images.missing, by_scope: report.images.by_scope },
  pt: { media: report.pt.media, profiles: report.pt.profiles, payload_kb: report.pt.payload_kb, query_status: report.pt.query_status, profiles_with_issues: report.pt.profiles_with_issues },
  conflicts_retained: report.conflicts_retained.length,
  excluded_from_source: report.excluded_from_source.length,
  totals: report.totals,
  files: report.files_written
}, null, 2));
