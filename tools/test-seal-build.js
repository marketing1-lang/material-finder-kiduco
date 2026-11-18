'use strict';

/* Bộ build database → app/seal-data.js cho dòng "Phớt làm kín".  node tools/test-seal-build.js */
const assert = require('node:assert/strict');
const path = require('node:path');

const { buildSealData } = require('./build-seal-data.js');

const result = buildSealData({ write: false });
const products = result.data.products;
const database = require('../database/catalogs/sealing/seal/products.json');

assert.equal(result.output, path.resolve(__dirname, '../app/seal-data.js'));
assert.match(result.javascript, /^\(function\(root\)/);
assert.match(result.javascript, /root\.SEAL_DATA=/);
assert.equal(products.length, database.length, 'every database record reaches the app');
assert.deepEqual(products.map((p) => p.id), database.map((p) => p.id), 'same ids, same order');

const byType = products.reduce((acc, p) => ({ ...acc, [p.seal_type]: (acc[p.seal_type] || 0) + 1 }), {});
assert.deepEqual(byType, { 'Phớt dầu': 25, 'Phớt cơ khí': 13, 'Phớt thủy lực': 5, 'Phớt khí nén': 3 });

const m64 = products.find((p) => p.id === 'garlock-model-64');
assert.equal(m64.brand, 'Garlock');
assert.equal(m64.model, '64');
assert.equal(m64.surface_speed_max_m_s, 35.6, 'technical values copied as published');
assert.equal(m64.status, 'needs-review');
assert.ok(m64.sources.length >= 1 && m64.sources.every((s) => /^https?:\/\//.test(s.url)), 'sources travel with the product');

const deprecated = products.find((p) => p.id === 'garlock-style-9220');
assert.equal(deprecated.status, 'deprecated', 'discontinued product keeps its status');
assert.ok(deprecated.notes.some((n) => /ngừng/i.test(n)), 'discontinued note kept');

const kiduco = products.find((p) => p.id === 'kiduco-pneumatic-piston-seal');
assert.equal(kiduco.brand, 'KIDUCO');
assert.equal(kiduco.temp_max_c, null, 'unpublished values stay null (no guessing)');
assert.deepEqual(kiduco.materials, ['NBR', 'EPDM', 'Silicone', 'FKM', 'CR', 'PU', 'PTFE']);
assert.ok(products.every((p) => Array.isArray(p.materials) && Array.isArray(p.applications) && Array.isArray(p.features)), 'list fields are always arrays');

const withPhoto = products.filter((p) => p.image);
assert.equal(withPhoto.length, 34, 'manufacturer photos for 34 records (the rest have none on the Garlock site)');
assert.ok(withPhoto.every((p) => /^assets\/seal\/[a-z0-9-]+\.webp$/.test(p.image) && /^https:\/\/legacy\.garlock\.com\//.test(p.image_page_url)), 'photos are local assets with the Garlock page they came from');
assert.equal(products.find((p) => p.id === 'kiduco-pneumatic-o-ring').image, null, 'no photo → null, nothing drawn');

console.log('PASS seal database-to-runtime build (' + products.length + ' products)');
