'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..', '..');
const load = (c) => JSON.parse(fs.readFileSync(path.join(root, 'database', 'catalogs', 'industrial', c, 'products.json'), 'utf8'));
const valves = load('industrial-valve');
const pumps = load('chemical-pump');
const byId = new Map([...valves, ...pumps].map((p) => [p.id, p]));
const count = (list, brand) => list.filter((p) => p.brandId === brand).length;

test('44 valve families and 34 Yamei pump families, all needs-review with a source', () => {
  assert.deepEqual([count(valves, 'klinger'), count(valves, 'garlock'), count(valves, 'reineke'), count(valves, 'sanking')], [4, 3, 14, 23]);
  assert.equal(pumps.length, 34);
  for (const p of [...valves, ...pumps]) {
    assert.equal(p.status, 'needs-review', p.id);
    assert.ok(p.sources.length >= 1, p.id);
    assert.ok(p.specifications.research, `${p.id} keeps the original research block`);
  }
});

test('unit conversions: psi → bar, °F → °C, NPS → DN, MPa → bar', () => {
  const gar = byId.get('garlock-gar-seal').specifications;
  assert.equal(gar.dn.min, 50); assert.equal(gar.dn.max, 600); assert.equal(gar.dn.converted_from, 'NPS');
  assert.deepEqual([gar.temperature_c.min, gar.temperature_c.max], [-40, 200]); // -40…392 °F
  assert.equal(gar.pressure_by_size[0].value_bar, 16); // 232 psi
  assert.equal(byId.get('sanking-new-compact-ball-valve').specifications.pressure_max_bar.value, 10.3); // 150 psi
  assert.equal(byId.get('yamei-ycz').specifications.pressure_max_bar.value, 25); // ≤ 2.5 MPa
});

test('KLINGER keeps pressure–temperature pairs and gets the KVN catalogue tables of its own material / connection', () => {
  const kvn = byId.get('klinger-kvn-viii').specifications;
  assert.deepEqual(kvn.pressure_temperature.map((x) => x.pressure_max_bar), [40, 22]);
  assert.ok(kvn.catalogue_configurations.every((c) => /kvn-(flange|ansi)/.test(c.id)));
  const kvmn = byId.get('klinger-kvmn-iii').specifications;
  assert.deepEqual(kvmn.catalogue_configurations.map((c) => c.id), ['kvmn-threaded']);
});

test('Reineke models never inherit the manufacturer-wide envelope as their own limits', () => {
  for (const p of valves.filter((x) => x.brandId === 'reineke')) {
    assert.equal(p.specifications.pressure_max_bar, null, p.id);
    assert.equal(p.specifications.temperature_c, null, p.id);
    assert.match(p.specifications.manufacturer_envelope.note, /không phải giới hạn của model/);
  }
});

test('SANKING temperature stays per body material', () => {
  const s = byId.get('sanking-true-union-ball-valve').specifications;
  assert.equal(s.temperature_by_material.PVC.max, 55);
  assert.equal(s.temperature_by_material.CPVC.max, 95);
  assert.equal(s.temperature_c.by_material, true);
});

test('Yamei keeps manufacturer and KIDUCO values apart and tags the source of every filter value', () => {
  const ycz = byId.get('yamei-ycz').specifications;
  assert.equal(ycz.flow_m3_h.source, 'kiduco');
  assert.ok(ycz.by_source.kiduco.flow_m3_h && ycz.by_source.manufacturer);
  const ihw = byId.get('yamei-ihw').specifications;
  assert.equal(ihw.temperature_c.source, 'manufacturer');
  for (const p of pumps) for (const k of ['flow_m3_h', 'head_m', 'temperature_c']) if (p.specifications[k]) assert.ok(['manufacturer', 'kiduco', 'storefront'].includes(p.specifications[k].source), `${p.id} ${k}`);
  for (const p of pumps) for (const s of p.sources) if (/kiduco/.test(s.url)) assert.match(s.notes, /cần hãng xác nhận/);
});
