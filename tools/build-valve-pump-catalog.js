'use strict';

/*
 * Đưa nghiên cứu Van công nghiệp và Bơm hóa chất (Codex, database/_incoming/{industrial-valve,chemical-pump}/) vào catalog:
 *   node tools/build-valve-pump-catalog.js [--check]
 * Ra: database/catalogs/industrial/industrial-valve/products.json, database/catalogs/industrial/chemical-pump/products.json.
 * Thiết kế: docs/superpowers/specs/2026-11-27-valve-pump-app-design.md.
 * Giữ nguyên khối thông số gốc (specifications.research); thêm trường chuẩn hóa để lọc, mỗi giá trị kèm literal / nguồn / quy đổi.
 * Không áp dải chung của hãng (Reineke) cho từng model; không trộn nguồn hãng và KIDUCO (Yamei).
 */
const fs = require('node:fs');
const path = require('node:path');
const { applyInBuilder } = require('./lib/corrections.js'); // sổ sửa tay: áp lại trước khi ghi products.json

const ROOT = path.resolve(__dirname, '..');
const IN = path.join(ROOT, 'database', '_incoming');
const OUT = path.join(ROOT, 'database', 'catalogs', 'industrial');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;
const PSI = 0.0689476;
const fToC = (f) => round((f - 32) * 5 / 9, 0);
// Tương đương NPS (inch) → DN (ISO 6708 / ASME B36.10)
const NPS_DN = { 0.5: 15, 0.75: 20, 1: 25, 1.25: 32, 1.5: 40, 2: 50, 2.5: 65, 3: 80, 4: 100, 5: 125, 6: 150, 8: 200, 10: 250, 12: 300, 14: 350, 16: 400, 18: 450, 20: 500, 24: 600 };
const UPDATED = '2026-11-27';

const DOCS = {
  garlock: 'Garlock Butterfly Valves — Technical Manual',
  reinekeCatalogue: 'Reineke — Control valves catalogue',
  reinekeSpec: 'Reineke — Control valves technical specifications',
  sanking: 'SANKING valves datasheet (bản lưu của nhà phân phối SDT)'
};

/* nguồn kiểu {url, localPath, page, printedPage, notes} → schema database */
function pdfSource(s, title) {
  const notes = [s.printedPage && s.printedPage !== s.page ? `trang in ${s.printedPage}` : null, s.notes || null].filter(Boolean).join('; ');
  return { title, url: s.url, ...(s.localPath ? { document: s.localPath } : {}), page: Number.isInteger(s.page) ? s.page : null, accessedAt: '2026-11-27', ...(notes ? { notes } : {}) };
}
const dedupe = (list) => list.filter((s, i) => list.findIndex((x) => x.url === s.url && x.page === s.page) === i);

/* bảng {page, columns, rows:[{size, values}]} → {title, page, columns, rows:[[...]]} */
function grid(t, title, src) {
  if (!t || !Array.isArray(t.rows)) return null;
  const cols = t.columns || [];
  const keyOf = (r) => r.size ?? r.item ?? '';
  const rows = t.rows.map((r) => cols.map((c, i) => {
    const v = r.values ? r.values[c] : undefined;
    if (v !== undefined && v !== null) return String(v);
    return i === 0 ? String(keyOf(r)) : '';
  }));
  return { title: title || t.title || t.section || null, page: t.page ?? null, printed_page: t.printed_page ?? t.printedPage ?? null, source: src || null, columns: cols, rows };
}

/* ---------------- VAN ---------------- */
function klinger() {
  const research = read(path.join(IN, 'industrial-valve', 'klinger-piston-research.json'));
  const kvn = read(path.join(IN, 'industrial-valve', 'klinger-kvn-2024-catalogue.json'));
  const kvnSource = { title: kvn.source.title, url: kvn.source.url, document: kvn.source.document, page: null, accessedAt: '2026-11-27' };
  // cấu hình catalogue thuộc họ nào: mã vật liệu + kiểu nối
  const code = { 'klinger-kvn-viii': ['VIII', /kvn-flange|kvn-ansi/], 'klinger-kvn-xc': ['Xc', /kvn-flange-dn15-50/], 'klinger-kvmn-iii': ['III', /kvmn/], 'klinger-kvsn-viii': ['VIII', /kvsn/] };
  return research.products.map((p) => {
    const s = p.specifications;
    const [mat, cfgRe] = code[p.id] || [null, /^$/];
    const configs = kvn.configurations.filter((c) => cfgRe.test(c.id) && c.material_codes.some((m) => m.split(/[/ ]/)[0] === mat || m.startsWith(mat + ' ')));
    const tables = [grid(s.catalogue_size_table, 'Bảng mã đặt hàng và kích thước (trang KLINGER)', 'web')];
    for (const c of configs) for (const t of c.catalogue_size_tables) tables.push(grid(t, `Catalogue KVN 2024 — ${t.title} (${c.connection})`, 'kvn'));
    if (configs.length) for (const t of Object.values(kvn.reference_tables)) if (t && t.rows) tables.push(grid(t, `Catalogue KVN 2024 — ${t.title}`, 'kvn'));
    const pt = (s.pressure_temperature || []).map((x) => ({ temp_c: x.temp_c ?? null, temp_min_c: x.temp_min_c ?? null, temp_max_c: x.temp_max_c ?? null, pressure_max_bar: x.pressure_max_bar }));
    const temps = pt.flatMap((x) => [x.temp_min_c, x.temp_max_c, x.temp_c]).filter(Number.isFinite);
    return {
      schemaVersion: 1, id: p.id, categoryId: 'industrial-valve', brandId: 'klinger', name: p.name, model: p.model, description: '', status: 'needs-review',
      specifications: {
        product_level: 'family', kind: s.valve_type,
        dn: s.dn_mm ? { min: s.dn_mm.min, max: s.dn_mm.max, literal: `DN ${s.dn_mm.min}–${s.dn_mm.max}` } : s.nominal_size_in ? { min: NPS_DN[s.nominal_size_in.min], max: NPS_DN[s.nominal_size_in.max], literal: `${s.nominal_size_in.min}"–${s.nominal_size_in.max}"`, converted_from: 'NPS' } : null,
        pressure_max_bar: s.pressure_bar && s.pressure_bar.max != null ? { value: s.pressure_bar.max, literal: `${s.nominal_pressure}; ${s.pressure_bar.max} bar ở ${pt[0] ? `${pt[0].temp_min_c}…${pt[0].temp_max_c} °C` : ''}` } : null,
        pressure_temperature: pt,
        temperature_c: temps.length ? { min: Math.min(...temps), max: Math.max(...temps), literal: 'Theo các cặp áp suất – nhiệt độ của hãng' } : null,
        nominal_pressure: s.nominal_pressure,
        materials: { body: [s.body_material] },
        connections: [s.connection],
        actuation: [s.control],
        media: s.media || [],
        kv_m3_h: s.kv_m3_h || null,
        face_to_face: s.face_to_face_standard,
        tables: tables.filter(Boolean),
        catalogue_configurations: configs.map((c) => ({ id: c.id, connection: c.connection, material_codes: c.material_codes, size_range: c.size_range, nominal_pressure_classes: c.nominal_pressure_classes, drawing_page: c.drawing && c.drawing.page })),
        research: s
      },
      applications: p.applications || [],
      sources: [...p.sources.map((x) => ({ title: x.title, url: x.url, page: null, accessedAt: x.accessedAt })), ...(configs.length ? [kvnSource] : [])],
      notes: [...(p.notes || []), ...research.sourceDifferences.filter((d) => d.productId === p.id).map((d) => d.note), ...(configs.length ? kvn.notes.slice(0, 2) : [])],
      updatedAt: UPDATED,
      images: (p.images || []).map((im) => ({ ...im, file: `assets/industrial-valve/${p.id}.webp`, local: true }))
    };
  });
}

function garlock() {
  const d = read(path.join(IN, 'industrial-valve', 'garlock-butterfly-research.json'));
  const shared = Object.fromEntries(Object.entries(d.sharedTables).map(([k, t]) => [k, t]));
  const TITLES = { wafer: 'Kích thước — thân wafer', lug: 'Kích thước — thân lug', torque: 'Mô-men vận hành', cv: 'Hệ số lưu lượng Cv' };
  return d.products.map((p) => {
    const s = p.specifications;
    const pbs = (s.operatingPressureBySize_psi || []).map((x) => ({ size: `${x.size_in} in`, value_bar: round(x.value * PSI), literal: `${x.value} psi (${x.size_in} in)`, converted_from: 'psi' }));
    const tables = (s.sizeTableRefs || []).filter((k) => shared[k]).map((k) => grid(shared[k], TITLES[k] || k, shared[k].source ? pdfSource(shared[k].source, DOCS.garlock) : null));
    return {
      schemaVersion: 1, id: p.id, categoryId: 'industrial-valve', brandId: 'garlock', name: `Van bướm Garlock ${p.name}`, model: p.name, description: s.application || '', status: 'needs-review',
      specifications: {
        product_level: 'family', kind: s.valveType,
        dn: s.nominalSize_in ? { min: NPS_DN[s.nominalSize_in.min] ?? null, max: NPS_DN[s.nominalSize_in.max] ?? null, literal: `${s.nominalSize_in.min}"–${s.nominalSize_in.max}"`, converted_from: 'NPS' } : null,
        pressure_max_bar: pbs.length ? { value: Math.max(...pbs.map((x) => x.value_bar)), literal: pbs.map((x) => x.literal).join('; '), converted_from: 'psi' } : null,
        pressure_by_size: pbs,
        temperature_c: s.temperature_f ? { min: fToC(s.temperature_f.min), max: fToC(s.temperature_f.max), literal: `${s.temperature_f.min}…${s.temperature_f.max} °F`, converted_from: '°F' } : null,
        vacuum_mbar_abs: s.vacuumLimit_mbar_abs ?? null,
        materials: { liner: s.linerMaterials || [] },
        body_styles: s.bodyStyles || [],
        connections: s.flangeStandards || [],
        actuation_interface: s.headFlange || [],
        tables,
        research: s
      },
      applications: s.application ? [s.application] : [],
      sources: dedupe([...p.sources.map((x) => pdfSource(x, DOCS.garlock)), ...tables.filter((t) => t.source).map((t) => t.source)]),
      notes: [...(p.notes || []), ...(d.omissions || [])],
      updatedAt: UPDATED,
      images: []
    };
  });
}

function reineke() {
  const d = read(path.join(IN, 'industrial-valve', 'reineke-control-valves-research.json'));
  const env = d.manufacturerEnvelope;
  return d.products.map((p) => {
    const s = p.specifications;
    return {
      schemaVersion: 1, id: p.id, categoryId: 'industrial-valve', brandId: 'reineke', name: `Reineke ${s.model} — ${p.name}`, model: s.model, description: p.name, status: 'needs-review',
      specifications: {
        product_level: 'family', kind: 'Van điều khiển / an toàn (nhà máy điện)',
        dn: s.nominalDn ? { min: s.nominalDn.min, max: s.nominalDn.max, literal: `DN ${s.nominalDn.min}–${s.nominalDn.max}` } : null,
        pressure_max_bar: null, temperature_c: null,
        materials: {}, connections: [], actuation: [], media: [],
        body_forms: [...new Set((s.variants || []).map((v) => v.bodyForm).filter(Boolean))],
        manufacturer_envelope: { literal: `DN ${env.nominalDn.min}–${env.nominalDn.max}; PN ${env.pressurePn.min}–${env.pressurePn.max}; ANSI Class ${env.ansiClass.min}–${env.ansiClass.max}; ${env.temperature_c.min}…${env.temperature_c.max} °C; thân ${env.bodyForms.join(' / ')}; nối ${env.connections.join(' / ')}; dẫn động ${env.actuation.join(' / ')}`, note: 'Dải chung của tài liệu kỹ thuật Reineke, không phải giới hạn của model này; tra phiếu thông số theo dự án.' },
        tables: [],
        research: s
      },
      applications: [],
      sources: dedupe([...p.sources.map((x) => pdfSource(x, DOCS.reinekeCatalogue)), pdfSource(env.source, DOCS.reinekeSpec)]),
      notes: [...(p.notes || []), ...(d.omissions || [])],
      updatedAt: UPDATED,
      images: []
    };
  });
}

function sanking() {
  const d = read(path.join(IN, 'industrial-valve', 'sanking-plastic-valves-research.json'));
  return d.products.map((p) => {
    const s = p.specifications;
    // vật liệu không có giới hạn nhiệt độ in trong datasheet (null) bị bỏ, không suy ra
    const tbm = Object.fromEntries(Object.entries(s.temperatureByMaterial_c || {}).filter(([, v]) => v && (Number.isFinite(v.min) || Number.isFinite(v.max))));
    const tmins = Object.values(tbm).map((x) => x.min).filter(Number.isFinite), tmaxs = Object.values(tbm).map((x) => x.max).filter(Number.isFinite);
    const src = p.sources.map((x) => pdfSource(x, DOCS.sanking));
    const tables = [grid(s.catalogue_size_table, 'Bảng kích thước (mm)', src[0]), ...(s.additional_size_tables || []).map((t) => grid(t, 'Bảng kích thước bổ sung (mm)', src[0])), ...(s.partsTables || []).map((t) => grid({ ...t, columns: ['ITEM', ...t.columns.filter((c) => c !== 'ITEM')] }, 'Vật liệu chi tiết', src[0]))].filter(Boolean);
    const act = s.actuation ? [s.actuation.type] : [];
    return {
      schemaVersion: 1, id: p.id, categoryId: 'industrial-valve', brandId: 'sanking', name: `SANKING ${p.name}`, model: p.name, description: '', status: 'needs-review',
      specifications: {
        product_level: 'family', kind: s.valveType,
        dn: s.nominalDnDescription ? { min: s.nominalDnDescription.min, max: s.nominalDnDescription.max, literal: `DN ${s.nominalDnDescription.min}–${s.nominalDnDescription.max}` } : null,
        dn_with_dimensions: s.nominalDnWithDimensions || [],
        pressure_max_bar: Number.isFinite(s.workingPressure_psi) ? { value: round(s.workingPressure_psi * PSI), literal: `${s.workingPressure_psi} psi`, converted_from: 'psi' } : null,
        temperature_c: tmins.length ? { min: Math.min(...tmins), max: Math.max(...tmaxs), literal: 'Theo vật liệu thân', by_material: true } : null,
        temperature_by_material: tbm,
        materials: { body: s.bodyMaterials || [], seat: s.seatMaterials || [], seal: [...(s.oringMaterials || []), ...(s.diaphragmMaterials || [])] },
        connections: s.connectionOptions || [], connection_standards: s.connectionStandards || [],
        actuation: act,
        tables,
        research: s
      },
      applications: [],
      sources: dedupe(src),
      notes: [...(p.notes || []), 'Datasheet mang tên SANKING lấy từ bản lưu của nhà phân phối SDT (sdt.com.vn); cần hãng xác nhận phiên bản.'],
      updatedAt: UPDATED,
      images: []
    };
  });
}

/* ---------------- KLINGER Product Overview 2024 + Ballostar KHA (Claude bóc, xem tools/import-klinger-valve-overview.py) ---------------- */
const KIND_VI = [
  [/Lined/i, 'Van lót (bi, bướm, cổng, cầu, một chiều, nút, màng)'], [/Fully Welded/i, 'Van cho mạng cấp nhiệt / làm lạnh'], [/Bellows/i, 'Van cầu xếp kim loại (bellows)'],
  [/Knife Gate/i, 'Van dao'], [/Gate Valve/i, 'Van cổng'], [/Globe/i, 'Van cầu'], [/Check Valve/i, 'Van một chiều'], [/Strainer/i, 'Lọc Y'], [/Plug Valve/i, 'Van nút'],
  [/Butter/i, 'Van bướm'], [/Ball Valve/i, 'Van bi']
];
const kindOf = (type) => (KIND_VI.find(([re]) => re.test(type)) || [null, type])[1];
const splitList = (lines) => [...new Set((lines || []).join(', ').replace(/ﬂ/g, 'fl').split(/,\s*|\s+\/\s+|\s+(?=(?:Flanged|Double-flanged)\b)/).map((s) => s.replace(/ﬂ/g, 'fl').replace(/ﬁ/g, 'fi').trim()).filter(Boolean))];
const tempLines = (lines) => (lines || []).map((l) => {
  const m = l.match(/([+-]?\d+)\s*°C\s*to\s*\+?(-?\d+)\s*°C/i);
  const mx = l.match(/max(?:imum)?\s*to\s*(\d+)\s*°C/i);
  const seat = (l.match(/with\s+(.+?)\s*seats?$/i) || l.match(/^(.+?)(?:-lined)?:\s/) || l.match(/^(.+?)\s+max/i) || [null, ''])[1];
  return m ? { label: seat, min: Number(m[1]), max: Number(m[2]), literal: l } : mx ? { label: seat, min: null, max: Number(mx[1]), literal: l } : null;
}).filter(Boolean);
// "PN16/40" là hai cấp PN16 và PN40.
const pnMax = (lines) => { const v = (lines || []).join(' ').match(/PN\s?\d+(?:[.,]\d+)?(?:\/\d+(?:[.,]\d+)?)*/g) || []; const n = v.flatMap((x) => x.replace(/PN\s?/, '').split('/')).map((x) => Number(x.replace(',', '.'))); return n.length ? Math.max(...n) : null; };
function dnOf(lines) {
  const t = (lines || []).join(' ');
  const m = t.match(/DN\s?(\d+)\s*[-~–]\s*D?N?\s?(\d+)/i);
  return m ? { min: Number(m[1]), max: Number(m[2]), literal: lines.join(' / ') } : null;
}

function klingerOverview(images) {
  const d = read(path.join(IN, 'industrial-valve', 'klinger-overview-2024.json'));
  const src = (pages) => ({ title: d.source.title, url: `${d.source.url}#page=${pages[0]}`, document: d.source.document, page: pages[0], accessedAt: '2026-11-27', notes: `trang PDF ${pages.join('–')}` });
  return d.series.map((s) => {
    const sm = s.summary;
    const id = 'klinger-' + s.series.toLowerCase().replace(' series', '').replace(' / ', '-').replace(/[ /]/g, '-');
    const temps = tempLines(sm.temperature);
    const lists = Object.entries(s.lists || {}).filter(([, v]) => v.length).map(([k, v]) => ({ title: { 'CERTIFICATES AND APPROVALS': 'Chứng nhận', 'SPECIAL DESIGNS': 'Thiết kế đặc biệt', 'PRODUCT ADVANTAGES': 'Ưu điểm', STANDARDS: 'Tiêu chuẩn' }[k] || k, items: v }));
    return {
      schemaVersion: 1, id, categoryId: 'industrial-valve', brandId: 'klinger', name: `KLINGER ${s.series.replace(' Series', '')} — ${kindOf(sm.type[0])}`, model: s.series, description: sm.type.join(' '), status: 'needs-review',
      specifications: {
        product_level: 'family', kind: kindOf(sm.type[0]),
        dn: dnOf(sm.nominal_sizes),
        pressure_max_bar: null,
        nominal_pressure: (sm.pressure_range || []).join(' '), pn_max: pnMax(sm.pressure_range),
        temperature_c: temps.length ? { min: temps.some((x) => Number.isFinite(x.min)) ? Math.min(...temps.map((x) => x.min).filter(Number.isFinite)) : null, max: Math.max(...temps.map((x) => x.max)), literal: (sm.temperature || []).join('; '), by_material: temps.length > 1 } : null,
        temperature_by_material: Object.fromEntries(temps.filter((x) => x.label).map((x) => [x.label, { min: x.min, max: x.max, literal: x.literal }])), temperature_basis: 'seat-or-liner',
        materials: { body: splitList(sm.body_material), ...(sm.seat_ball_surface ? { seat: splitList(sm.seat_ball_surface.slice(1)) } : {}) },
        connections: splitList(sm.end_connections), actuation: [], media: [],
        accessories: splitList(sm.accessories),
        literal_summary: sm,
        lists,
        tables: s.models.length ? [{ title: `Các mã trong dòng (bảng kích thước / vật liệu / cấp áp theo mã: trang PDF ${s.pdfPages[0]})`, page: s.pdfPages[0], source: src(s.pdfPages), columns: ['Mã', 'Mô tả'], rows: s.models.map((m) => [m.code, m.description]) }] : [],
        research: { series: s.series, pdfPages: s.pdfPages }
      },
      applications: [],
      sources: [src(s.pdfPages)],
      notes: ['Khối tóm tắt chép từ KLINGER Product Overview 2024; PN / Class là cấp danh nghĩa, không phải áp suất làm việc ở mọi nhiệt độ.', ...((sm.temperature || []).some((l) => /\*/.test(l)) ? ['Nhiệt độ có dấu * : tài liệu ghi cần nêu nhiệt độ khi hỏi hàng để chọn vật liệu phù hợp.'] : []), 'Bảng theo mã (cỡ, vật liệu, cấp áp, chiều dài lắp) ở trang đầu của dòng chưa chép vì trích chữ bị đảo cột; tra trang PDF.'],
      updatedAt: UPDATED,
      images: images[id] ? [{ file: images[id].file, pageUrl: `${d.source.url}#page=${images[id].page}`, title: `${s.series} — ảnh trong KLINGER Product Overview (trang PDF ${images[id].page})`, local: false, ready: true }] : []
    };
  });
}

function klingerKha(images) {
  const d = read(path.join(IN, 'industrial-valve', 'klinger-ballostar-kha.json'));
  const p = d.product;
  const src = (page) => ({ title: d.source.title, url: `${d.source.url}#page=${page}`, document: d.source.document, page, accessedAt: '2026-11-27' });
  return {
    schemaVersion: 1, id: p.id, categoryId: 'industrial-valve', brandId: 'klinger', name: p.name, model: p.model, description: p.productDetails.type, status: 'needs-review',
    specifications: {
      product_level: 'family', kind: 'Van bi',
      dn: { min: 15, max: 125, literal: `DN ${p.productDetails.dn}` },
      pressure_max_bar: null, nominal_pressure: `PN ${p.productDetails.pn}`, pn_max: 100,
      temperature_c: { min: -196, max: 400, literal: `${p.productDetails.temperature} (xem đồ thị p–T trang ${p.relatedPages.pressureTemperature})` },
      materials: { body: ['Thép đúc (M1 / VIII)', 'Thép không gỉ (M2 / Xc)', 'Duplex (M3 / Xd)'] },
      connections: ['Mặt bích DIN EN 1092-1 / ASME B16.5', 'Hàn đối đầu DIN EN 12627', 'Ren Rp EN 10226-1 / NPT'], actuation: ['Tay gạt', 'Khí nén / điện (mặt bích ISO 5211)'], media: [],
      literal_summary: { housing: [p.productDetails.housing], ball: [p.productDetails.ball], stem: [p.productDetails.stem], design: [p.productDetails.design], pn_note: [p.productDetails.pnNote] },
      lists: [{ title: 'Ưu điểm', items: p.advantages.items }, { title: 'Thử nghiệm xuất xưởng', items: p.acceptanceTesting.items }, { title: 'Tự động hóa', items: [p.automation.text] }],
      tables: [{ title: 'Các kiểu nối (kích thước theo DN: trang 12–15)', page: 12, source: src(12), columns: ['Kiểu', 'Thiết kế', 'Kết nối', 'Kích thước lắp', 'Vật liệu', 'Nhiệt độ', 'Trang'], rows: p.variants.map((v) => [v.code, v.design, v.connections, v.dimensions, v.materials, v.temperature, String(v.page)]) }],
      research: { relatedPages: p.relatedPages }
    },
    applications: [],
    sources: [src(10), ...p.variants.map((v) => src(v.page))],
    notes: [...p.omissions, 'PN 100 chỉ áp cho một số DN (*) — xem bảng PN theo DN trang 12–15.'],
    updatedAt: UPDATED,
    images: []
  };
}

/* ---------------- BƠM ---------------- */
const rangeOf = (v) => (v && typeof v === 'object' ? (v.operator ? { min: null, max: v.value, literal: `${v.operator} ${v.value}` } : { min: v.min ?? null, max: v.max ?? null, literal: `${v.min ?? ''}–${v.max ?? ''}` }) : null);
// Đọc lại trang KIDUCO của từng bơm ngày 2026-12-09. Chỉ dùng cho trường mà hãng và sổ nghiên cứu còn trống.
const ONE_TWO = ['Phớt cơ khí một đầu', 'Phớt cơ khí hai đầu'];
const KIDUCO_PAGE = {
  'yamei-cpn': { constructionMaterials: ['SUS304', 'SUS316L', 'Thép song công 2507', 'CD4MCU'] },
  'yamei-za-ze': { constructionMaterials: ['Thép carbon', '304', '316L', 'Thép song công', 'Titan'], sealOptions: ONE_TWO },
  'yamei-ymcq-b-w': { wettedMaterials: ['304', '316L', 'TA2'] },
  'yamei-ymcq-b-l': { constructionMaterials: ['304', '316L', 'TA2'] },
  'yamei-ymcq-f-z': { wettedMaterials: ['Thân lót nhựa flo'], sealOptions: ['Không dùng phớt cơ khí (dẫn động từ)'] },
  'yamei-zh': { constructionMaterials: ['A3', '304', '316L', 'Thép song công 2205', 'Titan'] },
  'yamei-zw': { constructionMaterials: ['A3', '304', '316', '316L'] },
  'yamei-fy-hy': { constructionMaterials: ['304', '316L', '904', 'Thép song công', 'Thép đúc', 'Gang'], sealOptions: ['Không dùng phớt'] },
  'yamei-ljya': { constructionMaterials: ['304', '316L', 'CR30A', 'CD4MCU', 'A3'] },
  'yamei-ytl': { constructionMaterials: ['316L', '2205', '2507', 'CR30A'], sealOptions: ['Không dùng phớt ở phần chìm'] },
  'yamei-sjb': { wettedMaterials: ['Vật liệu phi kim loại chịu axit, chống mài mòn'], sealOptions: ['Phớt cơ khí cacbua silic thiêu kết không áp suất'], mediumTemperatureLimit_c: { operator: '<=', value: 150 }, temperatureCondition: 'Tùy loại vật liệu' },
  'yamei-ihw': { sealOptions: [...ONE_TWO, 'Phớt dạng hộp mực'] },
  'yamei-yl': { sealOptions: ['Phớt lắp sẵn một đầu', 'Phớt dạng hộp mực', 'Mặt phớt cacbua hoặc cacbua silic'] },
  'yamei-fsb': { sealOptions: ['Phớt cơ khí'] },
  'yamei-fzb-fzb-l': { sealOptions: ['Vòng phớt động và tĩnh bằng cacbua silic'] },
  'yamei-tlb': { sealOptions: ['Phớt cơ khí'] }
};
const FIELD_GROUPS = [['wettedMaterials', 'constructionMaterials'], ['sealOptions', 'sealType'], ['mediumTemperature_c', 'mediumTemperatureLimit_c', 'temperatureCondition']];
function withKiducoPage(id, k, ...others) {
  const out = { ...k };
  for (const group of FIELD_GROUPS) {
    if ([k, ...others].some((o) => group.some((f) => o[f] !== undefined))) continue;
    for (const f of group) if ((KIDUCO_PAGE[id] || {})[f] !== undefined) out[f] = KIDUCO_PAGE[id][f];
  }
  return out;
}
function yamei() {
  const d = read(path.join(IN, 'chemical-pump', 'yamei-pumps-research.json'));
  return d.products.map((p) => {
    const s = p.specifications;
    const m = s.manufacturer || {}, sf = (s.storefrontEvidence || {}).values || {};
    const k = withKiducoPage(p.id, (s.distributorEvidence || {}).values || {}, m, sf);
    const pick = (field, ...alts) => {
      for (const [src, obj] of [['manufacturer', m], ['kiduco', k], ['storefront', sf]]) for (const f of [field, ...alts]) if (obj[f] !== undefined) return { ...rangeOf(obj[f]), source: src, field: f };
      return null;
    };
    const temp = pick('mediumTemperature_c', 'mediumTemperatureLimit_c');
    const press = (() => { for (const [src, obj] of [['manufacturer', m], ['kiduco', k]]) if (obj.workingPressure_mpa) { const r = rangeOf(obj.workingPressure_mpa); return { value: round(r.max * 10), literal: `${r.literal} MPa`, converted_from: 'MPa', source: src }; }
      // Trang KIDUCO gõ "61,6 MPa"; KIDUCO (chủ dự án) xác nhận ngày 2026-12-08 giá trị đúng là ≤ 1,6 MPa.
      if ((s.distributorEvidence || {}).unconfirmedPressureText === '61,6 MPa') return { value: 16, literal: '≤ 1,6 MPa', converted_from: 'MPa', source: 'kiduco' };
      return null; })();
    const mats = [...new Set([...(m.wettedMaterials || []), ...(m.constructionMaterials || []), ...(k.wettedMaterials || []), ...(k.constructionMaterials || []), ...(sf.constructionMaterials || [])])];
    const sources = p.sources.map((x) => ({
      title: x.id === 'manufacturer' ? `Yamei — ${p.manufacturerTitle || p.model} (trang sản phẩm jsyamei.com)` : x.id === 'kiduco' ? `KIDUCO — ${p.kiducoListing ? p.kiducoListing.title : p.name}` : `Yamei — gian hàng chính thức (${p.model})`,
      url: x.url, page: null, accessedAt: '2026-11-27',
      notes: x.id === 'kiduco' ? 'Trang đại lý KIDUCO; thông số cần hãng xác nhận' : x.id === 'storefront' ? 'Gian hàng chính thức của hãng' : 'Trang sản phẩm của hãng',
      sourceId: x.id
    }));
    return {
      schemaVersion: 1, id: p.id, categoryId: 'chemical-pump', brandId: 'yamei', name: p.name, model: p.model, description: '', status: 'needs-review',
      specifications: {
        product_level: 'family', kind: s.pumpType,
        flow_m3_h: pick('flow_m3_h', 'headlineMaxFlow_m3_h'),
        head_m: pick('head_m', 'headlineMaxHead_m'),
        temperature_c: temp,
        pressure_max_bar: press,
        materials: mats,
        seals: [...new Set([...(m.sealOptions || []), ...(m.sealType ? [m.sealType] : []), ...(k.sealOptions || [])])],
        by_source: { manufacturer: m, kiduco: k, storefront: sf },
        research: s
      },
      applications: p.applications || [],
      sources,
      notes: [...(p.notes || []), ...((s.distributorEvidence || {}).notes || [])].map((n) => /«61,6 MPa»/.test(n) ? 'Áp suất làm việc ≤ 1,6 MPa do KIDUCO xác nhận ngày 2026-12-08; trang web KIDUCO đang gõ nhầm thành «61,6 MPa».' : n),
      updatedAt: UPDATED,
      images: (p.images || []).map((im) => ({ url: im.url, file: `assets/chemical-pump/${p.id}.webp`, localPath: im.localPath, local: true })),
      kiduco_listing: p.kiducoListing || null
    };
  });
}

function build() {
  const imgFile = path.join(IN, 'industrial-valve', 'valve-images.json');
  const images = fs.existsSync(imgFile) ? read(imgFile) : {};
  // ảnh cắt từ PDF đã lưu (tools/extract-valve-images.py) cho các họ chưa có ảnh web
  const withImage = (r) => {
    const im = images[r.id];
    if (r.images.length || !im) return r;
    const src = r.sources.find((s) => s.page === im.page) || r.sources[0];
    const url = src && /^https:/.test(src.url || '') ? `${src.url.split('#')[0]}#page=${im.page}` : null;
    return { ...r, images: [{ file: im.file, ...(url ? { pageUrl: url } : { document: im.document, page: im.page }), title: `${r.model} — ${im.kind === 'catalogue-drawing' ? 'bản vẽ' : 'ảnh'} trong tài liệu hãng (trang PDF ${im.page})`, kind: im.kind || 'catalogue-photo', ready: true }] };
  };
  const valves = [...klinger(), klingerKha(images), ...klingerOverview(images), ...garlock(), ...reineke(), ...sanking()].map(withImage);
  const pumps = yamei();
  return { valves, pumps };
}

/* ảnh: chuyển ảnh gốc đã lưu (database/sources) sang webp trong app/assets — làm bằng tools/convert-valve-pump-images.py */
function imageJobs(records) {
  return records.flatMap((r) => r.images.filter((im) => im.local).map((im) => ({ id: r.id, file: im.file, source: im.localPath || (r.brandId === 'klinger' ? `database/sources/klinger/industrial-valve/${fs.readdirSync(path.join(ROOT, 'database/sources/klinger/industrial-valve')).find((f) => f.startsWith(r.id) && /\.(png|jpe?g)$/i.test(f))}` : null) })));
}

/* bản ghi database: ảnh → {file, pageUrl|document} theo validator; bỏ trường tạm */
function finalize(records) {
  return records.map((r) => {
    const images = r.images.filter((im) => im.file && fs.existsSync(path.join(ROOT, 'app', im.file))).map((im) => {
      const pageUrl = im.pageUrl || (im.document ? null : (r.sources.find((s) => /^https:/.test(s.url || '')) || {}).url);
      return { file: im.file, ...(pageUrl ? { pageUrl } : { document: im.document, page: im.page }), ...(im.url ? { sourceUrl: im.url } : {}), ...(im.kind ? { kind: im.kind } : {}), title: im.title || r.name, retrievedAt: '2026-11-27' };
    });
    const { kiduco_listing, ...rest } = r;
    return { ...rest, images, ...(kiduco_listing ? { specifications: { ...rest.specifications, kiduco_listing } } : {}) };
  });
}

if (require.main === module) {
  const { valves, pumps } = build();
  const count = (list) => Object.entries(list.reduce((m, r) => ((m[r.brandId] = (m[r.brandId] || 0) + 1), m), {})).map(([b, n]) => `${b} ${n}`).join(', ');
  console.log(`Van: ${valves.length} (${count(valves)}); Bơm: ${pumps.length} (${count(pumps)})`);
  fs.writeFileSync(path.join(IN, 'valve-pump-image-jobs.json'), `${JSON.stringify(imageJobs([...valves, ...pumps]), null, 2)}\n`);
  if (!process.argv.includes('--check')) {
    fs.writeFileSync(path.join(OUT, 'industrial-valve', 'products.json'), `${JSON.stringify(applyInBuilder('industrial-valve', finalize(valves)), null, 2)}\n`);
    fs.writeFileSync(path.join(OUT, 'chemical-pump', 'products.json'), `${JSON.stringify(applyInBuilder('chemical-pump', finalize(pumps)), null, 2)}\n`);
    for (const cat of ['industrial-valve', 'chemical-pump']) {
      const cf = path.join(OUT, cat, 'category.json');
      const c = read(cf);
      if (c.migrationStatus === 'pending') fs.writeFileSync(cf, `${JSON.stringify({ ...c, migrationStatus: 'partial' }, null, 2)}\n`);
    }
    console.log('Đã ghi 2 danh mục.');
  }
}

module.exports = { build, NPS_DN, fToC };
