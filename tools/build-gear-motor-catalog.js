'use strict';

/*
 * Dựng catalog Động cơ & hộp số giảm tốc từ hồ sơ đã bóc (database/_incoming/gear-motor/) — một chiều:
 *   node tools/build-gear-motor-catalog.js
 * Vào: samyang-catalogues.json, samyang-outline-tables.json (Hypo Max, Gear Box, CTW, Screw Jack), hyundai-motors.json, marzorati-bevel-gearboxes.json, teco-catalogues.json, kiduco-pages.json, gear-motor-images.json (nếu có)
 *      + 6 bản ghi Samyang cũ (giữ ID, giữ dải / ứng dụng cũ khi chưa có bảng chọn mới).
 * Ra:  database/catalogs/industrial/gear-motor/products.json.
 * Thiết kế: docs/superpowers/specs/2026-11-30-gear-motor-design.md. Không suy diễn; HP → kW ghi "quy đổi".
 */
const fs = require('node:fs');
const path = require('node:path');
const { applyInBuilder } = require('./lib/corrections.js'); // sổ sửa tay: áp lại trước khi ghi products.json

const ROOT = path.resolve(__dirname, '..');
const IN = path.join(ROOT, 'database', '_incoming', 'gear-motor');
const OUT = path.join(ROOT, 'database', 'catalogs', 'industrial', 'gear-motor', 'products.json');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const UPDATED = '2026-11-30';
const HP_KW = 0.7457;
const r2 = (v) => Math.round(v * 1000) / 1000;
const uniqSort = (a) => [...new Set(a)].sort((x, y) => x - y);
const range = (vals) => (vals.length ? { min: Math.min(...vals), max: Math.max(...vals) } : null);

const sam = read(path.join(IN, 'samyang-catalogues.json'));
const X = read(path.join(IN, 'samyang-outline-tables.json')).series;
const hy = read(path.join(IN, 'hyundai-motors.json'));
const mz = read(path.join(IN, 'marzorati-bevel-gearboxes.json'));
const kd = read(path.join(IN, 'kiduco-pages.json'));
const imgFile = path.join(IN, 'gear-motor-images.json');
const images = fs.existsSync(imgFile) ? read(imgFile) : {};
const old = new Map(read(OUT).map((r) => [r.id, r]));

const SAM_URL = 'http://www.sygear.co.kr/bbs/board.php?tbl=data';
const samSrc = (doc, page, title) => ({ title: `Nara Samyang — ${title} (catalogue, sygear.co.kr)`, url: SAM_URL, document: doc, ...(page ? { page } : {}), accessedAt: UPDATED });
const kdPage = (slug) => ['samyang-geared-motor', 'samyang-reducer', 'hyundai-motor'].flatMap((g) => kd.groups[g].pages).find((p) => p.url.endsWith('/' + slug));
const kdSrc = (p) => ({ title: `KIDUCO — ${p.title}`, url: p.url, accessedAt: kd.retrievedAt, notes: 'Trang nhà phân phối; thông số chỉ có ở đây cần hãng xác nhận.' });

/* ---------- lưới bảng chọn → hàng hiển thị ---------- */
function dutyGrid(t, label) {
  const ratios = uniqSort(t.points.map((p) => p.ratio));
  const cols = [];
  for (const p of t.points) {
    const key = `${p.power_kw}${p.variant ? ' ' + p.variant : ''}`;
    if (!cols.includes(key)) cols.push(key);
  }
  cols.sort((a, b) => parseFloat(a) - parseFloat(b) || a.localeCompare(b));
  const rows = ratios.map((i) => [`1/${i}`, ...cols.map((c) => [...new Set(t.points.filter((p) => p.ratio === i && `${p.power_kw}${p.variant ? ' ' + p.variant : ''}` === c).map((p) => p.frame))].join(' / ') || '—')]);
  return { title: label, page: t.page, document: t.document, columns: ['Tỉ số', ...cols.map((c) => c.replace(/^([\d.]+)/, '$1 kW'))], rows, note: t.conditions };
}
function capacityGrid(t, label) {
  const groups = [...new Set(t.points.map((p) => p.group))];
  return groups.map((g) => {
    const pts = t.points.filter((p) => p.group === g);
    const ratios = uniqSort(pts.map((p) => p.ratio));
    const frames = t.frames.filter((f) => pts.some((p) => p.frame === f));
    return { title: `${label}${g ? ` — kiểu ${g}` : ''}: công suất đầu vào cho phép (kW)`, page: t.page, document: t.document, columns: ['Tỉ số', ...frames.map((f) => `Cỡ ${f}`)],
      rows: ratios.map((i) => [`1/${i}`, ...frames.map((f) => { const p = pts.find((q) => q.ratio === i && q.frame === f); return p ? String(p.input_kw_max) : '—'; })]), note: t.conditions };
  });
}

/* ---------- KIDUCO trang MG88…MG205 → kiểm chéo với bảng chọn MAX ---------- */
function maxKiducoCheck(duty) {
  const rows = [], issues = [];
  for (const slug of ['motor-giam-toc-han-quoc-nara-samyang-mg88', 'dong-co-giam-toc-samyang-mg105-motor-giam-toc-han-quoc', 'dong-co-giam-toc-samyang-mg115-motor-giam-toc-0-4kw-1-2hp',
    'nara-samyang-mg135-motor-giam-toc-0-75kw-1hp', 'motor-giam-toc-han-quoc-dong-co-giam-toc-nara-samyang-mg181', 'motor-giam-toc-han-quoc-dong-co-giam-toc-samyang-mg205']) {
    const p = kdPage(slug);
    const t = p.tables[0];
    const frame = (p.title.match(/MG\s?(\d+)/) || [])[1];
    let codes = '';
    for (const r of t.slice(1)) {
      const cells = r.length === 6 ? r : ['', '', ...r];
      if (r.length === 6) codes = cells[1];
      rows.push([`MG${frame}`, codes, cells[3], cells[4], cells[5], p.url]);
      const kws = cells[3].split(',').map((x) => parseFloat(x));
      const ratios = (cells[5].match(/1\/\s?\d+/g) || []).map((x) => parseInt(x.split('/')[1], 10));
      const span = cells[5].includes('~') && ratios.length === 2 ? duty.ratios.filter((i) => i >= ratios[0] && i <= ratios[1]) : ratios;
      for (const kw of kws) for (const i of span) {
        const hit = duty.points.filter((q) => q.power_kw === kw && q.ratio === i).map((q) => q.frame);
        if (hit.length && !hit.some((f) => f.startsWith(`MG${frame}`))) issues.push(`Trang KIDUCO MG${frame}: ${kw} kW · 1/${i} — bảng chọn của hãng (trang ${duty.page}) ghi ${hit.join(' / ')}.`);
      }
    }
  }
  return { table: { title: 'Thông số trên các trang KIDUCO theo cỡ (nhà phân phối)', columns: ['Cỡ', 'Mã KIDUCO ghi', 'Công suất (kW)', 'v/ph ra', 'Tỉ số', 'Trang'], rows: rows.map((r) => r.slice(0, 5).concat(r[5].split('/').pop())) }, issues };
}

/* ---------- bản ghi họ Samyang ---------- */
const S = sam.series;
function samyang(id, key, extra) {
  const o = old.get(`nara-samyang-${id}`);
  const s = S[key] || null;
  const t0 = s ? s.tables[0] : null;
  let pts = [];
  if (t0 && t0.kind === 'duty') pts = t0.points.map((p) => ({ power_kw: p.power_kw, ratio: p.ratio, frame: p.frame, ...(p.variant ? { variant: p.variant } : {}), page: p.page }));
  if (t0 && t0.kind === 'capacity') pts = t0.points.map((p) => ({ power_kw: p.input_kw_max, ratio: p.ratio, frame: `${p.frame}${p.group ? ' (' + p.group + ')' : ''}`, page: p.page, capacity: true }));
  if (t0 && t0.kind === 'selection') pts = t0.rows.map((r) => ({ power_kw: r.power_kw, ratio: r.ratio, frame: r.model, output_rpm: r.output_rpm, torque_nm: r.torque_nm, service_factor: r.service_factor, page: r.page }));
  const x = X[extra.extracted] || null;
  if (x) pts = x.points;
  const tables = x ? [...x.tables] : [];
  if (t0 && t0.kind === 'duty') tables.push(dutyGrid(t0, `Bảng chọn ${s.title}: công suất động cơ × tỉ số → mã cỡ`));
  if (t0 && t0.kind === 'capacity') tables.push(...capacityGrid(t0, `Bảng ${s.title}`));
  if (t0 && t0.kind === 'selection') {
    for (const kw of uniqSort(t0.rows.map((r) => r.power_kw))) {
      const rs = t0.rows.filter((r) => r.power_kw === kw);
      tables.push({ title: `Bảng chọn ${kw} kW (${t0.conditions})`, page: rs[0].page, document: t0.document, columns: ['Tỉ số', 'v/ph ra', 'Mô-men (N·m)', 'Mô-men (kgf·m)', 'Hệ số fB', 'Mã', 'Khối lượng (kg)'],
        rows: rs.map((r) => [String(r.ratio), String(r.output_rpm), String(r.torque_nm), String(r.torque_kgm), String(r.service_factor), r.model, String(r.mass_kg)]) });
    }
  }
  if (t0 && t0.kind === 'motor') {
    const c = t0.columns;
    tables.push({ title: `Bảng đặc tính ${s.title} (${t0.conditions})`, page: t0.page, document: t0.document, columns: c.map((k) => MOTOR_COL[k] || k), rows: t0.rows.map((r) => c.map((k) => (r[k] === null || r[k] === undefined ? '—' : String(r[k])))) });
  }
  const docs = s ? [...new Set(s.tables.map((t) => t.document))] : [];
  const sources = [...docs.map((d) => samSrc(d, t0 && t0.page, s.title)), ...(extra.kiduco || []).map((slug) => kdSrc(kdPage(slug))), ...(extra.docs || []).map(([d, p, title]) => samSrc(d, p, title))];
  const powers = pts.map((p) => p.power_kw);
  const ratios = pts.map((p) => p.ratio).filter((x) => x >= 1);
  const spec = {
    product_level: 'family', kind: extra.kind, gear_type: extra.gear_type || (o && o.specifications.gear_type) || null,
    model_range: extra.model_range || (o && o.specifications.model_range) || null,
    power_kw: pts.length ? range(powers) : (x && x.power_kw) || extra.power_kw || null,
    ratio: ratios.length ? range(ratios) : (x && x.ratio) || extra.ratio || null,
    selection_kind: t0 ? t0.kind : x ? x.kind : null, selection_conditions: t0 ? t0.conditions : x ? x.conditions : null, selection_points: pts,
    mounting: (o && o.specifications.mounting) || extra.mounting || [], features: (o && o.specifications.features) || [], summary: (o && o.specifications.summary) || extra.summary || null,
    card_extra: (x && x.card) || extra.card || [], tables, literal: extra.literal || null, research: { incoming: s ? key : extra.extracted || null }
  };
  return { schemaVersion: 1, id: `nara-samyang-${id}`, categoryId: 'gear-motor', brandId: 'nara-samyang', name: extra.name || (o && o.name) || s.title, status: 'needs-review',
    specifications: spec, applications: (o && o.applications) || (o && o.specifications.applications) || [], sources: sources.length ? sources : (o ? o.sources : []),
    notes: [...(extra.notes || []), ...(t0 && t0.problems && t0.problems.length ? [`Ô chưa đọc được tự động (xem trang ${t0.page}): ${t0.problems.join('; ')}`] : [])], updatedAt: UPDATED, images: [] };
}
const MOTOR_COL = { power_kw: 'kW', poles: 'Cực', frame: 'Khung', rated_rpm: 'v/ph định mức', eff_high_pct: 'Hiệu suất cao (%)', eff_premium_pct: 'Hiệu suất premium (%)', pf_pct: 'Hệ số công suất',
  current_220v_a: 'Dòng 220 V (A)', current_380v_a: 'Dòng 380 V (A)', current_440v_a: 'Dòng 440 V (A)', torque_rated_kgm: 'Mô-men định mức (kgf·m)', torque_start_ratio: 'Mô-men khởi động / định mức', torque_max_ratio: 'Mô-men cực đại / định mức', start_current_ratio: 'Dòng khởi động / định mức' };

function samyangRecords() {
  const out = [];
  const max = samyang('ns-max', 'max', { kind: 'Động cơ giảm tốc', gear_type: 'Bánh răng trụ nghiêng (helical)', kiduco: ['dong-co-giam-toc-nara-samyang-max-geared-motor'],
    notes: ['Bảng chọn ở tốc độ đầu vào 1800 v/ph, S.F = 1,0; một số ô đánh dấu "주차기" là cấu hình dùng cho máy đỗ xe.'] });
  const boxes = S.max.tables[1].rows;
  max.specifications.tables.push({ title: 'Thông số từng mã (trang kích thước catalogue MAX)', document: S.max.tables[1].document, page: boxes[0].page,
    columns: ['Mã', 'Kiểu lắp', 'Công suất (kW)', 'Tỉ số', 'v/ph ra', 'Khối lượng (kg)', 'Trang'], rows: boxes.map((b) => [b.code, b.mounting, String(b.power_kw), b.ratio_text, b.rpm_text, String(b.mass_kg), String(b.page)]) });
  const chk = maxKiducoCheck(S.max.tables[0]);
  max.specifications.tables.push(chk.table);
  max.sources.push(...['motor-giam-toc-han-quoc-nara-samyang-mg88', 'motor-giam-toc-han-quoc-dong-co-giam-toc-nara-samyang-mg181', 'motor-giam-toc-han-quoc-dong-co-giam-toc-samyang-mg205'].map((s) => kdSrc(kdPage(s))));
  max.notes.push(...chk.issues.map((x) => `Lệch giữa KIDUCO và catalogue: ${x}`));
  max.specifications.kiduco_discrepancies = chk.issues;
  out.push(max);
  out.push(samyang('ns-max2', 'max2', { kind: 'Động cơ giảm tốc', gear_type: 'Bánh răng trụ nghiêng (helical), công suất nhỏ', kiduco: ['dong-co-giam-toc-nara-samyang-max-ii-geared-motor'], notes: ['Mã cỡ trong bảng ghi rút gọn (75, 88…); app hiển thị dạng M2075, M2088… theo ký hiệu dòng M2.'] }));
  out.push(samyang('ns-super-max', 'super-max', { kind: 'Động cơ giảm tốc', gear_type: 'Bánh răng trụ nghiêng tải nặng', kiduco: ['dong-co-giam-toc-nara-samyang-super-max-geared-motor'],
    notes: ['Cột con HT / LP / VT theo ký hiệu kiểu lắp của hãng (HT nằm ngang, VT thẳng đứng, LP line power); ô "-" là không có cấu hình.'] }));
  out.push(samyang('ns-hypo-max', null, { kind: 'Động cơ giảm tốc', gear_type: 'Bánh răng hypoid', kiduco: ['dong-co-giam-toc-hypo-max-samyang-geared-motor-han-quoc'], docs: [['database/sources/nara-samyang/gear-motor/samyang-hypo-max.pdf', 11, 'Hypo Max']], extracted: 'hypo-max', model_range: 'HM25 – HM52', notes: [] }));
  out.push(samyang('ns-helical-bevel', 'helical-bevel', { kind: 'Động cơ giảm tốc', gear_type: 'Bánh răng côn – trụ nghiêng (helical bevel)', kiduco: ['dong-co-giam-toc-helical-bevel-samyang-geared-motor'] }));
  out.push(samyang('ns-helical-worm', 'helical-worm', { kind: 'Hộp số trục vít', gear_type: 'Trục vít – bánh răng nghiêng (helical worm)', kiduco: ['hop-giam-toc-dong-co-nara-samyang-helical-worm-gear-reducer'],
    notes: ['Mã 4 chữ số (vd. 2520) trong bảng HW là cỡ Super Max dùng thay cho cấu hình đó, theo bảng hãng; "*" là cấu hình máy đỗ xe.'] }));
  out.push(samyang('ns-max21-worm', 'max21-worm', { kind: 'Hộp số trục vít', gear_type: 'Trục vít MAX21 (MX)', model_range: 'MX50 – MX500', name: 'MAX21 Worm Reducer (MX)', kiduco: ['hop-so-samyang-hop-so-giam-toc-max21-worm-reducer'],
    notes: ['Ô tô màu trong bảng là cấu hình chỉ dùng cho máy đỗ xe (1200 v/ph đầu vào) — app chưa phân biệt được màu ô; tra trang PDF trước khi chọn.'] }));
  out.push(samyang('ns-mighty-worm', 'mighty-worm', { kind: 'Hộp số trục vít', gear_type: 'Trục vít Mighty (MTW / MTWM)', model_range: 'MTW25 – MTW155', name: 'Mighty Worm Reducer (MTW)', kiduco: ['hop-so-samyang-mighty-worm-reducer'] }));
  out.push(samyang('ns-standard-worm', 'standard-worm', { kind: 'Hộp số trục vít', gear_type: 'Trục vít tiêu chuẩn (SW)', model_range: 'SW33 – SW140', name: 'Standard Worm Reducer (SW)', kiduco: ['hop-so-giam-toc-samyang-standard-worm-reducer'], notes: ['Catalogue ghi: SW33 tỉ số 1/60 không sản xuất.'] }));
  out.push(samyang('ns-stage-worm', 'stage-worm', { kind: 'Hộp số trục vít', gear_type: 'Trục vít cho sân khấu (SR)', model_range: 'SR88 – SR175', name: 'Stage Worm Reducer (SR)', kiduco: ['hop-so-giam-toc-truc-vit-banh-rang-samyang-stage-worm-reducer'] }));
  out.push(samyang('ns-century-worm', null, { kind: 'Hộp số trục vít', gear_type: 'Trục vít CTW (Century)', model_range: 'CTW25 – CTW150', name: 'Century Worm Reducer (CTW)', kiduco: ['hop-so-giam-toc-samyang-century-worm-reducer'],
    docs: [['database/sources/nara-samyang/gear-motor/samyang-catalog-2025.pdf', 7, 'CT Worm Reducer 2025']], extracted: 'century-worm', notes: ['Catalogue ghi dải cả dòng 40 W – 7,5 kW, tỉ số 1/7.5 – 1/100 (ghép đôi 1/200 – 1/5000); bảng chọn bắt đầu từ 60 W và không có bảng cho loại ghép đôi.'],
    literal: { catalogue: 'CTW25, CTW30, CTW40, CTW50, CTW63, CTW75, CTW90, CTW110, CTW130, CTW150 · 동력 40W~7.5KW(0.05HP~10HP) · 감속비 1/7.5~1/100 (Double : 1/200~1/5000)' } }));
  out.push(samyang('ns-small-geared', null, { kind: 'Động cơ giảm tốc', name: 'Small Geared Motor', kiduco: ['dong-co-giam-toc-mini-samyang-small-geared-motor'], model_range: 'K Series, G Series', power_kw: { min: 0.006, max: 0.2, literal: '6W ~ 200W' }, ratio: { min: 3, max: 200, literal: '1/3 ~ 1/200' }, notes: ['Dải công suất và tỉ số lấy từ trang KIDUCO; cần hãng xác nhận.'] }));
  out.push(samyang('ns-planetary', null, { kind: 'Hộp số hành tinh', name: 'Planetary Gear Reducer', kiduco: ['hop-so-samyang-planetary-gear-reducer-han-quoc'], model_range: '2, 3, 4 cấp và nhiều cấp', power_kw: { min: 7.5, max: 9, literal: '7.5 kW, 8.4kW, 9 kW' }, card: [['Mô-men', '7.500 – 11.000 N·m']], literal: { kiduco: 'Power: 7.5 kW, 8.4kW, 9 kW · Torque: 7,500 ~ 11,000 Nm · Gear ratio: Wide range of Gear ratio values is possible.' }, notes: ['Công suất và mô-men lấy từ trang KIDUCO; cần hãng xác nhận. Trang không nêu con số tỉ số truyền.'] }));
  out.push(samyang('ns-small-planetary', null, { kind: 'Hộp số hành tinh', name: 'Small Planetary Gear Reducer', kiduco: ['hop-so-samyang-small-planetary-gear-reducer-han-quoc'], power_kw: { min: 0.05, max: 0.5, literal: '50 ~ 500 W' }, ratio: { min: 3, max: 100, literal: '1/3 ~ 1/100' }, notes: ['Dải công suất và tỉ số lấy từ trang KIDUCO; cần hãng xác nhận.'] }));
  out.push(samyang('ns-gear-box', null, { kind: 'Hộp số công nghiệp', name: 'Gear Box (Standard Form)', kiduco: ['hop-so-samyang-dang-tieu-chuan-gear-box-standard-form'], docs: [['database/sources/nara-samyang/gear-motor/samyang-gear-box-guide.pdf', 10, 'Gear Box']], extracted: 'gear-box', model_range: '1H – 4H (trục song song), 1B – 4B (trục vuông góc)',
    notes: X['gear-box'].catalogue_misprints.map((m) => `Chỗ catalogue in có vẻ sai (giữ nguyên văn trong bảng): ${m}`) }));
  out.push(samyang('ns-screw-jack', null, { kind: 'Kích vít (screw jack)', name: 'Screw Jack', kiduco: ['hop-so-giam-toc-truc-vit-nang-ha-hop-so-samyang-screw-jack'], docs: [['database/sources/nara-samyang/gear-motor/samyang-screw-jack.pdf', 4, 'Screw Jack']], extracted: 'screw-jack', model_range: 'SJ32 – SJ190', notes: [] }));
  out.push(samyang('ns-sk-motor', 'sk-motor', { kind: 'Động cơ điện', name: 'Samyang Motor SK Series (động cơ cảm ứng 3 pha)', kiduco: ['dong-co-dong-sk-nara-samyang-motor-sk-series-han-quoc'] }));
  out.push(samyang('ns-sc-motor', 'sc-motor', { kind: 'Động cơ điện', name: 'Samyang Motor SC Series (động cơ cảm ứng 3 pha)', kiduco: ['dong-co-dong-sc-nara-samyang-motor-sc-series-han-quoc'],
    notes: ['Cột hệ số công suất của bảng SC ghi dạng số thập phân (vd. 0,79) dù tiêu đề ghi (%); giữ nguyên văn.'] }));
  for (const r of out) if (r.specifications.selection_kind === 'motor') {
    const t = S[r.specifications.research.incoming].tables[0];
    r.specifications.power_kw = range(t.rows.map((x) => x.power_kw));
    r.specifications.ratio = null;
    r.specifications.poles = uniqSort(t.rows.map((x) => x.poles));
    r.specifications.frames = [...new Set(t.rows.map((x) => x.frame))];
    r.specifications.selection_points = [];
  }
  return out;
}

/* ---------- Hyundai ---------- */
function hyundaiRecords() {
  const catSrc = { title: hy.catalogue.title, url: hy.catalogue.url, document: hy.catalogue.document, accessedAt: UPDATED, notes: hy.catalogue.note };
  const N = (s) => { const m = String(s || '').match(/\d+(?:[.,]\d+)?/); return m ? Number(m[0].replace(',', '.')) : null; };
  const recs = hy.models.map((m) => {
    const s = m.spec, c = m.catalogue;
    const hp = N(s['Công suất (HP)']);
    const poles = c ? { 3600: 2, 1800: 4, 1200: 6 }[c.rpm_sync] : N(s['Số cực (Pole)']);
    const kv = Object.entries(s).filter(([k]) => k !== 'Thương hiệu');
    return { schemaVersion: 1, id: `hyundai-${m.model.toLowerCase().replace(/\./g, '-')}`, categoryId: 'gear-motor', brandId: 'hyundai', name: `Động cơ điện Hyundai ${m.model}`, status: 'needs-review',
      specifications: {
        product_level: 'model', kind: 'Động cơ điện', model_range: m.model, gear_type: null,
        power_kw: { min: r2(hp * HP_KW), max: r2(hp * HP_KW), converted_from: `${hp} HP` }, hp, poles: poles ? [poles] : [], frames: [c ? c.frame : (s['Số khung (Frame)'] || '').replace(' ', '')],
        rated_rpm: N(s['Tốc độ đầy tải (Full Load Speed)']), sync_rpm: c ? c.rpm_sync : null, voltage: s['Điện áp hoạt động (Voltage)'] || null,
        efficiency_full_load_pct: N(s['Hiệu suất tải 100%']), enclosure: s['Loại vỏ'] || null, ratio: null, selection_kind: null, selection_points: [],
        kiduco_spec: kv, catalogue_row: c, kiduco_discrepancies: m.discrepancies, tables: [], research: { kiduco: m.url }
      },
      applications: [], sources: [kdSrc({ title: m.title, url: m.url }), ...(c ? [{ ...catSrc, page: c.page }] : [])],
      notes: [...m.discrepancies.map((d) => `Lệch giữa KIDUCO và catalogue: ${d} Số cực trong bộ lọc lấy theo catalogue.`), 'Động cơ NEMA (khung inch, 60 Hz); công suất kW quy đổi từ HP (× 0,7457).'],
      updatedAt: UPDATED, images: [] };
  });
  const rows = hy.catalogue.rows;
  const family = { schemaVersion: 1, id: 'hyundai-crown-triton-premium-efficiency', categoryId: 'gear-motor', brandId: 'hyundai', name: 'Hyundai Crown Triton Premium Efficiency — bảng mã catalogue', status: 'needs-review',
    specifications: { product_level: 'family', kind: 'Động cơ điện', model_range: `${rows.length} mã (HHI…)`, power_kw: { min: r2(Math.min(...rows.map((r) => r.hp)) * HP_KW), max: r2(Math.max(...rows.map((r) => r.hp)) * HP_KW), converted_from: `${Math.min(...rows.map((r) => r.hp))}–${Math.max(...rows.map((r) => r.hp))} HP` },
      poles: uniqSort(rows.map((r) => ({ 3600: 2, 1800: 4, 1200: 6 }[r.rpm_sync]))), frames: [...new Set(rows.map((r) => r.frame))], ratio: null, selection_kind: null, selection_points: [],
      tables: [{ title: 'Bảng mã Crown Triton (catalogue nhà phân phối)', document: hy.catalogue.document, columns: ['Mã', 'HP', 'kW (quy đổi)', 'v/ph đồng bộ', 'Điện áp', 'Khung', 'Dòng đầy tải (A)', 'Hiệu suất đầy tải (%)', 'Khối lượng (lb)', 'Kiểu vỏ', 'Trang'],
        rows: rows.map((r) => [r.model, String(r.hp), String(r2(r.hp * HP_KW)), String(r.rpm_sync), r.voltage, r.frame, String(r.fl_amps), String(r.fl_eff_pct), String(r.weight_lb), r.enclosure, String(r.page)]) }], research: {} },
    applications: [], sources: [catSrc], notes: ['Bảng mã của catalogue do nhà phân phối Mỹ đăng; KIDUCO hiện đăng 20 mã (bản ghi riêng). Mã có ở catalogue nhưng KIDUCO chưa đăng cần hỏi hàng.'], updatedAt: UPDATED, images: [] };
  return [family, ...recs];
}

/* ---------- Marzorati ---------- */
function marzoratiRecords() {
  const src = (s, page, title) => ({ title: `Marzorati — ${title} (catalogue tiếng Ý, marzorati.it)`, url: s.url, document: s.document, page, accessedAt: UPDATED });
  const fam = (key, title, sizePrefix) => {
    const s = mz.series[key];
    return { schemaVersion: 1, id: `marzorati-${key}`, categoryId: 'gear-motor', brandId: 'marzorati', name: `Hộp số góc côn Marzorati ${title}`, status: 'needs-review',
      specifications: { product_level: 'family', kind: 'Hộp số góc côn', gear_type: 'Bánh răng côn xoắn Gleason (rinvio angolare)', model_range: s.sizes.map((x) => sizePrefix + x).join(' · '),
        power_kw: range(s.rows.map((r) => r.thermal_kw_by_ambient_c['20']).filter(Number.isFinite)), ratio: { min: Math.min(...s.ratios), max: Math.max(...s.ratios), literal: s.ratios.join(' – '), includes_step_up: true },
        ratios: s.ratios, gammas: s.gammas, selection_kind: 'thermal', selection_points: s.rows.flatMap((r) => s.ratios.filter((i) => i >= 1).map((i) => ({ power_kw: r.thermal_kw_by_ambient_c['20'], ratio: i, frame: sizePrefix + r.size, capacity: true, torque_nm: r.gamma_n_torque_max_nm, page: s.pages.thermal }))),
        selection_conditions: 'Công suất truyền được theo giới hạn nhiệt ở 20 °C môi trường, hệ số sử dụng 40 % (catalogue); mô-men theo tốc độ xem đường cong trang ' + s.pages.curves + '.',
        tables: [
          { title: 'Công suất truyền được theo nhiệt độ môi trường (kW) — giới hạn nhiệt, hệ số sử dụng 40 %', page: s.pages.thermal, document: s.document, columns: ['Cỡ', ...[0, 10, 20, 30, 40, 50, 60].map((t) => `${t} °C`)], rows: s.rows.map((r) => [sizePrefix + r.size, ...[0, 10, 20, 30, 40, 50, 60].map((t) => String(r.thermal_kw_by_ambient_c[t] ?? '—'))]) },
          { title: 'Mô-men tối đa khi ghép nối tiếp (theo mỏi xoắn trục) và khối lượng', page: s.pages.torque, document: s.document, columns: ['Cỡ', 'Gamma N: trục (mm)', 'Gamma N: mô-men tối đa (N·m)', 'Gamma P: trục (mm)', 'Gamma P: mô-men tối đa (N·m)', 'Khối lượng gamma N (kg)'],
            rows: s.rows.map((r) => [sizePrefix + r.size, String(r.gamma_n_shaft_mm), String(r.gamma_n_torque_max_nm), String(r.gamma_p_shaft_mm), String(r.gamma_p_torque_max_nm), String(r.mass_kg)]) },
          { title: 'Tỉ số truyền i = n1 / n2', page: s.pages.order, document: s.document, columns: ['Tỉ số', 'Kiểu'], rows: s.ratios.map((i) => [String(i), i < 1 ? 'Tăng tốc (moltiplicazione)' : i === 1 ? '1 : 1' : 'Giảm tốc']) }
        ], literal: { technical: s.technical.literal }, research: { incoming: key } },
      applications: [], sources: [src(s, s.pages.order, `${title} — mã đặt hàng`), src(s, s.pages.thermal, `${title} — công suất nhiệt`), src(s, s.pages.torque, `${title} — mô-men, khối lượng`)],
      notes: ['Tỉ số < 1 là tăng tốc. Đường cong mô-men theo tốc độ trong catalogue là đồ thị, chưa số hóa — tra trang PDF.', 'KIDUCO có mục Marzorati nhưng chưa đăng sản phẩm; cần xác nhận dòng KIDUCO phân phối.'], updatedAt: UPDATED, images: [] };
  };
  const h = mz.series.hygienic;
  // Trang 9 "Tabella prestazioni": mô-men ra MT2max (N·m), tốc độ vào N1max (rpm), hiệu suất; RA2005 không có tỉ số 4 và 5.
  const hygSizes = ['RA2005', 'RA2010', 'RA2020', 'RA2040'];
  const hygRows = [['0.5', [11.5, 20, 49, 100], 1500, [0.98, 0.98, 0.98, 0.98]], ['0.66', [14.5, 41.5, 73, 131], 1500, [0.98, 0.99, 0.99, 0.99]], ['1', [30, 74, 138, 228], 3000, [0.99, 0.99, 0.99, 0.99]], ['1.5', [46, 84, 153, 286], 3000, [0.98, 0.99, 0.99, 0.99]],
    ['2', [28, 77, 133, 277], 3000, [0.98, 0.99, 0.99, 0.99]], ['3', [27, 77, 132, 277], 3000, [0.97, 0.98, 0.98, 0.98]], ['4', [null, 61, 108, 220], 3000, [null, 0.97, 0.97, 0.97]], ['5', [null, 61, 108, 220], 3000, [null, 0.96, 0.96, 0.96]]];
  const hygTable = { title: 'Mô-men ra tối đa, tốc độ vào tối đa và hiệu suất theo tỉ số', page: 9, document: h.document, columns: ['Tỉ số', 'Cỡ', 'Mô-men ra tối đa (N·m)', 'Tốc độ vào tối đa (rpm)', 'Hiệu suất'],
    rows: hygRows.flatMap(([i, mt, n, e]) => hygSizes.map((s, k) => [i, s, mt[k], n, e[k]]).filter((r) => r[2] !== null).map((r) => r.map(String))) };
  const hyg = { schemaVersion: 1, id: 'marzorati-hygienic', categoryId: 'gear-motor', brandId: 'marzorati', name: 'Hộp số góc côn Marzorati Hygienic (inox / vệ sinh)', status: 'needs-review',
    specifications: { product_level: 'family', kind: 'Hộp số góc côn', gear_type: 'Bánh răng côn, vỏ cho môi trường vệ sinh / ăn mòn', model_range: h.sizes_on_dimension_page.map((s) => 'RA ' + s).join(' · '),
      power_kw: null, ratio: { min: 0.5, max: 5, literal: '0.5 – 0.67 – 1 – 1.5 – 2 – 3 – 4 – 5', includes_step_up: true }, selection_kind: null, selection_points: [], tables: [hygTable], literal: { text: h.text_pages }, research: { incoming: 'hygienic' } },
    applications: [], sources: [{ title: 'Marzorati — Rinvii angolari Hygienic (catalogue tiếng Ý, marzorati.it)', url: h.url, document: h.document, page: 9, accessedAt: UPDATED }],
    notes: ['Catalogue không có bảng công suất (kW); chọn theo mô-men ra và tốc độ vào ở trang 9. Tốc độ vào là giới hạn tuyệt đối, phải kiểm tra theo mô-men thực và tuổi thọ yêu cầu.', 'Bảng trang 9 ghi tỉ số 0.66, mã đặt hàng cùng trang ghi 0.67. RA2005 không có tỉ số 4 và 5.'], updatedAt: UPDATED, images: [] };
  return [fam('ra', 'RA', 'RA'), fam('nra', 'NRA', 'NRA'), hyg];
}

/* ---------- TECO (catalogue Motovario — công ty con của TECO — đăng trên industrialproducts.teco.com.tw) ---------- */
const TECO_PAGE = 'https://industrialproducts.teco.com.tw/en/Products/Gear+Reducer/';
function tecoRecords() {
  const tc = read(path.join(IN, 'teco-catalogues.json'));
  const src = (s, page, title) => ({ title: `TECO — ${title}`, url: s.url, document: s.document, ...(page ? { page } : {}), accessedAt: tc.retrievedAt, notes: 'Catalogue in tên Motovario (công ty con của TECO), tải từ trang sản phẩm TECO.' });
  const web = (slug, title) => ({ title: `TECO — ${title} (trang sản phẩm)`, url: TECO_PAGE + slug, accessedAt: tc.retrievedAt });
  const sizeOf = (t) => t.replace(/^HA31\+|^HW0\d0\+/, '').split('/')[0];
  const FR = { b: ['Fr2 (a) (N)', 'Fr2 (b) (N)'], h: ['Fr2 (N)'], vsf: ['Fr2 (N)'] };
  const COND = {
    b: 'Bảng chọn động cơ giảm tốc của hãng theo công suất động cơ: n2 tốc độ ra, M2 mô-men ra, f.s. hệ số làm việc của tổ hợp (catalogue: luôn kiểm tra f.s. theo tải, giờ chạy, số lần khởi động — trang PDF 10). Fr2 (a) cho kiểu trục ra FD, FS, FP, SD, SS, SP, UC, UD, US, UP; Fr2 (b) cho FC, FL, FM, SC, SL, SM, UL, UM và B083UC Ø45 (trang PDF 101). Điểm gợi ý trong app chỉ lấy tổ hợp f.s. ≥ 1,0.',
    h: 'Bảng chọn động cơ giảm tốc của hãng theo công suất động cơ: n2 tốc độ ra, M2 mô-men ra, f.s. hệ số làm việc của tổ hợp (catalogue: luôn kiểm tra f.s. theo tải, giờ chạy, số lần khởi động — trang PDF 12), Fr2 tải hướng kính cho phép trên trục ra. Điểm gợi ý trong app chỉ lấy tổ hợp f.s. ≥ 1,0.',
    vsf: 'Bảng chọn động cơ giảm tốc trục vít của hãng theo công suất động cơ: n2 tốc độ ra, M2 mô-men ra, f.s. hệ số làm việc (kiểm tra theo trang PDF 7), Fr2 tải hướng kính cho phép trên trục ra ("/" là catalogue không ghi). Mã ghép "NMRV025/030" là hai cấp trục vít; "HA31+NMRV…" và "HW0x0+NMRV-P…" có cấp đầu bánh răng. Điểm gợi ý trong app chỉ lấy tổ hợp f.s. ≥ 1,0.'
  };
  const fam = ({ id, key, test, name, kind, gear_type, webSlug, webTitle, notes = [] }) => {
    const s = tc.series[key];
    const rows = s.rows.filter((r) => test(r.type));
    const kws = uniqSort(rows.map((r) => r.power_kw));
    const tables = kws.map((kw) => {
      const rs = rows.filter((r) => r.power_kw === kw);
      return { title: `Bảng chọn ${rs[0].power_text}`, page: rs[0].page, document: s.document, columns: ['n2 (v/ph)', 'M2 (N·m)', 'f.s.', 'i', 'Mã hộp số', 'Động cơ', ...FR[key]], rows: rs.map((r) => r.raw) };
    });
    const pts = rows.filter((r) => r.service_factor >= 1).map((r) => ({ power_kw: r.power_kw, ratio: r.ratio, frame: r.type, motor: r.motor, output_rpm: r.n2_rpm, torque_nm: r.m2_nm, service_factor: r.service_factor, page: r.page }));
    const sizes = [...new Set(rows.map((r) => sizeOf(r.type)))].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
    const pages = uniqSort(rows.map((r) => r.page));
    return { schemaVersion: 1, id, categoryId: 'gear-motor', brandId: 'teco', name, status: 'needs-review',
      specifications: { product_level: 'family', kind, gear_type, model_range: sizes.join(' · '), power_kw: range(kws), ratio: range(rows.map((r) => r.ratio)),
        torque_nm: range(rows.map((r) => r.m2_nm)), selection_kind: 'selection', selection_conditions: COND[key], selection_points: pts, tables,
        literal: null, research: { incoming: `teco-catalogues.json#series.${key}`, rows: rows.length, rows_below_sf1: rows.length - pts.length } },
      applications: [], sources: [src(s, pages[0], `${s.title}, bảng chọn trang ${pages[0]}–${pages[pages.length - 1]}`), web(webSlug, webTitle)],
      notes: [`Bảng chọn có ${rows.length} tổ hợp; ${rows.length - pts.length} tổ hợp có f.s. < 1,0 vẫn ghi trong bảng nhưng không dùng để gợi ý cỡ.`, 'Catalogue năm 2016; hỏi TECO / Motovario xác nhận mã còn sản xuất trước khi báo giá.', ...notes],
      updatedAt: '2026-12-09', images: [] };
  };
  const recs = [
    fam({ id: 'teco-ba-helical-bevel', key: 'b', test: (t) => /^BA\d/.test(t), name: 'Động cơ giảm tốc côn – trụ nghiêng TECO BA (vỏ hợp kim nhôm)', kind: 'Động cơ giảm tốc', gear_type: 'Bánh răng côn – trụ nghiêng (helical bevel), vỏ hợp kim nhôm', webSlug: 'Helical+Bevel+Gear+Reducer', webTitle: 'Helical Bevel Gear Reducer' }),
    fam({ id: 'teco-b-helical-bevel', key: 'b', test: (t) => /^B\d/.test(t), name: 'Động cơ giảm tốc côn – trụ nghiêng TECO B (vỏ gang)', kind: 'Động cơ giảm tốc', gear_type: 'Bánh răng côn – trụ nghiêng (helical bevel), vỏ gang', webSlug: 'Helical+Bevel+Gear+Reducer', webTitle: 'Helical Bevel Gear Reducer' }),
    fam({ id: 'teco-ha-helical', key: 'h', test: (t) => /^HA\d/.test(t), name: 'Động cơ giảm tốc đồng trục TECO HA (vỏ hợp kim nhôm)', kind: 'Động cơ giảm tốc', gear_type: 'Bánh răng trụ nghiêng đồng trục (helical coaxial), vỏ hợp kim nhôm', webSlug: 'Helical+Gear+Reducer', webTitle: 'Helical Gear Reducer' }),
    fam({ id: 'teco-h-helical', key: 'h', test: (t) => /^H\d/.test(t), name: 'Động cơ giảm tốc đồng trục TECO H (vỏ gang)', kind: 'Động cơ giảm tốc', gear_type: 'Bánh răng trụ nghiêng đồng trục (helical coaxial), vỏ gang', webSlug: 'Helical+Gear+Reducer', webTitle: 'Helical Gear Reducer' }),
    fam({ id: 'teco-nmrv-worm', key: 'vsf', test: (t) => !/NMRV-P/.test(t), name: 'Động cơ giảm tốc trục vít TECO NMRV', kind: 'Hộp số trục vít', gear_type: 'Trục vít – bánh vít NMRV (có kiểu hai cấp NMRV/NMRV và cấp đầu HA31)', webSlug: 'Worm+Gear+Reducer', webTitle: 'Worm Gear Reducer' }),
    fam({ id: 'teco-nmrv-power-worm', key: 'vsf', test: (t) => /NMRV-P/.test(t), name: 'Động cơ giảm tốc trục vít TECO NMRV-power', kind: 'Hộp số trục vít', gear_type: 'Trục vít – bánh vít NMRV-power (có kiểu hai cấp và cấp đầu HW)', webSlug: 'Worm+Gear+Reducer', webTitle: 'Worm Gear Reducer' })
  ];
  // PBH: hộp số công nghiệp cỡ lớn, không kèm động cơ — điểm chọn là công suất đầu vào cho phép Pn1 ở 1400 v/ph
  const p = tc.pbh;
  const N1 = 1400;
  const perf = p.performance.filter((r) => r.n1_rpm === N1);
  const ARR = { P1H: 'trục song song 1 cấp', P2H: 'trục song song 2 cấp', P3H: 'trục song song 3 cấp', P4H: 'trục song song 4 cấp', B2H: 'trục vuông góc 2 cấp', B3H: 'trục vuông góc 3 cấp', B4H: 'trục vuông góc 4 cấp' };
  const pbhTables = [{ title: 'Dải mô-men ra và tỉ số theo cỡ (tính ở 1400 v/ph)', page: p.range[0].page, document: p.document, columns: ['Kiểu', 'Cỡ', 'Mn2 tối đa (N·m)', 'i nhỏ nhất', 'i lớn nhất'], rows: p.range.map((r) => [r.type, r.size, ...r.raw.slice(1)]) },
    ...Object.keys(ARR).map((a) => {
      const rs = p.performance.filter((r) => r.arrangement === a);
      return { title: `${a} (${ARR[a]}): Mn2, i, Pn1, n2 theo cỡ và tốc độ vào`, page: rs[0].page, document: p.document, columns: ['Tốc độ vào n1 (v/ph)', 'Cỡ', 'Mn2 (N·m)', 'i', 'Pn1 (kW)', 'n2 (v/ph)'], rows: rs.map((r) => [String(r.n1_rpm), r.size, ...r.raw]) };
    })];
  recs.push({ schemaVersion: 1, id: 'teco-pbh', categoryId: 'gear-motor', brandId: 'teco', name: 'Hộp số công nghiệp TECO PBH (trục song song PH / trục vuông góc BH)', status: 'needs-review',
    specifications: { product_level: 'family', kind: 'Hộp số công nghiệp', gear_type: 'Bánh răng trụ nghiêng trục song song (PH) và côn – trụ nghiêng trục vuông góc (BH), 1–4 cấp',
      model_range: [...new Set(p.range.map((r) => `${r.type} ${r.size}`))].join(' · '), power_kw: range(perf.map((r) => r.pn1_kw)), ratio: range(p.range.flatMap((r) => [r.ratio_min, r.ratio_max])),
      torque_nm: range(p.range.map((r) => r.mn2_max_nm)), selection_kind: 'capacity',
      selection_conditions: `Pn1 là công suất đầu vào danh định của hộp số ở tốc độ vào ${N1} v/ph (bảng hiệu năng chương 7). Bảng đầy đủ có thêm 500, 700, 900, 1140, 1750 v/ph. Hệ số làm việc fs và giới hạn nhiệt Pth phải kiểm tra theo chương 2.4–2.5.`,
      selection_points: perf.map((r) => ({ power_kw: r.pn1_kw, ratio: r.ratio, frame: `${r.arrangement} ${r.size}`, capacity: true, torque_nm: r.mn2_nm, output_rpm: r.n2_rpm, page: r.page })),
      tables: pbhTables, literal: null, research: { incoming: 'teco-catalogues.json#pbh' } },
    applications: [], sources: [src(p, p.range[0].page, `${p.title}, dải cỡ trang ${p.range[0].page}`), src(p, perf[0].page, `${p.title}, bảng hiệu năng ${N1} v/ph`), web('Parallel+Helical+and+Bevel+Helical+Gear+Reducer', 'Parallel Helical and Bevel Helical Gear Reducer')],
    notes: ['Hộp số trần, lắp động cơ IEC qua mặt bích (bảng cấu hình trang PDF 16); động cơ có phanh khung lớn hơn IEC 180 phải hỏi hãng.'], updatedAt: '2026-12-09', images: [] });
  return recs;
}

function build() {
  const recs = [...samyangRecords(), ...hyundaiRecords(), ...marzoratiRecords(), ...tecoRecords()];
  for (const r of recs) {
    const im = images[r.id];
    if (im) r.images = [{ file: im.file, document: im.document, page: im.page, title: `${r.name} — ảnh trong tài liệu hãng (trang PDF ${im.page})`, retrievedAt: UPDATED }];
  }
  fs.writeFileSync(OUT, JSON.stringify(applyInBuilder('gear-motor', recs), null, 2) + '\n');
  const by = {};
  recs.forEach((r) => { by[r.brandId] = (by[r.brandId] || 0) + 1; });
  console.log(`Động cơ & hộp số: ${recs.length} bản ghi`, by, '; có ảnh', recs.filter((r) => r.images.length).length);
}

if (require.main === module) build();
module.exports = { build };
