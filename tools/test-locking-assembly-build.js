'use strict';

/* Database → app/locking-assembly-data.js. Run: node tools/test-locking-assembly-build.js */
const assert = require('node:assert/strict');
const path = require('node:path');

const { buildLockingAssemblyData } = require('./build-locking-assembly-data.js');
const database = require('../database/catalogs/industrial/locking-assembly/products.json');

const result = buildLockingAssemblyData({ write: false });
const products = result.data.products;

assert.equal(result.output, path.resolve(__dirname, '../app/locking-assembly-data.js'));
assert.match(result.javascript, /^\(function\(root\)/);
assert.match(result.javascript, /root\.LOCKING_ASSEMBLY_DATA=/);
assert.equal(products.length, database.length, 'every database record reaches runtime');
assert.deepEqual(products.map(product => product.id), database.map(product => product.id), 'same ids, same order');
assert.equal(new Set(products.map(product => product.id)).size, products.length, 'runtime ids stay unique');

const ktr100 = products.find(product => product.id === 'ktr-clampex-ktr-100');
assert.deepEqual(
  {
    brand: ktr100.brand,
    model: ktr100.model,
    assembly_type: ktr100.assembly_type,
    torque_min_nm: ktr100.torque_min_nm,
    torque_max_nm: ktr100.torque_max_nm,
    temp_min_c: ktr100.temp_min_c,
    temp_max_c: ktr100.temp_max_c,
    axial_hub_shift: ktr100.axial_hub_shift
  },
  {
    brand: 'KTR',
    model: 'KTR 100',
    assembly_type: 'internal-non-self-centering',
    torque_min_nm: 260,
    torque_max_nm: 3017100,
    temp_min_c: -20,
    temp_max_c: 160,
    axial_hub_shift: false
  },
  'published KTR values are copied without conversion or guessing'
);
assert.equal(ktr100.shaft_min_mm, null, 'unpublished shaft minimum stays null');
assert.equal(ktr100.shaft_max_mm, null, 'unpublished shaft maximum stays null');
assert.equal(ktr100.stock_status, 'Chưa xác nhận tồn kho');
assert.ok(ktr100.sources.length >= 1 && ktr100.sources.every(source => /^https:\/\//.test(source.url)), 'sources travel with records');
assert.ok(Array.isArray(ktr100.features) && Array.isArray(ktr100.applications) && Array.isArray(ktr100.notes));

for (const product of products) {
  assert.ok(['number', 'object'].includes(typeof product.torque_max_nm), `${product.id}: finite number or null`);
  assert.ok(product.axial_hub_shift === true || product.axial_hub_shift === false || product.axial_hub_shift === null, `${product.id}: boolean or null axial shift`);
  assert.ok(Array.isArray(product.features), `${product.id}: features array`);
  assert.ok(Array.isArray(product.applications), `${product.id}: applications array`);
  assert.ok(Array.isArray(product.sources) && product.sources.length > 0, `${product.id}: sources array`);
}

console.log(`PASS locking assembly database-to-runtime build (${products.length} products)`);
