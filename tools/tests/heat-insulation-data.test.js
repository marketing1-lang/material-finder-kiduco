'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..', '..');
const CATEGORIES = { 'heat-resistant-fabric': 9, 'fiber-tape': 6, 'insulation-rope': 5, 'insulation-sleeve': 5, 'sight-glass': 1, 'insulation-jacket': 1 };
const load = (c) => JSON.parse(fs.readFileSync(path.join(root, 'database', 'catalogs', 'insulation', c, 'products.json'), 'utf8'));
const all = Object.keys(CATEGORIES).flatMap(load);

test('27 KIDUCO heat-resistant products across the six insulation categories', () => {
  for (const [c, n] of Object.entries(CATEGORIES)) assert.equal(load(c).length, n, c);
  for (const p of all) {
    assert.equal(p.brandId, 'kiduco', p.id);
    assert.equal(p.status, 'needs-review', p.id);
    assert.equal(p.specifications.data_authority, 'kiduco', p.id);
    assert.match(p.sources[0].url, /^https:\/\/www\.kiduco\.com\.vn\//, p.id);
    assert.match(p.sources[0].notes, /cần nhà cung cấp xác nhận/, p.id);
  }
});

test('ceramic fibre board / blanket / paper / module are left out as decided', () => {
  assert.equal(all.filter((p) => /ceramic-fiber-(paper|board|moudle|blanket)/.test(p.id)).length, 0);
});

test('every temperature value is quoted word for word from the archived KIDUCO page', () => {
  for (const p of all) {
    const archive = fs.readFileSync(path.join(root, p.sources[0].document), 'utf8');
    for (const v of p.specifications.temperature_limits) for (const k of ['continuous', 'peak', 'rating']) {
      if (!v[k]) continue;
      assert.equal(v[k].unit, '°C');
      assert.ok(archive.includes(v[k].literal), `${p.id} ${v.label}.${k}: "${v[k].literal}" not in archive`);
      assert.match(v[k].literal, new RegExp(String(v[k].value)), `${p.id} ${v.label}.${k}: value ${v[k].value} not in literal`);
    }
  }
});

test('continuous temperature drives the filter; kinds are not merged', () => {
  const ceramic = load('heat-resistant-fabric').find((p) => p.id === 'vai-soi-gom-chiu-nhiet-cao-kiduco-ceramic-fiber-cloth');
  assert.deepEqual(ceramic.specifications.temperature_limits.map((v) => v.continuous.value), [850, 1050]);
  assert.equal(ceramic.specifications.temp_continuous_max_c, 1050);
  const glass = load('sight-glass')[0];
  assert.equal(glass.specifications.temp_continuous_max_c, null, '"chịu nhiệt độ đến 1000°C" is not called continuous');
  assert.equal(glass.specifications.temperature_limits[0].rating.value, 1000);
});

test('tables keep merged cells (colspan) as printed', () => {
  const tape = load('fiber-tape').find((p) => p.id === 'bang-cuon-vai-soi-thuy-tinh-chiu-nhiet-kiduco-fiberglass-tape');
  const merged = tape.specifications.catalogue_tables.flatMap((t) => t.rows.flat()).filter((c) => typeof c === 'object');
  assert.ok(merged.some((c) => c.colspan === 7 && /0\.8mm to 6mm/.test(c.text)));
});
