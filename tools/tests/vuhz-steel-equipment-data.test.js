'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const workspaceRoot = path.resolve(__dirname, '..', '..');

function readJson(relativePath, fallback) {
  const filePath = path.join(workspaceRoot, relativePath);
  return fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, 'utf8')) : fallback;
}

const products = readJson('database/catalogs/steel/steel-equipment/products.json', []);
const brands = readJson('database/_system/brands.json', []);
const category = readJson('database/catalogs/steel/steel-equipment/category.json', {});
const incoming = readJson('database/_incoming/steel-equipment/vuhz-research.json', {});
const vuhzProducts = products.filter((product) => product.brandId === 'vuhz');

function isOfficialVuhzUrl(url) {
  const hostname = new URL(url).hostname;
  return hostname === 'vuhz.cz' || hostname.endsWith('.vuhz.cz');
}

function requireProduct(model) {
  const product = vuhzProducts.find((item) => item.model === model);
  assert.ok(product, `missing VUHŽ model ${model}`);
  return product;
}

test('VUHŽ batch registers one manufacturer and ten steel-equipment families', () => {
  assert.deepEqual(brands.find((brand) => brand.id === 'vuhz'), { id: 'vuhz', label: 'VUHŽ', status: 'known' });
  assert.equal(vuhzProducts.length, 10);
  assert.equal(new Set(vuhzProducts.map((product) => product.id)).size, 10);
  assert.equal(category.migrationStatus, 'partial');
  assert.deepEqual(
    vuhzProducts.map((product) => product.model).sort(),
    [
      'Cooling Beds', 'Gas Regulation and Control', 'MAWIS', 'MLM System', 'Purging Plug Testing',
      'Reduction and Sizing Rolls', 'Roller Conveyors', 'Special Rolled Sections', 'Stopper Rod Drive', 'Wire Feeders'
    ].sort()
  );
  for (const product of vuhzProducts) {
    assert.equal(product.categoryId, 'steel-equipment', product.id);
    assert.equal(product.brandId, 'vuhz', product.id);
    assert.equal(product.status, 'needs-review', product.id);
    assert.ok(product.sources.every((source) => isOfficialVuhzUrl(source.url)), product.id);
    assert.ok(product.sources.every((source) => source.accessedAt === '2026-11-19'), product.id);
  }
  assert.equal(incoming.promotedRecordCount, 10);
});

test('mold-level system retains only clearly mapped official measurement features', () => {
  const product = requireProduct('MLM System');
  assert.equal(product.specifications.measurement_principle, 'electromagnetic');
  assert.deepEqual(product.specifications.evaluation_units, ['SH-D', '3SH-D']);
  assert.deepEqual(product.specifications.response_time_s, { min: 0.1, max: 2.5 });
  assert.equal(product.specifications.signal_standard_deviation_mm, '< ±0.5');
  assert.deepEqual(product.specifications.evaluation_unit_sh_d, {
    analog_output_ma: '4–20',
    communication: ['Profibus DP', 'EtherNet/IP'],
    protection: 'IP65'
  });
});

test('stopper-drive family retains force ratings paired with all four official VUN4 types', () => {
  const product = requireProduct('Stopper Rod Drive');
  assert.deepEqual(product.specifications.variants, [
    { type: 'VUN4-0750/10', continuous_force_n: 3756, peak_force_n: 10000 },
    { type: 'VUN4-0750/5', continuous_force_n: 7512, peak_force_n: 10000 },
    { type: 'VUN4-0960/5', continuous_force_n: 9483, peak_force_n: 13400 },
    { type: 'VUN4-1130/5', continuous_force_n: 10837, peak_force_n: 32740 }
  ]);
  assert.ok(product.sources.some((source) => source.page === 3));
});

test('gas regulation family records only source-scoped gas and control architecture', () => {
  const product = requireProduct('Gas Regulation and Control');
  assert.equal(product.specifications.protection_gas, 'argon');
  assert.equal(product.specifications.control_architecture, 'Siemens PLC');
  assert.ok(product.sources.some((source) => source.url.includes('/gas-regulation-systems')));
});

test('wire-feeder source conflict remains explicit instead of choosing one strand count', () => {
  const product = requireProduct('Wire Feeders');
  assert.deepEqual(product.specifications.wire_diameter_mm, { min: 8, max: 16 });
  assert.deepEqual(product.specifications.strands_current_web, { min: 1, max: 2 });
  assert.deepEqual(product.specifications.strands_brochure_2023, { min: 1, max: 6 });
  assert.ok(product.notes.some((note) => note.includes('1–2') && note.includes('1–6')));
});

test('rolled-section source conflict and orientation limits stay attached to the family', () => {
  const product = requireProduct('Special Rolled Sections');
  assert.equal(product.specifications.max_piece_mass_current_web_kg, 250);
  assert.equal(product.specifications.max_piece_mass_brochure_2023_kg, 350);
  assert.deepEqual(product.specifications.meter_mass_kg_per_m, { min: 3, max: 30 });
  assert.equal(product.specifications.max_section_width_mm, 160);
  assert.equal(product.specifications.min_section_thickness_mm, 4);
  assert.deepEqual(product.specifications.straightened_rod_length_mm, { min: 3000, max: 12000 });
  assert.ok(product.notes.some((note) => note.includes('250 kg') && note.includes('350 kg')));
  assert.ok(product.notes.some((note) => note.includes('định hướng')));
});

test('reduction and sizing rolls preserve the official tube-mill range', () => {
  const product = requireProduct('Reduction and Sizing Rolls');
  assert.deepEqual(product.specifications.main_diameter_series_mm, { min: 220, max: 900 });
  assert.equal(product.specifications.max_tube_diameter_mm, 500);
  assert.deepEqual(product.specifications.construction, ['monolayer', 'double-layer']);
  assert.ok(product.applications.includes('Máy cán ống liền mạch'));
  assert.ok(product.applications.includes('Máy cán ống hàn'));
});

test('incoming research keeps KIDUCO commercial context separate from technical sources', () => {
  assert.equal(incoming.brandId, 'vuhz');
  assert.equal(incoming.kiducoContext.role, 'Vietnam representative context only');
  assert.ok(incoming.kiducoContext.url.includes('kiduco.com.vn'));
  assert.ok(incoming.officialSources.every((source) => isOfficialVuhzUrl(source.url)));
});
