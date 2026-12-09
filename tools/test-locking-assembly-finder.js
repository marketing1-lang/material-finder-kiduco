'use strict';

/* Quy tắc lọc khóa trục côn. Run: node tools/test-locking-assembly-finder.js */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.resolve(__dirname, '../app/locking-assembly-finder.js'), 'utf8');
const sandbox = { window: {}, globalThis: {} };
vm.runInNewContext(source, sandbox, { filename: 'locking-assembly-finder.js' });
const { matchesProduct } = sandbox.window.LockingAssemblyFinder;

const product = {
  id: 'demo-100',
  name: 'Khóa trục côn Demo 100',
  brand: 'Demo',
  model: 'D100',
  series: 'Standard',
  assembly_type: 'internal-self-centering',
  configuration: 'Bộ khóa lắp trong tự định tâm',
  centering: 'Tự định tâm',
  connection_type: 'Trục–moay-ơ',
  description: 'Kết nối không độ rơ',
  shaft_min_mm: 20,
  shaft_max_mm: 80,
  torque_min_nm: 100,
  torque_max_nm: 1000,
  temp_min_c: -20,
  temp_max_c: 160,
  axial_hub_shift: false,
  features: ['Không cần bảo trì'],
  materials: ['Thép'],
  standards: ['Demo 1'],
  applications: ['Băng tải'],
  stock_status: 'Chưa xác nhận tồn kho'
};
const base = { query: '', shaft: '', torque: '', temperature: '', type: '', axial: '', brand: '', stock: '' };
const matches = state => matchesProduct(product, { ...base, ...state });

assert.equal(matches({}), true, 'empty criteria keeps product');
assert.equal(matches({ query: 'khong do ro' }), true, 'search is accent-insensitive across technical text');
assert.equal(matches({ query: 'không tồn tại' }), false, 'search rejects missing term');
assert.equal(matches({ type: 'internal-self-centering' }), true, 'assembly type exact match');
assert.equal(matches({ type: 'external-shrink-disc' }), false, 'different assembly type rejected');
assert.equal(matches({ axial: 'false' }), true, 'axial shift false is selectable');
assert.equal(matches({ axial: 'true' }), false, 'opposite axial behavior rejected');
assert.equal(matches({ brand: 'Demo' }), true, 'brand exact match');
assert.equal(matches({ brand: 'KTR' }), false, 'different brand rejected');
assert.equal(matches({ stock: 'Chưa xác nhận tồn kho' }), true, 'stock exact match');

assert.equal(matches({ torque: '1000' }), true, 'maximum torque boundary passes');
assert.equal(matches({ torque: '1000,1' }), false, 'required torque above maximum fails');
assert.equal(matchesProduct({ ...product, torque_max_nm: null }, { ...base, torque: '1' }), false, 'unknown torque never passes a torque request');

assert.equal(matches({ shaft: '20' }), true, 'minimum shaft boundary passes');
assert.equal(matches({ shaft: '80' }), true, 'maximum shaft boundary passes');
assert.equal(matches({ shaft: '19,9' }), false, 'shaft below range fails');
assert.equal(matches({ shaft: '80,1' }), false, 'shaft above range fails');
assert.equal(matchesProduct({ ...product, shaft_max_mm: null }, { ...base, shaft: '50' }), false, 'incomplete shaft range never passes a shaft request');

assert.equal(matches({ temperature: '-20' }), true, 'minimum temperature boundary passes');
assert.equal(matches({ temperature: '160' }), true, 'maximum temperature boundary passes');
assert.equal(matches({ temperature: '161' }), false, 'temperature above range fails');
assert.equal(matchesProduct({ ...product, temp_min_c: null }, { ...base, temperature: '20' }), false, 'incomplete temperature range never passes a temperature request');

const sized = { ...product, size_tables: [{ values: [[20, 20, 100], [50, 50, 400], [70, 80, 1000]] }] };
const fits = state => matchesProduct(sized, { ...base, ...state });
assert.equal(fits({ shaft: '50', torque: '400' }), true, 'shaft and torque met by one size');
assert.equal(fits({ shaft: '50', torque: '900' }), false, 'torque of another size does not count for this shaft');
assert.equal(fits({ shaft: '51' }), false, 'shaft without a published size is rejected');
assert.equal(fits({ shaft: '75', torque: '1000' }), true, 'shaft inside the published span of a size passes');
assert.equal(fits({ torque: '900' }), true, 'torque alone is met by any size');

console.log('PASS locking assembly finder rules');
