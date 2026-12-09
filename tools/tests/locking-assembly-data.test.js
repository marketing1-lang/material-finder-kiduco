'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', '..');
const researchPath = path.join(root, 'database', '_incoming', 'locking-assembly', 'research.json');
const catalogPath = path.join(root, 'database', 'catalogs', 'industrial', 'locking-assembly', 'products.json');
const categoryPath = path.join(root, 'database', 'catalogs', 'industrial', 'locking-assembly', 'category.json');

const expectedIds = [
  'ktr-clampex-ktr-100',
  'ktr-clampex-ktr-105',
  'ktr-clampex-ktr-130',
  'ktr-clampex-ktr-131',
  'ktr-clampex-ktr-150',
  'ktr-clampex-ktr-200',
  'ktr-clampex-ktr-201',
  'ktr-clampex-ktr-203',
  'ktr-clampex-ktr-206',
  'ktr-clampex-ktr-225',
  'ktr-clampex-ktr-250',
  'ktr-clampex-ktr-400',
  'ktr-clampex-ktr-603',
  'ktr-clampex-ktr-620'
].sort();

test('locking assembly research inventory covers the 14 selected CLAMPEX families', () => {
  assert.ok(fs.existsSync(researchPath), 'database/_incoming/locking-assembly/research.json must exist');
  const research = JSON.parse(fs.readFileSync(researchPath, 'utf8'));

  assert.equal(research.schemaVersion, 1);
  assert.equal(research.categoryId, 'locking-assembly');
  assert.equal(research.researchedAt, '2026-11-18');
  assert.equal(research.items.length, 14);
  assert.deepEqual(research.items.map(item => item.id).sort(), expectedIds);
  assert.ok(!research.items.some(item => item.id === 'ktr-clampex-ktr-700'), 'KTR 700 belongs to shaft coupling');

  const internal = research.items.filter(item => item.assemblyType.startsWith('internal-'));
  const external = research.items.filter(item => item.assemblyType === 'external-shrink-disc');
  assert.equal(internal.length, 12);
  assert.equal(external.length, 2);

  for (const item of research.items) {
    assert.match(item.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.equal(item.brandId, 'ktr', `${item.id}: registered brand`);
    assert.ok(Array.isArray(item.sourceUrls) && item.sourceUrls.length > 0, `${item.id}: source URL`);
    for (const url of item.sourceUrls) {
      assert.match(url, /^https:\/\/www\.ktr\.com\//, `${item.id}: official KTR HTTPS source`);
    }
  }
});

// Catalogue KTR đọc bổ sung 2026-12: bảng kích thước và mô-men từng cỡ.
const KTR_CATALOGUE = 'https://www.ktr.com/fileadmin/ktr/media/Tools_Downloads/Drive_technology_en.pdf';

test('locking assembly catalog promotes every researched family without entering runtime', () => {
  const research = JSON.parse(fs.readFileSync(researchPath, 'utf8'));
  const allProducts = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  const products = allProducts.filter(product => product.brandId === 'ktr');
  const category = JSON.parse(fs.readFileSync(categoryPath, 'utf8'));
  const researchById = new Map(research.items.map(item => [item.id, item]));

  assert.equal(category.migrationStatus, 'partial');
  assert.equal(new Set(allProducts.map(product => product.id)).size, allProducts.length, 'catalog ids are unique');
  assert.equal(products.length, 14, 'all researched families are promoted');
  assert.deepEqual(products.map(product => product.id).sort(), expectedIds);
  assert.equal(new Set(products.map(product => product.id)).size, products.length, 'product ids are unique');
  assert.ok(!products.some(product => product.id === 'ktr-clampex-ktr-700'), 'KTR 700 stays in shaft-coupling scope');

  for (const product of products) {
    const sourceItem = researchById.get(product.id);
    assert.ok(sourceItem, `${product.id}: exists in research inventory`);
    assert.equal(product.schemaVersion, 1, `${product.id}: schema version`);
    assert.equal(product.categoryId, 'locking-assembly', `${product.id}: category`);
    assert.equal(product.brandId, 'ktr', `${product.id}: brand`);
    assert.equal(product.status, 'needs-review', `${product.id}: review status`);
    assert.ok(!Object.hasOwn(product, 'legacy'), `${product.id}: must not enter runtime yet`);
    assert.equal(product.specifications.assembly_type, sourceItem.assemblyType, `${product.id}: assembly type`);
    assert.equal(product.specifications.model, sourceItem.model, `${product.id}: model`);
    assert.ok(Array.isArray(product.applications), `${product.id}: applications array`);
    assert.ok(Array.isArray(product.sources) && product.sources.length > 0, `${product.id}: sources`);

    const researchedUrls = new Set(sourceItem.sourceUrls);
    for (const source of product.sources) {
      assert.match(source.url, /^https:\/\/www\.ktr\.com\//, `${product.id}: official KTR HTTPS source`);
      assert.ok(researchedUrls.has(source.url) || source.url.split('#')[0] === KTR_CATALOGUE, `${product.id}: source captured during research or the KTR catalogue`);
    }

    const torqueMax = product.specifications.torque_max_nm;
    assert.ok(Number.isFinite(torqueMax) && torqueMax > 0, `${product.id}: positive finite torque_max_nm`);
    const torques = product.specifications.size_tables.flatMap(table => table.values.map(value => value[2]));
    assert.equal(torqueMax, Math.max(...torques), `${product.id}: maximum torque comes from the size table`);
    // KTR 150: trang sản phẩm ghi 215.000 Nm, bảng kích thước chỉ đến 178.138 Nm.
    if (product.id !== 'ktr-clampex-ktr-150') assert.equal(torqueMax, sourceItem.torqueMaxNm, `${product.id}: researched maximum torque`);
    if (Object.hasOwn(product.specifications, 'torque_min_nm')) {
      const torqueMin = product.specifications.torque_min_nm;
      assert.ok(Number.isFinite(torqueMin) && torqueMin > 0, `${product.id}: positive finite torque_min_nm`);
      assert.ok(torqueMin <= torqueMax, `${product.id}: torque range`);
      assert.ok(torqueMin === sourceItem.torqueMinNm || torqueMin === Math.min(...torques), `${product.id}: minimum torque from research or the size table`);
    }
    if (Object.hasOwn(product.specifications, 'temp_min_c') && Object.hasOwn(product.specifications, 'temp_max_c')) {
      assert.ok(Number.isFinite(product.specifications.temp_min_c), `${product.id}: finite temp_min_c`);
      assert.ok(Number.isFinite(product.specifications.temp_max_c), `${product.id}: finite temp_max_c`);
      assert.ok(product.specifications.temp_min_c <= product.specifications.temp_max_c, `${product.id}: temperature range`);
    }
  }
});
