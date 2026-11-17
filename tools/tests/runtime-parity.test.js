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
    ADDITIONAL_MATERIALS: 174,
    CHESTERTON_DATA: 11,
    NOZZLE_DATA: 250,
    KTR_SPIDER_DATA: 64,
    NARA_SAMYANG_DATA: 6,
    CINCHSEAL_DATA: 10,
    BEARING_ISOLATOR_DATA: 5,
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
