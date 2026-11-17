'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const { DATABASE } = require('../lib/workspace-paths.js');
const { validateDatabase } = require('../validators/validate-database.js');
const {
  resolveBrand, makeId, collectSources, migrateLine, writeCategory, assertCanMigrate
} = require('../migration/migrate-runtime.js');

const LINE = { global: 'X_DATA', categoryId: 'gasket-sheet' };
const TODAY = '2026-11-17';

function tempDatabase(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'migration-db-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.cpSync(path.join(DATABASE, '_system'), path.join(root, '_system'), { recursive: true });
  for (const category of JSON.parse(fs.readFileSync(path.join(DATABASE, '_system', 'categories.json'), 'utf8'))) {
    const dir = path.join(root, ...category.path.split('/'));
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(path.join(DATABASE, ...category.path.split('/'), 'category.json'), path.join(dir, 'category.json'));
    fs.writeFileSync(path.join(dir, 'products.json'), '[]\n');
  }
  return root;
}

test('resolveBrand normalizes labels from product or dataset level', () => {
  assert.equal(resolveBrand({ brand: 'VALQUA' }, {}, LINE), 'valqua');
  assert.equal(resolveBrand({ brand: 'Valqua ' }, {}, LINE), 'valqua');
  assert.equal(resolveBrand({}, { brand: 'Nara Samyang' }, LINE), 'nara-samyang');
  assert.equal(resolveBrand({}, { brand: { id: 'KTR', label: 'KTR Systems' } }, LINE), 'ktr');
  assert.equal(resolveBrand({ manufacturer: 'Garlock' }, {}, LINE), 'garlock');
  assert.equal(resolveBrand({}, {}, { ...LINE, defaultBrand: 'klinger' }), 'klinger');
  assert.throws(() => resolveBrand({ id: 'p1', brand: 'Acme' }, {}, LINE), /Unknown brand label "Acme" in X_DATA product p1/);
});

test('makeId builds stable lowercase ids without repeating the brand', () => {
  assert.equal(makeId('klinger', '36'), 'klinger-36');
  assert.equal(makeId('champion', 'c-af120'), 'champion-c-af120');
  assert.equal(makeId('klinger', 'k-c-4243'), 'klinger-k-c-4243');
  assert.equal(makeId('klinger', 'klinger-topline-k10'), 'klinger-topline-k10');
  assert.equal(makeId('jeil', 'JIC 6000/Ü'), 'jeil-jic-6000-u');
});

test('makeId rejects collisions', () => {
  const value = { products: [{ id: 'A 1', brand: 'KLINGER', sources: [{ url: 'https://a' }] }, { id: 'a-1', brand: 'KLINGER', sources: [{ url: 'https://b' }] }] };
  assert.throws(() => migrateLine(LINE, value, { today: TODAY }), (error) => /A 1/.test(error.message) && /a-1/.test(error.message));
});

test('collectSources resolves source ids and converts local drive paths', () => {
  const meta = { sources: [{ id: 's1', title: 'T', url: 'https://x' }] };
  assert.deepEqual(collectSources({ source_ids: ['s1'] }, meta), [{ title: 'T', url: 'https://x' }]);
  const local = collectSources({ name: 'JIC 6000', brand: 'JEIL', sources: [{ title: 'JEIL catalogue', url: 'C:/Users/u/outputs/database/sources/jeil/catalogue/source/JEIL-JES-SEAL.pdf' }] }, {});
  assert.equal(local.length, 1);
  assert.equal(local[0].document, 'database/sources/jeil/catalogue/source/JEIL-JES-SEAL.pdf');
  assert.equal(local[0].url, undefined);
  assert.match(local[0].notes, /cung cấp trực tiếp/);
  const tombo = collectSources({ sources: [{ title: 'TOMBO', url: 'C:\\x\\outputs\\database\\sources\\tombo\\catalogue\\source\\TOMBO-Gaskets-English.pdf', pdf_page: 12 }] }, {});
  assert.deepEqual(tombo, [{
    title: 'TOMBO',
    document: 'database/sources/tombo/catalogue/source/TOMBO-Gaskets-English.pdf',
    url: 'https://www.nichias.co.jp/cms/nichias/pdf/catalog/en/E03.pdf',
    revision: 'E03 (NICHIAS, phát hành 3/2025)',
    notes: 'Link chính thức của NICHIAS, phiên bản khác bản đã trích (bản đã trích mang mã bìa sau E03-1803-005-LT-BU-改-1608).',
    page: 12
  }]);
  const paged = collectSources({ sources: [{ url: 'https://p', title: 'P', pdf_page: 17, revision: 'R1' }, { url: 'https://p', title: 'P', pdf_page: 17 }] }, {});
  assert.deepEqual(paged, [{ title: 'P', url: 'https://p', page: 17, revision: 'R1' }]);
});

test('products without any source are held for review', () => {
  const value = { products: [{ id: 'p1', brand: 'KLINGER', name: 'No source' }, { id: 'p2', brand: 'KLINGER', name: 'Ok', source_url: 'https://ok' }] };
  const result = migrateLine(LINE, value, { today: TODAY });
  assert.deepEqual(result.records.map((record) => record.legacy.id), ['p2']);
  assert.deepEqual(result.held.map((record) => record.legacy.id), ['p1']);
  assert.equal(result.records[0].status, 'needs-review');
  assert.deepEqual(result.records[0].specifications, value.products[1]);
  assert.deepEqual(result.meta.value, {});
});

test('migration is idempotent and produces records the validator accepts', (t) => {
  const root = tempDatabase(t);
  const value = { note: 'x', products: [{ id: '36', name: 'C-4300', source_url: 'https://k' }, { id: 'c-af120', brand: 'Champion', title: 'AF120', sources: [{ url: 'https://c', title: 'C' }] }] };
  const line = { ...LINE, global: 'KLINGER_DATA', defaultBrand: 'klinger' };
  writeCategory('gasket-sheet', [migrateLine(line, value, { today: TODAY })], { databaseRoot: root });
  const productsFile = path.join(root, 'catalogs', 'sealing', 'gasket-sheet', 'products.json');
  const first = fs.readFileSync(productsFile, 'utf8');
  writeCategory('gasket-sheet', [migrateLine(line, value, { today: TODAY })], { databaseRoot: root });
  assert.equal(fs.readFileSync(productsFile, 'utf8'), first);
  assert.deepEqual(JSON.parse(first).map((record) => record.id), ['klinger-36', 'champion-c-af120']);
  assert.ok(fs.existsSync(path.join(root, 'catalogs', 'sealing', 'gasket-sheet', 'runtime', 'KLINGER_DATA.meta.json')));
  const result = validateDatabase(root);
  assert.equal(result.ok, true, result.errors.join('\n'));
});

test('re-running migration keeps reviewer edits, extra records and unchanged dates', (t) => {
  const root = tempDatabase(t);
  const value = { products: [{ id: '36', name: 'C-4300', source_url: 'https://k' }, { id: '33', name: 'C-4400', source_url: 'https://k2' }] };
  const line = { ...LINE, global: 'KLINGER_DATA', defaultBrand: 'klinger' };
  const file = path.join(root, 'catalogs', 'sealing', 'gasket-sheet', 'products.json');
  writeCategory('gasket-sheet', [migrateLine(line, value, { today: TODAY })], { databaseRoot: root });
  const edited = JSON.parse(fs.readFileSync(file, 'utf8'));
  Object.assign(edited[0], { status: 'reviewed', applications: ['Hơi nước'], notes: ['Đã duyệt'] });
  edited.push({ schemaVersion: 1, id: 'klinger-new', categoryId: 'gasket-sheet', brandId: 'klinger', name: 'New', status: 'needs-review', specifications: {}, applications: [], sources: [{ title: 'x', url: 'https://x' }], notes: [], updatedAt: TODAY });
  fs.writeFileSync(file, JSON.stringify(edited, null, 2));

  const later = { products: [value.products[0], { ...value.products[1], name: 'C-4400 v2' }] };
  writeCategory('gasket-sheet', [migrateLine(line, later, { today: '2026-12-01' })], { databaseRoot: root });
  const after = JSON.parse(fs.readFileSync(file, 'utf8'));
  const byId = Object.fromEntries(after.map((record) => [record.id, record]));
  assert.equal(byId['klinger-36'].status, 'reviewed');
  assert.deepEqual(byId['klinger-36'].applications, ['Hơi nước']);
  assert.deepEqual(byId['klinger-36'].notes, ['Đã duyệt']);
  assert.equal(byId['klinger-36'].updatedAt, TODAY, 'unchanged record keeps its date');
  assert.equal(byId['klinger-33'].updatedAt, '2026-12-01', 'changed record gets the new date');
  assert.equal(byId['klinger-33'].name, 'C-4400 v2');
  assert.ok(byId['klinger-new'], 'record without legacy block is kept');
});

test('migration refuses a completed category unless forced', () => {
  assert.throws(() => assertCanMigrate({ migrationStatus: 'complete' }, false), /--force/);
  assert.doesNotThrow(() => assertCanMigrate({ migrationStatus: 'complete' }, true));
  assert.doesNotThrow(() => assertCanMigrate({ migrationStatus: 'pending' }, false));
});
