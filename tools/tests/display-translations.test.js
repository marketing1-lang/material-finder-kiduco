'use strict';

// Bản dịch hiển thị tiếng Việt (translations.vi.json cạnh products.json): không có mục thừa / rỗng; builder dịch tên cột và khóa values{} khớp nhau.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { DATABASE } = require('../lib/workspace-paths.js');
const { translateDeep } = require('../lib/display-translations.js');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const categories = readJson(path.join(DATABASE, '_system', 'categories.json'));
const withTranslations = categories.map((c) => path.join(DATABASE, ...c.path.split('/'))).filter((dir) => fs.existsSync(path.join(dir, 'translations.vi.json')));

test('translation files exist for the lines that show manufacturer English text', () => {
  const ids = withTranslations.map((dir) => path.basename(dir)).sort();
  for (const id of ['cable-drag-chain', 'cardan-shaft', 'oxygen-burning-equipment', 'rubber-diaphragm', 'seal', 'steel-equipment', 'steel-hydraulics-metallurgy']) assert.ok(ids.includes(id), id);
});

for (const dir of withTranslations) {
  test(`${path.basename(dir)}: every translation key exists in products.json and every value is filled`, () => {
    const file = readJson(path.join(dir, 'translations.vi.json'));
    assert.equal(file.schemaVersion, 1);
    assert.equal(file.language, 'vi');
    const strings = new Set();
    (function walk(v) {
      if (typeof v === 'string') strings.add(v.trim());
      else if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { strings.add(k); walk(x); }
    })(readJson(path.join(dir, 'products.json')));
    assert.deepEqual(Object.keys(file.entries).filter((en) => !strings.has(en)), [], 'no stale keys');
    assert.deepEqual(Object.entries(file.entries).filter(([, vi]) => typeof vi !== 'string' || !vi.trim()).map(([en]) => en), [], 'no empty values');
  });
}

test('translateDeep keeps ids / urls / models and renames values{} keys together with columns', () => {
  const entries = { 'Peak Force': 'Lực đỉnh', 'Water': 'Nước' };
  const { result, count } = translateDeep({
    id: 'Water', url: 'Water', model: 'Water', medium: 'Water',
    size_table: { columns: ['Peak Force'], rows: [{ size: 'X', values: { 'Peak Force': '10 N' } }] }
  }, entries);
  assert.equal(result.id, 'Water');
  assert.equal(result.url, 'Water');
  assert.equal(result.model, 'Water');
  assert.equal(result.medium, 'Nước');
  assert.deepEqual(result.size_table.columns, ['Lực đỉnh']);
  assert.deepEqual(result.size_table.rows[0].values, { 'Lực đỉnh': '10 N' });
  assert.equal(count, 2);
});
