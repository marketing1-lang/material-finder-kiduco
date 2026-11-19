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
const category = readJson('database/catalogs/steel/steel-hydraulics-metallurgy/category.json');
const products = readJson('database/catalogs/steel/steel-hydraulics-metallurgy/products.json');

const officialModels = [
  'HP²duraseal',
  'HP²compact',
  'HP²scaledown',
  'EHT Min-Flow',
  'ESD Evertz Selective Descaling',
  'System 01',
  'System 02',
  'EHSd',
  'EPSd',
  'EPSr',
  'Coolectro®',
  'Coolectro®PRO',
  'Phragmspray®',
  'Phragmspray®PRO',
  'Pistonspray®',
  'Pistonspray®PRO',
  'i-Jet®'
];

const partNumbers = [
  'HE003255',
  'HE010554',
  'HE011628',
  'HE011629',
  'HE011654',
  'HE011655',
  'HE011656',
  'HE011657',
  'HV000025',
  'SD008840'
];

test('Evertz Hydrotechnik batch registers one unambiguous manufacturer and 27 records', () => {
  assert.deepEqual(
    brands.find((brand) => brand.id === 'evertz-hydrotechnik'),
    { id: 'evertz-hydrotechnik', label: 'Evertz Hydrotechnik', status: 'known' }
  );
  assert.equal(category.migrationStatus, 'partial');
  assert.equal(products.length, 27);
  assert.equal(new Set(products.map((product) => product.id)).size, 27);
  assert.deepEqual(
    products.filter((product) => product.specifications.record_level === 'product-family').map((product) => product.model).sort(),
    officialModels.toSorted()
  );
  assert.deepEqual(
    products.filter((product) => product.specifications.record_level === 'part-number').map((product) => product.model).sort(),
    partNumbers.toSorted()
  );
});

test('every Evertz record stays reviewable, sourced and category-scoped', () => {
  for (const product of products) {
    assert.equal(product.schemaVersion, 1, product.id);
    assert.equal(product.categoryId, 'steel-hydraulics-metallurgy', product.id);
    assert.equal(product.brandId, 'evertz-hydrotechnik', product.id);
    assert.equal(product.status, 'needs-review', product.id);
    assert.ok(product.sources.length >= 1, product.id);
    assert.ok(product.sources.every((source) => source.accessedAt === '2026-11-19'), product.id);
  }
});

test('official Evertz product-family records use manufacturer sources and retain representative values', () => {
  const official = products.filter((product) => product.specifications.record_level === 'product-family');
  assert.equal(official.length, 17);
  for (const product of official) {
    assert.ok(
      product.sources.some((source) => new URL(source.url).hostname === 'www.evertz-hydro.com'),
      product.id
    );
  }

  const byModel = Object.fromEntries(official.map((product) => [product.model, product]));
  assert.equal(byModel['HP²compact'].specifications.body_material, 'Forged stainless steel');
  assert.equal(byModel['HP²compact'].specifications.space_requirement_claim, '3x less');
  assert.equal(byModel['HP²scaledown'].specifications.published_savings_percent, 50);
  assert.deepEqual(byModel['HP²scaledown'].specifications.published_savings_scope, ['Power', 'Water', 'Material']);
  assert.deepEqual(byModel['ESD Evertz Selective Descaling'].specifications.control_modes, ['Multizonal on/off', 'Stepless']);

  assert.deepEqual(byModel['Coolectro®PRO'].specifications.nominal_sizes, ['DN12', 'DN16']);
  assert.equal(byModel['Coolectro®PRO'].specifications.pilot_power_w, 8);
  assert.deepEqual(byModel['Coolectro®PRO'].specifications.published_limits, [
    { source: 'Current product page', pitch_min_exclusive_mm: 25, switching_frequency_max_hz: 10 },
    { source: '2020 product brochure, printed page 37', pitch_min_exclusive_mm: 50, switching_frequency_max_hz: 5 }
  ]);
  assert.ok(byModel['Coolectro®PRO'].sources.some((source) => source.page === 37));

  assert.deepEqual(byModel['Phragmspray®'].specifications.nominal_sizes, ['DN16']);
  assert.equal(byModel['Phragmspray®'].specifications.control_medium, 'Compressed air');
  assert.deepEqual(byModel['Phragmspray®'].specifications.published_switching_limits, [
    { source: 'Current product page', max_hz: 3, qualifier: 'Directly controlled systems' },
    { source: '2020 product brochure, printed page 37', max_hz: 2, qualifier: 'Directly controlled systems' }
  ]);
  assert.ok(byModel['Phragmspray®'].sources.some((source) => source.page === 37));

  assert.deepEqual(byModel['Pistonspray®PRO'].specifications.nominal_sizes, ['DN8', 'DN12', 'DN16', 'DN20']);
  assert.equal(byModel['Pistonspray®PRO'].specifications.valve_ratio, '2:1');
  assert.equal(byModel['Pistonspray®PRO'].specifications.pilot_power_w, 8);
});

test('KIDUCO part-number records retain exact identifiers and distributor-source limitations', () => {
  const parts = products.filter((product) => product.specifications.record_level === 'part-number');
  assert.equal(parts.length, 10);
  for (const product of parts) {
    assert.ok(product.sources.some((source) => new URL(source.url).hostname.endsWith('kiduco.vn')), product.id);
    assert.match(product.notes.join(' '), /KIDUCO.*datasheet.*Evertz/i, product.id);
  }

  const byModel = Object.fromEntries(parts.map((product) => [product.model, product]));
  const expectedAngles = {
    HE011628: 37,
    HE011629: 41,
    HE011654: 24,
    HE011655: 37,
    HE011656: 41,
    HE011657: 27
  };
  for (const [model, angle] of Object.entries(expectedAngles)) {
    assert.equal(byModel[model].specifications.inclination_angle_deg, angle, model);
    assert.equal(byModel[model].specifications.spray_angle_deg, undefined, model);
    assert.equal(byModel[model].specifications.nominal_size, 'DN16', model);
    assert.equal(byModel[model].specifications.valve_ratio, '2:1', model);
    assert.equal(byModel[model].specifications.connection, 'G1/2', model);
    assert.equal(byModel[model].specifications.equipment_family, 'rolling-line-cooling', model);
    assert.deepEqual(byModel[model].applications, ['Làm mát dây chuyền cán bằng dầu cán'], model);
  }

  assert.equal(byModel.HE003255.specifications.equipment_family, 'hydraulic-transmission');
  assert.deepEqual(byModel.HE003255.applications, ['Truyền động thủy lực dầu']);

  assert.equal(byModel.SD008840.specifications.spray_angle_deg, 30);
  assert.equal(byModel.SD008840.specifications.flow_rate_l_min, 79);
  assert.equal(byModel.SD008840.specifications.reference_pressure_bar, 5);
  assert.equal(byModel.SD008840.specifications.equipment_family, 'rolling-line-cooling');
  assert.deepEqual(byModel.SD008840.applications, ['Làm mát dây chuyền cán bằng dầu cán']);
});

test('incoming Evertz inventory preserves both source layers', () => {
  const research = readJson('database/_incoming/steel-hydraulics-metallurgy/evertz-hydrotechnik-research.json');
  assert.equal(research.brandId, 'evertz-hydrotechnik');
  assert.equal(research.categoryId, 'steel-hydraulics-metallurgy');
  assert.equal(research.officialProducts.length, 17);
  assert.equal(research.kiducoPartNumbers.length, 10);
  assert.deepEqual(research.officialProducts.map((product) => product.model).sort(), officialModels.toSorted());
  assert.deepEqual(research.kiducoPartNumbers.map((product) => product.model).sort(), partNumbers.toSorted());
  assert.deepEqual(research.sourceConflicts, [
    {
      model: 'Coolectro®PRO',
      currentProductPage: { pitch_min_exclusive_mm: 25, switching_frequency_max_hz: 10 },
      brochurePrintedPage37: { pitch_min_exclusive_mm: 50, switching_frequency_max_hz: 5 }
    },
    {
      model: 'Phragmspray®',
      currentProductPage: { switching_frequency_max_hz: 3, qualifier: 'Directly controlled systems' },
      brochurePrintedPage37: { switching_frequency_max_hz: 2, qualifier: 'Directly controlled systems' }
    }
  ]);
});


// Bổ sung của Claude (2026-11-19): thông số lấy từ brochure Evertz 2020, có số trang, không đổi giá trị cũ.
test('brochure 2020 additions are cited with printed pages and keep earlier values', () => {
  const brochure = 'https://www.evertz-hydro.com/fileadmin/evertz/PDFs/2020_EVERTZ_Produktbroschuere-HUETTENINDUSTRIE_WEB_2.0-en.pdf';
  const byModel = Object.fromEntries(products.map((product) => [product.model, product]));
  const cites = (model) => byModel[model].sources.find((source) => source.url === brochure);
  assert.equal(byModel['Coolectro®'].specifications.flow_rate_l_min, 100);
  assert.equal(byModel['Coolectro®PRO'].specifications.flow_rate_l_min, 130);
  assert.equal(byModel['Phragmspray®'].specifications.flow_rate_l_min, 100);
  assert.equal(byModel['Pistonspray®'].specifications.flow_rate_l_min, 100);
  for (const model of ['Coolectro®', 'Coolectro®PRO', 'Phragmspray®', 'Pistonspray®']) assert.equal(cites(model).page, 37, `${model} flow from printed page 37`);
  assert.equal(byModel['Phragmspray®PRO'].specifications.flow_rate_l_min, undefined, 'brochure gives no PRO figures');
  assert.equal(byModel['HP²compact'].specifications.flange_connection_points, 2);
  assert.equal(byModel['EHT Min-Flow'].specifications.amortization_claim_months_max, 12);
  assert.equal(byModel['i-Jet®'].specifications.pitch_min_mm, 25);
  assert.equal(byModel['HP²duraseal'].specifications.reference_installations.length, 5);
  assert.deepEqual(byModel['HP²duraseal'].specifications.reference_installations.find((r) => /Salzgitter/.test(r.customer)).working_pressure_bar, [400, 200]);
  assert.ok(byModel.EPSr.specifications.reference_installations.some((r) => r.country === 'Vietnam' && r.spray_valve === 'Pistonspray®'), 'Vietnam reference on EPSr');
  assert.ok(products.filter((product) => product.specifications.reference_installations).every((product) => product.notes.some((note) => /không phải giới hạn/.test(note))), 'references flagged as examples');
  // Giá trị Codex đã ghi vẫn giữ nguyên.
  assert.equal(byModel['Coolectro®PRO'].specifications.pilot_power_w, 8);
  assert.equal(byModel['HP²compact'].specifications.space_requirement_claim, '3x less');
  assert.equal(products.filter((product) => product.sources.some((source) => source.url === brochure)).length, 15);
});
