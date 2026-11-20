'use strict';

/*
 * Dòng "Thiết bị đúc liên tục & lò thép" (VUHŽ) — kiểm tra build database → app/steel-equipment-data.js.
 *   node tools/test-steel-equipment-build.js
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { buildSteelEquipmentData } = require('./build-steel-equipment-data.js');

const result = buildSteelEquipmentData({ write: false });
const products = result.data.products;
const byModel = Object.fromEntries(products.map((p) => [p.model, p]));

assert.equal(fs.readFileSync(result.output, 'utf8'), result.javascript, 'app/steel-equipment-data.js is in sync with the database (run node tools/build-steel-equipment-data.js)');
assert.equal(products.length, 10, '10 VUHŽ families');
assert.ok(products.every((p) => p.status === 'needs-review'), 'status carried over');
assert.ok(products.every((p) => p.area), 'every record has a navigation area');
assert.deepEqual(products.filter((p) => p.supply_type === 'catalogue-table').map((p) => p.model).sort(), ['MLM System', 'Stopper Rod Drive'], 'only MLM and VUN4 publish model tables');
assert.equal(byModel['Stopper Rod Drive'].size_table.rows.length, 4, 'four VUN4 types');
assert.equal(byModel['Stopper Rod Drive'].size_table.rows[0].values['Lực đỉnh'], '10 000 N', 'table values kept as printed; column label shown in Vietnamese (Peak Force)');
// Mâu thuẫn nguồn hiện riêng (yêu cầu bàn giao của Codex).
assert.ok(byModel['MLM System'].conflicts.some((c) => /20–160/.test(c) && /20–180/.test(c)), 'MLM 20–160 vs 20–180 mm');
assert.ok(byModel['Wire Feeders'].conflicts.some((c) => /1–6 strand/.test(c)), 'wire feeder strands');
assert.ok(byModel['Special Rolled Sections'].conflicts.some((c) => /250 kg/.test(c) && /350 kg/.test(c)), 'piece mass 250 vs 350 kg');
// Năng lực đúc ly tâm chung tách khỏi thông số trục cán.
const rolls = byModel['Reduction and Sizing Rolls'];
assert.ok(rolls.workshop_capabilities && !('centrifugal_casting_capabilities' in rolls.spec), 'workshop capability lifted out of roll specs');
// Ảnh: 7 dòng có ảnh từ catalogue / web hãng; 3 dòng không có ảnh đúng dòng.
const withImage = products.filter((p) => p.image);
assert.equal(withImage.length, 7);
assert.ok(withImage.every((p) => fs.existsSync(path.join(__dirname, '..', 'app', p.image))), 'image files exist');
assert.equal(byModel['Purging Plug Testing'].image, null);

console.log(`PASS steel equipment build: ${products.length} products, ${withImage.length} images, data in sync`);
