'use strict';

/* Nhãn "Đã kiểm tra": file sinh khớp database; bản ghi reviewed được ánh xạ đúng mã trong app. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { reviewMap, render, OUTPUT } = require('../build-review-data.js');

test('app/review-data.js matches the database', () => {
  assert.equal(fs.readFileSync(OUTPUT, 'utf8'), render(reviewMap()), 'chạy: node tools/build-review-data.js');
});

test('only reviewed records, keyed by the id the app uses', (t) => {
  const db = fs.mkdtempSync(path.join(os.tmpdir(), 'review-data-'));
  t.after(() => fs.rmSync(db, { recursive: true, force: true }));
  const write = (f, v) => { fs.mkdirSync(path.dirname(path.join(db, f)), { recursive: true }); fs.writeFileSync(path.join(db, f), JSON.stringify(v)); };
  const review = { by: 'KT </script>', at: '2026-12-08T09:00:00+07:00' };
  write('_system/categories.json', [{ id: 'gasket-sheet', legacyId: 'gasket_sheet', path: 'catalogs/a' }, { id: 'seal', legacyId: 'seal', path: 'catalogs/b' }]);
  write('catalogs/a/products.json', [{ id: 'klinger-2', status: 'reviewed', review, legacy: { id: '2' } }, { id: 'klinger-3', status: 'needs-review', legacy: { id: '3' } }]);
  write('catalogs/b/products.json', [{ id: 'seal-x', status: 'reviewed', review }]);
  const map = reviewMap(db);
  assert.deepEqual(map, { gasket_sheet: { 2: review }, seal: { 'seal-x': review } });
  assert.doesNotMatch(render(map), /<\/script/i);
});
