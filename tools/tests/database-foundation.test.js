'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const test = require('node:test');

const workspaceRoot = path.resolve(__dirname, '..', '..');
const databaseRoot = path.join(workspaceRoot, 'database');
const validatorPath = path.join(workspaceRoot, 'tools', 'validators', 'validate-database.js');

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function runValidator(root) {
  return spawnSync(process.execPath, [validatorPath, '--root', root], {
    cwd: workspaceRoot,
    encoding: 'utf8'
  });
}

function writeJson(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function createMinimalDatabase(products) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'material-db-test-'));
  writeJson(path.join(root, '_system', 'groups.json'), [
    { id: 'sealing', label: 'Giải pháp làm kín', order: 1 }
  ]);
  writeJson(path.join(root, '_system', 'categories.json'), [
    {
      id: 'gasket-sheet',
      legacyId: 'gasket_sheet',
      groupId: 'sealing',
      label: 'Gioăng tấm',
      path: 'catalogs/sealing/gasket-sheet',
      displayWhenEmpty: true,
      order: 1
    }
  ]);
  writeJson(path.join(root, '_system', 'brands.json'), [
    { id: 'klinger', label: 'KLINGER' }
  ]);
  writeJson(path.join(root, '_system', 'units.json'), { temperature: ['°C'] });
  writeJson(path.join(root, 'catalogs', 'sealing', 'gasket-sheet', 'category.json'), {
    id: 'gasket-sheet',
    legacyId: 'gasket_sheet',
    groupId: 'sealing',
    label: 'Gioăng tấm',
    schemaVersion: 1,
    migrationStatus: 'pending'
  });
  writeJson(path.join(root, 'catalogs', 'sealing', 'gasket-sheet', 'products.json'), products);
  return root;
}

test('registry mirrors all 37 product lines from the current application', () => {
  const groups = readJson(path.join(databaseRoot, '_system', 'groups.json'));
  const categories = readJson(path.join(databaseRoot, '_system', 'categories.json'));
  const expectedLegacyIds = [
    'gasket_sheet', 'gland_packing', 'spiral_wound_gasket', 'seal', 'cinchseal',
    'bearing_isolator', 'v_packing', 'sealant_flange_protection', 'metallic_gasket',
    'custom_gasket_service', 'coupling_insert', 'shaft_coupling', 'locking_assembly',
    'cardan_shaft', 'rotary_joint', 'expansion_joint', 'nozzle', 'gear_motor',
    'cable_drag_chain', 'bushing', 'industrial_valve', 'chemical_pump',
    'rubber_diaphragm', 'industrial_gauge', 'dust_suppression', 'heat_resistant_fabric',
    'fiber_tape', 'insulation_rope', 'insulation_sleeve', 'sight_glass',
    'insulation_jacket', 'oxygen_cutting_nozzle', 'descaling_nozzle',
    'oxygen_burning_equipment', 'steel_lifting_clamping',
    'steel_hydraulics_metallurgy', 'steel_equipment'
  ].sort();
  assert.equal(groups.length, 4);
  assert.equal(categories.length, 37);
  assert.equal(new Set(categories.map((category) => category.id)).size, 37);
  assert.deepEqual(categories.map((category) => category.legacyId).sort(), expectedLegacyIds);
  assert.deepEqual(
    Object.fromEntries(groups.map((group) => [group.id, categories.filter((category) => category.groupId === group.id).length])),
    { sealing: 10, industrial: 15, insulation: 6, steel: 6 }
  );
});

test('every registered category has matching metadata and migration-consistent products', () => {
  const categories = readJson(path.join(databaseRoot, '_system', 'categories.json'));
  for (const category of categories) {
    const categoryDirectory = path.join(databaseRoot, ...category.path.split('/'));
    const metadata = readJson(path.join(categoryDirectory, 'category.json'));
    const products = readJson(path.join(categoryDirectory, 'products.json'));
    assert.equal(metadata.id, category.id, category.id);
    assert.equal(metadata.groupId, category.groupId, category.id);
    assert.ok(Array.isArray(products), category.id);
    if (metadata.migrationStatus === 'pending') assert.deepEqual(products, [], category.id);
    if (metadata.migrationStatus === 'complete') assert.ok(products.length > 0, category.id);
  }
});

test('validator accepts the checked-in database and current catalog total', () => {
  const result = runValidator(databaseRoot);
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.match(result.stdout, /37 categories/);
  assert.match(result.stdout, / 1299 products/);
});

test('validator rejects a product without a source', (t) => {
  const root = createMinimalDatabase([
    {
      schemaVersion: 1,
      id: 'klinger-top-chem-2000',
      categoryId: 'gasket-sheet',
      brandId: 'klinger',
      name: 'KLINGER top-chem 2000',
      status: 'needs-review',
      specifications: {},
      applications: [],
      sources: []
    }
  ]);
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const result = runValidator(root);
  assert.notEqual(result.status, 0);
  assert.match(`${result.stdout}\n${result.stderr}`, /at least one source/i);
});

test('validator rejects a product placed in the wrong category', (t) => {
  const root = createMinimalDatabase([
    {
      schemaVersion: 1,
      id: 'klinger-top-chem-2000',
      categoryId: 'nozzle',
      brandId: 'klinger',
      name: 'KLINGER top-chem 2000',
      status: 'needs-review',
      specifications: {},
      applications: [],
      sources: [{ title: 'Manufacturer datasheet', document: 'top-chem-2000.pdf', page: 1 }]
    }
  ]);
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const result = runValidator(root);
  assert.notEqual(result.status, 0);
  assert.match(`${result.stdout}\n${result.stderr}`, /categoryId must be gasket-sheet/i);
});


test('registry contains the approved added brands', () => {
  const brands = readJson(path.join(databaseRoot, '_system', 'brands.json'));
  const ids = brands.map((brand) => brand.id);
  assert.equal(brands.length, 51);
  for (const id of ['champion', 'kukil-innot', 'ningbo-sunwell', 'beda', 'evertz-hydrotechnik', 'cks', 'kasin', 'uj-tech', 'maud', 'maina', 'green-gear', 'vuhz', 'inem', 'kjc', 'tengzhou-daxuan', 'deublin', 'reineke', 'sanking', 'yamei', 'hyundai', 'marzorati', 'oiles', 'skf', 'ggb', 'schaeffler', 'igus', 'teco']) assert.ok(ids.includes(id), id);
});

test('every gland packing record is needs-review', () => {
  const products = readJson(path.join(databaseRoot, 'catalogs', 'sealing', 'gland-packing', 'products.json'));
  assert.deepEqual([...new Set(products.map((product) => product.status))], ['needs-review']);
});

test('validator rejects sources that point to a local drive', (t) => {
  for (const source of [
    { title: 'Local', url: 'C:/Users/u/outputs/database/sources/x.pdf' },
    { title: 'Local', document: String.raw`D:\catalogues\x.pdf` },
    { title: 'Local', url: 'file:///C:/x.pdf' }
  ]) {
    const root = createMinimalDatabase([{
      schemaVersion: 1, id: 'klinger-x', categoryId: 'gasket-sheet', brandId: 'klinger', name: 'X',
      status: 'needs-review', specifications: {}, applications: [], sources: [source]
    }]);
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const result = runValidator(root);
    assert.notEqual(result.status, 0, JSON.stringify(source));
    assert.match(`${result.stdout}\n${result.stderr}`, /must not point to a local drive/);
  }
});

test('validator checks legacy runtime references', (t) => {
  const base = {
    schemaVersion: 1, categoryId: 'gasket-sheet', brandId: 'klinger', name: 'X', status: 'needs-review',
    specifications: {}, applications: [], sources: [{ title: 'S', url: 'https://s' }]
  };
  const cases = [
    [[{ ...base, id: 'klinger-a', legacy: { global: 'KLINGER_DATA', id: '1', order: 0 } }, { ...base, id: 'klinger-b', legacy: { global: 'KLINGER_DATA', id: '1', order: 1 } }], /duplicate legacy id KLINGER_DATA:1/],
    [[{ ...base, id: 'klinger-a', legacy: { global: 'KLINGER_DATA', id: '1', order: 0 } }, { ...base, id: 'klinger-b', legacy: { global: 'KLINGER_DATA', id: '2', order: 0 } }], /duplicate legacy order KLINGER_DATA:0/],
    [[{ ...base, id: 'klinger-a', legacy: { global: 'NOT_A_GLOBAL', id: '1', order: 0 } }], /unknown legacy.global NOT_A_GLOBAL/],
    [[{ ...base, id: 'klinger-a', legacy: { global: 'KLINGER_DATA', id: '1', order: -1 } }], /legacy.order/]
  ];
  for (const [products, pattern] of cases) {
    const root = createMinimalDatabase(products);
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const result = runValidator(root);
    assert.notEqual(result.status, 0, String(pattern));
    assert.match(`${result.stdout}\n${result.stderr}`, pattern);
  }
});

test('validator checks product images', (t) => {
  const base = {
    schemaVersion: 1, id: 'klinger-x', categoryId: 'gasket-sheet', brandId: 'klinger', name: 'X',
    status: 'needs-review', specifications: {}, applications: [], sources: [{ title: 'S', url: 'https://s' }]
  };
  const cases = [
    [{ url: 'http://x/a.jpg', pageUrl: 'https://x/p' }, /images\[0\]\.url must be an https URL/],
    [{ url: 'https://x/a.jpg' }, /images\[0\]\.pageUrl must be an https URL/],
    [{ url: 'C:/a.jpg', pageUrl: 'https://x/p' }, /images\[0\]\.url must be an https URL/],
    [{ file: 'assets/gland-packing/missing.webp', pageUrl: 'https://x/p.pdf', page: 1 }, /images\[0\]\.file not found/],
    [{ file: '../secret.png', pageUrl: 'https://x/p.pdf', page: 1 }, /images\[0\]\.file must be an image under assets\//]
  ];
  for (const [image, pattern] of cases) {
    const root = createMinimalDatabase([{ ...base, images: [image] }]);
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const result = runValidator(root);
    assert.notEqual(result.status, 0, JSON.stringify(image));
    assert.match(`${result.stdout}\n${result.stderr}`, pattern);
  }
  const ok = createMinimalDatabase([{ ...base, images: [{ url: 'https://x/a.jpg', pageUrl: 'https://x/p', title: 'Ảnh hãng' }] }]);
  t.after(() => fs.rmSync(ok, { recursive: true, force: true }));
  assert.equal(runValidator(ok).status, 0);
});
