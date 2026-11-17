'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

const { APP } = require('../lib/workspace-paths.js');
const { jsLiteral } = require('../build/build-runtime-data.js');

test('jsLiteral writes repeated long strings once and evaluates to the same value', () => {
  const image = `data:image/png;base64,${'A'.repeat(5000)}`;
  const value = { products: [{ id: 'a', image }, { id: 'b', image }, { id: 'c', image: 'short' }], note: image };
  const { prelude, expression } = jsLiteral(value);
  assert.equal((prelude + expression).split(image).length - 1, 1, 'the long string appears once');
  const sandbox = {};
  vm.runInNewContext(`${prelude}\nthis.result = ${expression};`, sandbox);
  assert.deepEqual(JSON.parse(JSON.stringify(sandbox.result)), value);
});

test('jsLiteral without repeated strings is plain JSON', () => {
  const { prelude, expression } = jsLiteral({ a: 1, b: ['x'] });
  assert.equal(prelude, '');
  assert.deepEqual(JSON.parse(expression), { a: 1, b: ['x'] });
});

test('generated coupling insert scripts stay small', () => {
  assert.ok(fs.statSync(path.join(APP, 'ktr-spider-data.js')).size < 1_500_000);
  assert.ok(fs.statSync(path.join(APP, 'jac-coupling-data.js')).size < 1_000_000);
});
