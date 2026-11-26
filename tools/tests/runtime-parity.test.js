'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const { APP, DATABASE } = require('../lib/workspace-paths.js');
const { captureRuntime } = require('../migration/runtime-snapshot.js');

const BASELINE = path.join(DATABASE, 'reports', 'migration', 'runtime-baseline.json');
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

test('current app runtime matches the committed baseline', () => {
  assert.deepEqual(captureRuntime(APP), readJson(BASELINE));
});

test('baseline has the expected product counts', () => {
  const baseline = readJson(BASELINE);
  const counts = Object.fromEntries(Object.entries(baseline).map(([name, value]) => [name, value.products.length]));
  assert.deepEqual(counts, {
    KLINGER_DATA: 25,
    GARLOCK_DATA: 23,
    ADDITIONAL_MATERIALS: 172,
    CHESTERTON_DATA: 11,
    NOZZLE_DATA: 250,
    KTR_SPIDER_DATA: 64,
    NARA_SAMYANG_DATA: 6,
    CINCHSEAL_DATA: 10,
    BEARING_ISOLATOR_DATA: 7,
    SHAFT_COUPLING_DATA: 17,
    GLAND_PACKING_DATA: 17,
    SPIRAL_WOUND_DATA: 36
  });
});

test('snapshot rejects function values', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'snapshot-fn-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, 'x.js'), 'window.X_DATA = { products: [], f() { return 1; } };\n');
  assert.throws(
    () => captureRuntime(dir, [{ global: 'X_DATA', baselineFrom: 'scripts', scripts: ['x.js'] }]),
    /function value at X_DATA\.f/
  );
});

const { LINES } = require('../migration/line-config.js');
const { runScripts } = require('../migration/runtime-snapshot.js');

function migratedGlobals() {
  const categories = readJson(path.join(DATABASE, '_system', 'categories.json'));
  return LINES.filter((line) => line.migrated !== false && line.outputs).filter((line) => {
    const category = categories.find((entry) => entry.id === line.categoryId);
    return readJson(path.join(DATABASE, ...category.path.split('/'), 'category.json')).migrationStatus === 'complete';
  });
}

test('assembled globals equal the baseline', () => {
  const { assembleGlobal } = require('../build/build-runtime-data.js');
  const baseline = readJson(BASELINE);
  const lines = migratedGlobals();
  assert.ok(lines.length > 0, 'at least one runtime global is migrated');
  for (const line of lines) assert.deepEqual(JSON.parse(JSON.stringify(assembleGlobal(line.global))), baseline[line.global], line.global);
});

test('app/ keeps a single generated copy of each runtime global (no duplicate .json files)', () => {
  for (const line of LINES) {
    assert.equal(line.baselineFrom, 'scripts', line.global);
    assert.equal(line.outputs && line.outputs.json, undefined, line.global);
  }
  for (const file of ['klinger-data.json', 'garlock-data.json', 'materials-data.json', 'chesterton-data.json', 'nozzle-data.json']) {
    assert.equal(fs.existsSync(path.join(APP, file)), false, file);
  }
});

test('two supplementary KLINGER records stay in _incoming and out of the app runtime', () => {
  const ids = runScripts(APP, ['materials-data.js']).ADDITIONAL_MATERIALS.products.map((product) => product.id);
  const incoming = readJson(path.join(DATABASE, '_incoming', 'gasket-sheet', 'products.json'));
  for (const id of ['k-c-4243', 'k-c-4433']) {
    assert.ok(!ids.includes(id), `${id} must not reach the app runtime`);
    const record = incoming.find((entry) => entry.legacy.id === id);
    assert.ok(record, `${id} kept in _incoming`);
    assert.equal(record.legacy.runtime, false);
  }
});

test('cinchseal-data.js keeps the CinchSealFinder code', () => {
  const sandbox = runScripts(APP, ['cinchseal-data.js']);
  assert.equal(typeof sandbox.CinchSealFinder?.create, 'function');
});
