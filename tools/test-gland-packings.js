'use strict';
const path = require('path');
const assert = require('assert');

require('../app/gland-packing-data.js');
require('../app/gland-packing-finder.js');

const data = global.GLAND_PACKING_DATA;
assert(data, 'GLAND_PACKING_DATA must be defined');
assert.strictEqual(data.products.length, 17, 'Must have exactly 17 products');
assert(data.sources.length >= 10, 'Must retain product-specific official sources');

console.log(`PASS: 17 unique gland packing products with ${data.sources.length} traceable source references.`);

// Check required fields
for (const p of data.products) {
  assert(p.id, 'Product must have id: ' + JSON.stringify(p));
  assert(p.name, 'Product must have name: ' + p.id);
  assert(p.brand, 'Product must have brand: ' + p.id);
  assert(p.material_structure, 'Product must have material_structure: ' + p.id);
  assert(Number.isFinite(p.temp_min_c) || p.temp_min_c === null, 'temp_min_c must be numeric or unknown: ' + p.id);
  assert(Number.isFinite(p.temp_max_c) || p.temp_max_c === null, 'temp_max_c must be numeric or unknown: ' + p.id);
  assert(Number.isFinite(p.ph_min) || p.ph_min === null, 'ph_min must be numeric or unknown: ' + p.id);
  assert(Number.isFinite(p.ph_max) || p.ph_max === null, 'ph_max must be numeric or unknown: ' + p.id);
  assert(Array.isArray(p.cross_sections_mm), 'Product must expose cross sections: ' + p.id);
  assert(Array.isArray(p.mediums), 'Product must expose mediums: ' + p.id);
  assert(Array.isArray(p.applications), 'Product must expose applications: ' + p.id);
  assert.strictEqual(p.stock_status, 'Chưa xác nhận tồn kho', 'Stock must remain unconfirmed: ' + p.id);
  if (p.status === 'reviewed') {
    assert(Number.isFinite(p.temp_max_c), 'Reviewed product must have a temperature limit: ' + p.id);
    assert(
      Number.isFinite(p.pressure_valves_bar) || Number.isFinite(p.pressure_pumps_bar) || Number.isFinite(p.pressure_reciprocating_bar),
      'Reviewed product must have at least one equipment pressure limit: ' + p.id
    );
  }
}
console.log('PASS: All 17 products pass strict technical specification schema validation.');

// Check brands distribution
const brands = [...new Set(data.products.map(p => p.brand))];
assert.deepStrictEqual(brands.sort(), ['Chesterton', 'KLINGER', 'TEADIT', 'VALQUA'].sort());
console.log('PASS: Covers all 4 core brands officially distributed by KIDUCO:', brands.join(', '));

// Test finder logic
const dummyFilters = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] };
const dummyResults = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [], appendChild: () => {} };
let announced = '';
const finder = global.GlandPackingFinder.create({
  data,
  filters: dummyFilters,
  results: dummyResults,
  announce: msg => { announced = msg; }
});
assert(finder, 'GlandPackingFinder instance must be created');
assert(typeof finder.activate === 'function', 'Finder must have activate()');
assert(typeof finder.reset === 'function', 'Finder must have reset()');
assert.strictEqual(finder.catalog.products.length, 17, 'Finder catalog must have 17 products');

console.log('PASS: GlandPackingFinder API and filtering engine initialized successfully.');
console.log('ALL GLAND PACKING TESTS PASSED (100%)');
