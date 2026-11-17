'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');

const { buildGlandPackingData } = require('./build-gland-packing-data.js');

const result = buildGlandPackingData({ write: false });
assert.equal(result.data.products.length, 17);
assert.ok(result.data.sources.length >= 10, 'Each product family must retain specific official provenance');
assert.equal(result.data.products.every(product => product.stock_status === 'Chưa xác nhận tồn kho'), true);
assert.equal(result.data.products.find(product => product.id === 'klinger-topline-k54g').status, 'needs-review');
assert.equal(result.output, path.resolve(__dirname, '../app/gland-packing-data.js'));
assert.match(result.javascript, /^\(function\(root\)/);
assert.match(result.javascript, /root\.GLAND_PACKING_DATA/);

console.log('PASS gland packing database-to-runtime build');
