'use strict';

/*
 * Dòng "Thiết bị đốt oxy" — kiểm tra build database → app/oxygen-burning-data.js.
 *   node tools/test-oxygen-burning-build.js
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { buildOxygenBurningData } = require('./build-oxygen-burning-data.js');

const root = path.resolve(__dirname, '..');
const result = buildOxygenBurningData({ write: false });
const products = result.data.products;
const byModel = Object.fromEntries(products.map((p) => [p.model, p]));

assert.equal(fs.readFileSync(result.output, 'utf8'), result.javascript, 'app/oxygen-burning-data.js is in sync with the database (run node tools/build-oxygen-burning-data.js)');
assert.equal(products.length, 21, '21 BEDA products');
assert.ok(products.every((p) => p.brand === 'BEDA Oxygentechnik'), 'brand label from the registry');
assert.ok(products.every((p) => p.status === 'needs-review'), 'status carried over');
assert.ok(products.every((p) => p.sources.length && /^https:\/\/beda\.com\//.test(p.sources[0].url)), 'manufacturer source on every product');

// Áp suất: lấy đúng số hãng công bố; không công bố thì để null.
assert.equal(byModel.SSD.pressure_max_bar, 40);
assert.equal(byModel.LM.pressure_max_bar, 30);
assert.equal(byModel.DMX.pressure_max_bar, 40, 'regulator: input pressure');
assert.equal(byModel.Adapter.pressure_max_bar, null, 'adapter: not published → null');
assert.equal(byModel['Packed lances'].pressure_max_bar, null);

// Đầu nối chuẩn hóa về ký hiệu ren DIN EN 560.
assert.deepEqual(byModel.RB.connections, ['G 3/4'], 'RB "G 3/4 inlet/outlet" → G 3/4');
assert.deepEqual(byModel['TX-12'].connections, ['G 1/2', 'G 3/4']);
assert.deepEqual(byModel.LF.connections, ['G 3/4', 'G 1', 'G 1 1/4'], 'LF: from its configurations');
assert.deepEqual(byModel.LM.pipe_ranges, ['6 mm–1/4 in', '3/8–1/2 in', '1/2–3/4 in']);
assert.equal(byModel.LM.configurations.length, 3, 'LM configurations kept');

// Ảnh: 20 ảnh thật lưu trong app/assets/oxygen-burning; VKF-DE không có ảnh (hãng chỉ có ảnh giữ chỗ).
const withImage = products.filter((p) => p.image);
assert.equal(withImage.length, 20);
assert.ok(withImage.every((p) => fs.existsSync(path.join(root, 'app', p.image))), 'image files exist');
assert.equal(byModel['VKF-DE'].image, null, 'no placeholder image');

// Thông số khác giữ nguyên giá trị hãng (không đổi đơn vị, không suy đoán).
assert.deepEqual(byModel.DMX.spec.output_pressure_range_bar, [3, 16]);
assert.equal(byModel.VK.spec.turns_to_open_close, 5);
assert.ok(!('features' in byModel.SSD.spec) && !('configurations' in byModel.LF.spec), 'lifted fields not duplicated');

console.log(`PASS oxygen burning build: ${products.length} products, ${withImage.length} photos, data in sync`);
