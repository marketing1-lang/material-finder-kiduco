'use strict';

/*
 * Dựng dữ liệu app cho Van công nghiệp và Bơm hóa chất (database → app, một chiều):
 *   node tools/build-valve-pump-data.js
 * Ra: app/valve-pump-data.js — window.INDUSTRIAL_VALVE_DATA, window.CHEMICAL_PUMP_DATA, mỗi biến gồm
 *   config (bộ lọc khai báo, nhãn) + products (dữ liệu lọc + phần hiển thị đã dựng sẵn) cho khung app/spec-line-finder.js.
 * Thiết kế: docs/superpowers/specs/2026-11-27-valve-pump-app-design.md. Không sửa tay file sinh.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const CAT = path.join(ROOT, 'database', 'catalogs', 'industrial');
const OUTPUT = path.join(ROOT, 'app', 'valve-pump-data.js');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const brands = new Map(read(path.join(ROOT, 'database', '_system', 'brands.json')).map((b) => [b.id, b.label]));
const fmt = (v) => (v === null || v === undefined || v === '' ? '' : Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 2 }));
const range = (r, unit) => (r && (r.min != null || r.max != null) ? `${r.min != null ? fmt(r.min) : ''}${r.min != null && r.max != null ? '–' : r.max != null ? '≤ ' : ''}${r.max != null ? fmt(r.max) : ''}${unit ? ` ${unit}` : ''}` : '');
const reviewText = (r) => (r.status === 'reviewed' && r.review ? `Đã kiểm tra · ${r.review.by} · ${String(r.review.at).slice(0, 10)}` : 'Cần xác minh thêm'); // sổ sửa: tools/editor
const cite = (s) => (s ? { title: s.title, url: s.url || null, pdf_page: s.page ?? null, printed_page: null } : null);

function sourceCite(r, t) {
  if (!t || !t.source) return cite(r.sources[0]);
  if (t.source === 'web') return cite(r.sources[0]);
  if (t.source === 'kvn') return cite(r.sources.find((s) => /KVN/.test(s.title)));
  return { title: t.source.title, url: t.source.url, pdf_page: t.page ?? t.source.page ?? null, printed_page: t.printed_page ?? null };
}
const tablesOf = (r) => (r.specifications.tables || []).filter((t) => t.rows && t.rows.length).map((t) => ({ title: t.title, columns: t.columns, rows: t.rows, cite: sourceCite(r, t) }));
const image = (r) => (r.images[0] ? r.images[0].file : null);

/* ---------------- VAN ---------------- */
const SUMMARY_LABEL = { type: 'Type', nominal_sizes: 'Nominal sizes', pressure_range: 'Pressure range', temperature: 'Temperature', body_material: 'Material of body', seat_ball_surface: 'Seat / ball surface', disc_material: 'Material of disc', seat_material: 'Material of seat', end_connections: 'End connections', accessories: 'Accessories', operation: 'Operation', seat: 'Seat', media: 'Media', application: 'Application', housing: 'Housing', ball: 'Ball', stem: 'Stem', design: 'Design', pn_note: 'PN note' };
function valve(r) {
  const s = r.specifications;
  const mats = [...new Set(Object.values(s.materials || {}).flat())];
  const c0 = cite(r.sources[0]);
  const p = s.pressure_max_bar;
  const t = s.temperature_c;
  const tBy = Object.entries(s.temperature_by_material || {}).map(([m, x]) => ({ label: m, min: x.min, max: x.max, literal: x.literal || null }));
  const tWhat = s.temperature_basis === 'seat-or-liner' ? 'đế / lớp lót' : 'thân';
  const identity = [
    ['Hãng sản xuất', brands.get(r.brandId)], ['Loại van', s.kind], ['Model / dòng', r.model], ['Mô tả', r.description],
    ['Cỡ danh nghĩa', s.dn ? `${s.dn.literal}${s.dn.converted_from === 'NPS' ? ` (≈ DN ${s.dn.min}–${s.dn.max}, quy đổi từ inch)` : ''}` : 'Chưa công bố'],
    ['Cấp áp danh nghĩa', s.nominal_pressure || ''], ['Kiểu thân', [...(s.body_styles || []), ...(s.body_forms || [])].join(' · ')],
    ['Vật liệu thân', (s.materials.body || []).join(' · ')], ['Vật liệu lót', (s.materials.liner || []).join(' · ')], ['Vật liệu đế / gioăng', [...(s.materials.seat || []), ...(s.materials.seal || [])].join(' · ')],
    ['Kiểu nối', (s.connections || []).join(' · ')], ['Tiêu chuẩn nối', (s.connection_standards || []).join(' · ')], ['Chiều dài lắp', s.face_to_face || ''],
    ['Điều khiển', (s.actuation || []).join(' · ')], ['Mặt bích lắp bộ điều khiển', (s.actuation_interface || []).join(' · ')], ['Môi chất', (s.media || []).join(' · ')],
    ['Hệ số Kv (m³/h)', s.kv_m3_h ? range(s.kv_m3_h) : ''], ['Phụ kiện', (s.accessories || []).join(' · ')], ['Tình trạng tồn kho', 'Chưa xác nhận tồn kho'], ['Trạng thái dữ liệu', reviewText(r)]
  ].filter(([, v]) => v);
  const limits = [
    ...(p ? [['Áp suất tối đa', `${fmt(p.value)} bar${p.converted_from ? ` (quy đổi từ ${p.converted_from})` : ''}`, p.literal]] : []),
    ...(s.pressure_temperature || []).map((x) => ['Áp suất – nhiệt độ', `${fmt(x.pressure_max_bar)} bar`, x.temp_c != null ? `ở ${x.temp_c} °C` : `ở ${x.temp_min_c}…${x.temp_max_c} °C`]),
    ...(s.pressure_by_size || []).map((x) => ['Áp suất theo cỡ', `${fmt(x.value_bar)} bar`, x.literal]),
    ...(t && !tBy.length ? [['Nhiệt độ làm việc', range(t, '°C'), `${t.literal}${t.converted_from ? ` (quy đổi từ ${t.converted_from})` : ''}`]] : []),
    ...tBy.map((x) => [`Nhiệt độ — ${tWhat} ${x.label}`, range(x, '°C'), x.literal || `Theo vật liệu ${tWhat}`]),
    ...(s.vacuum_mbar_abs != null ? [['Chân không tới', `${fmt(s.vacuum_mbar_abs)} mbar tuyệt đối`, 'Phụ thuộc cỡ và nhiệt độ']] : [])
  ];
  const sections = [
    { title: 'Nhận dạng', open: true, kv: identity.map(([l, v]) => [l, v]) },
    { title: 'Giới hạn vận hành', open: true, kv: limits.map(([l, v, lit]) => [l, `${v}${lit ? `\n${lit}` : ''}`, c0]), empty: 'Tài liệu công khai chưa công bố áp suất / nhiệt độ cho model này.' },
    ...(s.manufacturer_envelope ? [{ title: 'Dải chung của hãng (không phải giới hạn model)', open: true, note: s.manufacturer_envelope.note, kv: [['Dải chung', s.manufacturer_envelope.literal, cite(r.sources[r.sources.length - 1])]] }] : []),
    ...(tablesOf(r).length ? [{ title: `Bảng catalogue (${tablesOf(r).length} bảng)`, open: true, tables: tablesOf(r) }] : []),
    ...(s.literal_summary ? [{ title: 'Khối tóm tắt nguyên văn của hãng', open: false, kv: Object.entries(s.literal_summary).map(([k, v]) => [SUMMARY_LABEL[k] || k, [].concat(v).join('\n'), c0]) }] : []),
    ...(s.lists || []).map((l) => ({ title: `${l.title} (nguyên văn)`, open: false, list: l.items })),
    ...(r.applications.length ? [{ title: 'Ứng dụng', list: r.applications }] : [])
  ];
  return {
    id: r.id, name: r.name, review: r.status === 'reviewed' ? r.review || null : null, brand: brands.get(r.brandId), model: r.model, kind: s.kind, image: image(r), status: r.status, stock_status: 'Chưa xác nhận tồn kho',
    f: { kind: s.kind, brand: brands.get(r.brandId), dn: s.dn ? { min: s.dn.min, max: s.dn.max } : null, pressure: p ? p.value : null, temp: tBy.length ? tBy : t ? [{ label: '', min: t.min, max: t.max }] : null, materials: mats, connections: s.connections || [] },
    tags: [s.kind, ...(s.materials.body || s.materials.liner || []).slice(0, 2)].filter(Boolean),
    card: [['Cỡ', s.dn ? s.dn.literal : 'Chưa công bố'], ['Áp suất', p ? `≤ ${fmt(p.value)} bar${p.converted_from ? ' (quy đổi)' : ''}` : s.pn_max ? `tới PN ${fmt(s.pn_max)} (danh nghĩa)` : 'Chưa công bố'], ['Nhiệt độ', t ? range(t, '°C') + (tBy.length ? ' (tùy vật liệu)' : '') : 'Chưa công bố']],
    sections,
    compare: [['Loại van', s.kind], ['Cỡ', s.dn ? s.dn.literal : ''], ['Áp suất tối đa', p ? `${fmt(p.value)} bar` : ''], ['Cấp áp danh nghĩa', s.nominal_pressure || ''], ['Nhiệt độ', t ? range(t, '°C') : ''], ['Vật liệu', mats.join(' · ')], ['Kiểu nối', (s.connections || []).join(' · ')], ['Điều khiển', (s.actuation || []).join(' · ')]],
    notes: r.notes,
    sources: r.sources.map((x) => ({ title: x.title, url: x.url || null, page: x.page ?? null, notes: x.notes || null }))
  };
}

/* ---------------- BƠM ---------------- */
const SRC = { manufacturer: 'hãng', kiduco: 'KIDUCO (cần hãng xác nhận)', storefront: 'gian hàng hãng' };
const LABEL = {
  flow_m3_h: 'Lưu lượng (m³/h)', head_m: 'Cột áp (m)', mediumTemperature_c: 'Nhiệt độ môi chất (°C)', mediumTemperatureLimit_c: 'Giới hạn nhiệt độ môi chất (°C)', workingPressure_mpa: 'Áp suất làm việc (MPa)',
  wettedMaterials: 'Vật liệu tiếp xúc', constructionMaterials: 'Vật liệu chế tạo', sealOptions: 'Tùy chọn phớt', sealType: 'Phớt', orientation: 'Kiểu đặt', stages: 'Số tầng', inletDesign: 'Kiểu hút', standards: 'Tiêu chuẩn',
  impellerType: 'Bánh công tác', solidContent_percent: 'Hàm lượng rắn (%)', temperatureCondition: 'Điều kiện nhiệt độ', shaftDesign: 'Kiểu trục', dischargeDesign: 'Kiểu xả', rotation: 'Chiều quay', variants: 'Biến thể',
  connectionLayout: 'Bố trí cửa', stageType: 'Kiểu tầng', jacket: 'Áo nhiệt', couplingType: 'Kiểu khớp', selfPriming: 'Tự mồi', lining: 'Lớp lót', selfPrimingDesign: 'Kiểu tự mồi', solidsAllowed: 'Cho phép hạt rắn',
  mediumCondition: 'Điều kiện môi chất', lowerSleeveMaterial: 'Vật liệu ống lót dưới', particleSize_mm: 'Cỡ hạt (mm)', installation: 'Lắp đặt', housingMaterial: 'Vật liệu vỏ', alias: 'Tên khác',
  connectionSizeListed_mm: 'Cỡ cửa nối (mm)', selfPrimingLiftLimit_m: 'Chiều cao tự mồi (m)', immersionLength_m: 'Chiều dài nhúng (m)', immersionLengthLimit_m: 'Chiều dài nhúng tối đa (m)',
  headlineMaxFlow_m3_h: 'Lưu lượng tối đa ghi ở tiêu đề (m³/h)', headlineMaxHead_m: 'Cột áp tối đa ghi ở tiêu đề (m)', motorVoltage_v: 'Điện áp động cơ (V)'
};
function valText(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'boolean') return v ? 'Có' : 'Không';
  if (Array.isArray(v)) return v.map((x) => (x && typeof x === 'object' ? Object.values(x).join(' — ') : x)).join(' · ');
  if (typeof v === 'object') return v.operator ? `${v.operator} ${fmt(v.value)}` : 'min' in v || 'max' in v ? range(v) : Object.values(v).join(' · ');
  return String(v);
}
// Phần nghiên cứu của Codex chưa hiện: ví dụ đọc mã, bảng tóm tắt họ, điểm vận hành trên gian hàng, ghi chú, áp suất bất thường
function pumpExtras(r, srcCite) {
  const R = r.specifications.research || {};
  const de = R.distributorEvidence || {};
  const sf = R.storefrontEvidence || {};
  const out = [];
  const tables = [];
  if ((de.modelCodeExamples || []).length) {
    tables.push({ title: 'Ví dụ cách đọc ký hiệu (trang KIDUCO, cần hãng xác nhận mã đặt hàng)', columns: ['Mã ví dụ', 'Cửa hút (mm)', 'Cửa xả (mm)', 'Đường kính cánh danh nghĩa (mm)'], rows: de.modelCodeExamples.map((m) => [m.code, fmt(m.values.suctionSize_mm), fmt(m.values.dischargeSize_mm), fmt(m.values.impellerDiameterNominal_mm)]), cite: srcCite('kiduco') });
  }
  if (de.familySummaryTable && (de.familySummaryTable.rows || []).length) {
    tables.push({ title: 'Bảng tóm tắt họ trên trang KIDUCO (cần hãng xác nhận)', columns: de.familySummaryTable.columns, rows: de.familySummaryTable.rows, cite: srcCite('kiduco') });
  }
  if ((sf.performancePoints || []).length) {
    tables.push({ title: 'Điểm vận hành của cấu hình đăng trên gian hàng hãng (một điểm, không phải cả họ)', columns: ['Lưu lượng (m³/h)', 'Cột áp (m)', 'Công suất động cơ (kW)', 'Tốc độ (vòng/phút)', 'Hiệu suất (%)', 'NPSH (m)'], rows: sf.performancePoints.map((x) => [fmt(x.flow_m3_h), fmt(x.head_m), fmt(x.motorPower_kw), fmt(x.speed_rpm), fmt(x.efficiency_percent), `${fmt(x.npshPublished_m)}${x.npshSourceLabel ? ` (${x.npshSourceLabel})` : ''}`]), cite: srcCite('storefront') });
  }
  if (tables.length) out.push({ title: `Bảng tham khảo (${tables.length})`, open: true, tables });
  const notes = [
    ...(de.unconfirmedPressureText ? [de.unconfirmedPressureText === '61,6 MPa' ? 'Áp suất làm việc ≤ 1,6 MPa do KIDUCO xác nhận ngày 2026-12-08; trang web KIDUCO đang gõ nhầm thành "61,6 MPa".' : `Trang KIDUCO ghi áp lực "${de.unconfirmedPressureText}" — giá trị bất thường với bơm ly tâm, không dùng để lọc; cần hãng xác nhận.`] : []),
    ...(de.notes || []).filter((n) => !/«61,6 MPa»/.test(n)).map((n) => `KIDUCO: ${n}`),
    ...(sf.notes || []).map((n) => `Gian hàng hãng: ${n}`)
  ];
  if (notes.length) out.push({ title: 'Ghi chú nguồn', open: false, list: [...new Set(notes)] });
  return out;
}

function pump(r) {
  const s = r.specifications;
  const by = s.by_source || {};
  const srcCite = (id) => cite(r.sources.find((x) => x.sourceId === id) || r.sources[0]);
  const block = (id) => Object.entries(by[id] || {}).map(([k, v]) => [LABEL[k] || k, valText(v), srcCite(id)]).filter(([, v]) => v);
  const tag = (x) => (x ? ` (nguồn ${SRC[x.source]})` : '');
  const fl = s.flow_m3_h, hd = s.head_m, tp = s.temperature_c, pr = s.pressure_max_bar;
  const sections = [
    { title: 'Nhận dạng', open: true, kv: [['Hãng sản xuất', 'Yamei'], ['Loại bơm', s.kind], ['Model / dòng', r.model], ['Trang KIDUCO', s.kiduco_listing ? s.kiduco_listing.title : 'Chưa có trang bán riêng'], ['Tình trạng tồn kho', 'Chưa xác nhận tồn kho'], ['Trạng thái dữ liệu', reviewText(r)]] },
    ...(block('manufacturer').length ? [{ title: 'Thông số của hãng (jsyamei.com)', open: true, kv: block('manufacturer') }] : []),
    ...(block('kiduco').length ? [{ title: 'Thông số trên trang KIDUCO (cần hãng xác nhận)', open: true, kv: block('kiduco') }] : []),
    ...(block('storefront').length ? [{ title: 'Thông số trên gian hàng của hãng', open: false, kv: block('storefront') }] : []),
    ...pumpExtras(r, srcCite),
    ...(r.applications.length ? [{ title: 'Ứng dụng', list: r.applications }] : [])
  ];
  return {
    id: r.id, name: r.name, review: r.status === 'reviewed' ? r.review || null : null, brand: 'Yamei', model: r.model, kind: s.kind, image: image(r), status: r.status, stock_status: 'Chưa xác nhận tồn kho',
    f: { kind: s.kind, brand: 'Yamei', flow: fl ? { min: fl.min, max: fl.max } : null, head: hd ? { min: hd.min, max: hd.max } : null, temp: tp ? [{ label: '', min: tp.min, max: tp.max }] : null, pressure: pr ? pr.value : null, materials: s.materials },
    tags: [s.kind, ...(s.kiduco_listing ? ['KIDUCO đang bán'] : [])],
    card: [['Lưu lượng', fl ? `${range(fl, 'm³/h')}${fl.source !== 'manufacturer' ? ' *' : ''}` : 'Chưa công bố'], ['Cột áp', hd ? `${range(hd, 'm')}${hd.source !== 'manufacturer' ? ' *' : ''}` : 'Chưa công bố'], ['Nhiệt độ', tp ? `${range(tp, '°C')}${tp.source !== 'manufacturer' ? ' *' : ''}` : 'Chưa công bố']],
    sections,
    compare: [['Loại bơm', s.kind], ['Lưu lượng', fl ? range(fl, 'm³/h') + tag(fl) : ''], ['Cột áp', hd ? range(hd, 'm') + tag(hd) : ''], ['Nhiệt độ môi chất', tp ? range(tp, '°C') + tag(tp) : ''], ['Áp suất làm việc', pr ? `≤ ${fmt(pr.value)} bar (quy đổi từ MPa)${tag(pr)}` : ''], ['Vật liệu', s.materials.join(' · ')], ['Phớt', s.seals.join(' · ')]],
    notes: [...r.notes, ...(fl && fl.source !== 'manufacturer' || hd && hd.source !== 'manufacturer' ? ['Dấu * trên thẻ: giá trị lấy từ trang KIDUCO (hãng chưa công bố trên trang sản phẩm), cần hãng xác nhận.'] : []), 'Chưa có bảng chọn cỡ / đường cong Q–H công khai: dải lưu lượng và cột áp là dải của cả họ, không phải một điểm làm việc của từng mã.'],
    sources: r.sources.map((x) => ({ title: x.title, url: x.url || null, page: x.page ?? null, notes: x.notes || null }))
  };
}

const valveConfig = (products) => ({
  key: 'valve', title: 'van công nghiệp', compareTitle: 'So sánh van công nghiệp', unit: 'họ van',
  searchPlaceholder: 'Tìm model, loại van, vật liệu: KVN, GAR-SEAL, van bi, PVDF...',
  safetyNote: 'Áp suất và nhiệt độ là mức tối đa công bố; áp suất làm việc phụ thuộc nhiệt độ (xem cặp áp suất – nhiệt độ trong chi tiết). PN / Class là cấp danh nghĩa. Giá trị "quy đổi" đổi từ psi / °F / inch để so sánh. Dải chung của hãng (Reineke) không dùng để lọc model. Dữ liệu đang chờ kỹ thuật KIDUCO duyệt.',
  filters: [
    { group: 'Loại và cỡ' },
    { id: 'kind', type: 'select', label: 'Loại van', options: [...new Set(products.map((p) => p.f.kind))] },
    { id: 'dn', type: 'range', label: 'Cỡ danh nghĩa (DN)', field: 'dn', placeholder: 'vd. 50' },
    { group: 'Điều kiện làm việc' },
    { id: 'pressure', type: 'atLeast', label: 'Áp suất làm việc (bar)', field: 'pressure', placeholder: 'vd. 16' },
    { id: 'temp', type: 'within', label: 'Nhiệt độ làm việc (°C)', field: 'temp', placeholder: 'vd. 80' },
    { group: 'Vật liệu và kết nối' },
    { id: 'material', type: 'set', label: 'Vật liệu', field: 'materials', options: [...new Set(products.flatMap((p) => p.f.materials))].sort() },
    { group: 'Hãng' },
    { id: 'brand', type: 'select', label: 'Hãng sản xuất', options: [...new Set(products.map((p) => p.f.brand))] }
  ]
});
const pumpConfig = (products) => ({
  key: 'pump', title: 'bơm hóa chất', compareTitle: 'So sánh bơm hóa chất', unit: 'họ bơm',
  searchPlaceholder: 'Tìm model, loại bơm, vật liệu: YCZ, IHF, truyền động từ, 316L...',
  safetyNote: 'Dải lưu lượng / cột áp là dải của cả họ bơm, không phải điểm làm việc của một mã; chưa có đường cong Q–H công khai nên chưa chọn được bơm theo điểm làm việc. Giá trị có dấu * lấy từ trang KIDUCO, cần hãng xác nhận. Dữ liệu đang chờ kỹ thuật KIDUCO duyệt.',
  filters: [
    { group: 'Loại bơm' },
    { id: 'kind', type: 'select', label: 'Loại bơm', options: [...new Set(products.map((p) => p.f.kind))] },
    { group: 'Điểm làm việc (nằm trong dải công bố của họ)' },
    { id: 'flow', type: 'range', label: 'Lưu lượng cần (m³/h)', field: 'flow', placeholder: 'vd. 50' },
    { id: 'head', type: 'range', label: 'Cột áp cần (m)', field: 'head', placeholder: 'vd. 32' },
    { id: 'temp', type: 'within', label: 'Nhiệt độ môi chất (°C)', field: 'temp', placeholder: 'vd. 80' },
    { group: 'Vật liệu' },
    { id: 'material', type: 'set', label: 'Vật liệu tiếp xúc / chế tạo', field: 'materials', options: [...new Set(products.flatMap((p) => p.f.materials))].sort() }
  ]
});

function buildValvePumpData({ write = true } = {}) {
  const valves = read(path.join(CAT, 'industrial-valve', 'products.json')).map(valve);
  const pumps = read(path.join(CAT, 'chemical-pump', 'products.json')).map(pump);
  const data = {
    INDUSTRIAL_VALVE_DATA: { generated_from: 'database/catalogs/industrial/industrial-valve/products.json', config: valveConfig(valves), products: valves },
    CHEMICAL_PUMP_DATA: { generated_from: 'database/catalogs/industrial/chemical-pump/products.json', config: pumpConfig(pumps), products: pumps }
  };
  if (write) fs.writeFileSync(OUTPUT, `/* Sinh tự động từ database — không sửa tay. node tools/build-valve-pump-data.js */\n${Object.entries(data).map(([k, v]) => `window.${k} = ${JSON.stringify(v)};`).join('\n')}\n`, 'utf8');
  return data;
}

if (require.main === module) {
  const d = buildValvePumpData();
  console.log(`${d.INDUSTRIAL_VALVE_DATA.products.length} họ van, ${d.CHEMICAL_PUMP_DATA.products.length} họ bơm → ${path.relative(ROOT, OUTPUT)} (${(fs.statSync(OUTPUT).size / 1024).toFixed(0)} KB)`);
}
module.exports = { buildValvePumpData };
