'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');

const appDir = path.resolve(__dirname, '../app');

// Load gland packing data
require(path.join(appDir, 'gland-packing-data.js'));
const data = globalThis.GLAND_PACKING_DATA;

// Load finder
require(path.join(appDir, 'gland-packing-finder.js'));
const GlandPackingFinder = globalThis.GlandPackingFinder;

let checks = 0;
function test(name, fn) {
  fn();
  checks++;
  console.log('PASS ' + name);
}

test('17 gland packing products from 4 major manufacturers', () => {
  assert.ok(data, 'GLAND_PACKING_DATA must be defined');
  assert.equal(data.products.length, 17, 'Must have 17 products');
  const ids = new Set(data.products.map(p => p.id));
  assert.equal(ids.size, 17, 'All product IDs must be unique');

  const brandCounts = {};
  for (const p of data.products) {
    brandCounts[p.brand] = (brandCounts[p.brand] || 0) + 1;
    assert.ok(p.name, 'Product must have name');
    assert.ok(p.material_structure, 'Product must have material_structure');
    if (Number.isFinite(p.temp_min_c) && Number.isFinite(p.temp_max_c)) {
      assert.ok(p.temp_min_c <= p.temp_max_c, 'temp_min must be <= temp_max');
    }
    if (Number.isFinite(p.ph_min) && Number.isFinite(p.ph_max)) {
      assert.ok(p.ph_min >= 0 && p.ph_max <= 14 && p.ph_min <= p.ph_max, 'pH must be in [0, 14]');
    }
    assert.ok(Array.isArray(p.cross_sections_mm), 'cross_sections_mm must be an array');
    assert.ok(Array.isArray(p.mediums), 'mediums must be an array');
    assert.ok(Array.isArray(p.applications), 'applications must be an array');
    assert.equal(p.stock_status, 'Chưa xác nhận tồn kho', 'Stock must not be invented: ' + p.id);
    assert.ok(['reviewed', 'needs-review'].includes(p.status), 'Product must expose review status: ' + p.id);
    assert.ok(p.brand, 'Product must have brand: ' + p.id);
    for (const key of ['temp_min_c', 'temp_max_c', 'ph_min', 'ph_max']) {
      assert.ok(Number.isFinite(p[key]) || p[key] === null, `${key} must be numeric or unknown: ${p.id}`);
    }
    if (p.status === 'reviewed') {
      assert.ok(Number.isFinite(p.temp_max_c), 'Reviewed product must have a temperature limit: ' + p.id);
      assert.ok(
        Number.isFinite(p.pressure_valves_bar) || Number.isFinite(p.pressure_pumps_bar) || Number.isFinite(p.pressure_reciprocating_bar),
        'Reviewed product must have at least one equipment pressure limit: ' + p.id
      );
    }
  }
  assert.deepEqual(Object.keys(brandCounts).sort(), ['Chesterton', 'KLINGER', 'TEADIT', 'VALQUA'], 'Only the 4 core brands');

  assert.ok(brandCounts['KLINGER'] >= 5, 'Must have KLINGER products');
  assert.ok(brandCounts['Chesterton'] >= 6, 'Must have Chesterton products');
  assert.ok(brandCounts['TEADIT'] >= 2, 'Must have TEADIT products');
  assert.ok(brandCounts['VALQUA'] >= 2, 'Must have VALQUA products');
  console.log('  Brand distribution:', brandCounts);
});

test('Sources and references are traceable', () => {
  assert.ok(data.sources && data.sources.length >= 10, 'Must retain product-specific official sources');
  const sourceIds = new Set(data.sources.map(s => s.id));
  for (const p of data.products) {
    for (const sid of p.source_ids) {
      assert.ok(sourceIds.has(sid), `Source ID ${sid} must exist in sources`);
    }
  }
});

test('GlandPackingFinder factory and lifecycle', () => {
  assert.ok(GlandPackingFinder, 'GlandPackingFinder must exist');
  assert.equal(typeof GlandPackingFinder.create, 'function', 'create must be a function');

  // Mock DOM elements
  const mockFilters = { innerHTML: '', querySelectorAll: () => [], querySelector: () => null, addEventListener: () => {} };
  const mockResults = { innerHTML: '', querySelectorAll: () => [], querySelector: () => null, addEventListener: () => {} };
  let announcement = '';

  const finder = GlandPackingFinder.create({
    data,
    filters: mockFilters,
    results: mockResults,
    announce: (msg) => { announcement = msg; }
  });

  assert.ok(finder, 'Finder instance created');
  assert.equal(typeof finder.activate, 'function');
  assert.equal(typeof finder.deactivate, 'function');
  assert.equal(typeof finder.reset, 'function');

  finder.activate();
  assert.ok(announcement.includes('17'), 'Activation announcement should mention 17 products');
  assert.ok(mockResults.innerHTML.includes('results-header-container'), 'Finder must use the shared results header');
  assert.ok(mockFilters.innerHTML.includes('gland-filter-grid'), 'Finder must render its dedicated filter layout');
  assert.ok(mockResults.innerHTML.includes('material-grid') && mockResults.innerHTML.includes('material-card'), 'Finder must render the shared card grid used by gasket sheet');
  assert.ok(!mockResults.innerHTML.includes('nozzle-cards-grid'), 'Gland cards must not rely on missing nozzle presentation selectors');

  finder.deactivate();
});

test('official service limits are not replaced by legacy invented extremes', () => {
  const byId = id => data.products.find(product => product.id === id);

  assert.deepEqual(
    ['temp_min_c','temp_max_c','pressure_valves_bar','pressure_dynamic_bar','speed_max_ms','ph_min','ph_max'].map(key => byId('klinger-topline-k10')[key]),
    [-100,260,100,30,10,2,12]
  );
  assert.deepEqual(
    ['temp_min_c','temp_max_c','pressure_valves_bar','pressure_pumps_bar','pressure_reciprocating_bar','speed_max_ms','ph_min','ph_max'].map(key => byId('klinger-topline-k25')[key]),
    [-100,280,250,30,100,20,2,12]
  );
  assert.deepEqual(
    ['temp_min_c','temp_max_c','pressure_valves_bar','pressure_dynamic_bar','speed_max_ms','ph_min','ph_max'].map(key => byId('klinger-topline-k4322')[key]),
    [-240,280,300,25,22,0,14]
  );
  assert.deepEqual(
    ['temp_min_c','temp_max_c','temp_steam_c','pressure_valves_bar','speed_max_ms','ph_min','ph_max'].map(key => byId('klinger-topline-k3222')[key]),
    [-200,430,650,280,20,0,14]
  );

  assert.deepEqual(
    ['temp_max_c','temp_steam_c','pressure_valves_bar','pressure_pumps_bar','speed_max_ms','ph_min','ph_max'].map(key => byId('chesterton-1400r')[key]),
    [455,650,275,14,20,0,14]
  );
  assert.deepEqual(
    ['temp_max_c','pressure_pumps_bar','speed_max_ms','ph_min','ph_max'].map(key => byId('chesterton-1730')[key]),
    [290,28,10,1,13]
  );
  assert.deepEqual(
    ['temp_max_c','pressure_pumps_bar','speed_max_ms','ph_min','ph_max'].map(key => byId('chesterton-412w')[key]),
    [240,17,10,4,10]
  );
  assert.deepEqual(
    ['temp_max_c','pressure_pumps_bar','speed_max_ms','ph_min','ph_max'].map(key => byId('chesterton-1760')[key]),
    [260,17,18,0,14]
  );
  assert.deepEqual(
    ['temp_max_c','pressure_pumps_bar','speed_max_ms','ph_min','ph_max'].map(key => byId('chesterton-2211')[key]),
    [260,20,10,3,11]
  );

  assert.deepEqual(
    ['pressure_valves_bar','pressure_pumps_bar','pressure_reciprocating_bar','speed_max_ms'].map(key => byId('teadit-2000')[key]),
    [300,30,100,20]
  );
  assert.deepEqual(
    ['pressure_valves_bar','pressure_pumps_bar','pressure_reciprocating_bar','speed_max_ms'].map(key => byId('teadit-2202')[key]),
    [300,30,200,20]
  );
  assert.deepEqual(
    ['temp_max_c','pressure_valves_bar','pressure_pumps_bar','pressure_reciprocating_bar','speed_pumps_ms','speed_reciprocating_ms','ph_min','ph_max'].map(key => byId('valqua-no-7202')[key]),
    [260,51,16,49,20,5,0,14]
  );
  assert.deepEqual(
    ['temp_max_c','pressure_valves_bar','pressure_pumps_bar','pressure_reciprocating_bar','speed_reciprocating_ms','ph_min','ph_max'].map(key => byId('valqua-no-6232')[key]),
    [260,103,null,98,5,0,14]
  );
});

test('equipment-specific filtering never borrows a valve limit for a pump', () => {
  assert.equal(typeof GlandPackingFinder.matchesProduct, 'function', 'Finder must export its real matching boundary');
  const criteria = {
    query: '', brand: '', medium: '', application: '', temperature: '', pressure: '25',
    speed: '', ph: '', cross_section: '', stock: '', equipment: 'pump'
  };
  const valveOnly = data.products.find(product => product.id === 'chesterton-1724');
  const pumpRated = data.products.find(product => product.id === 'klinger-topline-k10');
  assert.equal(GlandPackingFinder.matchesProduct(valveOnly, criteria), false);
  assert.equal(GlandPackingFinder.matchesProduct(pumpRated, criteria), true);

  const unknown = data.products.find(product => product.id === 'klinger-topline-k54g');
  assert.equal(GlandPackingFinder.matchesProduct(unknown, { ...criteria, equipment: 'valve', pressure: '1' }), false);
});

console.log(`\nAll ${checks} gland packing test suites PASSED (100%).`);
