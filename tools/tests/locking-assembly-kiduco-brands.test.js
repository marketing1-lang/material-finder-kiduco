'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', '..');
const researchPath = path.join(root, 'database', '_incoming', 'locking-assembly', 'kiduco-brands-research.json');
const catalogPath = path.join(root, 'database', 'catalogs', 'industrial', 'locking-assembly', 'products.json');
const brandsPath = path.join(root, 'database', '_system', 'brands.json');

const BRANDS = ['mav', 'reach', 'etp', 'ringfeder'];
const EXPECTED_COUNTS = { mav: 27, ringfeder: 15, reach: 5, etp: 6 };
const KIDUCO = /^https:\/\/www\.kiduco\.com\.vn\//;

test('the four KIDUCO locking-assembly brands are registered', () => {
  const brands = JSON.parse(fs.readFileSync(brandsPath, 'utf8'));
  for (const id of BRANDS) assert.ok(brands.some(brand => brand.id === id), `${id} registered`);
});

test('locking-assembly records carry a local manufacturer image except ETP-EXPRESS R', () => {
  const products = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  for (const product of products) {
    if (product.id === 'etp-express-r') { assert.ok(!product.images, 'no borrowed image'); continue; }
    const image = product.images && product.images[0];
    assert.ok(image, `${product.id}: image`);
    assert.equal(image.file, `assets/locking-assembly/${product.id}.webp`);
    assert.ok(fs.existsSync(path.join(root, 'app', image.file)), `${product.id}: file exists`);
    assert.match(image.pageUrl, /^https:\/\//, `${product.id}: source page`);
  }
});

test('KIDUCO brand records match the research inventory and carry sources', () => {
  const research = JSON.parse(fs.readFileSync(researchPath, 'utf8'));
  const products = JSON.parse(fs.readFileSync(catalogPath, 'utf8')).filter(product => BRANDS.includes(product.brandId));
  const researchById = new Map(research.items.map(item => [item.id, item]));

  assert.equal(research.categoryId, 'locking-assembly');
  assert.equal(products.length, research.items.length);
  for (const [brand, count] of Object.entries(EXPECTED_COUNTS)) {
    assert.equal(products.filter(product => product.brandId === brand).length, count, `${brand} count`);
  }

  for (const product of products) {
    const item = researchById.get(product.id);
    const spec = product.specifications;
    assert.ok(item, `${product.id}: in research inventory`);
    assert.equal(product.status, 'needs-review', `${product.id}: needs review`);
    assert.equal(product.categoryId, 'locking-assembly');
    assert.ok(product.sources.some(source => KIDUCO.test(source.url)), `${product.id}: KIDUCO source`);
    assert.ok(product.sources.some(source => !KIDUCO.test(source.url) && /^https:\/\//.test(source.url)), `${product.id}: manufacturer source`);
    if (spec.size_tables) {
      // Bảng kích thước của hãng (bổ sung 2026-12) thay cho dải tổng hợp trong bản nghiên cứu ban đầu.
      const values = spec.size_tables.flatMap(table => table.values);
      const range = index => [Math.min(...values.map(value => value[index])), Math.max(...values.map(value => value[index]))];
      assert.deepEqual([spec.shaft_min_mm, spec.shaft_max_mm], range(0), `${product.id}: shaft range comes from the size table`);
      assert.deepEqual([spec.torque_min_nm, spec.torque_max_nm], range(2), `${product.id}: torque range comes from the size table`);
      assert.ok(spec.size_tables.every(table => product.sources.some(source => source.url === table.source_url)), `${product.id}: size table source is listed`);
      continue;
    }
    if (item.shaftMm) {
      assert.deepEqual([spec.shaft_min_mm, spec.shaft_max_mm], item.shaftMm, `${product.id}: shaft range`);
      assert.ok(spec.shaft_min_mm > 0 && spec.shaft_min_mm < spec.shaft_max_mm, `${product.id}: shaft order`);
    } else {
      assert.ok(!('shaft_min_mm' in spec) && !('shaft_max_mm' in spec), `${product.id}: no invented shaft range`);
      assert.ok(product.notes.some(note => /đường kính trục/.test(note)), `${product.id}: missing shaft range is noted`);
    }
    if (item.torqueNm) {
      assert.deepEqual([spec.torque_min_nm, spec.torque_max_nm], item.torqueNm, `${product.id}: torque range`);
      assert.ok(spec.torque_min_nm > 0 && spec.torque_min_nm < spec.torque_max_nm, `${product.id}: torque order`);
    } else {
      assert.ok(!('torque_max_nm' in spec), `${product.id}: no invented torque`);
    }
  }

  // Spot checks against the source tables.
  const byId = new Map(products.map(product => [product.id, product.specifications]));
  assert.equal(byId.get('mav-1061').torque_max_nm, 378000);
  assert.equal(byId.get('ringfeder-rfn-7005').torque_max_nm, 1760000);
  assert.equal(byId.get('ringfeder-rfn-7061').shaft_min_mm, 6);
  assert.equal(byId.get('reach-locking-device-03').torque_min_nm, 4.2);
  assert.equal(byId.get('etp-techno').temp_max_c, 110);
  assert.equal(byId.get('mav-6061').torque_max_nm, 2726000);
  assert.equal(byId.get('mav-3505').assembly_type, 'internal-non-self-centering');
  assert.equal(byId.get('mav-2005').assembly_type, 'internal-non-self-centering');
  assert.equal(byId.get('mav-1061').assembly_type, 'internal-self-centering');
  assert.equal(byId.get('ringfeder-rfn-7012').assembly_type, 'internal-non-self-centering');
});
