'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', '..');
const researchPath = path.join(root, 'database', '_incoming', 'seal', 'research.json');
const catalogPath = path.join(root, 'database', 'catalogs', 'sealing', 'seal', 'products.json');

test('seal research inventory covers the four requested seal families with traceable sources', () => {
  assert.ok(fs.existsSync(researchPath), 'database/_incoming/seal/research.json must exist');
  const research = JSON.parse(fs.readFileSync(researchPath, 'utf8'));

  assert.equal(research.schemaVersion, 1);
  assert.equal(research.categoryId, 'seal');
  assert.equal(research.researchedAt, '2026-11-18');
  assert.ok(Array.isArray(research.items) && research.items.length >= 36);

  const sealTypes = new Set(research.items.map(item => item.sealType));
  assert.deepEqual(
    [...sealTypes].sort(),
    ['Phớt cơ khí', 'Phớt dầu', 'Phớt khí nén', 'Phớt thủy lực'].sort()
  );

  const ids = new Set(research.items.map(item => item.id));
  for (const id of [
    'garlock-model-26',
    'garlock-ps-ii',
    'garlock-chevron-v-ring',
    'kiduco-pneumatic-piston-seal'
  ]) {
    assert.ok(ids.has(id), `research inventory must include ${id}`);
  }

  for (const item of research.items) {
    assert.match(item.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(['garlock', 'kiduco'].includes(item.brandId), `${item.id}: registered brand`);
    assert.ok(Array.isArray(item.sourceUrls) && item.sourceUrls.length > 0, `${item.id}: source URL`);
    for (const url of item.sourceUrls) assert.match(url, /^https:\/\//, `${item.id}: HTTPS source`);
  }
});

// Sổ tay kỹ thuật Garlock đọc bổ sung 2026-12 (PDF ở database/sources/garlock/seal/), ngoài bản nghiên cứu ban đầu.
const MANUALS = [
  'https://legacy.garlock.com/sites/default/files/documents/en/Garlock_Klozure_Technical_Manual_KLZ%202-56_July2010_web_RevF.pdf',
  'https://www.garlock.com/userfiles/documents/products/Ga/rl/oc/k_/Kl/oz/ur/e_/Me/ch/Garlock_Klozure_Mechanical_Seal_Technical_Manual.pdf',
  'https://www.garlock.com/userfiles/documents/products/ga/rl/oc/k_/hy/dr/au/li/c_/te/garlock_hydraulic_technicalmanual.pdf'
];

test('seal catalog promotes every researched model with review state and valid technical values', () => {
  const research = JSON.parse(fs.readFileSync(researchPath, 'utf8'));
  const products = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  const researchById = new Map(research.items.map(item => [item.id, item]));

  assert.equal(products.length, research.items.length, 'every researched item is promoted once');
  assert.equal(new Set(products.map(product => product.id)).size, products.length, 'product ids are unique');

  const counts = Object.create(null);
  for (const product of products) {
    const sourceItem = researchById.get(product.id);
    assert.ok(sourceItem, `${product.id}: exists in research inventory`);
    assert.equal(product.schemaVersion, 1, `${product.id}: schema version`);
    assert.equal(product.categoryId, 'seal', `${product.id}: category`);
    assert.equal(product.brandId, sourceItem.brandId, `${product.id}: registered brand from research`);
    assert.ok(['needs-review', 'deprecated'].includes(product.status), `${product.id}: review status`);
    assert.ok(!Object.hasOwn(product, 'legacy'), `${product.id}: must not enter runtime yet`);
    assert.ok(Array.isArray(product.applications), `${product.id}: applications array`);
    assert.ok(Array.isArray(product.sources) && product.sources.length > 0, `${product.id}: sources`);
    assert.equal(product.specifications.seal_type, sourceItem.sealType, `${product.id}: seal type`);
    counts[product.specifications.seal_type] = (counts[product.specifications.seal_type] || 0) + 1;

    const researchedUrls = new Set(sourceItem.sourceUrls);
    for (const source of product.sources) {
      assert.match(source.url, /^https:\/\//, `${product.id}: HTTPS source`);
      assert.ok(researchedUrls.has(source.url) || MANUALS.includes(source.url.split('#')[0]), `${product.id}: source was captured during research or is a listed manual`);
    }

    for (const field of [
      'shaft_min_mm', 'shaft_max_mm', 'pressure_max_bar', 'surface_speed_max_m_s',
      'speed_max_rpm', 'runout_max_mm', 'axial_motion_mm', 'vacuum_max_mm_hg'
    ]) {
      if (!Object.hasOwn(product.specifications, field)) continue;
      const value = product.specifications[field];
      assert.ok(Number.isFinite(value) && value >= 0, `${product.id}: ${field} must be finite and non-negative`);
    }
    for (const field of ['temp_min_c', 'temp_max_c']) {
      if (!Object.hasOwn(product.specifications, field)) continue;
      assert.ok(Number.isFinite(product.specifications[field]), `${product.id}: ${field} must be finite`);
    }
    if (Object.hasOwn(product.specifications, 'temp_min_c') && Object.hasOwn(product.specifications, 'temp_max_c')) {
      assert.ok(product.specifications.temp_min_c <= product.specifications.temp_max_c, `${product.id}: temperature range`);
    }
  }

  assert.ok(counts['Phớt dầu'] >= 20, 'at least 20 oil-seal model families');
  assert.ok(counts['Phớt cơ khí'] >= 10, 'at least 10 mechanical-seal model families');
  assert.ok((counts['Phớt thủy lực'] || 0) + (counts['Phớt khí nén'] || 0) >= 6, 'at least 6 hydraulic/pneumatic profiles');

  const deprecated = products.find(product => product.id === 'garlock-style-9220');
  assert.equal(deprecated.status, 'deprecated', 'Style 9220 reflects the manufacturer discontinuation');
  assert.ok(deprecated.notes.some(note => note.includes('2025-03-07')), 'Style 9220 records the discontinuation date');
});
