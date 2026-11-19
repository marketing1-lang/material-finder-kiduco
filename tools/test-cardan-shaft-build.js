'use strict';

/*
 * Dòng "Khớp nối Cardan" — kiểm tra build database → app/cardan-shaft-data.js.
 *   node tools/test-cardan-shaft-build.js
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { buildCardanShaftData } = require('./build-cardan-shaft-data.js');

const result = buildCardanShaftData({ write: false });
const products = result.data.products;
const byModel = Object.fromEntries(products.map((p) => [p.model, p]));

assert.equal(fs.readFileSync(result.output, 'utf8'), result.javascript, 'app/cardan-shaft-data.js is in sync with the database (run node tools/build-cardan-shaft-data.js)');
assert.equal(products.length, 22, '9 UJ Tech + 3 MAUD + 9 MAINA (4 web groups + 5 catalogue series) + 1 Green Gear');
assert.ok(products.every((p) => p.status === 'needs-review'), 'status carried over');
assert.equal(products.filter((p) => p.brand === 'UJ Tech').length, 9, 'brand label from the registry');

// Mô-men giữ đúng loại hãng công bố, không quy đổi giữa các loại.
assert.deepEqual(byModel.UT.torque, { kind: 'functional-limit', range: { min: 2400, max: 320000 } });
assert.equal(byModel.UB.torque.kind, 'td1');
assert.deepEqual(byModel['General Industrial'].torque, { kind: 'nominal', range: { min: 2500, max: 13900000 } }, 'MAUD kNm → Nm only for filtering');
assert.deepEqual(byModel.UL.angle_max_deg, { min: 16, max: 35 });
assert.equal(byModel.UK.diameter.kind, 'flange');
assert.equal(byModel.UT.size_table.rows.length, 11);
assert.equal(byModel.UC.size_table.rows.length, 28, 'UC: 14 sizes × 2 D variants');
assert.deepEqual(byModel['Series F - J'].torque, { kind: 'mk', range: { min: 1410000, max: 12665000 } }, 'MAINA Mk kNm → Nm for filtering');
assert.equal(byModel['Series F - J'].fatigue_kind, 'mdw');
assert.deepEqual(byModel.HISHAFT.angle_max_deg, { min: 10, max: 10 });
assert.equal(byModel['Standard Series'].torque.range, null, 'web group keeps no catalogue torque');
assert.ok(!('catalogue_size_table' in byModel.UT.spec), 'lifted fields not duplicated');

// Ảnh: 13 ảnh (9 bản vẽ UJ Tech, 3 MAUD, 1 Green Gear); MAINA không có ảnh riêng từng series.
const withImage = products.filter((p) => p.image);
assert.equal(withImage.length, 13);
assert.ok(withImage.every((p) => fs.existsSync(path.join(__dirname, '..', 'app', p.image))), 'image files exist');
assert.ok(products.filter((p) => p.brand === 'MAINA').every((p) => p.image === null));

console.log(`PASS cardan shaft build: ${products.length} products, ${withImage.length} images, data in sync`);
