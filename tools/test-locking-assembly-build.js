'use strict';

/* Database → app/locking-assembly-data.js. Run: node tools/test-locking-assembly-build.js */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

const { buildLockingAssemblyData } = require('./build-locking-assembly-data.js');
const { buildStandalone } = require('./build/build-standalone-html.js');
const database = require('../database/catalogs/industrial/locking-assembly/products.json');

const result = buildLockingAssemblyData({ write: false });
const products = result.data.products;

assert.equal(result.output, path.resolve(__dirname, '../app/locking-assembly-data.js'));
assert.match(result.javascript, /^\(function\(root\)/);
assert.match(result.javascript, /root\.LOCKING_ASSEMBLY_DATA=/);
assert.equal(products.length, database.length, 'every database record reaches runtime');
assert.deepEqual(products.map(product => product.id), database.map(product => product.id), 'same ids, same order');
assert.equal(new Set(products.map(product => product.id)).size, products.length, 'runtime ids stay unique');

const expectedIds = database.map(product => product.id);
function idsFromJavascript(javascript) {
  const global = {};
  vm.runInNewContext(javascript, { globalThis: global });
  return Array.from(global.LOCKING_ASSEMBLY_DATA.products, product => product.id);
}
const runtimeJavascript = fs.readFileSync(path.resolve(__dirname, '../app/locking-assembly-data.js'), 'utf8');
assert.deepEqual(idsFromJavascript(runtimeJavascript), expectedIds, 'checked-in runtime contains every database id exactly once and in order');
const standalone = fs.readFileSync(path.resolve(__dirname, '../Material-Finder.html'), 'utf8');
const embeddedBlocks = [...standalone.matchAll(/<script\b[^>]*data-inline-source="locking-assembly-data\.js"[^>]*>([\s\S]*?)<\/script>/gi)];
assert.equal(embeddedBlocks.length, 1, 'standalone contains one locking assembly data block');
assert.deepEqual(idsFromJavascript(embeddedBlocks[0][1]), expectedIds, 'standalone contains every database id exactly once and in order');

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
assert.equal(ktr100.shaft_min_mm, 17, 'shaft range comes from the KTR size table');
assert.equal(ktr100.shaft_max_mm, 1000, 'shaft range comes from the KTR size table');
const rfn7012 = products.find(product => product.id === 'ringfeder-rfn-7012');
assert.equal(rfn7012.temp_min_c, null, 'unpublished temperature stays null');
for (const product of products) for (const table of product.size_tables) {
  assert.equal(table.rows.length, table.values.length, `${product.id}: one value triple per row`);
  assert.ok(table.rows.every(row => row.length === table.columns.length), `${product.id}: rows match columns`);
  assert.ok(/^https?:/.test(table.source_url), `${product.id}: size table has a source`);
  assert.equal(Math.min(...table.values.map(value => value[0])), product.shaft_min_mm, `${product.id}: smallest shaft matches its table`);
  assert.equal(Math.max(...table.values.map(value => value[1])), product.shaft_max_mm, `${product.id}: largest shaft matches its table`);
  assert.equal(Math.max(...table.values.map(value => value[2])), product.torque_max_nm, `${product.id}: largest torque matches its table`);
}
assert.equal(products.filter(product => product.size_tables.length).length, 50, '14 KTR, 15 MAV, 15 RINGFEDER, 5 REACH and 1 ETP families carry size tables');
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

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'locking-assembly-order-'));
try {
  for (const file of ['a.js', 'b.js', 'app.js']) fs.writeFileSync(path.join(temp, file), `window.${file[0].toUpperCase()}=1;\n`, 'utf8');
  const template = '<body><main>new markup</main><script src="standalone-runtime.js"></script><script src="a.js"></script><script src="b.js"></script><script src="app.js"></script><script src="data-downloads.js"></script></body>';
  fs.writeFileSync(path.join(temp, 'data-downloads.js'), 'window.D=1;\n', 'utf8');
  const synced = buildStandalone(template, temp, []);
  assert.match(synced, /<main>new markup<\/main>/, 'standalone markup comes from template');
  const positions = ['a.js', 'b.js', 'app.js'].map(file => synced.indexOf(`data-inline-source="${file}"`));
  assert.ok(positions.every(position => position >= 0), 'all template scripts exist');
  assert.ok(positions[0] < positions[1] && positions[1] < positions[2], 'inline scripts follow template order');
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}

console.log(`PASS locking assembly database-to-runtime build (${products.length} products)`);
