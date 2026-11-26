'use strict';

/*
 * Dựng dữ liệu app cho dòng "Khớp nối xoay" (KJC, Tengzhou Daxuan, Deublin) từ database (một chiều: database → app).
 *   node tools/build-rotary-joint-data.js
 * Nguồn: database/catalogs/industrial/rotary-joint/products.json (+ translations.vi.json) → app/rotary-joint-data.js (window.ROTARY_JOINT_DATA)
 * Thiết kế: docs/superpowers/specs/2026-11-26-rotary-joint-app-design.md.
 * Không sửa tay app/rotary-joint-data.js. Giới hạn vận hành, bảng catalogue và literal giữ nguyên như database; builder chỉ
 * gắn trích dẫn, dịch hiển thị (bản gốc đi kèm để xem nguyên văn) và bỏ phần chữ Hàn của catalogue KJC.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const CATEGORY = path.join(ROOT, 'database', 'catalogs', 'industrial', 'rotary-joint');
const OUTPUT = path.join(ROOT, 'app', 'rotary-joint-data.js');
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

const MEDIUM_LABELS = {
  steam: 'Hơi nước', 'hot-water': 'Nước nóng', water: 'Nước', 'thermal-oil': 'Dầu nóng / dầu truyền nhiệt', 'hydraulic-oil': 'Dầu thủy lực',
  coolant: 'Dung dịch làm mát', air: 'Khí nén / không khí', mql: 'MQL (bôi trơn tối thiểu)', vacuum: 'Chân không', gas: 'Khí khác (argon…)', other: 'Môi chất khác'
};
const KIND_LABELS = { 'rotary-union': 'Khớp xoay lưu chất', swivel: 'Khớp xoay ống (swivel)', hybrid: 'Khớp xoay lai (lưu chất + điện)' };
const HANGUL = /[ᄀ-ᇿ㄰-㆏가-힯]/;

/* Bỏ phần chữ Hàn (catalogue KJC in song ngữ). "Single / 단식" → "Single"; dòng chỉ có chữ Hàn → bỏ. */
function dropHangul(text) {
  if (typeof text !== 'string' || !HANGUL.test(text)) return text;
  return text.split('\n').map((line) => line.split(/\s+\/\s+/).filter((part) => !HANGUL.test(part)).join(' / ')).filter((line) => line.trim()).join('\n').trim();
}

function translator(file) {
  const doc = fs.existsSync(file) ? read(file) : { entries: {}, phrases: {} };
  const entries = doc.entries || {};
  const phrases = Object.entries(doc.phrases || {}).sort((a, b) => b[0].length - a[0].length);
  const exact = (s) => (typeof s === 'string' && Object.prototype.hasOwnProperty.call(entries, s.trim()) ? entries[s.trim()] : null);
  // tiêu đề bảng: thay theo cụm (dài trước), giữ tên series / mã
  const phrase = (s) => {
    if (typeof s !== 'string') return s;
    const hit = exact(s);
    if (hit) return hit;
    let out = s;
    for (const [en, vi] of phrases) out = out.split(en).join(vi);
    return out;
  };
  return { exact, phrase, entries };
}

function buildRotaryJointData({ write = true } = {}) {
  const records = read(path.join(CATEGORY, 'products.json'));
  const brandLabels = new Map(read(path.join(ROOT, 'database', '_system', 'brands.json')).map((b) => [b.id, b.label]));
  const T = translator(path.join(CATEGORY, 'translations.vi.json'));
  const vi = (s) => T.exact(s) || s;
  const dict = {};
  const keep = (en, out) => { if (typeof en === 'string' && out !== en) dict[out] = en; return out; }; // bản dịch → nguyên văn (nút "Xem nguyên văn")

  const products = records.map((r) => {
    const s = r.specifications;
    const sourceById = new Map(r.sources.map((x) => [x.sourceId, x]));
    const cite = (sourceId, page, printed) => {
      const src = sourceById.get(sourceId);
      if (!src) return null;
      return { title: src.title, url: src.url || null, pdf_page: page ?? src.page ?? null, printed_page: printed ?? null };
    };
    const tableById = new Map(s.catalogue_tables.map((t) => [t.id, t]));
    const citeRow = (ref) => {
      const [tableId] = String(ref || '').split('#');
      const t = tableById.get(tableId);
      if (t) return cite(t.source_id, t.page, t.printed_page);
      const src = r.sources.find((x) => tableId.startsWith(x.sourceId || '\u0000'));
      return src ? cite(src.sourceId, null, null) : null;
    };
    const limitValue = (v) => (v ? { value: v.value, literal: dropHangul(v.literal), converted_from: v.converted_from || null, shared: Boolean(v.shared), reviewed: Boolean(v.reviewed), cite: citeRow(v.source_row) } : null);
    // Ảnh gallery made-in-china chặn tải từ trang khác (hiện ô trống, làm hỏng khung ảnh) → chưa dùng; database vẫn giữ link gốc.
    const image = r.images.find((im) => !/^https:\/\/image\.made-in-china\.com\//.test(im.url || '')) || null;
    return {
      id: r.id,
      name: r.name,
      brand: brandLabels.get(r.brandId) || r.brandId,
      brand_id: r.brandId,
      model: r.model,
      // mã phân loại nội bộ của ledger ("fluid-rotary-union") không phải mô tả của hãng
      description: /^[a-z]+(-[a-z]+)+$/.test(r.description) ? '' : keep(r.description, vi(r.description)),
      kind: s.kind,
      status: r.status,
      stock_status: 'Chưa xác nhận tồn kho',
      kiduco_listed: s.kiduco_listed,
      kiduco_listings: s.kiduco_listings,
      image: image ? (image.file || image.url) : null,
      image_title: image ? image.title : null,
      media: s.media,
      media_literal: s.media_literal.map((m) => keep(m, vi(m))),
      passages: s.passages,
      connections: s.connections,
      nominal_size: s.nominal_size,
      limits: s.operating_limits.map((l) => ({
        medium: l.medium,
        medium_literal: l.medium_literal ? keep(l.medium_literal, vi(l.medium_literal)) : null,
        conditional: Boolean(l.conditional),
        pressure: limitValue(l.pressure_max),
        speed: limitValue(l.speed_max),
        temp: limitValue(l.temp_max)
      })),
      configurations: s.configurations_literal.map(dropHangul).filter(Boolean),
      features: s.features.map((f) => keep(f, vi(f))),
      applications: r.applications.map((a) => keep(a, vi(a))),
      tables: s.catalogue_tables.map((t) => ({
        id: t.id,
        title: t.title ? keep(dropHangul(t.title), T.phrase(dropHangul(t.title))) : null,
        columns: t.columns ? t.columns.map((c) => keep(dropHangul(c), vi(dropHangul(c)))) : null,
        rows: t.rows.map((row) => row.cells.map((c) => dropHangul(c))).filter((cells) => cells.some((c) => String(c).trim())),
        shared: Boolean(t.shared),
        cite: cite(t.source_id, t.page, t.printed_page),
        conditions: t.conditions || []
      })).filter((t) => t.rows.length),
      charts: s.charts.map((c) => ({ ...c, cite: cite(c.source_id, c.page, null) })),
      warnings: s.warnings,
      omissions: s.omissions,
      notes: r.notes,
      sources: r.sources.map((x) => ({ title: String(x.title).replace(/^광진\s*\|/, 'Kwang Jin (KJC) |'), url: x.url || null, page: x.page ?? null, notes: x.notes || null, document: x.document || null }))
    };
  });

  const data = {
    generated_from: 'database/catalogs/industrial/rotary-joint/products.json',
    design: 'docs/superpowers/specs/2026-11-26-rotary-joint-app-design.md',
    medium_labels: MEDIUM_LABELS,
    kind_labels: KIND_LABELS,
    unit_factors: { 'kgf/cm²': 0.980665, MPa: 10, PSI: 0.0689476 },
    original: dict,
    products
  };
  if (write) fs.writeFileSync(OUTPUT, `/* Sinh tự động từ database — không sửa tay. node tools/build-rotary-joint-data.js */\nwindow.ROTARY_JOINT_DATA = ${JSON.stringify(data)};\n`, 'utf8');
  return data;
}

if (require.main === module) {
  const data = buildRotaryJointData();
  console.log(`${data.products.length} họ khớp nối xoay → ${path.relative(ROOT, OUTPUT)} (${(fs.statSync(OUTPUT).size / 1048576).toFixed(2)} MB)`);
}

module.exports = { buildRotaryJointData, dropHangul };
