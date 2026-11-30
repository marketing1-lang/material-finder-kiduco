'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const { saveEntries } = require('../editor/save.js');
const { categoryBuild } = require('../editor/lines.js');

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'editor-save-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const cat = path.join(root, 'database', 'catalogs', 'industrial', 'gear-motor');
  fs.mkdirSync(cat, { recursive: true });
  fs.mkdirSync(path.join(root, 'database', '_system'), { recursive: true });
  fs.writeFileSync(path.join(root, 'database', '_system', 'categories.json'), JSON.stringify([{ id: 'gear-motor', path: 'catalogs/industrial/gear-motor' }]));
  fs.writeFileSync(path.join(cat, 'products.json'), JSON.stringify([{ id: 'p1', status: 'needs-review', specifications: { power_kw: { min: 0.2, max: 15 } }, notes: [] }], null, 2) + '\n');
  return { root, products: path.join(cat, 'products.json'), ledger: path.join(root, 'database', 'corrections', 'gear-motor.json') };
}
const entry = { id: 'c1', type: 'set', productId: 'p1', path: 'specifications.power_kw.max', old: 15, new: 11, reason: 'đối chiếu tr.2', by: 'Tester', at: '2026-11-30T10:00:00+07:00' };

test('valid save writes ledger + products.json and runs validation, builders, then commit in order', async (t) => {
  const f = fixture(t);
  const calls = [];
  const runner = (args) => { calls.push(args.join(' ')); return { ok: true, output: '' }; };
  let n = 0;
  const status = () => (n++ === 0 ? [] : ['database/corrections/gear-motor.json', 'database/catalogs/industrial/gear-motor/products.json']);
  const r = await saveEntries({ root: f.root, categoryId: 'gear-motor', entries: [entry], runner, git: { status, commit: (files, msg) => calls.push(`git ${msg} :: ${files.length}`) } });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(JSON.parse(fs.readFileSync(f.products, 'utf8'))[0].specifications.power_kw.max, 11);
  assert.equal(JSON.parse(fs.readFileSync(f.ledger, 'utf8'))[0].id, 'c1');
  assert.deepEqual(calls.slice(0, 2), ['tools/validators/validate-database.js', '--test tools/tests/database-foundation.test.js']);
  assert.ok(calls.includes('tools/build-gear-motor-data.js') && calls.includes('tools/build/build-web-folder.js'));
  assert.match(calls[calls.length - 1], /^git \[chu-du-an\] Sửa p1/);
});

test('validator failure restores ledger and products.json exactly and stops before building', async (t) => {
  const f = fixture(t);
  const before = fs.readFileSync(f.products, 'utf8');
  const calls = [];
  const runner = (args) => { calls.push(args.join(' ')); return args[0].includes('validate') ? { ok: false, output: 'status must be one of …' } : { ok: true, output: '' }; };
  const r = await saveEntries({ root: f.root, categoryId: 'gear-motor', entries: [entry], runner, git: { status: () => [], commit: () => calls.push('git') } });
  assert.equal(r.ok, false);
  assert.match(r.error, /status must be one of/);
  assert.equal(fs.readFileSync(f.products, 'utf8'), before);
  assert.equal(fs.existsSync(f.ledger), false, 'ledger file did not exist before → removed again');
  assert.ok(!calls.some((c) => c.includes('build-')) && !calls.includes('git'));
});

test('an entry that does not apply cleanly (conflict / missing path) is refused before anything is written', async (t) => {
  const f = fixture(t);
  const before = fs.readFileSync(f.products, 'utf8');
  const r = await saveEntries({ root: f.root, categoryId: 'gear-motor', entries: [{ ...entry, old: 99 }], runner: () => ({ ok: true }), git: { status: () => [], commit: () => {} } });
  assert.equal(r.ok, false);
  assert.match(r.error, /xung đột/);
  assert.equal(fs.readFileSync(f.products, 'utf8'), before);
  assert.equal(fs.existsSync(f.ledger), false);
});

test('commit only adds files that were clean before the save (never other uncommitted work)', async (t) => {
  const f = fixture(t);
  let committed = null;
  const git = { status: (() => { let n = 0; return () => (n++ === 0 ? ['app/other-ai-file.js'] : ['app/other-ai-file.js', 'app/gear-motor-data.js', 'database/catalogs/industrial/gear-motor/products.json', 'database/corrections/gear-motor.json']); })(), commit: (files) => { committed = files; } };
  const r = await saveEntries({ root: f.root, categoryId: 'gear-motor', entries: [entry], runner: () => ({ ok: true, output: '' }), git });
  assert.equal(r.ok, true);
  assert.deepEqual(committed.sort(), ['app/gear-motor-data.js', 'database/catalogs/industrial/gear-motor/products.json', 'database/corrections/gear-motor.json']);
});

test('build map: migrated lines rebuild runtime + baseline; new lines use their own data builder', () => {
  assert.deepEqual(categoryBuild('gasket-sheet').commands.map((c) => c[0]), ['tools/build/build-runtime-data.js', 'tools/migration/runtime-snapshot.js']);
  assert.deepEqual(categoryBuild('industrial-valve').commands, [['tools/build-valve-pump-data.js']]);
});
