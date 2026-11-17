'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

const { APP, DATABASE } = require('../lib/workspace-paths.js');
const { legacyStockMatch, catalogProduct } = require('../migration/legacy-stock-match.js');
const { validateDatabase } = require('../validators/validate-database.js');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const BASELINE = readJson(path.join(DATABASE, 'reports', 'migration', 'runtime-baseline.json'));
const GASKET_GLOBALS = ['KLINGER_DATA', 'GARLOCK_DATA', 'ADDITIONAL_MATERIALS', 'CHESTERTON_DATA'];

function generatedInventory() {
  const source = fs.readFileSync(path.join(APP, 'app.js'), 'utf8');
  const match = source.match(/\/\* BEGIN GENERATED: stock-policy \*\/([\s\S]*?)\/\* END GENERATED: stock-policy \*\//);
  assert.ok(match, 'app.js has the generated stock-policy block');
  const sandbox = {};
  vm.runInNewContext(`${match[1]}\nthis.result = INVENTORY_DB;`, sandbox);
  return sandbox.result;
}

test('new inventory lookup gives the same stock result as the legacy rules for every gasket product', () => {
  const inventory = generatedInventory();
  for (const global of GASKET_GLOBALS) {
    for (const product of BASELINE[global].products) {
      const entry = inventory[String(product.id)];
      const now = { inStock: !!entry, thicknesses: entry ? entry.thicknesses : [] };
      assert.deepEqual(JSON.parse(JSON.stringify(now)), legacyStockMatch(catalogProduct(global, product)), `${global}:${product.id}`);
    }
  }
});

test('stock policy lists the eleven stocked sheet products by database id', () => {
  const policy = readJson(path.join(DATABASE, 'kiduco', 'stock-policy.json'));
  assert.equal(policy.schemaVersion, 1);
  assert.equal(policy.entries.length, 11);
  assert.equal(new Set(policy.entries.map((entry) => entry.productId)).size, 11);
  for (const entry of policy.entries) assert.deepEqual(entry.labels, ['ton-kho'], entry.productId);
  assert.ok(policy.entries.some((entry) => entry.productId === 'klinger-36'));
});

function databaseWithPolicy(t, entries) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'stock-db-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.cpSync(DATABASE, root, { recursive: true, filter: (src) => !src.includes(`${path.sep}sources`) && !src.includes(`${path.sep}reports`) && !src.includes(`${path.sep}legacy`) });
  fs.writeFileSync(path.join(root, 'kiduco', 'stock-policy.json'), JSON.stringify({ schemaVersion: 1, entries }));
  return root;
}

test('validator rejects bad stock policy entries', (t) => {
  const good = { productId: 'klinger-36', labels: ['ton-kho'], thicknessesMm: [1], effectiveFrom: '2026-11-17', notes: '' };
  assert.equal(validateDatabase(databaseWithPolicy(t, [good])).ok, true);
  const cases = [
    [{ ...good, productId: 'khong-ton-tai' }, /unknown product khong-ton-tai/],
    [{ ...good, labels: ['hot'] }, /label hot/],
    [{ ...good, thicknessesMm: [0] }, /thickness/],
    [{ ...good, effectiveFrom: '17/11/2026' }, /effectiveFrom/]
  ];
  for (const [entry, pattern] of cases) {
    const result = validateDatabase(databaseWithPolicy(t, [entry]));
    assert.equal(result.ok, false);
    assert.match(result.errors.join('\n'), pattern);
  }
});
