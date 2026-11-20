'use strict';

// Đối chiếu catalog màng INEM + Garlock với hồ sơ nghiên cứu Codex trong _incoming (không mất bảng, dòng đặt hàng, xung đột nguồn).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { DATABASE } = require('../lib/workspace-paths.js');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const products = readJson(path.join(DATABASE, 'catalogs', 'industrial', 'rubber-diaphragm', 'products.json'));
const research = readJson(path.join(DATABASE, '_incoming', 'rubber-diaphragm', 'inem-garlock-research.json'));
const byId = new Map(products.map((p) => [p.id, p]));

test('every researched family is promoted once, needs-review, under INEM or Garlock only', () => {
  assert.deepEqual(products.map((p) => p.id).sort(), research.productFamilies.map((f) => f.id).sort());
  assert.deepEqual([...new Set(products.map((p) => p.status))], ['needs-review']);
  assert.deepEqual([...new Set(products.map((p) => p.brandId))].sort(), ['garlock', 'inem']);
  const brands = readJson(path.join(DATABASE, '_system', 'brands.json')).map((b) => b.id);
  for (const pump of ['wilden', 'aro', 'yamada', 'depa', 'graco', 'almatec']) assert.ok(!brands.includes(pump), `${pump} is a compatible pump maker, not a brand`);
});

test('catalogue tables are copied verbatim from the shared research tables', () => {
  const tables = new Map(research.sharedCatalogueTables.map((t) => [t.id, t]));
  let count = 0;
  for (const p of products) {
    for (const t of p.specifications.catalogue_tables || []) {
      assert.deepEqual(t.columns, tables.get(t.id).columns, t.id);
      assert.deepEqual(t.rows, tables.get(t.id).rows, t.id);
      count += 1;
    }
  }
  const inemTables = byId.get('inem-rolling-diaphragms').specifications.manufacturer_capabilities.flatMap((c) => c.tables || []);
  assert.deepEqual(inemTables.map((t) => t.id), ['inem-elastomer-characteristics', 'inem-fabric-characteristics']);
  assert.equal(count, 11, 'family-level tables (elastomer / fabric tables stay at manufacturer level)');
});

test('ONE-UP keeps all 188 ordering rows and 111 dimension rows; GYLON ONE-UP filters the GY rows', () => {
  const ordering = byId.get('garlock-one-up').specifications.pump_ordering;
  assert.equal(ordering.rows.length, 188);
  assert.equal(ordering.dimension_rows.length, 111);
  assert.deepEqual(ordering.rows, research.normalizedOrderingData.rows);
  const ref = byId.get('garlock-gylon-one-up').specifications.pump_ordering_ref;
  assert.deepEqual(ref, { record: 'garlock-one-up', available_for: 'gylon-one-up', meaning: research.productFamilies.find((f) => f.id === 'garlock-gylon-one-up').catalogue_size_table.meaning });
  const gy = ordering.rows.filter((r) => r.availableFor.includes('gylon-one-up'));
  assert.equal(gy.length, 44);
  assert.ok(gy.every((r) => r.partNumbers.some((n) => /^GY/.test(n))), 'every GYLON row has a GY part number');
});

test('all six source conflicts are kept on the record they concern', () => {
  const kept = products.flatMap((p) => (p.specifications.source_conflicts || []).map((c) => c.id));
  assert.deepEqual(kept.sort(), research.sourceConflicts.map((c) => c.id).sort());
  const gy0045 = byId.get('garlock-gylon-one-up').specifications.source_conflicts.find((c) => c.id === 'garlock-gy0045-wilden-outlet-size');
  assert.match(gy0045.sourceA.claim, /1\.5 in/);
  assert.match(gy0045.sourceB.claim, /1-1\/4 in/);
});

test('every Vietnamese display translation matches a string that exists in the catalog', () => {
  const file = readJson(path.join(DATABASE, 'catalogs', 'industrial', 'rubber-diaphragm', 'translations.vi.json'));
  const strings = new Set();
  (function walk(v) { if (typeof v === 'string') strings.add(v.trim()); else if (v && typeof v === 'object') Object.values(v).forEach(walk); })(products);
  const stale = Object.keys(file.entries).filter((en) => !strings.has(en));
  assert.deepEqual(stale, [], 'no stale translation keys');
  assert.ok(Object.values(file.entries).every((vi) => typeof vi === 'string' && vi.trim()), 'no empty translation');
  assert.equal(file.entries['Call Garlock'], 'Liên hệ Garlock');
});

test('sources are official or KIDUCO commercial pages, with page numbers for PDFs', () => {
  for (const p of products) {
    assert.ok(p.sources.some((s) => /garlock\.com|prokcssmedia\.blob\.core\.windows\.net/.test(s.url)), `${p.id} has a manufacturer source`);
    for (const s of p.sources.filter((x) => /kiduco\.com\.vn/.test(x.url))) assert.match(s.notes, /KIDUCO/);
  }
  assert.ok(byId.get('inem-rolling-diaphragms').sources.some((s) => s.page === 7));
});
