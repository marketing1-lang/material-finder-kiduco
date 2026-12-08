'use strict';

/*
 * Nhãn "Đã kiểm tra" cho mọi dòng: gom bản ghi status "reviewed" trong database thành app/review-data.js.
 *   node tools/build-review-data.js
 * Ra: window.REVIEW_DATA = { <dòng trong app>: { <mã sản phẩm trong app>: { by, at } } }. Không sửa tay file sinh.
 * Mã trong app = legacy.id (dòng chuyển từ bản cũ, vd. "2") hoặc id bản ghi.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const OUTPUT = path.join(ROOT, 'app', 'review-data.js');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

function reviewMap(database = path.join(ROOT, 'database')) {
  const out = {};
  for (const c of read(path.join(database, '_system', 'categories.json'))) {
    for (const r of read(path.join(database, ...c.path.split('/'), 'products.json'))) {
      if (r.status !== 'reviewed' || !r.review) continue;
      const line = out[c.legacyId || c.id] = out[c.legacyId || c.id] || {};
      line[String(r.legacy && r.legacy.id != null ? r.legacy.id : r.id)] = { by: r.review.by, at: r.review.at };
    }
  }
  return out;
}
const render = (map) => `/* Sinh bởi tools/build-review-data.js từ database — không sửa tay. */\nwindow.REVIEW_DATA=${JSON.stringify(map).replace(/</g, '\\u003c')};\n`;

if (require.main === module) {
  const map = reviewMap();
  fs.writeFileSync(OUTPUT, render(map));
  console.log(`${Object.values(map).reduce((n, l) => n + Object.keys(l).length, 0)} bản ghi đã kiểm tra → app/review-data.js`);
}
module.exports = { reviewMap, render, OUTPUT };
