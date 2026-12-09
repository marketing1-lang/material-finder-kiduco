'use strict';

/*
 * Dựng catalog Bạc lót tự bôi trơn từ hồ sơ Codex (database/_incoming/bushing/) — một chiều:
 *   node tools/build-bushing-catalog.js
 * Ra: database/catalogs/industrial/bushing/products.json. Thiết kế: docs/superpowers/specs/2026-11-30-bushing-design.md.
 * Chuẩn hóa: dạng bạc, nhóm vật liệu (material-groups.json), giới hạn vận hành theo TỪNG điều kiện bôi trơn (không gộp),
 * bảng cỡ giữ nguyên cột gốc + chỉ mục tìm cỡ [d, D, L, mã, bảng, cờ] (mm; inch quy đổi có cờ).
 * Không suy diễn; thiếu giá trị để trống. Áp sổ sửa tay trước khi ghi.
 */
const fs = require('node:fs');
const path = require('node:path');
const { applyInBuilder } = require('./lib/corrections.js');

const ROOT = path.resolve(__dirname, '..');
const IN = path.join(ROOT, 'database', '_incoming', 'bushing');
const OUT = path.join(ROOT, 'database', 'catalogs', 'industrial', 'bushing', 'products.json');
const read = (f) => JSON.parse(fs.readFileSync(path.join(IN, f), 'utf8'));
const UPDATED = '2026-11-30';

const groups = read('material-groups.json').groups;
const groupOf = Object.fromEntries(Object.entries(groups).flatMap(([k, g]) => g.ids.map((id) => [id, { key: k, label: g.label }])));
const images = fs.existsSync(path.join(IN, 'bushing-images.json')) ? read('bushing-images.json') : {};

/* ---------- số / đơn vị ---------- */
function parseNum(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  let s = String(v).replace(/[″"]/g, '').replace(/\s*(mm|in)\b/gi, '').trim();
  if (!s || /^[-–—]$/.test(s)) return null;
  let m = s.match(/^(\d+)[\s-]+(\d+)\/(\d+)$/); // 1-1/4, 1 1/4
  if (m) return Number(m[1]) + Number(m[2]) / Number(m[3]);
  m = s.match(/^(\d+)\/(\d+)$/);
  if (m) return Number(m[1]) / Number(m[2]);
  s = s.replace(/(\d)\s(?=\d{3}\b)/g, '$1').replace(',', '.');
  return /^-?\d*\.?\d+$/.test(s) ? Number(s) : null;
}
const isInchText = (v) => /\bin\b|″|"/.test(String(v || ''));

/* ---------- dạng bạc ---------- */
const FORM_VI = {
  sleeve: 'Bạc trụ', straight: 'Bạc trụ', 'Bạc trụ': 'Bạc trụ', flanged: 'Bạc có vành', 'Bạc có bích': 'Bạc có vành', 'two-hole-flanged': 'Bạc có vành', 'preloaded-two-hole-flanged': 'Bạc có vành', 'preloaded-flanged': 'Bạc có vành',
  'thrust-washer': 'Vòng chặn dọc trục', washer: 'Vòng chặn dọc trục', 'Vòng chặn dọc trục': 'Vòng chặn dọc trục', 'disc-spring': 'Vòng chặn dọc trục',
  'wear-plate': 'Tấm trượt', 'flat-plate': 'Tấm trượt', 'l-plate': 'Tấm trượt', strip: 'Tấm trượt', 'Tấm trượt': 'Tấm trượt', 'Dải vật liệu': 'Tấm trượt',
  'flanged-guide': 'Bạc dẫn hướng', 'sleeve-guide': 'Bạc dẫn hướng', 'Bạc dẫn hướng': 'Bạc dẫn hướng', 'guide-ring': 'Bạc dẫn hướng',
  'guide-rail': 'Ray dẫn hướng', 'machinable-guide-rail': 'Ray dẫn hướng', preloaded: 'Bạc trụ'
};
function formsOf(p, tables) {
  const out = new Set();
  if (p.form && FORM_VI[p.form]) out.add(FORM_VI[p.form]);
  for (const t of tables) {
    const tt = `${t.title || ''}`.toLowerCase();
    if (/flange|bích|egf|fdu/.test(tt)) out.add('Bạc có vành');
    else if (/thrust|thust|washer|vòng chặn|egw/.test(tt)) out.add('Vòng chặn dọc trục');
    else if (/strip|tấm|egs/.test(tt)) out.add('Tấm trượt');
    else if (/bush|bạc|egb/.test(tt)) out.add('Bạc trụ');
  }
  return out.size ? [...out] : ['Bạc trụ'];
}

/* ---------- chỉ mục tìm cỡ ---------- */
const BORE = ['d', 'd1', 'Di', 'Di [mm]', 'Di C10', 'Di H8', 'Inner diameter [mm]', 'D i Ød', 'Ød', 'Ød G7', 'Ød (H7)', 'Shaft D s', 'Shaft D s h8'];
const OUTER = ['D', 'd2', 'Do', 'Do s8', 'Do p7', 'Do [mm]', 'Outer diameter [mm]', 'D o ØD', 'D O ØD', 'ØD', 'ØD h6', 'ØD (js6)', 'Housing D H H7', 'Housing H7 D h', 'Housing D H', 'Housing D h'];
const LEN = ['L', 'B', 'b1', 'Width [mm]', 'B h13', 'B h12', 'B [mm]', 'B recom.'];
const BORE_IN = ['Di [in]', 'd_in'], OUTER_IN = ['Do [in]', 'D_in'], LEN_IN = ['B [in]', 'B_in'];
const CODE = ['partNo', 'Part Number', 'Designation', 'Standard No.', 'Code'];
const colKey = (c) => (typeof c === 'string' ? c : c.key);
const colLabel = (c) => (typeof c === 'string' ? c : c.label || c.key);
const pick = (vals, names) => { for (const n of names) if (vals[n] !== undefined && vals[n] !== null && vals[n] !== '') return vals[n]; return null; };

function tableRole(t) {
  const s = `${t.title || ''} ${t.revision || ''}`;
  return /2016|ấn bản cũ|older/i.test(s) ? 'older-edition' : 'current';
}
function tableInch(t) {
  return /in(ch)?\b|hệ inch|imperial/i.test(`${t.title || ''} ${t.unit || ''} ${t.unitSystem || ''}`) && !/metric|hệ mét/i.test(t.title || '');
}
function indexRows(p, t, ti, familyMadeToOrder) {
  const rows = [];
  const keys = (t.columns || []).map(colKey);
  const lCols = keys.filter((k) => /^L\s?\d+$/.test(k)); // ma trận chiều dài (KIDUCO)
  const inchTable = tableInch(t);
  for (const r of t.rows || []) {
    const v = r.values || {};
    let d = parseNum(pick(v, BORE)), D = parseNum(pick(v, OUTER)), L = parseNum(pick(v, LEN));
    let inch = inchTable || [pick(v, BORE), pick(v, OUTER)].some(isInchText);
    if (d === null && pick(v, BORE_IN) !== null) { d = parseNum(pick(v, BORE_IN)); D = parseNum(pick(v, OUTER_IN)); L = parseNum(pick(v, LEN_IN)); inch = true; }
    if (d === null) continue;
    const conv = (x) => (x === null ? null : inch ? Math.round(x * 25.4 * 1000) / 1000 : x);
    const flags = [inch ? 'inch' : '', (v.madeToOrder || familyMadeToOrder) ? 'made-to-order' : '', tableRole(t) === 'older-edition' ? 'older-edition' : ''].filter(Boolean).join(',');
    let code = String(pick(v, CODE) || r.size || '').trim();
    if (!code || /^[\d.,]+$/.test(code)) code = `${p.model} ${[pick(v, BORE), pick(v, OUTER), pick(v, LEN)].filter((x) => x !== null).map((x) => String(x).replace(/\s*mm$/, '')).join(' × ')}`; // bảng không có cột mã (vd. GGB-DB)
    if (lCols.length) {
      for (const k of lCols) if (v[k]) rows.push([conv(d), conv(D), conv(parseNum(k.replace(/^L\s?/, ''))), `${p.model} ${String(v[k]).trim()}`, ti, flags]);
    } else rows.push([conv(d), conv(D), conv(L), code, ti, flags]);
  }
  return rows;
}

/* ---------- giới hạn vận hành ---------- */
const LUB_SKF = { dry: 'khô', 'grease-or-oil': 'mỡ hoặc dầu', 'oil-impregnated': 'ngậm dầu', 'initial-grease': 'mỡ ban đầu' };
const lubClass = (l) => (/khô|dry/i.test(l || '') ? 'dry' : 'lubricated');
const cond = (o) => ({ lubrication: o.lubrication, lub_class: o.cls === undefined ? lubClass(o.lubrication) : o.cls, p_max_mpa: o.p ?? null, p_static_max_mpa: o.ps ?? null, v_max_m_s: o.v ?? null, pv_max: o.pv ?? null, temp_c: o.t || null, friction: o.f || null, literal: (o.lit || []).filter(Boolean), source: o.source || null });

function limitsSkf(s) {
  const ol = s.operating_limits || {};
  const lub = LUB_SKF[(s.lubrication || {}).mode] || (s.lubrication || {}).mode || '';
  return [cond({ lubrication: lub, p: ol.dynamic_specific_load_max_mpa, ps: ol.static_specific_load_max_mpa, v: ol.sliding_speed_m_s ? ol.sliding_speed_m_s.max : null, pv: ol.pv_max_mpa_m_s, t: ol.temperature_c, f: ol.friction_coefficient && `${ol.friction_coefficient.min}–${ol.friction_coefficient.max}`,
    lit: [ol.dynamic_specific_load_condition && `Tải động: ${ol.dynamic_specific_load_condition}`, ol.sliding_speed_condition && `Tốc độ: ${ol.sliding_speed_condition}`, (s.lubrication || {}).conditions], source: s.operating_limits_source })];
}
function limitsList(s, src) { // GGB / Schaeffler: danh sách điều kiện + tải / nhiệt độ theo vật liệu
  // Bảng theo cấp hợp kim (GGB-DB): nguồn không ghi điều kiện bôi trơn của V / PV nên không gán khô hay bôi trơn (cls null).
  if (s.operating_limits_by_grade) return s.operating_limits_by_grade.map((g) => cond({ lubrication: `${g.grade} (nút ${g.solid_lubricant})`, cls: null, p: g.dynamic_specific_load_max_mpa, ps: g.static_specific_load_max_mpa, v: g.sliding_speed_max_m_s, pv: g.pv_max_mpa_m_s, t: g.temperature_c, f: g.coefficient_of_friction_dry && `${g.coefficient_of_friction_dry} (khô)`,
    lit: [`Hợp kim ${g.astm_alloy}`], source: src }));
  return (s.operating_limits || []).map((o) => cond({ lubrication: String(o.lubrication || '').toLowerCase(), p: s.dynamic_specific_load_max_mpa, ps: s.static_specific_load_max_mpa, v: o.sliding_speed_max_m_s, pv: o.pv_max_mpa_m_s, t: s.temperature_c, f: o.coefficient_of_friction,
    lit: ['Tải động / tĩnh và nhiệt độ là giới hạn của vật liệu (không riêng điều kiện này).', o.pv_max_short_period_mpa_m_s ? `PV ngắn hạn tối đa ${o.pv_max_short_period_mpa_m_s} MPa·m/s` : ''], source: src }));
}
function limitsIgus(s, src) {
  const ol = s.operating_limits || {};
  const sp = ol.permanent_surface_speed_m_s || {};
  return [cond({ lubrication: 'khô', p: ol.surface_pressure_at_20c_max_mpa, v: sp.rotating ?? null, pv: ol.pv_dry_max_mpa_m_s, t: ol.temperature_c,
    lit: [ol.surface_pressure_basis, `Tốc độ liên tục: quay ${sp.rotating ?? '—'} · lắc ${sp.oscillating ?? '—'} · tịnh tiến ${sp.linear ?? '—'} m/s (lọc dùng tốc độ quay).`, ol.surface_speed_condition,
      ol.historical_pv_dry ? `PV khô theo catalogue Mỹ 2016: ${ol.historical_pv_dry.asPublished} ${ol.historical_pv_dry.unit} (≈ ${ol.historical_pv_dry.converted_mpa_m_s} MPa·m/s, quy đổi; ấn bản cũ — không dùng để lọc).` : ''], source: src })];
}
function limitsOiles(grade) {
  if (!grade) return [];
  return grade.operatingRanges.map((r) => cond({ lubrication: String(r.lubrication).toLowerCase(), p: r.maxPressure_mpa, ps: grade.pressureForStaticCondition_mpa, v: r.maxSpeed_m_s, pv: r.maxPV_mpa_m_s, t: r.temperature_c, lit: grade.notes, source: grade.source }));
}
function limitsKiduco(g) {
  if (!g || !g.operatingLimits) return [];
  const o = g.operatingLimits, src = g.sources && g.sources[0] ? { title: g.sources[0].title, url: g.sources[0].url } : null;
  if (o.byMaterial) return o.byMaterial.flatMap((m) => { // CNP-JDB: giới hạn theo cấp vật liệu, chỉ JDB-10 ghi riêng tốc độ khô / dầu
    const c = { p: m.dynamicLoadPressure_n_mm2, pv: m.pvLimit_n_mm2_m_s, t: { min: null, max: m.temperatureMax_c }, source: src, lit: ['Chỉ áp dụng khi đã xác nhận đúng cấp vật liệu này. Số trên trang KIDUCO (nhà phân phối) — cần hãng xác nhận.'] };
    return m.slidingSpeedUnspecified_m_s != null ? [cond({ ...c, lubrication: m.grade, cls: null, v: m.slidingSpeedUnspecified_m_s })]
      : [cond({ ...c, lubrication: `${m.grade} · khô`, v: m.slidingSpeedDry_m_s }), cond({ ...c, lubrication: `${m.grade} · dầu`, v: m.slidingSpeedOil_m_s })];
  });
  const p = o.loadPressureDynamic_n_mm2 ?? o.loadPressureUnspecified_n_mm2 ?? null;
  const base = { p, ps: o.loadPressureStatic_n_mm2, t: o.temperature_c, f: o.frictionCoefficient && `${o.frictionCoefficient.min}–${o.frictionCoefficient.max}`, source: src };
  const out = [];
  const lit = ['Số trên trang KIDUCO (nhà phân phối) — cần hãng xác nhận.', o.loadPressureOscillating_n_mm2 ? `Tải khi lắc: ${o.loadPressureOscillating_n_mm2} N/mm²` : '', o.loadPressureVeryLowSpeed_n_mm2 ? `Tải ở tốc độ rất thấp: ${o.loadPressureVeryLowSpeed_n_mm2} N/mm²` : '', o.pvDryContinuousSourceText || '', o.slidingSpeedHydrodynamicSourceText || ''];
  if (o.pvDry_n_mm2_m_s != null || o.slidingSpeedDry_m_s != null || o.pvDryShortTerm_n_mm2_m_s != null) out.push(cond({ ...base, lubrication: 'khô', v: o.slidingSpeedDry_m_s, pv: o.pvDry_n_mm2_m_s ?? null, lit: [...lit, o.pvDryShortTerm_n_mm2_m_s ? `PV khô ngắn hạn: ${o.pvDryShortTerm_n_mm2_m_s} N/mm²·m/s (không dùng để lọc)` : ''] }));
  if (o.slidingSpeedGrease_m_s != null || o.pvGrease_n_mm2_m_s != null) out.push(cond({ ...base, lubrication: 'mỡ', v: o.slidingSpeedGrease_m_s, pv: o.pvGrease_n_mm2_m_s ?? null, lit }));
  if (o.slidingSpeedOil_m_s != null || o.pvOil_n_mm2_m_s != null) out.push(cond({ ...base, lubrication: 'dầu', v: o.slidingSpeedOil_m_s, pv: o.pvOil_n_mm2_m_s ?? null, lit }));
  return out;
}

/* ---------- nguồn ---------- */
function normSource(s, fallbackTitle) {
  if (!s) return null;
  const url = s.url && /^https?:/.test(s.url) ? s.url : null;
  const document = s.document || s.localPath || null;
  if (!url && !(document && /\.pdf$/i.test(document))) return null;
  return { title: s.title || fallbackTitle, ...(url ? { url } : {}), ...(document && /\.pdf$/i.test(document) ? { document } : {}), ...(s.page ? { page: Number.isInteger(s.page) ? s.page : null } : {}), ...(s.revision ? { notes: `Ấn bản ${s.revision}` } : {}), accessedAt: UPDATED };
}

/* ---------- yêu cầu bề mặt trục (đọc từ catalogue hãng trong database/sources) ---------- */
const SKF_CAT = { title: 'SKF bushings, thrust washers and strips · Application recommendations', url: 'https://cdn.skfmediahub.skf.com/api/public/0901d19680090e01/pdf_preview_medium/0901d19680090e01_pdf_preview_medium.pdf' };
const HG1 = { title: 'Schaeffler HG 1 · Plain Bearings', url: 'https://medias-library.schaeffler-cdn.com/hcms/v4.1/entity/file/292954/storage/MDI5Mjk1NC8wL21hc3Rlci8vLzMwNDAwNjE0' };
const IGLIDE = { title: 'iglide bearings 2021 catalog · Shaft materials', url: 'https://blog.igus.ca/wp-content/uploads/2021/08/iglide-bearings-2021-catalog.pdf' };
const ELGO = { roughness_rz: 'Rz 1 (khuyến nghị); tránh trên Rz 4', hardness_hrc: '≥ 55 khi tải lớn', source: { ...HG1, page: 95 } };
// SKF: [mẫu ID, dung sai trục, Ra, HB, trang]. Ống POM: trang 13 ghi f7 – h8, bảng tổng trang 20 ghi h7 – h8.
const SKF_SHAFT = [[/^skf-solid-/, 'e7 – e8', '0 – 1.0', '165 – 400', 5], [/^skf-sintered-/, 'f7 – f8', '0.2 – 0.8', '200 – 300', 7], [/^skf-wrapped-/, 'e7 – f8', '0.4 – 0.8', '150 – 400', 9],
  [/^skf-ptfe-/, 'f7 – h8', '0 – 0.4', '300 – 600', 11], [/^skf-pom-/, 'f7 – h8 (trang 13); h7 – h8 (bảng tổng trang 20)', '0 – 0.8', '150 – 600', 13], [/^skf-polyamide-/, 'h8 – h9', '0 – 0.8', '100 – 300', 15], [/^skf-filament-/, 'h8', '0.2 – 0.4', '> 490', 17]];
const E40_SHAFT = { roughness_rz: 'Rz 2 – Rz 3 (chạy khô, tuổi thọ tốt nhất)', source: { ...HG1, page: 303 }, hardness_hrc: 'ít nhất 25 – 50 khi tải lớn', hardness_source: { ...HG1, page: 63 } };
// Oiles: ký hiệu nhám 1.6 ở trục, 6.3 ở lỗ lắp và dung sai in trên bản vẽ từng loại. Tấm, ray, vòng chặn không có trục nên để trống.
const OILES_PDF = (file, page) => ({ title: `Oiles ${file.toUpperCase().replace('OILES-', '')}`, url: `https://www.oiles.co.jp/en/products/bearing/${/sl4|500sp5/.test(file) ? 'assets' : 'files'}/${file}_en.pdf`, page });
const OILES_D8 = 'd8 (thông thường, tải cao); e7 (thông thường, tải thấp); f7 (chính xác cao)';
const OILES_SHAFT = {
  'oiles-spb': [OILES_D8, 'oiles-500sp1-sl1', 2], 'oiles-spf': [`${OILES_D8}; g6 (chính xác cao, chạy gián đoạn)`, 'oiles-500sp1-sl1', 5], 'oiles-spfg': [`${OILES_D8}; g6 (chính xác cao, chạy gián đoạn)`, 'oiles-500sp1-sl1', 6],
  'oiles-spbl': ['d8 (thông thường); b9 (tải cao và dưới nước)', 'oiles-500sp1-sl4', 2], 'oiles-sp5b': [OILES_D8, 'oiles-500sp5-sl1', 1], 'oiles-sprb': [OILES_D8, 'oiles-500spr-sl1', 1],
  'oiles-sgf': [null, 'oiles-500sp1-sl1', 8], 'oiles-sgb': [null, 'oiles-500sp1-sl1', 8] // bản vẽ chỉ ghi lỗ lắp
};
function shaftSurface(id) {
  if (OILES_SHAFT[id]) {
    const [shaft, file, page] = OILES_SHAFT[id];
    const source = OILES_PDF(file, page);
    return { source, fit: { ...(shaft ? { shaft } : {}), housing: 'H7, nhám 6.3 µm', source }, ...(shaft ? { roughness_ra: '1.6' } : {}) };
  }
  const skf = SKF_SHAFT.find(([re]) => re.test(id));
  if (skf) return { roughness_ra: skf[2], hardness_hb: skf[3], source: { ...SKF_CAT, page: skf[4] }, ...(/-(straight|flanged)$/.test(id) ? { fit: { shaft: skf[1], housing: 'H7', source: { ...SKF_CAT, page: skf[4] } } } : {}) };
  if (id === 'ina-e40' || id === 'ina-e40-b') return E40_SHAFT;
  if (id === 'ina-e50') return { roughness_rz: 'Rz 2 – Rz 3 (tuổi thọ tốt nhất)', source: { ...HG1, page: 361 } };
  if (id === 'ina-elgotex' || id === 'ina-elgoglide') return ELGO; // ELGOTEX-WA: hãng không nêu riêng, để trống
  if (id === 'igus-j-disc-spring') return null; // lò xo đĩa, không phải bề mặt trượt trên trục
  if (/^igus-g-/.test(id)) return { roughness_ra: '0.8 (trục mài)', source: { ...IGLIDE, page: 72 } };
  if (/^igus-g1-/.test(id)) return { roughness_ra: '0.8 (trục mài)', source: { ...IGLIDE, page: 98 } };
  if (/^igus-j-/.test(id)) return { roughness_ra: '0.1 – 0.3 (trục mài)', source: { ...IGLIDE, page: 178 } };
  return null;
}

/* ---------- bản ghi ---------- */
const BRANDS = { kiduco: 'kiduco', oiles: 'oiles', skf: 'skf', ggb: 'ggb', schaeffler: 'schaeffler', igus: 'igus' };
function record(brand, p, ctx) {
  const s = p.specifications || {};
  const rawTables = [s.catalogue_size_table, ...(s.additional_size_tables || [])].filter(Boolean);
  const familyMTO = (p.notes || []).some((n) => /đặt theo yêu cầu|theo đơn đặt hàng|made to order/i.test(n));
  const tables = rawTables.map((t, i) => {
    const cols = (t.columns || []).map((c) => colLabel(c));
    const keys = (t.columns || []).map(colKey);
    const docSrc = ctx.docSource(t);
    return { title: t.title || (i === 0 ? 'Bảng cỡ catalogue' : `Bảng cỡ ${i + 1}`), role: tableRole(t), unit_system: tableInch(t) ? 'inch' : 'metric', columns: ['Mã / cỡ', ...cols],
      rows: (t.rows || []).map((r) => [String(r.size || ''), ...keys.map((k) => { const v = (r.values || {})[k]; return v === null || v === undefined ? '' : String(v); })]),
      notes: [].concat(t.notes || []).concat((t.reviewFlags || []).map((f) => (typeof f === 'string' ? f : `${f.size ? `Mã ${f.size}` : `Hàng ${f.sourceRow}`}: ${f.reason || f.note} ${(f.values || []).join(', ')}`.trim()))).filter(Boolean), source: docSrc };
  });
  const sizeIndex = rawTables.flatMap((t, i) => indexRows(p, t, i, familyMTO));
  const ds = sizeIndex.filter((r) => !/inch/.test(r[5])).map((r) => r[0]).filter(Number.isFinite);
  const range = (arr) => (arr.length ? { min: Math.min(...arr), max: Math.max(...arr) } : null);
  const g = groupOf[p.id];
  const limits = ctx.limits(p, s);
  const sources = [...(p.sources || []).map((x) => normSource(x, `${p.name}`)).filter(Boolean)];
  if (!sources.length) sources.push(...ctx.fallbackSources);
  const surface = shaftSurface(p.id) || {};
  for (const x of [surface.source, surface.hardness_source]) if (x && !sources.some((y) => y.page === x.page && String(y.url).split('#')[0] === x.url)) sources.push({ ...x, accessedAt: '2026-12-09' });
  const img = images[p.id];
  return {
    schemaVersion: 1, id: p.id, categoryId: 'bushing', brandId: BRANDS[brand], name: p.name, model: p.model || p.series || p.id, status: 'needs-review',
    specifications: {
      product_level: 'family', forms: formsOf(p, rawTables), material: ctx.material(p, s), material_group: g.key, material_group_label: g.label,
      lubrication: s.lubrication ? { mode: s.lubrication.mode, label: LUB_SKF[s.lubrication.mode] || s.lubrication.mode, conditions: s.lubrication.conditions || null } : null,
      operating_limits: limits,
      dimensions_mm: { d: range(ds), D: range(sizeIndex.filter((r) => !/inch/.test(r[5])).map((r) => r[1]).filter(Number.isFinite)), L: range(sizeIndex.filter((r) => !/inch/.test(r[5])).map((r) => r[2]).filter(Number.isFinite)) },
      has_inch: sizeIndex.some((r) => /inch/.test(r[5])),
      size_tables: tables, size_index: sizeIndex,
      kiduco_discrepancies: ctx.discrepancies(p), manufacturer_refs: (p.manufacturerReferences || []).map((m) => ({ documentId: m.documentId, pdfPages: m.pdfPages || null, notes: m.notes || '' })),
      fit: s.fit_reference || s.mounting_fit || s.reference_fits || surface.fit || null, shaft_roughness_ra_um: s.shaft_roughness_ra_um ?? surface.roughness_ra ?? null, shaft_hardness_hb: s.shaft_hardness_hb ?? surface.hardness_hb ?? null,
      ...(surface.roughness_rz ? { shaft_roughness_rz_um: surface.roughness_rz } : {}), ...(surface.hardness_hrc ? { shaft_hardness_hrc: surface.hardness_hrc } : {}), ...(surface.source ? { shaft_surface_source: surface.source } : {}), ...(surface.hardness_source ? { shaft_hardness_source: surface.hardness_source } : {}),
      research: { incoming: ctx.file }
    },
    applications: p.applications || [], sources, notes: [...(p.notes || [])], updatedAt: UPDATED,
    images: img ? [{ file: img.file, ...(img.pageUrl ? { pageUrl: img.pageUrl } : { document: img.document, page: img.page }), title: `${p.name} — ${img.kind === 'technical-drawing' ? 'bản vẽ' : 'ảnh'} của hãng / nhà phân phối`, kind: img.kind, retrievedAt: UPDATED }] : []
  };
}

function build() {
  const out = [];
  // KIDUCO
  const kid = read('kiduco-bushing-research.json');
  const ver = read('kiduco-verification-research.json');
  const kGroup = {}; for (const g of ver.distributorMaterialGroups) for (const id of g.appliesToProductIds) kGroup[id] = g;
  const kDisc = (p) => [
    ...ver.materialDiscrepancies.filter((m) => m.models.some((x) => x.startsWith(p.model))).map((m) => m.note),
    ...ver.sizeTableReview.filter((r) => r.productId === p.id).map((r) => r.note)
  ];
  for (const p of kid.products) out.push(record('kiduco', p, { file: 'kiduco-bushing-research.json', material: (x) => (kGroup[x.id] ? (kGroup[x.id].materialStructure || []).join(' ') : ''), limits: (x) => limitsKiduco(kGroup[x.id]), discrepancies: kDisc, docSource: (t) => (t.sourceUrl ? { title: 'Trang sản phẩm KIDUCO', url: t.sourceUrl } : null), fallbackSources: [] }));
  // Oiles
  const oi = read('oiles-500sp-research.json');
  const grade = Object.fromEntries(oi.materialGrades.map((g) => [g.model, g]));
  const oDoc = Object.fromEntries((oi.documents || []).map((d) => [d.id, d]));
  for (const p of oi.products) out.push(record('oiles', p, { file: 'oiles-500sp-research.json', material: (x) => (grade[x.series] || {}).material || '', limits: (x) => limitsOiles(grade[x.series]), discrepancies: () => [],
    docSource: (t) => { const d = oDoc[t.documentId] || {}; return { title: d.title || t.documentId, url: d.url || null, document: d.document || d.localPath || null, page: t.page || null }; }, fallbackSources: [] }));
  // SKF / GGB / Schaeffler / igus
  const simple = [['skf', 'skf-bushings-research.json', (p, s) => limitsSkf(s)], ['ggb', 'ggb-bushing-research.json', (p, s) => limitsList(s, normSource(s.source || (s.operating_limits_by_grade && p.sources[0]), p.name) || null)],
    ['schaeffler', 'schaeffler-bushing-research.json', (p, s) => limitsList(s, (p.sources && normSource(p.sources[0], p.name)) || null)], ['igus', 'igus-iglidur-research.json', (p, s) => limitsIgus(s, (p.sources && normSource(p.sources[0], p.name)) || null)]];
  for (const [brand, file, lim] of simple) {
    const d = read(file);
    for (const p of d.products) out.push(record(brand, p, { file, material: (x, s) => s.material || '', limits: lim, discrepancies: () => [],
      docSource: (t) => ({ title: t.title || 'Bảng cỡ của hãng', url: (typeof t.page === 'string' && /^https?:/.test(t.page) ? t.page : t.sourceUrl) || null, page: Number.isInteger(t.page) ? t.page : null }), fallbackSources: [] }));
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, `${JSON.stringify(applyInBuilder('bushing', out), null, 2)}\n`);
  const by = {}; out.forEach((r) => { by[r.brandId] = (by[r.brandId] || 0) + 1; });
  console.log(`Bạc lót: ${out.length} họ`, by, `; ${out.reduce((a, r) => a + r.specifications.size_index.length, 0)} hàng tìm cỡ; ${out.filter((r) => r.images.length).length} có ảnh; ${out.filter((r) => r.specifications.operating_limits.length).length} có giới hạn`);
}

if (require.main === module) build();
module.exports = { build, parseNum, indexRows };
