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

const k10 = result.data.products.find(product => product.id === 'klinger-topline-k10');
assert.equal(k10.image_url, 'https://www.klinger.co.uk/wp-content/uploads/2024/10/k10v2.jpg');
assert.equal(k10.image_page_url, 'https://www.klinger.co.uk/product/synthetic-fibre-packings/');
const v6232 = result.data.products.find(product => product.id === 'valqua-no-6232');
assert.equal(v6232.image_url, 'assets/gland-packing/valqua-no-6232.webp');
assert.equal(v6232.image_page_url, 'https://www.valqua.co.jp/wp-content/uploads/pdf/products/zy03_0611.pdf');
assert.equal(v6232.image_page, 22);
assert.equal(result.data.products.find(product => product.id === 'klinger-topline-k54g').image_url, null, 'K54G has no verified code, no photo');
assert.equal(result.data.products.filter(product => product.image_url).length, 16);

console.log('PASS gland packing database-to-runtime build');
