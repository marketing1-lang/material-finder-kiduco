'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const workspaceRoot = path.resolve(__dirname, '..', '..');

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'));
}

function readJsonIfExists(relativePath, fallback) {
  const filePath = path.join(workspaceRoot, relativePath);
  return fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, 'utf8')) : fallback;
}

const products = readJson('database/catalogs/industrial/cardan-shaft/products.json');
const brands = readJson('database/_system/brands.json');
const category = readJson('database/catalogs/industrial/cardan-shaft/category.json');
const incoming = readJsonIfExists('database/_incoming/cardan-shaft/cardan-research.json', {});

test('Cardan batch registers four verified manufacturers and 17 sourced families', () => {
  const labels = Object.fromEntries(brands.map((brand) => [brand.id, brand.label]));
  assert.deepEqual(
    Object.fromEntries(['uj-tech', 'maud', 'maina', 'green-gear'].map((id) => [id, labels[id]])),
    {
      'uj-tech': 'UJ Tech',
      maud: 'MAUD',
      maina: 'MAINA',
      'green-gear': 'Green Gear Trasmissioni'
    }
  );
  assert.equal(products.length, 17);
  assert.equal(new Set(products.map((product) => product.id)).size, 17);
  assert.equal(category.migrationStatus, 'partial');
  for (const product of products) {
    assert.equal(product.categoryId, 'cardan-shaft', product.id);
    assert.ok(['uj-tech', 'maud', 'maina', 'green-gear'].includes(product.brandId), product.id);
    assert.equal(product.status, 'needs-review', product.id);
    assert.ok(product.sources.length > 0, product.id);
    assert.ok(product.sources.every((source) => source.accessedAt === '2026-11-19'), product.id);
  }
  assert.equal(incoming.promotedRecordCount, 17);
});

test('UJ Tech preserves the nine named families and their coupling classifications', () => {
  const uj = products.filter((product) => product.brandId === 'uj-tech');
  assert.deepEqual(uj.map((product) => product.model).sort(), ['UB', 'UC', 'UD', 'UE', 'UH', 'UK', 'UL', 'UP', 'UT']);
  assert.deepEqual(
    Object.fromEntries(uj.map((product) => [product.model, product.specifications.joint_type])),
    {
      UB: 'CVJ',
      UP: 'cross-pin',
      UD: 'cross-pin',
      UC: 'cross-pin',
      UE: 'bearing',
      UH: 'bearing',
      UK: 'bearing',
      UT: 'bearing',
      UL: 'bearing'
    }
  );
  for (const product of uj) {
    assert.ok(product.sources.some((source) => source.url.includes('kiduco.com.vn')), product.id);
    assert.ok(product.sources.some((source) => source.url === 'https://universaljoint.co.kr/pdf/2015_ujtech_catalog.pdf'), product.id);
    assert.deepEqual(product.applications, [], `${product.id} must not inherit company-wide sectors`);
  }
  const up = uj.find((product) => product.model === 'UP');
  assert.equal(up.specifications.length_compensation, true);
  assert.doesNotMatch(up.description, /đặt hàng/i);
  const officialCatalogue = incoming.brands
    .find((brand) => brand.brandId === 'uj-tech')
    .sources.find((source) => source.title.includes('Catalogue'));
  assert.equal(officialCatalogue.url, 'https://universaljoint.co.kr/pdf/2015_ujtech_catalog.pdf');
});

test('MAUD records retain official Cardan ranges without converting source units', () => {
  const byModel = Object.fromEntries(products.filter((product) => product.brandId === 'maud').map((product) => [product.model, product]));
  assert.deepEqual(Object.keys(byModel).sort(), ['General Industrial', 'Penetrable', 'Cross Rolling Piercing'].sort());
  assert.deepEqual(byModel['General Industrial'].specifications.turning_diameter_mm, { min: 100, max: 1320 });
  assert.deepEqual(byModel['General Industrial'].specifications.nominal_torque_knm, { min: 2.5, max: 13900 });
  assert.equal(byModel.Penetrable.specifications.turning_diameter_range_mm, 'φ200/285–φ600/810');
  assert.deepEqual(byModel.Penetrable.specifications.nominal_torque_knm, { min: 36, max: 1120 });
  assert.equal(byModel.Penetrable.specifications.max_axis_angle_deg, 10);
  for (const product of Object.values(byModel)) {
    assert.ok(product.sources.some((source) => new URL(source.url).hostname.endsWith('shmaode.com')), product.id);
  }
});

test('MAINA and Green Gear stay at product-family granularity with official steel context', () => {
  const maina = products.filter((product) => product.brandId === 'maina');
  assert.deepEqual(maina.map((product) => product.model).sort(), ['Heavy Duty Series', 'HISHAFT', 'Standard Series', 'Tunnel Series'].sort());
  assert.deepEqual(maina.find((product) => product.model === 'Standard Series').specifications.rotation_diameter_mm, { min: 180, max: 620 });
  assert.equal(maina.find((product) => product.model === 'Heavy Duty Series').specifications.max_rotation_diameter_mm, 1300);
  assert.ok(maina.every((product) => product.sources.some((source) => new URL(source.url).hostname.endsWith('maina.it'))));

  const greenGear = products.find((product) => product.brandId === 'green-gear');
  assert.equal(greenGear.model, 'Universal Spindles');
  assert.ok(greenGear.applications.includes('Nhà máy sắt thép'));
  assert.ok(greenGear.sources.some((source) => new URL(source.url).hostname === 'greengeartrasmissioni.com'));
});

// Bổ sung của Claude (2026-11-19): bảng thông số theo cỡ trích từ catalogue UJ Tech 2015, giữ nguyên chuỗi số như catalogue.
test('UJ Tech size tables come from the 2015 catalogue and keep published values', () => {
  const byModel = Object.fromEntries(products.filter((p) => p.brandId === 'uj-tech').map((p) => [p.model, p]));
  const table = (model) => byModel[model].specifications.catalogue_size_table;
  const value = (model, size, column) => table(model).rows.find((r) => r.size === size).values[column];
  assert.deepEqual(['UL', 'UT', 'UK', 'UH', 'UE', 'UD', 'UP', 'UB'].map((m) => byModel[m].specifications.size_count), [11, 11, 9, 11, 7, 11, 11, 10]);
  assert.equal(byModel.UC.specifications.catalogue_size_table, undefined, 'UC split-variant table not extracted');
  assert.equal(value('UK', 'UK315', 'Tcs kNm'), '160');
  assert.equal(value('UK', 'UK550', 'Lz (min.) mm'), '2035');
  assert.equal(value('UL', 'UL150', 'S (tube) mm'), '89.1x7.6');
  assert.equal(value('UH', 'UH750', 'Tcs kNm'), '2940');
  assert.equal(value('UB', 'UB300', 'TD1 Nm'), '29,100');
  assert.deepEqual(byModel.UT.specifications.functional_limit_torque_nm, { min: 2400, max: 320000 }, 'kNm converted to Nm only in the summary');
  assert.deepEqual(byModel.UL.specifications.flange_diameter_mm, { min: 58, max: 200 });
  assert.ok(!table('UK').columns.includes('Bearing mm'), 'misaligned merged-cell rows dropped');
  assert.ok(byModel.UL.notes.some((n) => /UL75\(6h\)/.test(n)), 'merged UL75 cells explained');
  assert.ok(Object.values(byModel).every((p) => p.sources.some((s) => /2015_ujtech_catalog/.test(s.url))));
});
