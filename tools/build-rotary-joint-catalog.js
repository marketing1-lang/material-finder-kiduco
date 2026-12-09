'use strict';

/*
 * Đưa lô nghiên cứu khớp nối xoay (database/_incoming/rotary-joint/) vào catalog — chạy khi nhập / nhập lại lô:
 *   node tools/build-rotary-joint-catalog.js            # ghi products.json + danh sách ảnh cần cắt
 *   node tools/build-rotary-joint-catalog.js --check    # chỉ in tóm tắt
 * Ra: database/catalogs/industrial/rotary-joint/products.json (một bản ghi = một họ / series),
 *     database/_incoming/rotary-joint/image-crops.json (ảnh trong catalogue PDF cần cắt bằng tools/crop-rotary-joint-images.py).
 * Thiết kế: docs/superpowers/specs/2026-11-26-rotary-joint-app-design.md.
 * Giới hạn vận hành bóc theo quy tắc trong tools/lib/rotary-joint-limits.js; chỗ quy tắc không đọc đúng sửa trong
 * database/_incoming/rotary-joint/operating-limits-review.json (có lý do và nguồn). Không suy đoán thông số.
 */
const fs = require('node:fs');
const path = require('node:path');
const { applyInBuilder } = require('./lib/corrections.js'); // sổ sửa tay: áp lại trước khi ghi products.json
const L = require('./lib/rotary-joint-limits.js');

const ROOT = path.resolve(__dirname, '..');
const INCOMING = path.join(ROOT, 'database', '_incoming', 'rotary-joint');
const CATALOG = path.join(ROOT, 'database', 'catalogs', 'industrial', 'rotary-joint');
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const UPDATED = '2026-11-26';

const BRANDS = [
  { file: 'kjc-research.json', brandId: 'kjc', kind: 'kjc' },
  { file: 'tengzhou-daxuan-research.json', brandId: 'tengzhou-daxuan', kind: 'daxuan' },
  { file: 'deublin-research.json', brandId: 'deublin', kind: 'deublin' }
];
const KIDUCO_TITLE = { 'kiduco-rotary-category': 'KIDUCO — Khớp nối xoay', 'kiduco-kjc-category': 'KIDUCO — Khớp nối xoay Rotary Joint KJC' };
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const MEDIUM_LABEL_ORDER = ['steam', 'hot-water', 'water', 'thermal-oil', 'hydraulic-oil', 'coolant', 'air', 'mql', 'vacuum', 'gas', 'other'];

/* ---------- nguồn ---------- */
function sourceIndex(ledger, index) {
  const map = new Map();
  for (const s of [...(ledger.officialSources || []), ...(index.commercialSourceInventory || [])]) map.set(s.sourceId, s);
  return map;
}
function toSource(ref, sources, brand) {
  const s = sources.get(ref.sourceId) || {};
  const page = Number.isInteger(ref.pdfPage) && ref.pdfPage > 0 ? ref.pdfPage : null;
  const notes = [];
  if (ref.printedPage && String(ref.printedPage) !== String(ref.pdfPage)) notes.push(`trang in ${ref.printedPage}`);
  if (ref.section) notes.push(clean(ref.section).slice(0, 160));
  if (brand === 'tengzhou-daxuan' && !/kiduco/.test(ref.sourceId)) notes.push('gian hàng chính thức của hãng trên made-in-china.com');
  if (/kiduco/.test(ref.sourceId)) notes.push('KIDUCO: xác nhận đang bán, không dùng làm nguồn thông số');
  const url = s.finalUrl || s.url || ref.url || null;
  return {
    title: KIDUCO_TITLE[ref.sourceId] || clean(s.title || ref.title || ref.sourceId),
    ...(url ? { url } : {}),
    ...(s.archivePath ? { document: s.archivePath } : {}),
    page,
    accessedAt: s.retrievedAt || s.accessedAt || '2026-11-20',
    ...(notes.length ? { notes: notes.join('; ') } : {}),
    sourceId: ref.sourceId
  };
}
function dedupeSources(list) {
  const seen = new Set();
  return list.filter((s) => { const k = `${s.sourceId}|${s.page}`; if (seen.has(k)) return false; seen.add(k); return true; });
}

/* ---------- bảng nguyên văn ---------- */
function literalTable(t, extra = {}) {
  const src = t.source || {};
  return {
    id: t.id || t.tableId,
    title: clean(t.title || t.scope || src.section || '') || null,
    role: t.role || t.kind || null,
    source_id: src.sourceId || null,
    page: Number.isInteger(src.pdfPage) ? src.pdfPage : null,
    printed_page: src.printedPage ?? null,
    columns: Array.isArray(t.columns) && t.columns.some(Boolean) ? t.columns.map((c) => clean(c)) : null,
    rows: (t.rows || []).map((r) => ({ id: r.rowId || String(r.row), cells: (r.cells || []).map((c) => (typeof c === 'object' && c ? String(c.text ?? '') : c == null ? '' : String(c))) })),
    ...(t.conditions && t.conditions.length ? { conditions: t.conditions } : {}),
    ...(t.unitLiteral ? { unit: t.unitLiteral } : {}),
    ...extra
  };
}

/* ---------- số đường, kiểu kết nối, cỡ ---------- */
function passagesOf(text, ranges) {
  const s = String(text);
  const out = new Set();
  if (/\bmono\s?flow\b|\bsingle\b|one passage|1 passage|monoflow|\bsingle passage/i.test(s)) out.add(1);
  if (/\bduo\s?flow\b|\bduplex\b|double passage|two passage|2 passages?|2 flow passage|deu-plex|\bdual passage/i.test(s)) out.add(2);
  for (const m of s.matchAll(/\b([3-9]|1\d)\s*(?:-|\s)?(?:passages?|channels?|ports?)\b/gi)) out.add(Number(m[1]));
  if (/multi[- ]?(passage|channel|port)/i.test(s)) out.add('many');
  for (const r of ranges || []) if (r.field === 'passageCount') { if (r.min) out.add(r.min); if (r.max) out.add(r.max); }
  return [...out].map((v) => (typeof v === 'number' && v > 2 ? 'many' : v)).filter((v, i, a) => a.indexOf(v) === i).sort();
}
function connectionsOf(text) {
  const s = String(text);
  const out = new Set();
  if (/\bNPT\b|\bBSP\b|\bPT\s?\[|\bPT\b|thread|\bG\s?\d|male|female/i.test(s)) out.add('thread');
  if (/flange|flanged/i.test(s)) out.add('flange');
  return [...out];
}

/* ---------- ảnh ---------- */
const CROP_REPORT = path.join(INCOMING, 'image-crops-result.json');
let REJECT_IMAGES = {};
function imagesOf(f, brandId, sources, crops) {
  const out = [];
  const rejected = new Set([...(fs.existsSync(CROP_REPORT) ? read(CROP_REPORT).rejected.map((r) => r.file) : []), ...Object.keys(REJECT_IMAGES)]);
  // ảnh sản phẩm trên web hãng (nền sạch) trước, ảnh cắt từ catalogue sau
  const ordered = [...(f.images || []).entries()].sort(([, a], [, b]) => (/catalogue/.test(a.kind) ? 1 : 0) - (/catalogue/.test(b.kind) ? 1 : 0));
  for (const [i, im] of ordered) {
    const src = im.source || {};
    const pageUrl = im.containingUrl || im.containingPageUrl || src.url || (sources.get(src.sourceId) || {}).finalUrl || (sources.get(src.sourceId) || {}).url || null;
    const isCatalogue = /catalogue-(photo|drawing)/.test(im.kind) && src.region && src.region.bbox;
    if (isCatalogue) {
      const doc = (sources.get(src.sourceId) || {}).archivePath;
      if (!doc) continue;
      if (out.length) continue; // đã có ảnh web
      const file = `assets/rotary-joint/${f.id}${i ? '-' + i : ''}.webp`;
      crops.push({ file, document: doc, page: src.pdfPage, bbox: src.region.bbox, unit: src.region.unit || 'pt', kind: im.kind });
      if (rejected.has(file)) continue;
      out.push({ file, ...(pageUrl && /^https:/.test(pageUrl) ? { pageUrl } : {}), document: doc, page: src.pdfPage, title: `${clean(im.caption || f.name)} — ảnh trong catalogue (trang PDF ${src.pdfPage})`, kind: im.kind, retrievedAt: '2026-11-20' });
    } else if (brandId === 'tengzhou-daxuan' && im.url && fs.existsSync(path.join(ROOT, 'app', 'assets', 'rotary-joint', `${f.id}.webp`)) && pageUrl && /^https:/.test(pageUrl)) {
      // made-in-china chặn hiện ảnh từ trang khác: ảnh gallery đã tải về (chủ dự án đồng ý 2026-11-26), giữ link gốc
      out.push({ file: `assets/rotary-joint/${f.id}.webp`, pageUrl, sourceUrl: im.url, title: clean(im.caption || f.name), kind: im.kind, retrievedAt: '2026-11-26' });
    } else if (im.url && /^https:/.test(im.url) && pageUrl && /^https:/.test(pageUrl)) {
      out.push({ url: im.url, pageUrl, title: clean(im.caption || f.name), kind: im.kind, retrievedAt: '2026-11-20' });
    }
    if (out.length >= 2) break;
  }
  return out;
}

/* ---------- cảnh báo ---------- */
function warningsOf(f, ledger) {
  const shared = new Map();
  for (const s of ledger.sharedTablesAndGuidance || []) for (const w of s.warnings || []) shared.set(w.id, w);
  return (f.warnings || []).map((w) => {
    if (typeof w !== 'string') return clean(w.text || w.literal || w.notes || '');
    const ref = shared.get(w);
    if (ref) return clean(ref.notes || ref.literal || '');
    return clean(w);
  }).filter(Boolean);
}

/* ---------- trang từng mã trên deublin.com (selectorModelResearch) ---------- */
const MODEL_TABLE_SOURCE = 'deublin-product-selector';
const QUANTITIES = [['pressure_max', 'Pressure', 'bar'], ['temp_max', 'Temperature', '°C'], ['speed_max', null, 'rpm']];
const LIMIT_MEDIA = new Set(['steam', 'water', 'thermal-oil', 'hydraulic-oil', 'coolant', 'air', 'mql']);
function modelsOf(f, ledger, fix) {
  const all = new Map(((ledger.selectorModelResearch || {}).modelRecords || []).map((m) => [m.id, m]));
  const prefix = fix && fix.modelPrefix;
  const pick = (ids, confirmed) => (ids || []).map((id) => all.get(id)).filter(Boolean).map((m) => {
    const ops = (m.specificationSections.find((x) => x.section === 'Operating Specifications') || { rows: [] }).rows.map((r) => [clean(r.cells[0]), clean(r.cells[1])]);
    const op = (label) => (ops.find(([k]) => k === label) || [])[1] || '';
    const speed = Number((String((m.selectorLiteral || {}).maximumSpeed || '').match(/^(\d+) RPM$/) || [])[1]) || null;
    return { code: m.model, sourceId: m.sourceId, title: clean(m.productTitle), features: m.manufacturerFeatures || [], confirmed, ops, speed, media: op('Media'), rotor: op('Rotor Connection'), supply: op('Supply Connection') };
  });
  if (prefix) return pick([...all.keys()].filter((id) => all.get(id).model.startsWith(prefix)), true);
  return [...pick(f.selectorModelIds, true), ...pick(f.selectorCandidateModelIds, false)].sort((a, b) => a.code.localeCompare(b.code, 'en', { numeric: true }));
}
function modelTable(f, models) {
  const list = (m, quantity) => m.ops.filter(([k]) => k.endsWith(` Max. ${quantity}`)).map(([k, v]) => `${k.replace(` Max. ${quantity}`, '')}: ${v}`).join('; ') || '—';
  const anyPrefix = models.some((m) => !m.confirmed);
  return {
    id: `${f.id}-selector-models`, title: `Thông số theo mã trên trang Deublin (${models.length} mã)`, role: 'selector-models', source_id: MODEL_TABLE_SOURCE, page: null, printed_page: null,
    columns: ['Mã', 'Tên', 'Áp suất tối đa', 'Nhiệt độ tối đa', 'Tốc độ tối đa', 'Nối phía rotor', 'Nối phía cấp'],
    rows: models.map((m) => ({ id: m.sourceId, cells: [m.code, m.title, list(m, 'Pressure'), list(m, 'Temperature'), m.speed ? `${m.speed} rpm` : '—', m.rotor || '—', m.supply || '—'] })),
    conditions: ['Mỗi số là giới hạn riêng. Không dùng áp suất, nhiệt độ và tốc độ tối đa cùng lúc; xem đồ thị áp suất – tốc độ trên trang của mã.',
      ...(anyPrefix ? [`Mã xếp vào họ theo phần đầu của mã, hãng không ghi tên series trên trang: ${models.filter((m) => !m.confirmed).map((m) => m.code).join(', ')}.`] : [])]
  };
}
/* Điền ô giới hạn đang trống từ trang mã. Không đè số đã có từ catalogue. Trả về các trang mã đã dùng làm nguồn. */
function fillFromModels(limits, models) {
  const confirmed = models.filter((m) => m.confirmed);
  const use = confirmed.length ? confirmed : models;
  const cited = new Set();
  const found = new Map(); // môi chất → đại lượng → [{ value, code, sourceId, label }]
  for (const m of use) for (const [label, value] of m.ops) {
    const hit = label.match(/^(.+) Max\. (Pressure|Temperature)$/);
    const number = parseFloat(value);
    if (!hit || !(number > 0)) continue;
    for (const medium of L.mediaOf(hit[1])) {
      if (!LIMIT_MEDIA.has(medium)) continue;
      if (!found.has(medium)) found.set(medium, { pressure_max: [], temp_max: [], speed_max: [] });
      const slot = found.get(medium);
      const q = hit[2] === 'Pressure' ? 'pressure_max' : 'temp_max';
      slot[q].push({ value: number, text: value, code: m.code, sourceId: m.sourceId, label }); // "140 & 70 bar": hai đường khác áp, giữ nguyên chữ
      if (m.speed && !slot.speed_max.some((x) => x.code === m.code)) slot.speed_max.push({ value: m.speed, text: `${m.speed} rpm`, code: m.code, sourceId: m.sourceId, label: 'Max. Speed' });
    }
  }
  for (const [medium, slot] of found) {
    let l = limits.find((x) => x.medium === medium);
    if (!l) { l = { medium, pressure_max: null, speed_max: null, temp_max: null }; limits.push(l); }
    for (const [q, , unit] of QUANTITIES) {
      if (l[q] || !slot[q].length) continue;
      const groups = new Map();
      for (const x of slot[q]) { if (!groups.has(x.text)) groups.set(x.text, []); if (!groups.get(x.text).includes(x.code)) groups.get(x.text).push(x.code); }
      const values = [...groups.keys()].sort((a, b) => parseFloat(a) - parseFloat(b));
      const top = slot[q].find((x) => x.text === values.at(-1));
      const codes = (list) => (list.length > 3 ? `${list.slice(0, 2).join(', ')} và ${list.length - 2} mã khác` : list.join(', '));
      l[q] = { value: top.value, unit, literal: `${top.label}: ${values.map((v) => `${v} (${codes(groups.get(v))})`).join('; ')}`, source_row: `${top.sourceId}#operating-specifications`, from_models: true };
      cited.add(top.sourceId);
    }
  }
  return cited;
}

/* ---------- một họ ---------- */
function buildRecord(f, brand, ledger, sources, sharedTables, review, crops) {
  const sourceTitles = new Map((ledger.officialSources || []).map((s) => [s.sourceId, s.title]));
  let limits = brand.kind === 'kjc' ? L.kjcLimits(f) : brand.kind === 'daxuan' ? L.daxuanLimits(f) : L.deublinLimits(f, sharedTables, sourceTitles);
  const fix = review[f.id];
  const models = brand.kind === 'deublin' ? modelsOf(f, ledger, fix) : [];
  fillFromModels(limits, models);
  if (fix) limits = applyReview(limits, fix);
  const citedModels = [...new Set(limits.flatMap((l) => QUANTITIES.map(([q]) => l[q]).filter((v) => v && v.from_models).map((v) => v.source_row.split('#')[0])))];
  limits.sort((a, b) => MEDIUM_LABEL_ORDER.indexOf(a.medium) - MEDIUM_LABEL_ORDER.indexOf(b.medium));
  const mediaLiteral = (f.media || []).map((m) => (typeof m === 'string' ? m : m.value)).filter(Boolean);
  for (const m of [...((fix && fix.media) || []), ...models.filter((x) => x.confirmed || !models.some((y) => y.confirmed)).flatMap((x) => x.media.split(/,\s*/))]) {
    if (m && L.mediaOf(m).some((code) => !mediaLiteral.flatMap(L.mediaOf).includes(code))) mediaLiteral.push(m);
  }
  const media = [...new Set([...mediaLiteral.flatMap(L.mediaOf), ...limits.map((l) => l.medium)])];
  for (const l of limits) {
    const lit = mediaLiteral.find((m) => L.mediaOf(m).includes(l.medium));
    if (lit) l.medium_literal = lit;
    if (lit && /intermittent|interm\.|on request|reduced service life/i.test(lit)) l.conditional = true;
    delete l.evidence;
  }

  // bảng nguyên văn
  let tables = [];
  let evidenceTable = null;
  if (brand.kind === 'daxuan') {
    const ev = (ledger.listingEvidence || []).find((e) => e.sourceId === (f.canonicalListing || {}).sourceId);
    if (ev) {
      evidenceTable = {
        id: `${f.id}-basic-info`, title: 'Thông số trên trang sản phẩm (Basic Info.)', role: 'listing-attributes', source_id: ev.sourceId, page: null, printed_page: null,
        columns: ['Thuộc tính', 'Giá trị'], rows: (ev.basicInformation || []).map((b) => ({ id: b.id, cells: [b.label, b.value] }))
      };
      tables = [evidenceTable, ...(ev.catalogueTables || []).map((t) => literalTable({ ...t, tableId: `${f.id}-${t.id}`, title: t.titleLiteral || 'Bảng trong mô tả sản phẩm' }))];
    }
  } else {
    tables = (f.catalogueTables || []).map((t) => literalTable(t));
    for (const sid of f.sharedTableIds || []) {
      const t = sharedTables.get(sid);
      if (!t) continue;
      const only = f.sharedTableRows && f.sharedTableRows[sid];
      const shown = only ? { ...t, rows: t.rows.filter((r) => only.includes(r.rowId)) } : t;
      tables.push(literalTable(shown, { shared: true }));
    }
  }

  for (const t of (fix && fix.tables) || []) tables.push(literalTable(t));
  if (models.length) tables.push(modelTable(f, models));

  // bảng làm nguồn cho một giới hạn luôn có mặt trong bản ghi (để trích dẫn được)
  if (brand.kind !== 'daxuan') {
    const have = new Set(tables.map((t) => t.id));
    for (const l of limits) for (const q of ['pressure_max', 'speed_max', 'temp_max']) {
      const tid = l[q] && String(l[q].source_row).split('#')[0];
      if (tid && !have.has(tid) && sharedTables.has(tid)) { tables.push(literalTable(sharedTables.get(tid), { shared: true })); have.add(tid); }
    }
  }

  // nhận dạng cấu hình
  const spec = f.specifications || {};
  const text = [f.name, f.model, f.series, f.subtype, ...(spec.configurationsLiteral || []), ...(spec.connectionsLiteral || []),
    ...tables.flatMap((t) => [t.title, ...(t.columns || [])]), ...(evidenceTable ? evidenceTable.rows.map((r) => r.cells.join(' ')) : []),
    ...((ledger.listingEvidence || []).find((e) => e.sourceId === (f.canonicalListing || {}).sourceId)?.catalogueTables || []).flatMap((t) => t.rows.map((r) => r.cells.map((c) => c.text).join(' ')))].join(' | ');
  const ranges = Array.isArray(f.normalizedRanges) ? f.normalizedRanges : [];
  const dn = brand.kind === 'kjc' ? (f.normalizedRanges || {}).nominal_size : brand.kind === 'daxuan' ? (f.normalizedRanges || {}).nominalSize : null;
  let nominal = null;
  if (brand.kind === 'deublin') {
    const r = ranges.filter((x) => x.field === 'nominalSizeDN');
    if (r.length) {
      const lo = Math.min(...r.map((x) => x.min)), hi = Math.max(...r.map((x) => x.max));
      nominal = { dn_min: lo, dn_max: hi, literal: lo === hi ? `DN ${lo}` : `DN ${lo}–${hi}`, source_table: r[0].sourceTableId };
    }
  } else if (dn && dn.min != null && dn.max != null) {
    const lit = brand.kind === 'kjc' ? clean(dn.contributions[0].literal) : clean((dn.contributions || [])[0]?.value || `DN${dn.min}-${dn.max}`);
    nominal = { dn_min: dn.min, dn_max: dn.max, literal: lit, ...(brand.kind === 'kjc' ? { note: 'Cỡ KJC in theo ký hiệu A (JIS), 15A tương ứng DN15.' } : {}) };
  }

  const sourceRefs = [...(f.sources || []), ...citedModels.map((sourceId) => ({ sourceId, section: 'Operating Specifications' })), ...tables.filter((t) => t.source_id).map((t) => ({ sourceId: t.source_id, pdfPage: t.page, printedPage: t.printed_page }))];
  if (f.canonicalListing) sourceRefs.unshift({ sourceId: f.canonicalListing.sourceId, url: f.canonicalListing.url });
  const kidUrls = (f.commercialListings || []).map((c) => ({ title: clean(c.title), url: c.url }));
  for (const c of f.commercialListings || []) sourceRefs.push({ sourceId: c.sourceId, url: c.url, title: c.title });
  const recordSources = dedupeSources(sourceRefs.map((r) => toSource(r, sources, brand.brandId))).filter((s) => s.url || s.document);

  const notes = [];
  if (fix && fix.note) notes.push(fix.note);
  if (nominal && nominal.note) notes.push(nominal.note);
  const omissions = (f.omissions || []).map((o) => (typeof o === 'string' ? o : clean(o.text || o.reason || o.detail || ''))).filter(Boolean);
  if (models.length) omissions.splice(0, omissions.length, ...omissions.filter((o) => !/chưa đủ bảng theo mã hoặc cấu hình/.test(o)));
  if (!limits.length) omissions.unshift('Nguồn công khai chưa công bố giới hạn áp suất, tốc độ và nhiệt độ cho họ này; cần bản vẽ IC hoặc catalogue kỹ thuật của hãng.');
  const charts = (f.catalogueChartIds || []).map((id) => ({ id, page: Number((id.match(/-p0*(\d+)-/) || [])[1]) || null, source_id: id.replace(/-p\d+-.*$/, '') }));

  return {
    schemaVersion: 1,
    id: f.id,
    categoryId: 'rotary-joint',
    brandId: brand.brandId,
    name: clean(f.name),
    model: clean(f.model || f.series || ''),
    description: clean(typeof f.subtype === 'string' ? f.subtype : ''),
    status: 'needs-review',
    specifications: {
      product_level: 'family',
      series: clean(f.series || f.model || ''),
      kind: f.subtype === 'fluid-swivel' ? 'swivel' : f.subtype === 'hybrid-fluid-section' ? 'hybrid' : 'rotary-union',
      media,
      media_literal: mediaLiteral,
      passages: orModels(passagesOf(text, ranges), () => passagesOf(models.map((m) => [m.title, ...m.features].join(' | ')).join(' | ').replace(/(mono|duo)-flow/gi, '$1flow'), [])),
      connections: orModels(connectionsOf(text), () => modelConnections(models)),
      nominal_size: nominal,
      operating_limits: limits,
      configurations_literal: spec.configurationsLiteral || [],
      connections_literal: spec.connectionsLiteral || [],
      features: tables.length ? [...new Set((f.catalogueTables || []).flatMap((t) => (t.rows || []).flatMap((r) => r.features || [])).map((x) => clean(x).replace(/^[•\-–]\s*/, '')).filter((x) => x && !/[ㄱ-힝]/.test(x)))] : [],
      catalogue_tables: tables,
      charts,
      warnings: warningsOf(f, ledger),
      omissions,
      kiduco_listed: Boolean(f.commerciallyListedByKiduco),
      kiduco_listings: kidUrls,
      source_conflict_ids: f.sourceConflictIds || [],
      research_ref: { ledger: `database/_incoming/rotary-joint/${brand.file}`, family_id: f.id }
    },
    applications: (f.applications || []).map((a) => (typeof a === 'string' ? a : clean(a.value || a.text || ''))).filter(Boolean),
    sources: recordSources,
    notes,
    updatedAt: UPDATED,
    images: imagesOf(f, brand.brandId, sources, crops)
  };
}
const orModels = (list, fallback) => (list.length ? list : fallback());
function modelConnections(models) {
  const s = models.map((m) => `${m.rotor} | ${m.supply}`).join(' | ');
  return [.../\b(NPT|PT|UNF|UNS|UNC|UN)\b|\bG \d|\bM\d+x/.test(s) ? ['thread'] : [], .../flange/i.test(s) ? ['flange'] : []];
}
let SOURCES_CACHE = new WeakMap();
let INDEX = null;
function sourcesMap(ledger) {
  if (!SOURCES_CACHE.has(ledger)) SOURCES_CACHE.set(ledger, sourceIndex(ledger, INDEX));
  return SOURCES_CACHE.get(ledger);
}

/* Sửa tay sau rà soát: { "<familyId>": { "set": { "<medium>.<quantity>": { value, literal, source_row } | null }, "media": [tên môi chất hãng ghi], "tables": [bảng bóc tay], "modelPrefix": "157-", "note": "…" } } */
function applyReview(limits, fix) {
  const byMedium = new Map(limits.map((l) => [l.medium, l]));
  for (const [key, val] of Object.entries(fix.set || {})) {
    const [medium, q] = key.split('.');
    if (!byMedium.has(medium)) byMedium.set(medium, { medium, pressure_max: null, speed_max: null, temp_max: null });
    byMedium.get(medium)[`${q}_max`] = val ? { unit: q === 'pressure' ? 'bar' : q === 'speed' ? 'rpm' : '°C', reviewed: true, ...val } : null;
  }
  for (const m of fix.remove || []) byMedium.delete(m);
  return [...byMedium.values()].filter((l) => l.pressure_max || l.speed_max || l.temp_max);
}

function main() {
  INDEX = read(path.join(INCOMING, 'index.json'));
  const reviewFile = path.join(INCOMING, 'operating-limits-review.json');
  const reviewDoc = fs.existsSync(reviewFile) ? read(reviewFile) : {};
  const review = reviewDoc.families || {};
  REJECT_IMAGES = reviewDoc.rejectImages || {};
  const records = [];
  const crops = [];
  for (const brand of BRANDS) {
    const ledger = read(path.join(INCOMING, brand.file));
    const sharedTables = new Map((ledger.sharedTablesAndGuidance || []).flatMap((s) => [...(s.tables || []), ...(s.catalogueTables || [])]).map((t) => [t.id || t.tableId, t]));
    for (const f of ledger.productFamilies) records.push(buildRecord(f, brand, ledger, sourcesMap(ledger), sharedTables, review, crops));
  }
  const withLimits = records.filter((r) => r.specifications.operating_limits.length).length;
  console.log(`${records.length} họ; ${withLimits} có giới hạn vận hành; ${records.filter((r) => r.images.length).length} có ảnh; ${crops.length} ảnh cần cắt từ PDF`);
  if (process.argv.includes('--check')) return;
  fs.writeFileSync(path.join(CATALOG, 'products.json'), `${JSON.stringify(applyInBuilder('rotary-joint', records), null, 2)}\n`);
  fs.writeFileSync(path.join(INCOMING, 'image-crops.json'), `${JSON.stringify(crops, null, 2)}\n`);
  console.log(`Đã ghi ${path.relative(ROOT, path.join(CATALOG, 'products.json'))} (${(fs.statSync(path.join(CATALOG, 'products.json')).size / 1048576).toFixed(1)} MB)`);
}

if (require.main === module) main();
module.exports = { passagesOf, connectionsOf };
