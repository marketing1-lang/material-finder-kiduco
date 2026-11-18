'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', '..');
const researchPath = path.join(root, 'database', '_incoming', 'seal', 'research.json');

test('seal research inventory covers the four requested seal families with traceable sources', () => {
  assert.ok(fs.existsSync(researchPath), 'database/_incoming/seal/research.json must exist');
  const research = JSON.parse(fs.readFileSync(researchPath, 'utf8'));

  assert.equal(research.schemaVersion, 1);
  assert.equal(research.categoryId, 'seal');
  assert.equal(research.researchedAt, '2026-11-18');
  assert.ok(Array.isArray(research.items) && research.items.length >= 36);

  const sealTypes = new Set(research.items.map(item => item.sealType));
  assert.deepEqual(
    [...sealTypes].sort(),
    ['Phớt cơ khí', 'Phớt dầu', 'Phớt khí nén', 'Phớt thủy lực'].sort()
  );

  const ids = new Set(research.items.map(item => item.id));
  for (const id of [
    'garlock-model-26',
    'garlock-ps-ii',
    'garlock-chevron-v-ring',
    'kiduco-pneumatic-piston-seal'
  ]) {
    assert.ok(ids.has(id), `research inventory must include ${id}`);
  }

  for (const item of research.items) {
    assert.match(item.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(['garlock', 'kiduco'].includes(item.brandId), `${item.id}: registered brand`);
    assert.ok(Array.isArray(item.sourceUrls) && item.sourceUrls.length > 0, `${item.id}: source URL`);
    for (const url of item.sourceUrls) assert.match(url, /^https:\/\//, `${item.id}: HTTPS source`);
  }
});
