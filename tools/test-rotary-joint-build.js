'use strict';

/*
 * Builder dòng "Khớp nối xoay": database → app/rotary-joint-data.js.
 *   node tools/test-rotary-joint-build.js
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { buildRotaryJointData, dropHangul } = require('./build-rotary-joint-data.js');

const root = path.resolve(__dirname, '..');
const data = buildRotaryJointData({ write: false });
const products = new Map(data.products.map((p) => [p.id, p]));

// file app đang dùng đúng là bản builder sinh ra
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'app', 'rotary-joint-data.js'), 'utf8'), sandbox);
assert.equal(JSON.stringify(sandbox.window.ROTARY_JOINT_DATA), JSON.stringify(data), 'app/rotary-joint-data.js is stale: run node tools/build-rotary-joint-data.js');

assert.equal(data.products.length, 125);
const database = JSON.parse(fs.readFileSync(path.join(root, 'database', 'catalogs', 'industrial', 'rotary-joint', 'products.json'), 'utf8'));
assert.equal(data.products.length, database.length, 'runtime count equals database count');

for (const p of data.products) {
  for (const l of p.limits) for (const q of ['pressure', 'speed', 'temp']) {
    if (!l[q]) continue;
    assert.ok(l[q].cite && l[q].cite.title, `${p.id} ${l.medium}.${q} needs a citation`);
    assert.ok(l[q].literal, `${p.id} ${l.medium}.${q} keeps the source literal`);
  }
  for (const t of p.tables) assert.ok(t.cite, `${p.id} table ${t.id} needs a citation`);
  assert.ok(!/^[a-z]+(-[a-z]+)+$/.test(p.description), `${p.id}: internal code shown as description`);
}
assert.equal(JSON.stringify(data.products).match(/[가-힯]/g), null, 'Korean catalogue text is not displayed');
assert.equal(dropHangul('Single / 단식'), 'Single');
assert.equal(dropHangul('• Low Friction\n• 회전 저항이 낮고'), '• Low Friction');

// không mượn giới hạn: 57 Series hơi bão hòa 1 bar (nước 50 bar riêng)
const d57 = products.get('deublin-57');
assert.equal(d57.limits.find((l) => l.medium === 'steam').pressure.value, 1);
assert.equal(d57.limits.find((l) => l.medium === 'water').pressure.value, 50);
assert.equal(d57.limits.find((l) => l.medium === 'steam').conditional, true);
// quy đổi giữ đơn vị gốc
assert.equal(products.get('kjc-1000').limits[0].pressure.converted_from, 'kgf/cm²');
// bản dịch có đường về nguyên văn
assert.equal(data.original['Ma sát thấp'] !== undefined, true);
// ảnh cắt từ catalogue nằm trong assets/rotary-joint và được bộ dựng HTML nhúng
const files = data.products.map((p) => p.image).filter((src) => src && !/^https:/.test(src));
assert.ok(files.length >= 30 && files.every((f) => f.startsWith('assets/rotary-joint/') && fs.existsSync(path.join(root, 'app', f))), 'catalogue crops exist');
assert.match(fs.readFileSync(path.join(root, 'tools', 'build', 'build-standalone-html.js'), 'utf8'), /'rotary-joint-data\.js': 'rotary-joint'/);

console.log(`PASS rotary joint build (${data.products.length} families, ${data.products.reduce((n, p) => n + p.limits.length, 0)} per-medium limits, every limit and table cited)`);
