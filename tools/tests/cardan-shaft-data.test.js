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

// 2026-11-19 (Claude): 17 → 22 bản ghi sau khi thêm 5 series từ catalogue MAINA 250G (chủ dự án yêu cầu đọc catalogue).
test('Cardan batch registers four verified manufacturers and 22 sourced families', () => {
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
  assert.equal(products.length, 22);
  assert.equal(new Set(products.map((product) => product.id)).size, 22);
  assert.equal(category.migrationStatus, 'partial');
  for (const product of products) {
    assert.equal(product.categoryId, 'cardan-shaft', product.id);
    assert.ok(['uj-tech', 'maud', 'maina', 'green-gear'].includes(product.brandId), product.id);
    assert.equal(product.status, 'needs-review', product.id);
    assert.ok(product.sources.length > 0, product.id);
    assert.ok(product.sources.every((source) => source.accessedAt === '2026-11-19'), product.id);
  }
  assert.equal(incoming.promotedRecordCount, 22);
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
  assert.deepEqual(maina.map((product) => product.model).sort(), ['Heavy Duty Series', 'HISHAFT', 'Standard Series', 'Tunnel Series', 'Series A', 'Series B', 'Series C', 'Series D - G', 'Series F - J'].sort());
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
  assert.equal(byModel.UC.specifications.size_count, 28, 'UC: 14 sizes × two D variants, read from page images');
  assert.equal(value('UC', 'UC10-D19', 'Tcs Nm'), '83');
  assert.equal(value('UC', 'UC10-D20', 'Max. Speed min¯¹'), '2000', 'merged per-size cell copied to both variants');
  assert.equal(value('UC', 'UC30-D60', 'DQ mm'), '60');
  assert.equal(value('UC', 'UC50-D100', 'Weight g'), '13000');
  assert.equal(value('UK', 'UK315', 'Tcs kNm'), '160');
  assert.equal(value('UK', 'UK550', 'Lz (min.) mm'), '2035');
  assert.equal(value('UL', 'UL150', 'S (tube) mm'), '89.1x7.6');
  assert.equal(value('UH', 'UH750', 'Tcs kNm'), '2940');
  assert.equal(value('UB', 'UB300', 'TD1 Nm'), '29,100');
  assert.deepEqual(byModel.UT.specifications.functional_limit_torque_nm, { min: 2400, max: 320000 }, 'kNm converted to Nm only in the summary');
  assert.deepEqual(byModel.UL.specifications.flange_diameter_mm, { min: 58, max: 200 });
  assert.equal(value('UK', 'UK250', 'Bearing mm'), 'Ø95x244x138', 'merged-cell rows re-read from page images');
  assert.equal(value('UD', 'UD40', 't mm'), '43.3 (43.5)');
  assert.equal(value('UP', 'UP50', 'Coil spring'), 'ID65*Ø4*13*210L');
  assert.ok(byModel.UL.notes.some((n) => /UL75\(6h\)/.test(n)), 'merged UL75 cells explained');
  assert.ok(Object.values(byModel).every((p) => p.sources.some((s) => /2015_ujtech_catalog/.test(s.url))));
});

// Bổ sung của Claude (2026-11-19): bảng mô-men catalogue MAINA 250G (đọc từ ảnh scan).
test('MAINA catalogue series keep rating torques per size and are not mapped to web groups', () => {
  const byModel = Object.fromEntries(products.filter((p) => p.brandId === 'maina').map((p) => [p.model, p]));
  const value = (model, size, column) => byModel[model].specifications.catalogue_size_table.rows.find((r) => r.size === size).values[column];
  assert.equal(value('Series A', 'A 39', 'Mk kNm'), '196');
  assert.equal(value('Series B', 'B 62', 'MDW kNm'), '850');
  assert.equal(value('Series C', 'C 62', 'A mm'), '680');
  assert.equal(value('Series D - G', 'D-G 125', 'Mk kNm'), '9470');
  assert.equal(value('Series D - G', 'D-G 125', 'A mm (series G, larger flanges)'), '1300');
  assert.equal(value('Series F - J', 'F-J 125', 'Mk kNm'), '12665');
  assert.deepEqual(byModel.HISHAFT.specifications.rating_torque_mk_knm, { min: 264, max: 1375 }, 'HISHAFT = Series S (HISHAFT logo on the catalogue page)');
  assert.equal(byModel['Standard Series'].specifications.catalogue_size_table, undefined, 'web groups are not given catalogue tables');
  assert.ok(Object.values(byModel).filter((p) => p.specifications.catalogue_series).every((p) => p.sources.some((s) => s.page && /Maina_Universal_shafts.pdf/.test(s.url))));
  assert.equal(products.some((p) => /series-e-h/.test(p.id)), false, 'Series E-H skipped (scan columns misaligned)');
  // Bảng đầy đủ: kích thước tiêu chuẩn + chiều dài / hành trình bù.
  assert.equal(value('Series B', 'B 62', 'BJ Lz max mm'), '4910');
  assert.equal(value('Series C', 'C 62', "T' mm"), '508');
  assert.equal(value('Series D - G', 'D-G 125', 'S'), '1030x20');
  assert.equal(value('Series F - J', 'F-J 125', 'S'), '1080x20');
  assert.equal(value('Series A', 'A 39', 'AE Lz lim mm'), '7170');
  assert.deepEqual(byModel['Series B'].specifications.max_shaft_length_mm, { min: 3280, max: 11300 });
  assert.equal(byModel.HISHAFT.specifications.catalogue_size_table.columns.length, 27);
});
