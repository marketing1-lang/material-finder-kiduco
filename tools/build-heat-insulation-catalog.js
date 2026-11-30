'use strict';

/*
 * Đưa vật liệu chịu nhiệt KIDUCO (database/_incoming/heat-insulation/) vào 6 danh mục cách nhiệt — chạy khi nhập / nhập lại:
 *   node tools/build-heat-insulation-catalog.js [--check]
 * Vào: kiduco-pages.json (tools/import-kiduco-heat-insulation.py) + curation.json (phân loại, mức nhiệt kèm câu trích, rà tay).
 * Ra: database/catalogs/insulation/<danh mục>/products.json.
 * Mọi mức nhiệt độ phải có câu trích (quote) xuất hiện nguyên văn trên trang; thiếu là dừng. Nguồn: trang KIDUCO (nhãn riêng Kiduco) —
 * thông số cần hãng xác nhận (docs/coordination/HUONG-DAN-NGHIEN-CUU-DU-LIEU.md, mục 2.4).
 * Thiết kế: docs/superpowers/specs/2026-11-26-heat-insulation-app-design.md.
 */
const fs = require('node:fs');
const path = require('node:path');
const { applyInBuilder } = require('./lib/corrections.js'); // sổ sửa tay: áp lại trước khi ghi products.json

const ROOT = path.resolve(__dirname, '..');
const INCOMING = path.join(ROOT, 'database', '_incoming', 'heat-insulation');
const CATALOGS = path.join(ROOT, 'database', 'catalogs', 'insulation');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const CATEGORIES = ['heat-resistant-fabric', 'fiber-tape', 'insulation-rope', 'insulation-sleeve', 'sight-glass', 'insulation-jacket'];
// Mục quảng cáo / liên hệ trên trang bán hàng — không phải thông tin kỹ thuật
const SKIP_SECTION = /quý khách|địa chỉ|đại lý|vì sao|liên hệ|báo giá|nhà cung cấp|cung cấp .* phù hợp|hình ảnh th/i;
const FEATURE_SECTION = /tính năng|đặc tính|đặc điểm|ưu|lợi ích|tính chất|cấu tạo|tìm hiểu|mô tả/i;
const APPLICATION_SECTION = /ứng dụng/i;
const SKIP_LINE = /kiên dũng|kiduco\)? chuyên|liên hệ|zalo|hotline|báo giá|>>|có thể bạn cần|sản phẩm liên quan/i;

function pageText(p) {
  const cells = p.tables.flatMap((t) => t.flatMap((r) => r.map((c) => (typeof c === 'object' ? c.text : c))));
  return [...p.blocks.map((b) => b.text || ''), ...cells].join('\n');
}

function sections(p) {
  const out = { description: [], features: [], applications: [] };
  let current = 'description';
  for (const b of p.blocks) {
    if (b.type === 'heading') {
      current = SKIP_SECTION.test(b.text) ? 'skip' : APPLICATION_SECTION.test(b.text) ? 'applications' : FEATURE_SECTION.test(b.text) ? 'features' : /thông số|quy cách|bảng|kích thước|thành phần/i.test(b.text) ? 'skip' : 'features';
      continue;
    }
    if (current === 'skip' || !b.text || /^MÔ TẢ SẢN PHẨM$/i.test(b.text) || SKIP_LINE.test(b.text)) continue;
    const text = clean(b.text).replace(/^[·•\-–]\s*/, '');
    if (!text || /:$/.test(text) || /^dưới đây/i.test(text)) continue; // câu dẫn ("Về ưu điểm, …:")
    if (current === 'description' && b.type === 'item') out.features.push(text);
    else out[current].push(text);
  }
  out.description = out.description.slice(0, 2);
  return out;
}

const cellText = (c) => (typeof c === 'object' && c ? c.text : String(c ?? ''));
function tables(p) {
  return p.tables.map((t, i) => ({
    id: `${p.slug}-t${i + 1}`,
    rows: t.map((r) => r.map((c) => (typeof c === 'object' && c && c.colspan > 1 ? { text: cellText(c), colspan: c.colspan } : cellText(c))))
  }));
}

function build() {
  const pages = new Map(read(path.join(INCOMING, 'kiduco-pages.json')).pages.map((p) => [p.slug, p]));
  const curation = read(path.join(INCOMING, 'curation.json'));
  const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c, []]));
  const errors = [];
  for (const [slug, c] of Object.entries(curation.products)) {
    const p = pages.get(slug);
    if (!p) { errors.push(`${slug}: không có trong kiduco-pages.json`); continue; }
    if (!CATEGORIES.includes(c.category)) { errors.push(`${slug}: danh mục ${c.category} không hợp lệ`); continue; }
    const text = pageText(p);
    const check = (q, label) => { if (q && !text.includes(q.quote)) errors.push(`${slug} ${label}: câu trích không có trên trang — "${q.quote}"`); };
    const variants = (c.variants || []).map((v) => {
      for (const k of ['continuous', 'peak', 'rating']) check(v[k], `${v.label}.${k}`);
      const t = (k) => (v[k] ? { value: v[k].c, unit: '°C', literal: v[k].quote } : null);
      return { label: v.label, continuous: t('continuous'), peak: t('peak'), rating: t('rating') };
    });
    if (c.specs) for (const [k, v] of Object.entries(c.specs)) check(v, `specs.${k}`);
    const cont = variants.map((v) => v.continuous && v.continuous.value).filter(Number.isFinite);
    const sec = sections(p);
    const record = {
      schemaVersion: 1,
      id: slug,
      categoryId: c.category,
      brandId: 'kiduco',
      name: c.name,
      model: clean(p.title),
      description: sec.description.join(' '),
      status: 'needs-review',
      specifications: {
        product_level: 'product',
        data_authority: 'kiduco',
        data_authority_note: 'Thông số lấy từ trang sản phẩm KIDUCO (hàng nhãn riêng Kiduco, không ghi nhà sản xuất gốc); cần nhà cung cấp xác nhận trước khi cam kết với khách.',
        material: c.material,
        coating: c.coating,
        ...(c.form ? { form: c.form } : {}),
        temperature_limits: variants,
        temp_continuous_max_c: cont.length ? Math.max(...cont) : null,
        ...(c.specs ? { published: Object.fromEntries(Object.entries(c.specs).map(([k, v]) => [k, { ...(v.min !== undefined ? { min: v.min, max: v.max } : {}), literal: v.quote }])) } : {}),
        features: sec.features,
        catalogue_tables: tables(p),
        omissions: [
          ...(!cont.length ? ['Trang không ghi rõ nhiệt độ làm việc liên tục; mức nhiệt hiển thị là mức "chịu được lên đến" / nhiệt độ phân loại.'] : []),
          ...(!variants.length ? ['Trang không ghi giới hạn nhiệt độ.'] : [])
        ]
      },
      applications: sec.applications,
      sources: [{
        title: `${clean(p.title)} — KIDUCO`,
        url: p.url,
        document: p.archive,
        page: null,
        accessedAt: p.retrievedAt,
        notes: 'Trang sản phẩm KIDUCO; thông số cần nhà cung cấp xác nhận'
      }],
      notes: c.notes || [],
      updatedAt: '2026-11-26',
      images: p.images.slice(0, 2).map((url) => ({ url, pageUrl: p.url, title: clean(p.title), retrievedAt: p.retrievedAt }))
    };
    byCategory[c.category].push(record);
  }
  for (const slug of pages.keys()) if (!curation.products[slug]) errors.push(`${slug}: trang chưa được phân loại trong curation.json`);
  return { byCategory, errors, conflicts: curation.conflicts || [] };
}

if (require.main === module) {
  const { byCategory, errors } = build();
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  for (const [cat, list] of Object.entries(byCategory)) console.log(`${cat}: ${list.length}`);
  if (!process.argv.includes('--check')) {
    for (const [cat, list] of Object.entries(byCategory)) {
      fs.writeFileSync(path.join(CATALOGS, cat, 'products.json'), `${JSON.stringify(applyInBuilder(cat, list), null, 2)}\n`);
      const cf = path.join(CATALOGS, cat, 'category.json');
      const category = read(cf);
      if (list.length && category.migrationStatus === 'pending') fs.writeFileSync(cf, `${JSON.stringify({ ...category, migrationStatus: 'partial' }, null, 2)}\n`);
    }
    console.log('Đã ghi 6 danh mục.');
  }
}

module.exports = { build, sections };
