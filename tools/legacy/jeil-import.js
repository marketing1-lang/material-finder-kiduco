'use strict';
/*
 * Nhập danh mục JEIL vào Material Finder.
 *  - Hợp nhất vào app/materials-data.json (+ .js)
 *  - Copy ảnh sản phẩm sang app/assets/
 *  - Cập nhật khối window.ADDITIONAL_MATERIALS trong 2 bản 1 file (ảnh nhúng base64)
 *  - Đồng bộ các file JS đã sửa vào các khối <script> inline của 2 bản 1 file
 *  - Cập nhật dropdown hãng và các số đếm trong cả 3 file HTML
 *  - Ghi báo cáo jeil-import-report.json
 *
 * Đối chiếu trùng theo brand + model_key (+ variant_key nếu có) đúng dedup_key của gói nguồn.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { convert } = require('./jeil-map.js');
const { ROOT, APP: MOD, SINGLE_HTML, SOURCE_PACKAGES, REPORT_FILES } = require('../lib/workspace-paths.js');

const PYTHON = process.env.JEIL_PYTHON || 'python';

const PKG = SOURCE_PACKAGES.jeil;
const SINGLE_FILES = [SINGLE_HTML];

/* Khối <script> inline (1-based) -> file nguồn trong bản modular. */
const INLINE_SCRIPTS = {
  2: 'rules.js',
  3: 'stamp.js',
  7: 'additional-rules.js',
  8: 'profile-engine.js',
  9: 'catalog.js',
  10: 'app.js'
};

const report = {
  generated_at: new Date().toISOString().slice(0, 10),
  source_package: 'JEIL-Antigravity (JES-SEAL PDF do người dùng cung cấp)',
  added: [], updated: [], skipped_duplicate: [],
  by_product_type: {}, by_record_kind: {}, screening: {},
  images: { mapped: 0, missing: [], by_scope: {} },
  chemical_columns: {}, conflicts_retained: [], lookup_only_types: [],
  files_written: []
};

function scriptBlocks(html) {
  const out = [];
  const re = /<script\b[^>]*>/g;
  let m;
  while ((m = re.exec(html))) {
    const bodyStart = m.index + m[0].length;
    const bodyEnd = html.indexOf('</script>', bodyStart);
    out.push({ bodyStart, bodyEnd });
  }
  return out;
}

/* -- 1. Chuyển đổi ------------------------------------------------------ */
const { cat, products: jeil } = convert();

for (const p of jeil) {
  report.by_product_type[p.product_type] = (report.by_product_type[p.product_type] || 0) + 1;
  report.by_record_kind[p.record_kind] = (report.by_record_kind[p.record_kind] || 0) + 1;
  report.screening[p.screening_mode] = (report.screening[p.screening_mode] || 0) + 1;
  if (p.chemical_column) report.chemical_columns[p.chemical_column] =
    p.chemicals.filter(c => c.rating).length + '/' + p.chemicals.length + ' ô có mức A/B/C';
  if (p.image_meta) {
    report.images.mapped++;
    report.images.by_scope[p.image_meta.scope] = (report.images.by_scope[p.image_meta.scope] || 0) + 1;
  } else {
    report.images.missing.push(p.style);
  }
  for (const w of p.warnings) if (/Bất nhất nguồn được giữ nguyên/.test(w)) report.conflicts_retained.push(p.style + ' — ' + w);
  if (p.lookup_only && !report.lookup_only_types.includes(p.product_type_label))
    report.lookup_only_types.push(p.product_type_label);
}
report.conflicts_retained = [...new Set(report.conflicts_retained)];

/* -- 2. Hợp nhất vào bộ dữ liệu bổ sung -------------------------------- */
const dataPath = path.join(MOD, 'materials-data.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const dedupKey = p => [
  String(p.brand || '').toLowerCase(),
  String(p.jeil_model_key || p.style || p.title || '').toLowerCase().replace(/\s+/g, ''),
  String((p.variants || []).map(v => (v.key || v.variant_key || '') + '=' + (v.label != null ? v.label : v.value)).join('|')).toLowerCase()
].join('|');

const existing = new Map(data.products.map(p => [dedupKey(p), p]));

for (const p of jeil) {
  const k = dedupKey(p);
  const prev = existing.get(k);
  if (prev && prev.brand === 'JEIL') {
    /* Giữ nguyên dữ liệu đang có; chỉ ghi lại bản ghi JEIL do chính bước nhập này tạo. */
    Object.assign(prev, p, { local_assets: prev.local_assets });
    report.updated.push(p.style);
  } else if (prev) {
    report.skipped_duplicate.push({ style: p.style, clashes_with: prev.brand + ' ' + (prev.style || prev.title) });
  } else {
    data.products.push(p);
    existing.set(k, p);
    report.added.push(p.style);
  }
}

/* -- 3. Ảnh -------------------------------------------------------------
 * 55 ảnh nguồn được 136 bản ghi dùng chung. Mỗi ảnh chỉ tạo MỘT file WebP và
 * MỘT chuỗi base64; các mã dùng chung ảnh chỉ trỏ tới cùng một khóa. */
const assetsDir = path.join(MOD, 'assets');
const WEBP_CACHE = path.join(ROOT, 'tools', '.webp-cache');
execFileSync(PYTHON, ['-I', path.join(ROOT, 'tools', 'to-webp.py'), path.join(PKG, 'assets', 'products'), WEBP_CACHE], { stdio: 'pipe' });

const assetData = {};           // khóa ảnh -> data URI (dùng cho bản 1 file)
for (const p of data.products) {
  if (p.brand !== 'JEIL' || !p.image_meta) continue;
  const key = path.basename(p.image_meta.local_file, path.extname(p.image_meta.local_file));
  const webp = path.join(WEBP_CACHE, key + '.webp');
  if (!fs.existsSync(webp)) { report.images.missing.push(p.style + ' (thiếu file ' + p.image_meta.local_file + ')'); continue; }
  if (!assetData[key]) {
    fs.copyFileSync(webp, path.join(assetsDir, key + '.webp'));
    assetData[key] = 'data:image/webp;base64,' + fs.readFileSync(webp).toString('base64');
  }
  p.local_assets = { product_image: 'assets/' + key + '.webp', primary_thumbnail: '' };
  p.embedded_asset_key = key;
}
report.images.unique_files = Object.keys(assetData).length;

/* -- 4. Metadata ------------------------------------------------------- */
data.total_supplementary_products = data.products.length;
data.jeil_imported_at = report.generated_at;
data.jeil_source_catalogue = `JEIL E&S / JES-SEAL catalogue (PDF ${cat.source.page_count} trang, sha256 ${cat.source.sha256.slice(0, 16)}…), ` +
  `${cat.counts.catalogue_records} bản ghi (${cat.counts.model_records} mã + ${cat.counts.family_patterns} mẫu mã dòng), ` +
  `${cat.counts.chemical_media_rows} môi chất / ${cat.counts.chemical_nonblank_ratings} ô A/B/C, ${cat.counts.mapped_product_images} ảnh.`;
data.jeil_data_policy = {
  automatic_acceptance_enabled: false,
  brand: 'JEIL',
  manufacturer: 'JEIL E&S',
  document_name_not_a_brand: 'JES-SEAL',
  dedup_key: ['brand', 'model_key', 'variant_key_if_any'],
  family_patterns_are_saleable_skus: false,
  edition_date_established: false
};
for (const lim of [
  'Danh mục JEIL: nhiệt độ/áp suất đỉnh ngắn hạn khác giới hạn liên tục; không ghép Tmax với Pmax thành điểm vận hành.',
  'Danh mục JEIL: Class/lb là cấp danh nghĩa, không phải psi và không phải bar; kgf/cm2 không phải bar.',
  'Danh mục JEIL: 130/152 bản ghi thuộc loại chưa có bộ quy tắc đánh giá — chỉ tra cứu hồ sơ.',
  'Danh mục JEIL: đường bao p–T chưa số hóa; chứng chỉ trong catalogue chưa xác minh còn hiệu lực.'
]) if (!data.limitations.includes(lim)) data.limitations.push(lim);

/* -- 5. Ghi bản modular ------------------------------------------------ */
const jsonText = JSON.stringify(data, null, 2);
fs.writeFileSync(dataPath, jsonText);
fs.writeFileSync(path.join(MOD, 'materials-data.js'), 'window.ADDITIONAL_MATERIALS = ' + jsonText + ';\n');
report.files_written.push('app/materials-data.json', 'app/materials-data.js');

/* -- 6. Bản 1 file: dữ liệu với ảnh nhúng + đồng bộ script -------------
 * Mọi ảnh của bộ dữ liệu bổ sung (không chỉ JEIL) được nhúng MỘT lần vào
 * window.EMBEDDED_ASSETS theo đúng đường dẫn trong bản modular, nên bản 1 file
 * luôn dựng lại được từ thư mục app/. */
const MIME = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
const inlineData = JSON.parse(jsonText);
const embedded = {};
let embedMissing = 0;
for (const p of inlineData.products) {
  if (!p.local_assets) continue;
  for (const k of Object.keys(p.local_assets)) {
    const v = p.local_assets[k];
    if (!v || v.startsWith('data:') || v.startsWith('asset:')) continue;
    const abs = path.join(MOD, v);
    if (!fs.existsSync(abs)) { embedMissing++; continue; }
    if (!embedded[v]) embedded[v] = `data:${MIME[path.extname(v).toLowerCase()] || 'application/octet-stream'};base64,` + fs.readFileSync(abs).toString('base64');
    p.local_assets[k] = 'asset:' + v;
  }
}
report.images.embedded_unique = Object.keys(embedded).length;
report.images.embed_missing = embedMissing;
const inlineDataLine = 'window.EMBEDDED_ASSETS=Object.assign(window.EMBEDDED_ASSETS||{},' + JSON.stringify(embedded) + ');' +
  'window.ADDITIONAL_MATERIALS=' + JSON.stringify(inlineData) + ';';

for (const file of SINGLE_FILES) {
  let html = fs.readFileSync(file, 'utf8');

  /* 6a. Khối dữ liệu bổ sung (một dòng duy nhất). */
  const marker = 'window.ADDITIONAL_MATERIALS=';
  const at = html.indexOf(marker);
  if (at < 0) throw new Error('Không tìm thấy window.ADDITIONAL_MATERIALS trong ' + file);
  /* Thay cả dòng để lần chạy lại không để lại khối EMBEDDED_ASSETS cũ ở đầu dòng. */
  const lineStart = html.lastIndexOf('\n', at) + 1;
  const lineEnd = html.indexOf('\n', at);
  html = html.slice(0, lineStart) + inlineDataLine + html.slice(lineEnd);

  /* 6b. Đồng bộ các script inline từ bản modular (xử lý từ cuối lên để offset không lệch). */
  const blocks = scriptBlocks(html);
  for (const idx of Object.keys(INLINE_SCRIPTS).map(Number).sort((a, b) => b - a)) {
    const b = blocks[idx - 1];
    const body = fs.readFileSync(path.join(MOD, INLINE_SCRIPTS[idx]), 'utf8').replace(/\s+$/, '');
    if (!b) throw new Error('Thiếu khối script ' + idx + ' trong ' + file);
    html = html.slice(0, b.bodyStart) + '\n' + body + '\n  ' + html.slice(b.bodyEnd);
  }

  fs.writeFileSync(file, html);
  report.files_written.push(path.basename(file));
}

/* -- 7. Dropdown hãng + số đếm -----------------------------------------
 * Đếm lại từ đúng 4 bộ dữ liệu mà catalog.js nạp, thay vì cộng dồn số cũ
 * trong markup (số cũ đang lệch: Champion ghi 9 trong khi dữ liệu có 8). */
const counts = {};
for (const [file, key] of [['klinger-data.json', 'KLINGER'], ['garlock-data.json', 'Garlock'], ['chesterton-data.json', 'Chesterton']]) {
  const src = JSON.parse(fs.readFileSync(path.join(MOD, file), 'utf8'));
  counts[key] = src.products.length;
}
for (const p of data.products) counts[p.brand] = (counts[p.brand] || 0) + 1;

const SEG_OF = {
  KLINGER: 'eu_g7_high', Garlock: 'eu_g7_high', Chesterton: 'eu_g7_high', Flexitallic: 'eu_g7_high',
  TEADIT: 'eu_mid', 'DONIT TESNIT': 'eu_mid',
  Champion: 'asian', Valqua: 'asian', TOMBO: 'asian', TAEHWA: 'asian', JEIL: 'asian'
};
const SEG_LABEL = { eu_g7_high: 'Nhóm xuất xứ EU/G7 cao', eu_mid: 'Xuất xứ EU trung bình', asian: 'Xuất xứ Asian' };
const segCounts = {};
for (const [b, n] of Object.entries(counts)) {
  const s = SEG_OF[b] || 'other';
  segCounts[s] = (segCounts[s] || 0) + n;
}
const grandTotal = Object.values(counts).reduce((a, b) => a + b, 0);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function updateBrandMarkup(html) {
  /* Thêm JEIL vào optgroup Asian nếu chưa có. */
  if (!/value="JEIL"/.test(html)) {
    html = html.replace(/(<option value="TAEHWA">[^<]*<\/option>)/,
      `$1\n              <option value="JEIL">JEIL (${counts.JEIL} vật liệu)</option>`);
  }
  /* Đếm lại từng hãng theo dữ liệu thực. */
  for (const [brand, n] of Object.entries(counts)) {
    html = html.replace(new RegExp(`(<option value="${esc(brand)}">${esc(brand)} \\()\\d+( vật liệu\\)</option>)`),
      `$1${n}$2`);
  }
  /* Nhóm xuất xứ: cả option của segmentSelect và label của optgroup. */
  for (const [seg, n] of Object.entries(segCounts)) {
    const label = SEG_LABEL[seg];
    if (!label) continue;
    html = html.replace(new RegExp(`(<option value="${esc(seg)}">${esc(label)} \\()\\d+( vật liệu\\)</option>)`), `$1${n}$2`);
    html = html.replace(new RegExp(`(<optgroup label="${esc(label)} \\()\\d+( vật liệu\\)">)`), `$1${n}$2`);
  }
  html = html.replace(/(<option value="all">Tất cả hãng \()\d+( vật liệu\)<\/option>)/, `$1${grandTotal}$2`);
  html = html.replace(/(<option value="all">Tất cả phân khúc \()\d+( vật liệu\)<\/option>)/, `$1${grandTotal}$2`);
  return html;
}

for (const file of SINGLE_FILES) {
  fs.writeFileSync(file, updateBrandMarkup(fs.readFileSync(file, 'utf8')));
  if (!report.files_written.includes(path.basename(file))) report.files_written.push(path.basename(file));
}
report.brand_dropdown = { total: grandTotal, by_brand: counts, by_segment: segCounts };

/* -- 8. Báo cáo -------------------------------------------------------- */
report.totals = {
  jeil_records_in_package: cat.counts.catalogue_records,
  added: report.added.length,
  updated: report.updated.length,
  skipped_duplicate: report.skipped_duplicate.length,
  supplementary_products_after: data.products.length,
  brands_after: counts
};
report.images.missing = [...new Set(report.images.missing)];
fs.writeFileSync(REPORT_FILES.jeilImport, JSON.stringify(report, null, 2));
report.files_written.push('database/reports/imports/jeil-import-report.json');

console.log(JSON.stringify({
  added: report.added.length,
  updated: report.updated.length,
  skipped: report.skipped_duplicate.length,
  total_supplementary: data.products.length,
  images_mapped: report.images.mapped,
  images_missing: report.images.missing.length,
  screening: report.screening,
  brand_dropdown: report.brand_dropdown,
  files: report.files_written
}, null, 2));
