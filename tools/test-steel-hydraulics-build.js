'use strict';

/*
 * Dòng "Thiết bị thủy lực & Bôi trơn luyện kim" (Evertz) — kiểm tra build database → app/steel-hydraulics-data.js.
 *   node tools/test-steel-hydraulics-build.js
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { buildSteelHydraulicsData } = require('./build-steel-hydraulics-data.js');

const result = buildSteelHydraulicsData({ write: false });
const products = result.data.products;
const byModel = Object.fromEntries(products.map((p) => [p.model, p]));

assert.equal(fs.readFileSync(result.output, 'utf8'), result.javascript, 'app/steel-hydraulics-data.js is in sync with the database (run node tools/build-steel-hydraulics-data.js)');
assert.equal(products.length, 27, '17 Evertz families + 10 KIDUCO part numbers');
assert.ok(products.every((p) => p.brand === 'Evertz Hydrotechnik'), 'brand label from the registry');
assert.ok(products.every((p) => p.status === 'needs-review'), 'status carried over');
assert.equal(products.filter((p) => p.record_level === 'part-number').length, 10);
assert.ok(products.filter((p) => p.record_level === 'part-number').every((p) => p.data_authority === 'Danh mục hàng KIDUCO'), 'part numbers keep their data authority (shown in Vietnamese)');

// DN gộp từ nominal_sizes / nominal_size, sắp theo cỡ.
assert.deepEqual(byModel['Coolectro®PRO'].nominal_sizes, ['DN12', 'DN16']);
assert.deepEqual(byModel.HE011628.nominal_sizes, ['DN16']);
// Giới hạn theo từng nguồn giữ nguyên, không gộp.
assert.deepEqual(byModel['Coolectro®PRO'].limits.map((r) => [r.pitch_min_exclusive_mm, r.switching_frequency_max_hz]), [[25, 10], [50, 5]]);
assert.deepEqual(byModel['Phragmspray®'].limits.map((r) => r.switching_frequency_max_hz), [3, 2]);
assert.equal(byModel['HP²duraseal'].spec.service_life_claim_multiplier, 5);
assert.ok(!('equipment_type' in byModel.HE011628.spec) && !('nominal_size' in byModel.HE011628.spec), 'lifted fields not duplicated');

// Brochure 2020: lưu lượng van, dự án tham chiếu tách khỏi phần thông số.
assert.equal(byModel['Coolectro®PRO'].spec.flow_rate_l_min, 130);
assert.equal(byModel['HP²duraseal'].references.length, 5);
assert.equal(products.filter((p) => p.references.length).length, 7, 'seven records with manufacturer references');
assert.ok(!('reference_installations' in byModel['HP²duraseal'].spec), 'references lifted out of spec');

// Ảnh: 12 ảnh chính hãng trong app/assets/steel-hydraulics; mã phụ tùng KIDUCO và các mục không có ảnh riêng để trống.
const path = require('node:path');
const withImage = products.filter((p) => p.image);
assert.equal(withImage.length, 12);
assert.ok(withImage.every((p) => fs.existsSync(path.join(__dirname, '..', 'app', p.image))), 'image files exist');
assert.ok(products.filter((p) => p.record_level === 'part-number').every((p) => p.image === null), 'no borrowed photos for part numbers');
assert.equal(byModel['HP²duraseal'].image, null, 'manufacturer only shows a cut-away animation frame');
assert.equal(byModel['Phragmspray®PRO'].image, byModel['Phragmspray®'].image, 'PRO shares the manufacturer photo');

console.log(`PASS steel hydraulics build: ${products.length} products, ${withImage.length} photos, data in sync`);
