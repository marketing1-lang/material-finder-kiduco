'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');

const ROOT = path.resolve(__dirname, '..', '..');
const products = require(path.join(ROOT, 'database', 'catalogs', 'industrial', 'gear-motor', 'products.json'));
const byId = new Map(products.map((p) => [p.id, p]));
const count = (b) => products.filter((p) => p.brandId === b).length;

test('49 gear motor records: 18 Nara Samyang series, 21 Hyundai (20 KIDUCO models + catalogue family), 3 Marzorati, 7 TECO — all needs-review with a source', () => {
  assert.deepEqual([count('nara-samyang'), count('hyundai'), count('marzorati'), count('teco')], [18, 21, 3, 7]);
  for (const p of products) {
    assert.equal(p.status, 'needs-review', p.id);
    assert.ok(p.sources.length >= 1, p.id);
  }
  for (const id of ['nara-samyang-ns-max', 'nara-samyang-ns-max2', 'nara-samyang-ns-super-max', 'nara-samyang-ns-hypo-max', 'nara-samyang-ns-helical-bevel', 'nara-samyang-ns-helical-worm']) assert.ok(byId.has(id), `old id kept: ${id}`);
});

const pick = (id, kw, i) => byId.get(id).specifications.selection_points.filter((p) => p.power_kw === kw && p.ratio === i).map((p) => p.frame);

test('MAX duty table matches the catalogue cells (page 2), merged cells included', () => {
  assert.deepEqual(pick('nara-samyang-ns-max', 0.75, 40), ['MG153']);
  assert.deepEqual(pick('nara-samyang-ns-max', 0.2, 100), ['MG88']);
  assert.deepEqual(pick('nara-samyang-ns-max', 0.4, 900), ['MG105C']);
  assert.deepEqual(pick('nara-samyang-ns-max', 0.75, 600), ['MG181+V135']);
  assert.deepEqual(pick('nara-samyang-ns-max', 15, 30), ['MG270']);
});

test('Helical Bevel selection rows keep torque and service factor (catalogue example: 5.5 kW, 1/30 → HB180)', () => {
  const rows = byId.get('nara-samyang-ns-helical-bevel').specifications.selection_points.filter((p) => p.power_kw === 5.5 && Math.abs(p.ratio - 30) <= 3);
  assert.ok(rows.some((r) => r.frame === 'HB180' && r.torque_nm === 843 && r.service_factor === 1.4), JSON.stringify(rows));
  assert.equal(byId.get('nara-samyang-ns-helical-bevel').specifications.selection_points.length, 492);
});

test('worm capacity tables: MX row 10 and MTW row 10 as printed', () => {
  const mx = byId.get('nara-samyang-ns-max21-worm').specifications.selection_points;
  assert.ok(mx.some((p) => p.frame === '155 (WU WB WV)' && p.ratio === 10 && p.power_kw === 24.68));
  assert.ok(!mx.some((p) => p.frame.startsWith('160 (WU') && p.ratio === 10), 'frame 160 at 1/10 is struck out');
  const mtw = byId.get('nara-samyang-ns-mighty-worm').specifications.selection_points;
  assert.ok(mtw.some((p) => p.frame === '155 (MTW)' && p.ratio === 10 && p.power_kw === 18.143));
});

test('KIDUCO pages that contradict the catalogue are flagged, not silently used', () => {
  const max = byId.get('nara-samyang-ns-max').specifications.kiduco_discrepancies;
  assert.ok(max.some((x) => /MG181: 3.7 kW · 1\/40 .* MG205/.test(x)));
  assert.ok(max.some((x) => /MG135: 0.75 kW · 1\/40 .* MG153/.test(x)));
  const hy = byId.get('hyundai-hhi30-18-286ts');
  assert.deepEqual(hy.specifications.poles, [4], 'poles taken from catalogue (1800 rpm), KIDUCO says 2');
  assert.match(hy.specifications.kiduco_discrepancies[0], /2 cực .*\(4 cực\)/);
});

test('Hyundai power is converted from HP and labelled', () => {
  const m = byId.get('hyundai-hhi10-12-256t').specifications;
  assert.equal(m.hp, 10);
  assert.equal(m.power_kw.min, 7.457);
  assert.equal(m.power_kw.converted_from, '10 HP');
});

test('app view: pick filter suggests the catalogue frame and refuses lines without a matching cell', () => {
  global.window = {};
  for (const f of ['gear-motor-data.js', 'spec-line-finder.js']) { delete require.cache[require.resolve(path.join(ROOT, 'app', f))]; require(path.join(ROOT, 'app', f)); }
  const D = window.GEAR_MOTOR_DATA, F = window.SpecLineFinder;
  const st = (o) => ({ query: '', kind: '', poles: '', brand: '', power: '', ratio: '', ...o });
  const hits = (o) => D.products.filter((p) => F.matchesProduct(p, st(o), D.config));
  const max = D.products.find((p) => p.id === 'nara-samyang-ns-max');
  assert.equal(F.bestPick(max, { power: '0.75', ratio: '40' })[2], 'MG153');
  assert.ok(!hits({ power: '0.75', ratio: '40' }).some((p) => p.f.kind === 'Động cơ điện'), 'motors have no ratio → not matched when a ratio is given');
  assert.ok(hits({ power: '0.75', ratio: '40' }).every((p) => p.f.points.length), 'only lines with a selection table match power + ratio');
  assert.deepEqual(hits({ power: '100', kind: 'Động cơ điện' }).map((p) => p.id).sort(), ['hyundai-crown-triton-premium-efficiency', 'hyundai-hhi150-36-445ts'], '125 HP = 93.2 kW < 100 kW');
});

test('Marzorati Hygienic: performance table from page 9, RA2005 has no ratio 4 or 5', () => {
  const list = JSON.parse(require('node:fs').readFileSync(require('node:path').resolve(__dirname, '..', '..', 'database', 'catalogs', 'industrial', 'gear-motor', 'products.json'), 'utf8'));
  const s = list.find((p) => p.id === 'marzorati-hygienic').specifications;
  assert.equal(s.ratio.max, 5);
  assert.equal(s.tables[0].rows.length, 30);
  assert.deepEqual(s.tables[0].rows.filter((r) => r[1] === 'RA2005').map((r) => r[0]), ['0.5', '0.66', '1', '1.5', '2', '3']);
  assert.deepEqual(s.tables[0].rows.find((r) => r[0] === '5' && r[1] === 'RA2040'), ['5', 'RA2040', '220', '3000', '0.96']);
});

test('TECO selection tables keep catalogue rows; points skip f.s. < 1 (B page 75, H page 45, NMRV page 56)', () => {
  const pt = (id, kw, i, frame, motor) => byId.get(id).specifications.selection_points.find((p) => p.power_kw === kw && p.ratio === i && p.frame === frame && p.motor === motor);
  assert.deepEqual(pt('teco-b-helical-bevel', 4, 160.23, 'B123', '100LB2'), { power_kw: 4, ratio: 160.23, frame: 'B123', motor: '100LB2', output_rpm: 17.5, torque_nm: 1899, service_factor: 1.4, page: 75 });
  assert.equal(pt('teco-b-helical-bevel', 4, 50.24, 'B103', '132MA6'), undefined); // f.s. 0,9 (cùng tỉ số với động cơ 2 cực thì f.s. đạt)
  const t4 = byId.get('teco-b-helical-bevel').specifications.tables.find((t) => t.title === 'Bảng chọn 4,00 kW');
  assert.ok(t4.rows.some((r) => r.join('|') === '17,9|1938|0,9|50,24|B103|132MA6|22000|8791'));
  assert.equal(pt('teco-h-helical', 0.18, 194.56, 'H053', '71A6').torque_nm, 353);
  assert.equal(pt('teco-nmrv-worm', 0.15, 23.8, 'HA31+NMRV050', '63C6').service_factor, 2.6);
  for (const id of ['teco-ba-helical-bevel', 'teco-b-helical-bevel', 'teco-ha-helical', 'teco-h-helical', 'teco-nmrv-worm', 'teco-nmrv-power-worm']) {
    const s = byId.get(id).specifications;
    assert.ok(s.selection_points.every((p) => p.service_factor >= 1), id);
    assert.ok(s.selection_points.every((p) => { const e = (p.torque_nm * p.output_rpm) / 9550 / p.power_kw; return e > 0.25 && e < 1.08; }), id); // M2·n2 khớp công suất động cơ (trục vít hai cấp hiệu suất thấp)
  }
});

test('TECO PBH: range table page 17 and 1400 rpm capacity points', () => {
  const s = byId.get('teco-pbh').specifications;
  assert.deepEqual(s.tables[0].rows.find((r) => r[0] === 'PH' && r[1] === '355'), ['PH', '355', '91300', '1,95', '626,60']);
  assert.ok(s.tables.some((t) => t.rows.some((r) => r.join('|') === '1750|180|7760|2,04|711|858')));
  assert.equal(s.selection_kind, 'capacity');
  assert.ok(s.selection_points.length > 0 && s.selection_points.every((p) => p.capacity && p.page));
});
