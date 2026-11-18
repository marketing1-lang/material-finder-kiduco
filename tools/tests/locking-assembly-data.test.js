'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', '..');
const researchPath = path.join(root, 'database', '_incoming', 'locking-assembly', 'research.json');

const expectedIds = [
  'ktr-clampex-ktr-100',
  'ktr-clampex-ktr-105',
  'ktr-clampex-ktr-130',
  'ktr-clampex-ktr-131',
  'ktr-clampex-ktr-150',
  'ktr-clampex-ktr-200',
  'ktr-clampex-ktr-201',
  'ktr-clampex-ktr-203',
  'ktr-clampex-ktr-206',
  'ktr-clampex-ktr-225',
  'ktr-clampex-ktr-250',
  'ktr-clampex-ktr-400',
  'ktr-clampex-ktr-603',
  'ktr-clampex-ktr-620'
].sort();

test('locking assembly research inventory covers the 14 selected CLAMPEX families', () => {
  assert.ok(fs.existsSync(researchPath), 'database/_incoming/locking-assembly/research.json must exist');
  const research = JSON.parse(fs.readFileSync(researchPath, 'utf8'));

  assert.equal(research.schemaVersion, 1);
  assert.equal(research.categoryId, 'locking-assembly');
  assert.equal(research.researchedAt, '2026-11-18');
  assert.equal(research.items.length, 14);
  assert.deepEqual(research.items.map(item => item.id).sort(), expectedIds);
  assert.ok(!research.items.some(item => item.id === 'ktr-clampex-ktr-700'), 'KTR 700 belongs to shaft coupling');

  const internal = research.items.filter(item => item.assemblyType.startsWith('internal-'));
  const external = research.items.filter(item => item.assemblyType === 'external-shrink-disc');
  assert.equal(internal.length, 12);
  assert.equal(external.length, 2);

  for (const item of research.items) {
    assert.match(item.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.equal(item.brandId, 'ktr', `${item.id}: registered brand`);
    assert.ok(Array.isArray(item.sourceUrls) && item.sourceUrls.length > 0, `${item.id}: source URL`);
    for (const url of item.sourceUrls) {
      assert.match(url, /^https:\/\/www\.ktr\.com\//, `${item.id}: official KTR HTTPS source`);
    }
  }
});
