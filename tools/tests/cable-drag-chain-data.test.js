'use strict';

// Cáp xích công nghiệp: 76 biến thể CKS (cks.com.tr) + 5 mục xích tải Kasin đang bán trên kiduco.com.vn.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const products = read('database/catalogs/industrial/cable-drag-chain/products.json');
const byId = Object.fromEntries(products.map((p) => [p.id, p]));
const cks = products.filter((p) => p.brandId === 'cks');
const kasin = products.filter((p) => p.brandId === 'kasin');

test('76 CKS variants and 5 Kasin chains, all needs-review with sources', () => {
  assert.equal(cks.length, 76);
  assert.equal(kasin.length, 5);
  assert.equal(new Set(products.map((p) => p.id)).size, products.length, 'unique ids');
  assert.ok(products.every((p) => p.status === 'needs-review'));
  assert.ok(cks.every((p) => /^https:\/\/www\.cks\.com\.tr\/en\//.test(p.sources[0].url) && /kiduco\.com\.vn\/cks-/.test(p.sources[1].url)));
  assert.ok(kasin.every((p) => p.sources.some((s) => /kiduco\.com\.vn\//.test(s.url))));
  const counts = cks.reduce((m, p) => ((m[p.specifications.series_family] = (m[p.specifications.series_family] || 0) + 1), m), {});
  assert.deepEqual(counts, { 'plastic-light': 15, 'plastic-medium': 9, 'plastic-heavy': 14, 'plastic-ultra-heavy': 16, steel: 22 });
});

test('CKS values are taken as published', () => {
  const ck07 = byId['cks-ck07-f'].specifications;
  assert.equal(ck07.inner_height_mm, 7);
  assert.equal(ck07.speed_max_m_s, 8);
  assert.deepEqual([ck07.temp_min_c, ck07.temp_max_c], [-30, 130]);
  assert.equal(ck07.configurations[0].weight_kg_m, 0.07, 'decimal comma parsed');
  const cs30 = byId['cks-cs30-a'].specifications;
  assert.equal(cs30.speed_max_m_s, 2, 'steel 1–2 m/s');
  assert.equal(cs30.temp_min_c, null, 'steel temperature not published');
  assert.deepEqual([cs30.inner_width_min_mm, cs30.inner_width_max_mm], [50, 500]);
  assert.equal(byId['cks-ck62-al'].specifications.inner_height_mm, 60, 'CK62 published as 60 mm');
});

test('unpublished CKS values stay null and conflicts are noted', () => {
  const cs180b = byId['cks-cs180-b'];
  assert.deepEqual([cs180b.specifications.inner_width_min_mm, cs180b.specifications.inner_width_max_mm, cs180b.specifications.outer_height_mm], [250, 1500, 220], 'CS180 B dimensions from the CKS catalogue');
  assert.ok(cs180b.sources.some((s) => /katalog\.pdf#page=204$/.test(s.url)));
  const holes = Object.fromEntries(cks.filter((p) => p.specifications.hole_diameter_max_mm).map((p) => [p.id, p.specifications.hole_diameter_max_mm]));
  assert.deepEqual(holes, { 'cks-ck45-b': 40, 'cks-ck62-b': 50, 'cks-ck75-b': 70, 'cks-cs22-b': 20, 'cks-cs30-b': 30, 'cks-cs45-b': 40, 'cks-cs60-b': 50, 'cks-cs75-b': 70, 'cks-cs110-b': 70, 'cks-cs180-b': 160, 'cks-cs250-b': 200 }, 'Dmax from the CKS catalogue; CK110 B is not in it');
  assert.ok(cks.filter((p) => p.specifications.variant_type === 'Special Designed Aluminium').every((p) => p.specifications.inner_height_mm === null));
  const ck45 = byId['cks-ck45-al'];
  assert.ok(ck45.specifications.bending_radii_mm.includes(400));
  assert.ok(ck45.notes.some((n) => /450/.test(n)), 'radius 400 vs 450 conflict noted');
});

test('Kasin rivetless chains follow the manufacturer table', () => {
  const x348 = byId['kasin-x348'].specifications;
  assert.equal(x348.pitch_mm, 76.6);
  assert.equal(x348.tensile_strength_avg_kn, 110);
  assert.equal(x348.weight_kg_m_approx, 3.2);
  const x678 = byId['kasin-x678'];
  assert.equal(x678.specifications.pitch_mm, 153.2, 'manufacturer pitch, not the KIDUCO 102.4');
  assert.ok(x678.notes.some((n) => /102,4/.test(n)), 'KIDUCO pitch conflict noted');
  assert.equal(byId['kasin-drop-forged-scraper-chain'].specifications.configurations.length, 19);
  assert.equal(byId['kasin-bucket-elevator-chain-ne'].specifications.configurations.length, 8);
  assert.equal(byId['kasin-caterpillar-drive-chain'].specifications.pitch_mm, undefined, 'no invented specs');
});

test('79 manufacturer/KIDUCO photos stored locally; X348 and bucket NE have none', () => {
  const withImage = products.filter((p) => Array.isArray(p.images) && p.images.length);
  assert.equal(withImage.length, 79);
  assert.ok(withImage.every((p) => fs.existsSync(path.join(root, 'app', p.images[0].file)) && p.images[0].pageUrl.startsWith('https://')));
  assert.ok(cks.every((p) => p.images && p.images[0].pageUrl === p.sources[0].url), 'CKS photo from the variant page');
  assert.equal(byId['kasin-x348'].images, undefined, 'KIDUCO only shows master pins for X348');
  assert.equal(byId['kasin-bucket-elevator-chain-ne'].images, undefined, 'no photo confirmed for the NE series');
});

test('category is partially migrated and brands are registered', () => {
  assert.equal(read('database/catalogs/industrial/cable-drag-chain/category.json').migrationStatus, 'partial');
  const ids = read('database/_system/brands.json').map((b) => b.id);
  assert.ok(ids.includes('cks') && ids.includes('kasin'));
});
