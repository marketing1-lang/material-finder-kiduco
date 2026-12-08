'use strict';

/*
 * Bóc giới hạn vận hành theo môi chất (operating_limits) từ ledger nghiên cứu khớp nối xoay.
 * Dùng khi đưa dữ liệu vào catalog (tools/build-rotary-joint-catalog.js). Kết quả ghi vào products.json và
 * được rà tay; chỗ quy tắc không đọc đúng được sửa trong database/_incoming/rotary-joint/operating-limits-review.json.
 *
 * Quy tắc (docs/superpowers/specs/2026-11-26-rotary-joint-app-design.md, mục 4):
 * - Theo từng môi chất: áp suất / tốc độ / nhiệt độ tối đa, mỗi đại lượng kèm literal và hàng nguồn.
 *   Hàng có nhiều nhóm model → lấy số lớn nhất ("tùy model"); literal giữ nguyên để đọc nhóm model.
 * - Giới hạn không ghi môi chất → áp cho từng môi chất của chính bảng/họ đó, đánh dấu shared.
 * - Không mượn giới hạn giữa môi chất; giới hạn tối thiểu, mô-men, lưu lượng, lọc không lấy.
 */

const BAR_PER = Object.freeze({ 'kgf/cm²': 0.980665, MPa: 10, bar: 1, PSI: 0.0689476 });

const MEDIUM_RULES = [
  ['vacuum', /vacuum|chân không/i],
  ['mql', /\bmql\b|oil mist/i],
  ['steam', /steam|hơi/i],
  ['thermal-oil', /hot oil|thermal oil|heat transfer oil|dầu nóng|dầu truyền nhiệt/i],
  ['hydraulic-oil', /hydraulic|hyd\. ?oil|thủy lực/i],
  ['coolant', /coolant|cutting oil|cooling oil/i],
  ['hot-water', /hot water|nước nóng/i],
  ['water', /water|nước/i],
  ['air', /\bair\b|compressed air|pneumatic|khí nén|không khí/i],
  ['gas', /\bgas\b|argon|nitrogen/i],
  ['other', /mud|drilling|grease|milk|chemical|oil base|water base/i]
];

/* Mã môi chất từ một chuỗi nguyên văn; một chuỗi có thể chứa nhiều môi chất. */
function mediaOf(literal) {
  const text = String(literal || '');
  if (/\bmud\b|drilling fluid/i.test(text)) return ['other'];
  const found = [];
  let rest = text.replace(/water[- ]based coolant/ig, 'coolant').replace(/oil\s*(&|and)\s*gas/ig, ' ');
  for (const [code, re] of MEDIUM_RULES) {
    if (re.test(rest)) {
      found.push(code);
      if (code === 'hot-water') rest = rest.replace(/hot water/ig, ' ');
      if (code === 'coolant') rest = rest.replace(/coolant water|cooling water/ig, ' ');
      if (code === 'mql') rest = rest.replace(/oil mist/ig, ' ');
      if (code === 'thermal-oil') rest = rest.replace(/hot oil|thermal oil/ig, ' ');
      if (code === 'steam') rest = rest.replace(/steam/ig, ' ');
    }
  }
  return [...new Set(found)];
}

/* Môi chất theo thứ tự xuất hiện trong chuỗi ("Max. Air Pressure Max. Hydraulic Pressure" → air, hydraulic-oil). */
function mediaInOrder(literal) {
  const text = String(literal || '');
  const hits = [];
  for (const code of mediaOf(text)) {
    const re = MEDIUM_RULES.find(([c]) => c === code)[1];
    const m = text.match(re);
    hits.push([m ? m.index : 1e9, code]);
  }
  return hits.sort((a, b) => a[0] - b[0]).map(([, code]) => code);
}

const LIQUID = new Set(['water', 'hot-water', 'steam', 'thermal-oil', 'hydraulic-oil', 'coolant', 'other']);

const num = (s) => Number(String(s).trim().replace(/[,\s](?=\d{3}\b)/g, '').replace(',', '.'));
const round = (v) => Math.round(v * 100) / 100;

function barValues(text) {
  const out = [];
  for (const m of String(text).matchAll(/(\d[\d.,]*(?:\s\d{3})*)\s*bar\b/gi)) out.push(num(m[1]));
  for (const m of String(text).matchAll(/(\d[\d.,]*)\s*MPa\b/gi)) out.push(num(m[1]) * 10);
  return out.filter(Number.isFinite);
}
function psiValues(text) {
  return [...String(text).matchAll(/(\d[\d.,]*)\s*psi\b/gi)].map(m => round(num(m[1]) * BAR_PER.PSI)).filter(Number.isFinite);
}
function rpmValues(text) {
  return [...String(text).matchAll(/(\d[\d.,]*(?:\s\d{3})*)\s*(?:rpm|min-1|min⁻¹|\/\s?min)\b/gi)].map(m => num(m[1])).filter(Number.isFinite);
}
function celsiusValues(text) {
  return [...String(text).replace(/C°/g, '°C').matchAll(/([+-]?\d[\d.,]*)\s*[°˚º℃]\s*C?\b/gi)]
    .filter(m => /[°˚º]\s*C|℃/i.test(m[0])).map(m => num(m[1])).filter(Number.isFinite);
}

/* Cặp "giá trị + môi chất" trong một ô: "150 psi Air 1,000 psi Hydraulic Oil", "10 bar (air) 70 bar (hyd. oil)",
   "Coolant up to 80 bar", "Air & MQL up to 10 bar". */
function taggedPressures(text) {
  const out = [];
  const s = String(text).replace(/\s+/g, ' ');
  for (const m of s.matchAll(/(\d[\d.,]*)\s*(bar|psi)\s*\(?\s*([A-Za-z][A-Za-z .&/-]*?)\s*\)?(?=\s+\d|\s*$|\s*[;,|])/gi)) {
    const media = mediaOf(m[3]);
    if (!media.length) continue;
    const value = m[2].toLowerCase() === 'bar' ? num(m[1]) : round(num(m[1]) * BAR_PER.PSI);
    out.push({ media, value, converted: m[2].toLowerCase() !== 'bar', literal: m[0].trim() });
  }
  for (const m of s.matchAll(/([A-Za-z][A-Za-z ,&/()-]*?)\s+up to\s+(\d[\d.,]*)\s*(bar|psi)/gi)) {
    const media = mediaOf(m[1]);
    if (!media.length) continue;
    const value = m[3].toLowerCase() === 'bar' ? num(m[2]) : round(num(m[2]) * BAR_PER.PSI);
    out.push({ media, value, converted: m[3].toLowerCase() !== 'bar', literal: m[0].trim() });
  }
  return out;
}

/* ---- gom theo môi chất ---- */
function makeCollector() {
  const byMedium = new Map();
  return {
    add(medium, quantity, entry) {
      if (!byMedium.has(medium)) byMedium.set(medium, { medium, pressure_max: null, speed_max: null, temp_max: null, evidence: [] });
      const slot = byMedium.get(medium);
      const key = `${quantity}_max`;
      slot.evidence.push({ quantity, ...entry });
      // giá trị ghi rõ môi chất thắng giá trị chung; cùng loại thì lấy số lớn nhất
      const better = !slot[key] || (slot[key].shared && !entry.shared) || (Boolean(slot[key].shared) === Boolean(entry.shared) && entry.value > slot[key].value);
      if (better) slot[key] = { value: entry.value, unit: quantity === 'pressure' ? 'bar' : quantity === 'speed' ? 'rpm' : '°C', literal: entry.literal, source_row: entry.source_row, ...(entry.converted ? { converted_from: entry.converted } : {}), ...(entry.shared ? { shared: true } : {}) };
    },
    result() { return [...byMedium.values()]; }
  };
}

/* ---- KJC: normalizedRanges theo cấu hình ---- */
const KJC_FIELD = { max_pressure: ['pressure', null], max_air_pressure: ['pressure', 'air'], max_hydraulic_pressure: ['pressure', 'hydraulic-oil'], max_coolant_pressure: ['pressure', 'coolant'], max_water_pressure: ['pressure', 'water'], max_speed: ['speed', null], max_temperature: ['temp', null] };
function kjcLimits(f) {
  const familyMedia = [...new Set((f.media || []).flatMap(mediaOf))];
  const c = makeCollector();
  const r = f.normalizedRanges || {};
  // môi chất của từng cấu hình = các môi chất có áp suất riêng cho cấu hình đó
  const configMedia = new Map();
  for (const [field, [q, medium]] of Object.entries(KJC_FIELD)) {
    if (q !== 'pressure' || !medium || !r[field]) continue;
    for (const k of r[field].contributions) {
      const key = k.configurationLiteral || '';
      configMedia.set(key, [...new Set([...(configMedia.get(key) || []), medium])]);
    }
  }
  for (const [field, [q, medium]] of Object.entries(KJC_FIELD)) {
    if (!r[field]) continue;
    for (const k of r[field].contributions) {
      const key = k.configurationLiteral || '';
      const targets = medium ? [medium] : (configMedia.get(key) || familyMedia);
      const unit = r[field].unit;
      const value = Math.max(...k.values);
      const bar = q === 'pressure' ? round(value * (BAR_PER[unit] || 1)) : value;
      const literal = `${key ? key + ': ' : ''}${String(k.literal).replace(/\s+/g, ' ')}`;
      for (const m of targets) c.add(m, q, { value: bar, literal, source_row: `${k.tableId}#${k.rowId}`, ...(q === 'pressure' && unit !== 'bar' ? { converted: unit } : {}), ...(medium ? {} : { shared: true }) });
    }
  }
  return c.result();
}

/* ---- Tengzhou Daxuan: normalizedRanges chung cho các môi chất của tin đăng ---- */
const DX_FIELD = { pressure: ['pressure', null], airPressure: ['pressure', 'air'], fluidPressure: ['pressure', 'fluid'], speed: ['speed', null], temperature: ['temp', null] };
function daxuanLimits(f) {
  const familyMedia = [...new Set((f.media || []).flatMap(m => mediaOf(m.value)))];
  const c = makeCollector();
  for (const [field, [q, medium]] of Object.entries(DX_FIELD)) {
    const r = (f.normalizedRanges || {})[field];
    if (!r || r.max === null || r.max === undefined) continue;
    const targets = medium === 'fluid' ? familyMedia.filter(m => m !== 'air') : medium ? [medium] : familyMedia;
    const value = q === 'pressure' ? round(r.max * (BAR_PER[r.unit] || 1)) : r.max;
    const k = (r.contributions || [])[0] || {};
    const literal = `${k.label ? k.label + ': ' : ''}${k.value}`;
    for (const m of targets) c.add(m, q, { value, literal, source_row: `${k.source && k.source.sourceId}#${k.evidenceId}`, ...(q === 'pressure' && r.unit !== 'bar' ? { converted: r.unit } : {}), ...(medium ? {} : { shared: true }) });
  }
  return c.result();
}

/* ---- Deublin: bảng Operating Data nguyên văn ---- */
const DEUBLIN_ROLES = new Set(['operating-data', 'model-operating-and-drawing', 'model-operation-and-dimensions', 'fluid-configuration']);
function quantityOf(label) {
  if (/\bmin(imum|\.)\s/i.test(label) && !/max/i.test(label)) return null;
  if (/torque|flow|filtration|cleanliness|lubrication|vacuum(?!.*pressure)/i.test(label)) return null;
  if (/pressure/i.test(label)) return 'pressure';
  if (/speed/i.test(label)) return 'speed';
  if (/temp/i.test(label)) return 'temp';
  return null;
}
function valuesOf(q, text) {
  if (q === 'pressure') { const b = barValues(text); return b.length ? { values: b } : { values: psiValues(text), converted: 'PSI' }; }
  if (q === 'speed') return { values: rpmValues(text) };
  return { values: celsiusValues(text) };
}
function rangeIncludes(line, model) {
  const m = line.replace(/\s/g, '').match(/^(\d+)[-–](\d+)$/);
  const n = String(model).replace(/\D/g, '');
  return Boolean(m) && n.length === m[1].length && Number(n) >= Number(m[1]) && Number(n) <= Number(m[2]);
}
function deublinLimits(f, sharedTables, sourceTitles = new Map()) {
  const familyMedia = [...new Set((f.media || []).flatMap(mediaOf))].filter(m => m !== 'vacuum');
  const myModels = String(f.series || f.name).match(/[A-Z]{0,3}-?\d{2,5}/g) || [];
  const c = makeCollector();
  const tables = (f.catalogueTables || []).filter(t => DEUBLIN_ROLES.has(t.role)).map(t => ({ t, rows: t.rows, shared: false }));
  for (const sid of f.sharedTableIds || []) {
    const t = sharedTables.get(sid);
    if (!t || !DEUBLIN_ROLES.has(t.role)) continue;
    const only = f.sharedTableRows && f.sharedTableRows[sid];
    tables.push({ t, rows: only ? t.rows.filter(r => only.includes(r.rowId)) : t.rows, shared: true });
  }
  for (const { t, rows, shared } of tables) {
    const tableId = t.id || t.tableId;
    const cellsOf = r => r.cells.map(x => x || '');
    // môi chất khai trong chính bảng ("Media | Water-based Coolant", "MQL (oil mist) up to 10 bar", "Fluids | ...")
    const mediaRows = rows.filter((r, i) => /^\s*(media|fluids)/i.test(cellsOf(r)[0]) || (i > 0 && /^\s*(media|fluids)/i.test(cellsOf(rows[i - 1])[0]) && !quantityOf(cellsOf(r)[0])));
    let tableMedia = [...new Set(mediaRows.flatMap(r => mediaOf(cellsOf(r).join(' '))))].filter(m => m !== 'vacuum');
    const hasMediaRows = tableMedia.length > 0;
    // không có hàng Media: lấy môi chất từ tên mục ("57 Series | Hot Media | Hot Water / Hot Oil") hoặc tên tài liệu ("… for Steam")
    if (!tableMedia.length) tableMedia = mediaOf(t.scope || (t.source && t.source.section) || '').filter(m => m !== 'vacuum');
    if (!tableMedia.length && t.source && /\bfor\b/i.test(sourceTitles.get(t.source.sourceId) || '')) tableMedia = mediaOf(String(sourceTitles.get(t.source.sourceId)).replace(/.*\bfor\b/i, '')).filter(m => m !== 'vacuum');
    const scoped = tableMedia.length > 0 && !hasMediaRows;
    // bảng xếp môi chất theo cột ("Media | Hydraulic Oil | Argon | Air | Water", mỗi môi chất hai cột PSI / bar)
    const mediaColumnsRow = rows.find(r => /^\s*media\s*$/i.test(cellsOf(r)[0]) && cellsOf(r).slice(1).filter(Boolean).length >= 2);
    if (mediaColumnsRow) {
      const colMedia = cellsOf(mediaColumnsRow).slice(1).map(x => mediaOf(x)[0] || null);
      for (const r of rows) {
        const cells = cellsOf(r); const q = quantityOf(cells[0]); if (!q) continue;
        const vals = cells.slice(1);
        const per = vals.length / colMedia.length;
        if (!Number.isInteger(per)) continue;
        colMedia.forEach((m, k) => {
          if (!m) return;
          const part = vals.slice(k * per, (k + 1) * per).join(' | ');
          const { values, converted } = valuesOf(q, part);
          if (values.length) c.add(m, q, { value: Math.max(...values), literal: `${cells[0]} (${cellsOf(mediaColumnsRow)[k + 1]}): ${part}`, source_row: `${tableId}#${r.rowId}`, ...(converted ? { converted } : {}) });
        });
      }
      continue;
    }
    const allow = (m) => !shared || !familyMedia.length || familyMedia.includes(m);
    const defaultMedia = (tableMedia.length ? tableMedia : familyMedia).filter(allow);
    const taggedSeen = new Set();
    rows.forEach((r, i) => {
      const cells = cellsOf(r);
      const rowText = cells.join(' | ');
      // "X up to N bar" và cặp giá trị + môi chất
      for (const tp of taggedPressures(rowText)) for (const m of tp.media.filter(allow)) {
        taggedSeen.add(m);
        c.add(m, 'pressure', { value: tp.value, literal: tp.literal, source_row: `${tableId}#${r.rowId}`, ...(tp.converted ? { converted: 'PSI' } : {}) });
      }
      // bảng 6 cột Model | Media | Channels | Pressure | Speed | Temp
      if (t.columns && /pressure/i.test(String(t.columns[3])) && /speed/i.test(String(t.columns[4]))) {
        const rowMedia = mediaOf(cells[1]).filter(allow);
        const sp = rpmValues(cells[4]); const tc = celsiusValues(cells[5]);
        for (const m of rowMedia) {
          if (sp.length) c.add(m, 'speed', { value: Math.max(...sp), literal: `${cells[0]}: ${cells[4]}`, source_row: `${tableId}#${r.rowId}` });
          if (tc.length) c.add(m, 'temp', { value: Math.max(...tc), literal: `${cells[0]}: ${cells[5]}`, source_row: `${tableId}#${r.rowId}` });
        }
        return;
      }
      let label = cells[0];
      let q = quantityOf(label);
      let valueText = cells.slice(1).join(' | ');
      // nhãn nằm ở hàng sau giá trị (khối 7100: "2,900 PSI | 200 bar" rồi "Max. Hydraulic Pressure")
      if (!q && /\d/.test(label) && rows[i + 1]) {
        const next = cellsOf(rows[i + 1]);
        const nq = quantityOf(next[0]);
        if (nq && !/\d/.test(next.slice(1).join(''))) { q = nq; valueText = cells.join(' | '); label = next[0]; }
      }
      if (!q) return;
      // hàng chỉ đúng trong điều kiện riêng ("> 71 °C … only if max. pressure ≤10 bar", "Max. Speed NPT Threads") không phải giới hạn chung của họ
      if (/\bonly if\b|\bNPT threads\b/i.test(label)) return;
      if (q === 'pressure' && taggedPressures(rowText).length) return; // đã lấy theo cặp môi chất
      let { values, converted } = valuesOf(q, valueText + ' ' + label.replace(/.*?(\d)/, '$1'));
      // bảng dùng chung có cột model nhiều dòng: chỉ lấy dòng thuộc họ này
      const modelLines = (cells[1] || '').split('\n').map(s => s.trim()).filter(Boolean);
      if (shared && modelLines.length > 1) {
        const re = q === 'pressure' ? /bar/i : q === 'speed' ? /rpm|min/i : /°\s*C/i;
        const col = cells.findIndex((x, k) => k > 1 && re.test(x));
        const valueLines = col > 0 ? cells[col].split('\n') : [];
        if (valueLines.length === modelLines.length) {
          const idx = modelLines.map((ml, k) => myModels.some(mm => ml.replace(/\s/g, '').split(/[,/]/).includes(mm) || ml.replace(/\s/g, '').startsWith(mm + '-') || rangeIncludes(ml, mm)) ? k : -1).filter(k => k >= 0);
          values = idx.flatMap(k => valuesOf(q, valueLines[k]).values);
        }
      }
      if (!values.length) return;
      const rawLabelMedia = mediaInOrder(label).filter(m => m !== 'vacuum');
      if (rawLabelMedia.length && !rawLabelMedia.some(allow)) return; // hàng của môi chất họ này không dùng
      // nhãn ghép nhiều môi chất và số giá trị khớp số môi chất → ghép theo thứ tự
      if (rawLabelMedia.length > 1 && values.length === rawLabelMedia.length && !/ or |\//i.test(label)) {
        rawLabelMedia.forEach((m, k) => { if (allow(m)) c.add(m, q, { value: values[k], literal: `${label.replace(/\s+/g, ' ').trim()}: ${valueText.replace(/\s+/g, ' ').trim()}`, source_row: `${tableId}#${r.rowId}`, ...(converted ? { converted } : {}) }); });
        return;
      }
      const labelMedia = rawLabelMedia.filter(allow);
      let targets = labelMedia.length ? labelMedia : defaultMedia.filter(m => q !== 'pressure' || !taggedSeen.has(m));
      // bảng có hàng Media: áp suất chung chỉ áp cho môi chất lỏng; khí / MQL chỉ nhận giá trị ghi riêng ("Air up to 10 bar")
      if (!labelMedia.length && q === 'pressure' && hasMediaRows) targets = targets.filter(m => LIQUID.has(m));
      const sharedFlag = !labelMedia.length && !scoped;
      const literal = `${label.replace(/\s+/g, ' ').trim()}: ${valueText.replace(/\s+/g, ' ').replace(/^[|\s]+/, '').trim()}`;
      for (const m of targets) c.add(m, q, { value: Math.max(...values), literal, source_row: `${tableId}#${r.rowId}`, ...(converted ? { converted } : {}), ...(sharedFlag ? { shared: true } : {}) });
    });
  }
  // bảng chọn chung của brochure ("Features 57 Series * 755 Series … 54 Series"): mỗi series một cột, chỉ bù đại lượng chưa có ở bảng riêng
  for (const sid of f.sharedTableIds || []) {
    const t = sharedTables.get(sid);
    if (!t || t.role !== 'shared-selection') continue;
    const series = [...String((t.columns || [])[0] || '').matchAll(/(\d+) Series/g)].map(m => m[1]);
    const col = series.findIndex(s => myModels.includes(s)) + 1;
    if (!col || t.rows.some(r => r.cells.length !== series.length + 1)) continue;
    const mediaRow = t.rows.find(r => /^media$/i.test(r.cells[0] || ''));
    const media = mediaRow ? mediaOf(mediaRow.cells[col]).filter(m => familyMedia.includes(m)) : [];
    if (media.length !== 1) continue; // cột ghi nhiều môi chất: không biết số thuộc môi chất nào
    for (const r of t.rows) {
      const q = quantityOf(r.cells[0] || ''); if (!q) continue;
      const have = c.result().find(l => l.medium === media[0]);
      if (have && have[`${q}_max`]) continue;
      const { values, converted } = valuesOf(q, r.cells[col]);
      if (values.length) c.add(media[0], q, { value: Math.max(...values), literal: `${r.cells[0]} (${series[col - 1]} Series): ${r.cells[col]}`, source_row: `${sid}#${r.rowId}`, ...(converted ? { converted } : {}) });
    }
  }
  return c.result();
}

module.exports = { BAR_PER, MEDIUM_RULES, mediaOf, barValues, psiValues, rpmValues, celsiusValues, taggedPressures, kjcLimits, daxuanLimits, deublinLimits };
