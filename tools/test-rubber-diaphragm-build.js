'use strict';

/*
 * Dòng "Màng cao su kỹ thuật / màng bơm" (INEM + Garlock) — kiểm tra build database → app/rubber-diaphragm-data.js.
 *   node tools/test-rubber-diaphragm-build.js
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { buildRubberDiaphragmData } = require('./build-rubber-diaphragm-data.js');
require(path.join(__dirname, '..', 'app', 'rubber-diaphragm-finder.js'));
const { matchPumpRows } = globalThis.RubberDiaphragmFinder;

const result = buildRubberDiaphragmData({ write: false });
const { products, pump_rows: rows, dimension_rows: dims } = result.data;
const byId = Object.fromEntries(products.map((p) => [p.id, p]));

assert.equal(fs.readFileSync(result.output, 'utf8'), result.javascript, 'app/rubber-diaphragm-data.js is in sync with the database (run node tools/build-rubber-diaphragm-data.js)');
assert.equal(products.length, 10, '5 INEM + 5 Garlock families');
assert.deepEqual([...new Set(products.map((p) => p.brand))].sort(), ['Garlock', 'INEM'], 'pump makers are never product brands');
assert.ok(products.every((p) => p.status === 'needs-review'));
assert.deepEqual(products.filter((p) => p.kind === 'pump-diaphragm').map((p) => p.id).sort(), ['garlock-gylon-one-up', 'garlock-one-up']);
// Tra mã theo bơm: đủ 188 dòng, GYLON ONE-UP chỉ 44 dòng có mã GY.
assert.equal(rows.length, 188);
assert.equal(dims.length, 111);
assert.equal(byId['garlock-one-up'].pump_row_ids.length, 188);
assert.equal(byId['garlock-gylon-one-up'].pump_row_ids.length, 44);
const almatec = rows.find((r) => r.id === 'garlock-one-up-order-015');
assert.equal(almatec.backings.epdm, 'PA0147 / GY0147', 'catalogue cell kept as printed');
assert.equal(almatec.backings.extraAbrasiveNeoprene, 'Call Garlock', 'Call Garlock kept literally');
// Bộ lọc tra mã
const wilden = matchPumpRows(rows, { pump: 'WILDEN', pumpModel: '', backing: '', fda: '' });
assert.ok(wilden.length > 0 && wilden.every((r) => r.pump === 'WILDEN'));
const gy = matchPumpRows(rows, { pump: '', pumpModel: '', backing: '', fda: 'gy' });
assert.equal(gy.length, 44);
const viton = matchPumpRows(rows, { pump: 'ALMATEC', pumpModel: '', backing: 'viton', fda: '' });
assert.ok(viton.every((r) => /PA\d/.test(r.backings.viton)), 'backing filter keeps only rows with a published code');
// Bảng catalogue, xung đột nguồn, năng lực chung INEM
assert.equal(byId['inem-rolling-diaphragms'].tables[0].rows[0][2], '250Φ', 'INEM table text kept');
assert.equal(products.reduce((n, p) => n + p.conflicts.length, 0), 6, 'six source conflicts shown');
assert.ok(byId['inem-flat-diaphragms'].capabilities.length === 3, 'INEM manufacturer-level capability kept separately');
// Ảnh
assert.ok(products.every((p) => p.image && fs.existsSync(path.join(__dirname, '..', 'app', p.image))), 'all 10 families have an image file');

console.log(`PASS rubber diaphragm build: ${products.length} products, ${rows.length} pump rows (${gy.length} GY), data in sync`);
