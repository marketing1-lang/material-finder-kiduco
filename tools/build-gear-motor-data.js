'use strict';

/*
 * Dựng dữ liệu app cho Động cơ & hộp số giảm tốc (database → app, một chiều):
 *   node tools/build-gear-motor-data.js
 * Ra: app/gear-motor-data.js — window.GEAR_MOTOR_DATA = { config, products } cho khung app/spec-line-finder.js.
 * Thiết kế: docs/superpowers/specs/2026-11-30-gear-motor-design.md. Không sửa tay file sinh.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const CAT = path.join(ROOT, 'database', 'catalogs', 'industrial', 'gear-motor', 'products.json');
const OUTPUT = path.join(ROOT, 'app', 'gear-motor-data.js');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const brands = new Map(read(path.join(ROOT, 'database', '_system', 'brands.json')).map((b) => [b.id, b.label]));
const fmt = (v) => (v === null || v === undefined || v === '' ? '' : Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 3 }));
const rng = (r, unit) => (r && (r.min != null || r.max != null) ? `${fmt(r.min)}${r.max != null && r.max !== r.min ? `–${fmt(r.max)}` : ''}${unit ? ` ${unit}` : ''}` : '');
const ratioRng = (r) => (r && r.min != null ? (r.min === r.max ? `1/${fmt(r.min)}` : `1/${fmt(r.min)} – 1/${fmt(r.max)}`) : '');
const reviewText = (r) => (r.status === 'reviewed' && r.review ? `Đã kiểm tra · ${r.review.by} · ${String(r.review.at).slice(0, 10)}` : 'Cần xác minh thêm'); // sổ sửa: tools/editor
const cite = (s) => (s ? { title: s.title, url: s.url || null, pdf_page: s.page ?? null, printed_page: null } : null);
const STOCK = 'Chưa xác nhận tồn kho';

function view(r) {
  const s = r.specifications;
  const brand = brands.get(r.brandId);
  const isMotor = s.kind === 'Động cơ điện';
  const docCite = (doc, page) => {
    const src = r.sources.find((x) => x.document === doc) || r.sources[0];
    return src ? { ...cite(src), pdf_page: page ?? src.page ?? null } : null;
  };
  const kdSrc = r.sources.find((x) => /kiduco\.com\.vn/.test(x.url || ''));
  const identity = [
    ['Hãng sản xuất', brand], ['Loại', s.kind], ['Kiểu truyền động', s.gear_type || ''], ['Model / dòng', s.model_range || ''],
    ['Công suất', s.power_kw ? `${rng(s.power_kw, 'kW')}${s.power_kw.converted_from ? ` (quy đổi từ ${s.power_kw.converted_from})` : ''}${s.power_kw.literal ? `\n${s.power_kw.literal}` : ''}${s.selection_kind === 'capacity' || s.selection_kind === 'thermal' ? '\nCông suất đầu vào cho phép theo cỡ (xem bảng)' : ''}` : ''],
    ['Tỉ số truyền', s.ratio ? `${ratioRng(s.ratio)}${s.ratio.literal ? `\n${s.ratio.literal}` : ''}${s.ratio.includes_step_up ? '\nTỉ số < 1 là tăng tốc' : ''}` : ''], ...(s.card_extra || []),
    ['Số cực', (s.poles || []).join(' · ')], ['Khung', (s.frames || []).slice(0, 12).join(' · ') + ((s.frames || []).length > 12 ? ` … (${s.frames.length} khung)` : '')],
    ['Tốc độ đầy tải', s.rated_rpm ? `${fmt(s.rated_rpm)} v/ph${s.sync_rpm ? ` (đồng bộ ${fmt(s.sync_rpm)} v/ph)` : ''}` : ''], ['Điện áp', s.voltage || ''],
    ['Hiệu suất đầy tải', s.efficiency_full_load_pct ? `${fmt(s.efficiency_full_load_pct)} %` : ''], ['Kiểu vỏ', s.enclosure || ''],
    ['Kiểu lắp', (s.mounting || []).join(' · ')], ['Tình trạng tồn kho', STOCK], ['Trạng thái dữ liệu', reviewText(r)]
  ].filter(([, v]) => v);
  const sections = [{ title: 'Nhận dạng', open: true, kv: identity.map(([l, v]) => [l, v]) }];
  if (s.kiduco_discrepancies && s.kiduco_discrepancies.length) sections.push({ title: `Chỗ lệch giữa trang KIDUCO và catalogue hãng (${s.kiduco_discrepancies.length})`, open: true, list: s.kiduco_discrepancies, note: 'App dùng số của catalogue hãng; trang KIDUCO cần sửa lại.' });
  const tables = (s.tables || []).filter((t) => t.rows && t.rows.length).map((t) => ({ title: t.title, columns: t.columns, rows: t.rows, cite: t.document ? docCite(t.document, t.page) : cite(kdSrc) }));
  if (tables.length) sections.push({ title: s.selection_points.length ? `Bảng chọn của hãng (${tables.length} bảng)` : `Bảng thông số (${tables.length} bảng)`, open: true, note: s.selection_conditions || null, tables });
  if (s.kiduco_spec && s.kiduco_spec.length) {
    const c = s.catalogue_row;
    sections.push({ title: 'Thông số trên trang KIDUCO (cần hãng xác nhận)', open: !tables.length, kv: s.kiduco_spec.map(([k, v]) => [k, v, cite(kdSrc)]) });
    if (c) sections.push({ title: 'Đối chiếu catalogue Crown Triton', open: false, kv: [['Mã', c.model], ['HP', fmt(c.hp)], ['v/ph đồng bộ', fmt(c.rpm_sync)], ['Điện áp', c.voltage], ['Khung', c.frame], ['Dòng đầy tải (A)', fmt(c.fl_amps)], ['Hiệu suất đầy tải (%)', fmt(c.fl_eff_pct)], ['Khối lượng (lb)', fmt(c.weight_lb)], ['Kiểu vỏ', c.enclosure]].map(([k, v]) => [k, v, docCite(r.sources[1] && r.sources[1].document, c.page)]) });
  }
  if (s.literal) sections.push({ title: 'Nguyên văn tài liệu', open: false, kv: Object.entries(s.literal).map(([k, v]) => [k, typeof v === 'string' ? v.slice(0, 1200) : Object.values(v).join(' … ').slice(0, 1200), cite(r.sources[0])]) });
  if ((s.features || []).length) sections.push({ title: 'Đặc điểm (bản ghi cũ)', open: false, list: s.features });
  if ((r.applications || []).length) sections.push({ title: 'Ứng dụng', list: r.applications });
  const points = (s.selection_points || []).map((p) => [p.power_kw, p.ratio, p.frame, [p.variant, p.torque_nm != null ? `${fmt(p.torque_nm)} N·m` : '', p.service_factor != null ? `fB ${fmt(p.service_factor)}` : '', p.capacity ? 'công suất cho phép' : ''].filter(Boolean).join(' · ')]);
  const card = isMotor
    ? [['Công suất', s.power_kw ? `${rng(s.power_kw, 'kW')}${s.power_kw.converted_from ? ` (${s.power_kw.converted_from})` : ''}` : '—'], ['Số cực', (s.poles || []).join(', ') || '—'], [s.rated_rpm ? 'Tốc độ' : 'Khung', s.rated_rpm ? `${fmt(s.rated_rpm)} v/ph` : (s.frames || []).slice(0, 4).join(', ') + ((s.frames || []).length > 4 ? '…' : '')]]
    : [['Công suất', s.power_kw ? rng(s.power_kw, 'kW') : ''], ['Tỉ số', s.ratio ? ratioRng(s.ratio) : ''], ...(s.card_extra || []), ['Bảng chọn', points.length ? `${points.length} điểm` : ''], ...(s.power_kw || s.ratio ? [] : [['Kiểu truyền động', s.gear_type || ''], ['Model / dòng', s.model_range || '']])].filter(([, v]) => v);
  return {
    id: r.id, name: r.name, review: r.status === 'reviewed' ? r.review || null : null, brand, model: s.model_range || r.name, kind: s.kind, image: r.images[0] ? r.images[0].file : null, status: r.status, stock_status: STOCK,
    f: { kind: s.kind, brand, power: s.power_kw ? { min: s.power_kw.min, max: s.power_kw.max } : null, ratio: s.ratio ? { min: s.ratio.min, max: s.ratio.max } : null, points, poles: (s.poles || []).map(String), frames: s.frames || [] },
    tags: [s.kind, s.gear_type, ...(s.kiduco_discrepancies && s.kiduco_discrepancies.length ? ['KIDUCO lệch catalogue'] : [])].filter(Boolean),
    card, sections,
    compare: [['Loại', s.kind], ['Kiểu truyền động', s.gear_type || '—'], ['Công suất', s.power_kw ? `${rng(s.power_kw, 'kW')}${s.power_kw.converted_from ? ` (quy đổi từ ${s.power_kw.converted_from})` : ''}` : '—'],
      ['Tỉ số truyền', s.ratio ? ratioRng(s.ratio) : '—'], ['Số cực', (s.poles || []).join(', ') || '—'], ['Tốc độ đầy tải', s.rated_rpm ? `${fmt(s.rated_rpm)} v/ph` : '—'],
      ['Hiệu suất đầy tải', s.efficiency_full_load_pct ? `${fmt(s.efficiency_full_load_pct)} %` : '—'], ['Bảng chọn', points.length ? `${points.length} điểm (${s.selection_conditions || ''})` : '—']],
    notes: r.notes,
    sources: r.sources.map((x) => ({ title: x.title, url: x.url || null, page: x.page ?? null, notes: x.notes || null }))
  };
}

const KIND_ORDER = ['Động cơ giảm tốc', 'Hộp số trục vít', 'Hộp số góc côn', 'Hộp số hành tinh', 'Hộp số công nghiệp', 'Kích vít (screw jack)', 'Động cơ điện'];
const config = (products) => ({
  key: 'gear', title: 'động cơ & hộp số', compareTitle: 'So sánh động cơ & hộp số giảm tốc', unit: 'mục',
  searchPlaceholder: 'Tìm model, loại, mã cỡ: MG153, HB180, MX100, HHI10, RA2020, B103, NMRV050...',
  safetyNote: 'Gợi ý cỡ lấy đúng ô trong bảng chọn của hãng (không nội suy), ở hệ số làm việc S.F = 1,0 — tải va đập / chạy liên tục phải nhân hệ số theo catalogue. Hộp số trục vít, Marzorati và TECO PBH ghi công suất đầu vào cho phép tối đa. Bảng chọn TECO (catalogue Motovario) chỉ gợi ý tổ hợp có f.s. ≥ 1,0. Động cơ Hyundai là chuẩn NEMA 60 Hz, kW quy đổi từ HP. Dữ liệu đang chờ kỹ thuật KIDUCO duyệt.',
  filters: [
    { group: 'Loại' },
    { id: 'kind', type: 'select', label: 'Loại sản phẩm', options: KIND_ORDER.filter((k) => products.some((p) => p.f.kind === k)) },
    { group: 'Chọn cỡ theo điểm làm việc' },
    { id: 'power', type: 'pickPower', label: 'Công suất cần (kW)', placeholder: 'vd. 0.75' },
    { id: 'ratio', type: 'pickRatio', label: 'Tỉ số truyền 1/i (nhập i)', placeholder: 'vd. 40' },
    { group: 'Động cơ điện' },
    { id: 'poles', type: 'set', label: 'Số cực', field: 'poles', options: [...new Set(products.flatMap((p) => p.f.poles))].sort((a, b) => a - b) },
    { group: 'Hãng' },
    { id: 'brand', type: 'select', label: 'Hãng sản xuất', options: [...new Set(products.map((p) => p.f.brand))] }
  ]
});

function buildGearMotorData({ write = true } = {}) {
  const products = read(CAT).map(view);
  const data = { config: config(products), products };
  const body = `/* Sinh bởi tools/build-gear-motor-data.js từ database/catalogs/industrial/gear-motor — không sửa tay. */\nwindow.GEAR_MOTOR_DATA=${JSON.stringify(data)};\n`;
  if (write) fs.writeFileSync(OUTPUT, body);
  return { data, bytes: Buffer.byteLength(body) };
}

if (require.main === module) {
  const { data, bytes } = buildGearMotorData();
  console.log(`${data.products.length} mục động cơ & hộp số → ${path.relative(ROOT, OUTPUT)} (${Math.round(bytes / 1024)} KB)`);
}
module.exports = { buildGearMotorData };
