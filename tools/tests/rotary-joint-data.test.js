'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const L = require('../lib/rotary-joint-limits.js');
const root = path.resolve(__dirname, '..', '..');
const products = JSON.parse(fs.readFileSync(path.join(root, 'database', 'catalogs', 'industrial', 'rotary-joint', 'products.json'), 'utf8'));
const byId = new Map(products.map((p) => [p.id, p]));
const limit = (id, medium) => byId.get(id).specifications.operating_limits.find((l) => l.medium === medium);

test('125 families from three manufacturers, all needs-review with a manufacturer source', () => {
  assert.equal(products.length, 125);
  const count = (brand) => products.filter((p) => p.brandId === brand).length;
  assert.deepEqual([count('kjc'), count('tengzhou-daxuan'), count('deublin')], [13, 14, 98]);
  for (const p of products) {
    assert.equal(p.status, 'needs-review', p.id);
    assert.equal(p.specifications.product_level, 'family', p.id);
    assert.ok(p.sources.some((s) => !/kiduco/i.test(s.url || '')), `${p.id}: needs a manufacturer source`);
  }
});

test('every operating limit is traceable to a source row and uses bar / rpm / °C', () => {
  for (const p of products) for (const l of p.specifications.operating_limits) {
    for (const [q, unit] of [['pressure_max', 'bar'], ['speed_max', 'rpm'], ['temp_max', '°C']]) {
      const v = l[q];
      if (!v) continue;
      assert.equal(v.unit, unit, `${p.id} ${l.medium} ${q}`);
      assert.ok(Number.isFinite(v.value), `${p.id} ${l.medium} ${q}`);
      assert.ok(v.literal && v.source_row, `${p.id} ${l.medium} ${q} needs literal + source_row`);
    }
  }
  const without = products.filter((p) => !p.specifications.operating_limits.length);
  for (const p of without) assert.match(p.specifications.omissions[0], /chưa công bố giới hạn/, p.id);
});

test('a limit published for one medium is never borrowed by another', () => {
  // Deublin 57: nước 50 bar, hơi bão hòa (gián đoạn) 1 bar, dầu nóng 6.6 bar — ba hàng riêng
  assert.equal(limit('deublin-57', 'water').pressure_max.value, 50);
  assert.equal(limit('deublin-57', 'steam').pressure_max.value, 1);
  assert.equal(limit('deublin-57', 'thermal-oil').pressure_max.value, 6.6);
  assert.equal(limit('deublin-57', 'steam').conditional, true);
  // 857 chỉ công bố nước: không có giới hạn dầu nóng
  assert.equal(limit('deublin-857', 'thermal-oil'), undefined);
  // khí và MQL chỉ nhận số ghi riêng ("Air up to 10 bar"), không nhận áp suất chung 210 bar của dung dịch làm mát
  assert.equal(limit('deublin-1159', 'air').pressure_max.value, 10);
  assert.equal(limit('deublin-1159', 'coolant').pressure_max.value, 210);
  assert.equal(limit('deublin-1159', 'mql').pressure_max.value, 10); // trang mã 1159 ghi riêng "MQL Max. Pressure 10 bar"
  // nhãn ghép "Max. Air Pressure Max. Hydraulic Pressure" + "10 bar 210 bar" → ghép theo thứ tự
  assert.equal(limit('deublin-1690', 'air').pressure_max.value, 10);
  assert.equal(limit('deublin-1690', 'hydraulic-oil').pressure_max.value, 210);
  // nhiệt độ ghi riêng cho nước thắng nhiệt độ chung của tài liệu dầu nóng
  assert.equal(limit('deublin-bc-54000', 'water').temp_max.value, 208);
  assert.equal(limit('deublin-bc-54000', 'thermal-oil').temp_max.value, 232);
});

test('a row that only holds under a special condition is not the general limit', () => {
  // 54 Series: "≤10 bar" chỉ là điều kiện khi > 71 °C, 1.500 rpm ở catalogue chỉ cho ren NPT; giới hạn chung lấy từ brochure GIB 252 trang 3
  const water = limit('deublin-54', 'water');
  assert.match(water.pressure_max.literal, /^Max Pressure \(54 Series\): 150 psi$/);
  assert.match(water.speed_max.literal, /^Max Speed \(54 Series\): 1,500 rpm$/);
  assert.equal(water.temp_max.value, 71);
  for (const p of products) for (const l of p.specifications.operating_limits) for (const q of ['pressure_max', 'speed_max', 'temp_max']) if (l[q]) assert.doesNotMatch(l[q].literal, /only if|NPT threads/i, p.id);
});

test('Vietnamese text in the catalogue is not corrupted', () => {
  const bad = [];
  const walk = (o, id) => { if (o && typeof o === 'object') Object.values(o).forEach(v => walk(v, id)); else if (typeof o === 'string' && !/https?:/.test(o) && /[A-Za-z]\?[a-z]|\?{3,}|�/.test(o)) bad.push(`${id}: ${o.slice(0, 60)}`); };
  products.forEach(p => walk(p, p.id));
  assert.deepEqual(bad, []);
});

test('shared catalogue tables only lend the rows of the family\'s own models', () => {
  // bảng chung 1005…452: 1205 = 750 PSI / 50 bar, 1115 = 500 PSI / 34 bar
  assert.equal(limit('deublin-1205', 'hydraulic-oil').pressure_max.value, 50);
  assert.equal(limit('deublin-1115', 'hydraulic-oil').pressure_max.value, 34);
  // 1590 chỉ dùng khí: hàng áp suất thủy lực của 1579 không được gán sang
  assert.equal(limit('deublin-1590', 'air').pressure_max.value, 10);
  assert.equal(limit('deublin-1590', 'hydraulic-oil'), undefined);
});

test('a row with several model groups keeps the literal and filters on the largest value', () => {
  const water = limit('deublin-57', 'water').pressure_max;
  assert.match(water.literal, /57-357[\s\S]*527-657/);
  assert.match(water.literal, /50 bar[\s\S]*20 bar/);
});

test('unit conversion uses the fixed factors and keeps the original unit', () => {
  assert.equal(L.BAR_PER['kgf/cm²'], 0.980665);
  assert.equal(L.BAR_PER.MPa, 10);
  const kjc = limit('kjc-1000', 'steam').pressure_max;
  assert.equal(kjc.value, 14.71); // 15 kgf/cm²
  assert.equal(kjc.converted_from, 'kgf/cm²');
  assert.match(kjc.literal, /15kgf\/cm²/);
  const dx = limit('daxuan-qd', 'steam').pressure_max;
  assert.equal(dx.value, 18); // 1.8 MPa
  assert.equal(dx.converted_from, 'MPa');
});

test('reviewed source conflict: Deublin 1005 filters on the technical catalogue speed and records the brochure value', () => {
  const p = byId.get('deublin-1005');
  assert.equal(limit('deublin-1005', 'air').speed_max.value, 3500);
  assert.equal(limit('deublin-1005', 'air').speed_max.reviewed, true);
  assert.ok(p.notes.some((n) => /35\.000/.test(n) && /3\.500/.test(n)));
});

test('medium parser keeps intermittent / service words out of the code and maps coolant correctly', () => {
  assert.deepEqual(L.mediaOf('Saturated Steam (intermittent)'), ['steam']);
  assert.deepEqual(L.mediaOf('Water-based Coolant'), ['coolant']);
  assert.deepEqual(L.mediaOf('Water base mud'), ['other']);
  assert.deepEqual(L.mediaOf('Steam, Hot Water'), ['steam', 'hot-water']);
});

test('nominal sizes, images and KIDUCO listings', () => {
  assert.deepEqual([byId.get('kjc-1000').specifications.nominal_size.dn_min, byId.get('kjc-1000').specifications.nominal_size.dn_max], [15, 80]);
  assert.equal(byId.get('deublin-1205').specifications.nominal_size.literal, 'DN 15');
  assert.equal(byId.get('kjc-1000').specifications.kiduco_listed, true);
  for (const p of products) for (const im of p.images) {
    if (im.file) assert.ok(fs.existsSync(path.join(root, 'app', ...im.file.split('/'))), im.file);
    else assert.match(im.url, /^https:\/\//);
  }
});

test('Deublin model pages fill only blank limits and stay traceable to a model page', () => {
  const v = (id, medium) => { const l = limit(id, medium); return ['pressure_max', 'temp_max', 'speed_max'].map((q) => l[q] && l[q].value); };
  assert.deepEqual(v('deublin-type-super-g', 'steam'), [17.2, 205, 400]);
  assert.deepEqual(v('deublin-type-grx', 'steam'), [10, 185, 400]);
  assert.deepEqual(v('deublin-type-cxf', 'water'), [20.7, 178, 350]);
  assert.deepEqual(v('deublin-927', 'water'), [276, 93, 2000]);
  assert.deepEqual(v('deublin-1139', 'air'), [10, 71, 30000]);
  assert.deepEqual(v('deublin-1129', 'coolant'), [150, 121, 30000]);
  assert.match(limit('deublin-1129', 'coolant').pressure_max.literal, /140 bar[\s\S]*150 bar \(1129-927-929\)/);
  // hai đường khác áp: giữ nguyên chữ của hãng
  assert.match(limit('deublin-2620', 'hydraulic-oil').pressure_max.literal, /140 & 70 bar \(2620-040-252\)/);
  // số catalogue không bị trang mã ghi đè: mã 54-… ghi 69 bar, catalogue 54 Series ghi 150 psi
  assert.equal(limit('deublin-54', 'water').pressure_max.value, 10.34);
  assert.equal(limit('deublin-1379', 'hydraulic-oil').pressure_max.value, 250);
  for (const p of products) for (const l of p.specifications.operating_limits) for (const q of ['pressure_max', 'speed_max', 'temp_max']) {
    if (!l[q] || !l[q].from_models) continue;
    assert.ok(l[q].value > 0, `${p.id} ${l.medium}`);
    assert.ok(p.sources.some((s) => s.sourceId === l[q].source_row.split('#')[0]), `${p.id}: ${l[q].source_row} needs its model page`);
  }
});

test('Deublin manuals: limits follow the medium column of the printed table', () => {
  const v = (id, medium) => { const l = limit(id, medium); return ['pressure_max', 'temp_max', 'speed_max'].map((q) => l[q] && l[q].value); };
  assert.deepEqual(v('deublin-9000', 'steam'), [10, 185, 400]);
  assert.deepEqual(v('deublin-9000', 'thermal-oil'), [7, 230, 400]);
  assert.deepEqual(v('deublin-6500-6700-ht', 'water'), [12, 160, 1300]);
  assert.deepEqual(v('deublin-6500-6700-ht', 'thermal-oil'), [10, 230, 1300]);
  assert.deepEqual(v('deublin-6005', 'water'), [null, 160, null]);
  assert.deepEqual(v('deublin-7000', 'air'), [10, null, null]);
  assert.equal(limit('deublin-zap', 'water').pressure_max.value, 1100);
  assert.equal(limit('deublin-2200', 'air').pressure_max.value, 10); // một trang mã ghi 70 bar, có ghi chú
  assert.ok(byId.get('deublin-2200').notes.some((n) => /70 bar/.test(n)));
});

test('every Deublin model page with a family appears in a model table', () => {
  const codes = new Set(products.flatMap((p) => p.specifications.catalogue_tables.filter((t) => t.role === 'selector-models').flatMap((t) => t.rows.map((r) => r.cells[0]))));
  assert.equal(codes.size, 728); // 761 trang mã, trừ 33 mã chưa xác định được họ
});
