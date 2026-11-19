'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const workspaceRoot = path.resolve(__dirname, '..', '..');

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'));
}

const brands = readJson('database/_system/brands.json');
const category = readJson('database/catalogs/steel/oxygen-burning-equipment/category.json');
const products = readJson('database/catalogs/steel/oxygen-burning-equipment/products.json');

test('BEDA oxygen-burning batch registers the manufacturer and all 21 official product lines', () => {
  assert.deepEqual(
    brands.find((brand) => brand.id === 'beda'),
    { id: 'beda', label: 'BEDA Oxygentechnik', status: 'known' }
  );
  assert.equal(category.migrationStatus, 'partial');
  assert.equal(products.length, 21);
  assert.equal(new Set(products.map((product) => product.id)).size, 21);

  assert.deepEqual(
    products.map((product) => product.model).sort(),
    [
      'Adapter', 'B', 'BNF', 'DMX', 'LF', 'LM', 'Packed lances', 'RB', 'RL', 'SI',
      'SSD', 'TX-12', 'VH', 'VHXF', 'VHXU', 'VK', 'VKF-DE', 'VKU-DE', 'VKXF',
      'VKXU', 'ZF / ZM'
    ].sort()
  );
});

test('every BEDA oxygen-burning record stays reviewable, traceable and category-scoped', () => {
  for (const product of products) {
    assert.equal(product.schemaVersion, 1, product.id);
    assert.equal(product.categoryId, 'oxygen-burning-equipment', product.id);
    assert.equal(product.brandId, 'beda', product.id);
    assert.equal(product.status, 'needs-review', product.id);
    assert.equal(product.specifications.equipment_family, 'oxygen-burning-lance-equipment', product.id);
    assert.ok(product.sources.length >= 1, product.id);
    for (const source of product.sources) {
      assert.equal(new URL(source.url).hostname, 'beda.com', product.id);
      assert.equal(source.accessedAt, '2026-11-19', product.id);
    }
  }
});

test('representative BEDA safety and flow limits retain the manufacturer values', () => {
  const byModel = Object.fromEntries(products.map((product) => [product.model, product]));

  assert.equal(byModel.B.specifications.working_pressure_max_bar, 40);
  assert.deepEqual(byModel.B.specifications.lance_pipe_outer_diameter_mm, [6, 8, 10, 13.5, 17, 21.5, 27, 34]);

  assert.equal(byModel.RB.specifications.working_pressure_max_bar, 40);
  assert.equal(byModel.RB.specifications.safety_functions.length, 3);

  assert.equal(byModel.LM.specifications.working_pressure_max_bar, 30);
  assert.equal(byModel.LM.specifications.burst_pressure_bar, 150);
  assert.deepEqual(byModel.LM.specifications.hose_length_options_m, [10, 13, 15, 20, 25, 30, 40]);

  assert.equal(byModel.DMX.specifications.input_pressure_max_bar, 40);
  assert.deepEqual(byModel.DMX.specifications.output_pressure_range_bar, [3, 16]);
  assert.deepEqual(byModel.DMX.specifications.recommended_working_pressure_range_bar, [4, 12]);
  assert.deepEqual(byModel.DMX.specifications.capacity_options_nm3_h, [400, 2000]);
});

test('incoming BEDA inventory preserves the official 21-page research trail', () => {
  const research = readJson('database/_incoming/oxygen-burning-equipment/beda-research.json');
  assert.equal(research.brandId, 'beda');
  assert.equal(research.categoryId, 'oxygen-burning-equipment');
  assert.equal(research.products.length, 21);
  assert.equal(new Set(research.products.map((product) => product.model)).size, 21);
  assert.ok(research.products.every((product) => new URL(product.url).hostname === 'beda.com'));
});

