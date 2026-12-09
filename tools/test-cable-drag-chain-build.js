'use strict';

/*
 * Dòng "Cáp xích công nghiệp" — kiểm tra build database → app/cable-drag-chain-data.js.
 *   node tools/test-cable-drag-chain-build.js
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { buildCableDragChainData } = require('./build-cable-drag-chain-data.js');

const result = buildCableDragChainData({ write: false });
const products = result.data.products;
const byId = Object.fromEntries(products.map((p) => [p.id, p]));

assert.equal(fs.readFileSync(result.output, 'utf8'), result.javascript, 'app/cable-drag-chain-data.js is in sync with the database (run node tools/build-cable-drag-chain-data.js)');
assert.equal(products.length, 81, '76 CKS + 5 Kasin');
assert.equal(products.filter((p) => p.brand === 'CKS').length, 76, 'brand label from the registry');
assert.equal(products.filter((p) => p.family === 'conveyor-chain').length, 5, 'Kasin chains kept as conveyor chains');
assert.ok(products.every((p) => p.status === 'needs-review'), 'status carried over');
assert.ok(products.every((p) => p.sources.length >= 2), 'manufacturer + KIDUCO source on every product');

// Giá trị lấy đúng như hãng công bố; không công bố thì null.
assert.equal(byId['cks-ck40-a'].inner_height_mm, 40);
assert.equal(byId['cks-cs30-a'].temp_min_c, null, 'steel temperature not published');
assert.equal(byId['cks-cs180-b'].inner_width_max_mm, 1500, 'CS180 B dimensions from the CKS catalogue');
assert.equal(byId['cks-cs180-b'].spec.hole_diameter_max_mm, 160, 'B variants: largest cable hole');
assert.equal(byId['cks-ck45-b'].inner_height_mm, null, 'B variants: no inner height');
assert.equal(byId['kasin-x678'].pitch_min_mm, 153.2);
assert.equal(byId['kasin-x678'].tensile_strength_max_kn, 320);
assert.deepEqual([byId['kasin-drop-forged-scraper-chain'].pitch_min_mm, byId['kasin-drop-forged-scraper-chain'].pitch_max_mm], [101.6, 260]);
assert.equal(byId['kasin-bucket-elevator-chain-ne'].tensile_strength_max_kn, 980);
assert.equal(byId['kasin-caterpillar-drive-chain'].pitch_min_mm, null, 'no invented specs');
assert.ok(!('inner_height_mm' in byId['cks-ck40-a'].spec) && !('configurations' in byId['cks-ck40-a'].spec), 'lifted fields not duplicated');

// Ảnh: 79 ảnh lưu trong app/assets/cable-drag-chain (nhúng vào HTML khi build).
const withImage = products.filter((p) => p.image);
assert.equal(withImage.length, 79);
assert.ok(withImage.every((p) => fs.existsSync(path.join(__dirname, '..', 'app', p.image))), 'image files exist');
assert.equal(byId['kasin-x348'].image, null);

console.log(`PASS cable drag chain build: ${products.length} products, ${withImage.length} photos, data in sync`);
