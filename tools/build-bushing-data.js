'use strict';

/*
 * Dựng dữ liệu app cho Bạc lót tự bôi trơn (database → app, một chiều):
 *   node tools/build-bushing-data.js
 * Ra: app/bushing-data.js — window.BUSHING_DATA = { config, products } cho khung app/spec-line-finder.js.
 * Thiết kế: docs/superpowers/specs/2026-11-30-bushing-design.md. Không sửa tay file sinh.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const CAT = path.join(ROOT, 'database', 'catalogs', 'industrial', 'bushing', 'products.json');
const OUTPUT = path.join(ROOT, 'app', 'bushing-data.js');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const brands = new Map(read(path.join(ROOT, 'database', '_system', 'brands.json')).map((b) => [b.id, b.label]));
const fmt = (v) => (v === null || v === undefined || v === '' ? '' : Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 3 }));
const rng = (r, unit) => (r && (r.min != null || r.max != null) ? `${r.min == null ? `≤ ${fmt(r.max)}` : `${fmt(r.min)}${r.max != null && r.max !== r.min ? `–${fmt(r.max)}` : ''}`}${unit ? ` ${unit}` : ''}` : '');
const cite = (s) => (s && s.title ? { title: s.title, url: s.url || null, pdf_page: s.page ?? null, printed_page: null } : null);
const reviewText = (r) => (r.status === 'reviewed' && r.review ? `Đã kiểm tra · ${r.review.by} · ${String(r.review.at).slice(0, 10)}` : 'Cần xác minh thêm');
const STOCK = 'Chưa xác nhận tồn kho';
const ROLE = { current: 'bảng mã hiện hành', 'older-edition': 'ấn bản cũ — chỉ đối chiếu' };

const LUB = { dry: 'khô', oil: 'dầu', grease: 'mỡ' };
const unknown = (v) => { throw new Error(`Dạng dữ liệu lắp ghép chưa biết: ${JSON.stringify(v).slice(0, 200)}`); };
/* Trị số theo chế độ bôi trơn: {"dry":"0.3 - 0.5"} → "khô: 0.3 - 0.5" */
const byLub = (v) => (v === null || v === undefined ? '' : typeof v !== 'object' ? String(v) : Object.entries(v).map(([q, x]) => (LUB[q] && typeof x !== 'object' ? `${LUB[q]}: ${x}` : unknown(v))).join(' · '));
/* Lắp ghép: chuỗi nguyên văn, bảng dung sai (trục / lỗ lắp / lỗ bạc sau lắp) hoặc chỉ dẫn tới trang catalogue */
function fitRows(v) {
  if (!v) return [];
  if (typeof v === 'string') return [['Lắp ghép tham khảo', v]];
  const { source, sourceUrl, shaft, housing, installed_bore, aluminium_housing, title, url, revision, printedPages, notes, ...rest } = v;
  if (Object.keys(rest).length) unknown(v);
  const ref = cite(source) || (sourceUrl ? { title: 'Trang vật liệu của hãng', url: sourceUrl, pdf_page: null, printed_page: null } : title ? { title, url: url || null, pdf_page: null, printed_page: null } : null);
  const tol = (x) => (!x ? '' : typeof x === 'string' ? x : x.map((r) => `${r.dW_mm || r.dG_mm || unknown(v)} mm: ${r.tolerance}`).join(' · '));
  return [['Dung sai trục', tol(shaft), ref], ['Dung sai lỗ lắp', tol(housing), ref], ['Dung sai lỗ lắp bằng nhôm', aluminium_housing || '', ref], ['Dung sai lỗ bạc sau lắp', installed_bore || '', ref],
    ['Lắp ghép tham khảo', title ? `${notes || ''} Xem ${title}${revision ? ` (${revision})` : ''}${printedPages ? `, trang ${printedPages}` : ''}.`.trim() : '', ref]];
}

// Cùng một dải cho mọi điều kiện thì ghi một lần; khác nhau theo cấp vật liệu thì ghi từng cấp.
function temps(limits) {
  const each = limits.map((c) => [c.lubrication, rng(c.temp_c, '°C')]).filter(([, t]) => t);
  if (!each.length) return '—';
  return new Set(each.map(([, t]) => t)).size === 1 ? each[0][1] : each.map(([label, t]) => `${label}: ${t}`).join(' · ');
}

function view(r) {
  const s = r.specifications;
  const brand = brands.get(r.brandId);
  const isKiduco = r.brandId === 'kiduco';
  const limits = s.operating_limits || [];
  const first = limits[0];
  const short = (c) => (c ? `${c.lubrication}: P ≤ ${c.p_max_mpa != null ? fmt(c.p_max_mpa) : '—'} MPa · V ≤ ${c.v_max_m_s != null ? fmt(c.v_max_m_s) : '—'} m/s${c.pv_max != null ? ` · PV ≤ ${fmt(c.pv_max)}` : ''}` : 'Chưa công bố');
  const identity = [
    ['Hãng / nguồn', isKiduco ? 'KIDUCO (dòng đang bán; nhà sản xuất xem nguồn)' : brand], ['Dạng', s.forms.join(' · ')], ['Nhóm vật liệu', s.material_group_label], ['Vật liệu (nguyên văn)', s.material || ''],
    ['Bôi trơn', s.lubrication ? `${s.lubrication.label}${s.lubrication.conditions ? `\n${s.lubrication.conditions}` : ''}` : ''],
    ['Dải lỗ d', rng(s.dimensions_mm.d, 'mm')], ['Dải ngoài D', rng(s.dimensions_mm.D, 'mm')], ['Dải dài L', rng(s.dimensions_mm.L, 'mm')], ['Có mã hệ inch', s.has_inch ? 'Có (kích thước quy đổi sang mm khi tìm)' : ''],
    ['Số mã trong bảng', String(new Set(s.size_index.map((x) => x[3])).size)], ['Tình trạng tồn kho', STOCK], ['Trạng thái dữ liệu', reviewText(r)]
  ].filter(([, v]) => v);
  const sections = [{ title: 'Nhận dạng', open: true, kv: identity }];
  sections.push({
    title: `Giới hạn vận hành theo điều kiện bôi trơn (${limits.length})`, open: true, empty: 'Tài liệu chưa công bố giới hạn tải / tốc độ cho họ này.',
    note: 'Mỗi hàng là một điều kiện hãng công bố riêng — không gộp, không dùng số của điều kiện này cho điều kiện khác.',
    tables: limits.length ? [{ title: 'P, V, PV theo điều kiện', columns: ['Điều kiện', 'P động (MPa)', 'P tĩnh (MPa)', 'V (m/s)', 'PV (MPa·m/s)', 'Nhiệt độ (°C)', 'Hệ số ma sát', 'Ghi chú'],
      rows: limits.map((c) => [c.lubrication, fmt(c.p_max_mpa), fmt(c.p_static_max_mpa), fmt(c.v_max_m_s), fmt(c.pv_max), rng(c.temp_c), c.friction || '', (c.literal || []).join(' · ')]), cite: cite(limits[0].source) }] : [],
    kv: limits.length ? undefined : []
  });
  const fit = [...fitRows(s.fit), ...[['Độ nhám trục Ra (µm)', byLub(s.shaft_roughness_ra_um)], ['Độ nhám trục Rz (µm)', s.shaft_roughness_rz_um], ['Độ cứng trục (HB)', byLub(s.shaft_hardness_hb)], ['Độ cứng trục (HRC)', s.shaft_hardness_hrc]].map((x) => (s.shaft_surface_source ? [...x, cite((/cứng/.test(x[0]) && s.shaft_hardness_source) || s.shaft_surface_source)] : x))].filter(([, v]) => v);
  if (fit.length) sections.push({ title: 'Lắp ghép', open: false, kv: fit });
  if ((s.kiduco_discrepancies || []).length) sections.push({ title: `Chỗ lệch giữa trang KIDUCO và tài liệu hãng (${s.kiduco_discrepancies.length})`, open: true, list: s.kiduco_discrepancies, note: 'Chưa quy đồng mã / vật liệu; hỏi hãng trước khi báo khách.' });
  const tables = s.size_tables.map((t) => ({ title: `${t.title} · ${ROLE[t.role] || t.role}${t.unit_system === 'inch' ? ' · hệ inch' : ''}`, columns: t.columns, rows: t.rows, cite: cite(t.source) }));
  if (tables.length) sections.push({ title: `Bảng mã theo cỡ (${tables.length} bảng)`, open: false, tables, note: [...new Set(s.size_tables.flatMap((t) => t.notes || []))].join(' · ') || null });
  if ((s.manufacturer_refs || []).length) sections.push({ title: 'Đối chiếu tài liệu hãng', open: false, list: s.manufacturer_refs.map((m) => `${m.documentId}${m.pdfPages ? ` (trang ${m.pdfPages.join(', ')})` : ''}: ${m.notes}`) });
  if ((r.applications || []).length) sections.push({ title: 'Ứng dụng', list: r.applications });
  const limitsF = limits.map((c) => ({ lub: c.lub_class, label: c.lubrication, p: c.p_max_mpa, v: c.v_max_m_s, pv: c.pv_max, tmin: c.temp_c ? c.temp_c.min : null, tmax: c.temp_c ? c.temp_c.max : null }));
  return {
    id: r.id, name: r.name, review: r.status === 'reviewed' ? r.review || null : null, brand, model: r.model, kind: s.forms[0], image: r.images[0] ? r.images[0].file : null, status: r.status, stock_status: STOCK,
    f: { form: s.forms, group: s.material_group_label, brand, lubs: [...new Set(limits.map((c) => c.lub_class).filter(Boolean))], sizes: s.size_index.map((x) => [x[0], x[1], x[2], x[3], x[5]]), limits: limitsF },
    tags: [s.forms[0], s.material_group_label, ...(s.kiduco_discrepancies.length ? ['KIDUCO lệch tài liệu hãng'] : [])],
    card: [['Vật liệu', s.material_group_label], ['Lỗ d', rng(s.dimensions_mm.d, 'mm') || '—'], ['Giới hạn', short(first)]],
    sections,
    compare: [['Dạng', s.forms.join(' · ')], ['Nhóm vật liệu', s.material_group_label], ['Vật liệu', s.material || '—'], ...limits.map((c, i) => [`Giới hạn ${i + 1}`, short(c)]), ['Nhiệt độ', temps(limits)], ['Dải lỗ d', rng(s.dimensions_mm.d, 'mm') || '—'], ['Bôi trơn', s.lubrication ? s.lubrication.label : '—']],
    notes: [...r.notes, ...(s.has_inch ? ['Có mã hệ inch: kích thước dùng để tìm đã quy đổi sang mm (× 25,4).'] : [])],
    sources: r.sources.map((x) => ({ title: x.title, url: x.url || null, page: x.page ?? null, notes: x.notes || null }))
  };
}

const FORM_ORDER = ['Bạc trụ', 'Bạc có vành', 'Vòng chặn dọc trục', 'Tấm trượt', 'Bạc dẫn hướng', 'Ray dẫn hướng'];
const config = (products) => ({
  key: 'bush', title: 'bạc lót', compareTitle: 'So sánh bạc lót tự bôi trơn', unit: 'họ bạc',
  searchPlaceholder: 'Tìm mã / họ: SPB-405040, 4040DU, PBM, iglidur G, CNP-JDB...',
  safetyNote: 'Tìm theo kích thước chỉ cho biết mã TRÙNG CỠ — không có nghĩa tương đương vật liệu. Giới hạn P / V / PV so theo đúng điều kiện bôi trơn hãng công bố; ô đã nhập mà hãng không công bố giá trị thì họ đó không hiện. Mã hệ inch đã quy đổi sang mm. Dữ liệu đang chờ kỹ thuật KIDUCO duyệt.',
  filters: [
    { group: 'Loại' },
    { id: 'form', type: 'set', label: 'Dạng bạc', field: 'form', options: FORM_ORDER.filter((f) => products.some((p) => p.f.form.includes(f))) },
    { id: 'group', type: 'select', label: 'Nhóm vật liệu', options: [...new Set(products.map((p) => p.f.group))] },
    { group: 'Tìm theo kích thước (mm)' },
    { id: 'sd', type: 'sizePick', label: 'Lỗ d / trục (mm)', placeholder: 'vd. 40' },
    { id: 'sD', type: 'sizePick', label: 'Ngoài D / lỗ lắp (mm)', placeholder: 'vd. 50' },
    { id: 'sL', type: 'sizePick', label: 'Dài L (mm)', placeholder: 'vd. 40' },
    { id: 'sOld', type: 'sizeOld', label: 'Phạm vi bảng mã', choices: [['', 'Chỉ bảng hiện hành'], ['yes', 'Gồm ấn bản cũ + đặt riêng']] },
    { group: 'Điều kiện làm việc' },
    { id: 'llub', type: 'limitsPick', label: 'Bôi trơn', choices: [['', 'Bất kỳ'], ['dry', 'Khô (không bôi trơn)'], ['lubricated', 'Có bôi trơn (mỡ / dầu / định kỳ)']] },
    { id: 'lp', type: 'limitsPick', label: 'Tải P (MPa)', placeholder: 'vd. 20' },
    { id: 'lv', type: 'limitsPick', label: 'Vận tốc trượt V (m/s)', placeholder: 'vd. 0.3' },
    { id: 'lt', type: 'limitsPick', label: 'Nhiệt độ (°C)', placeholder: 'vd. 120' },
    { group: 'Hãng' },
    { id: 'brand', type: 'select', label: 'Hãng / nguồn', options: [...new Set(products.map((p) => p.f.brand))] }
  ]
});

function buildBushingData({ write = true } = {}) {
  const products = read(CAT).map(view);
  const data = { config: config(products), products };
  const body = `/* Sinh bởi tools/build-bushing-data.js từ database/catalogs/industrial/bushing — không sửa tay. */\nwindow.BUSHING_DATA=${JSON.stringify(data)};\n`;
  if (write) fs.writeFileSync(OUTPUT, body);
  return { data, bytes: Buffer.byteLength(body) };
}

if (require.main === module) {
  const { data, bytes } = buildBushingData();
  console.log(`${data.products.length} họ bạc lót → ${path.relative(ROOT, OUTPUT)} (${Math.round(bytes / 1024)} KB)`);
}
module.exports = { buildBushingData };
