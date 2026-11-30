'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');

const { getPath, hasPath, setPath, apply, checkLedger } = require('../lib/corrections.js');

const recs = () => [
  { id: 'a', status: 'needs-review', specifications: { power_kw: { min: 0.2, max: 15 } }, notes: ['n0', 'n1'], sources: [{ title: 's', page: 2 }] },
  { id: 'b', status: 'needs-review', specifications: {}, notes: [] }
];
const base = { reason: 'đối chiếu', by: 'Tester', at: '2026-11-30T10:00:00+07:00' };

test('path helpers read and write object keys and array indexes', () => {
  const r = recs()[0];
  assert.equal(getPath(r, 'specifications.power_kw.max'), 15);
  assert.equal(getPath(r, 'notes.1'), 'n1');
  assert.equal(getPath(r, 'sources.0.page'), 2);
  assert.equal(hasPath(r, 'sources.0.page'), true);
  assert.equal(hasPath(r, 'specifications.nope'), false);
  setPath(r, 'notes.0', 'x');
  assert.deepEqual(r.notes, ['x', 'n1']);
  assert.ok(Array.isArray(r.notes), 'array stays an array');
});

test('set applies when current = old, skips when already = new, conflicts otherwise; input is not mutated', () => {
  const input = recs();
  const led = [
    { id: 'c1', type: 'set', productId: 'a', path: 'specifications.power_kw.max', old: 15, new: 11, ...base },
    { id: 'c2', type: 'set', productId: 'a', path: 'specifications.power_kw.min', old: 0.2, new: 0.2, ...base },
    { id: 'c3', type: 'set', productId: 'a', path: 'sources.0.page', old: 9, new: 3, ...base }
  ];
  const r = apply('x', input, led);
  assert.equal(getPath(r.records[0], 'specifications.power_kw.max'), 11);
  assert.deepEqual(r.applied, ['c1']);
  assert.deepEqual(r.skipped, ['c2']);
  assert.equal(r.conflicts.length, 1);
  assert.deepEqual({ id: r.conflicts[0].id, current: r.conflicts[0].current }, { id: 'c3', current: 2 });
  assert.equal(input[0].specifications.power_kw.max, 15, 'pure: input untouched');
});

test('missing product or path is reported, never created', () => {
  const r = apply('x', recs(), [
    { id: 'm1', type: 'set', productId: 'zzz', path: 'name', old: 1, new: 2, ...base },
    { id: 'm2', type: 'set', productId: 'a', path: 'specifications.torque_nm', old: null, new: 5, ...base }
  ]);
  assert.deepEqual(r.missing.map((m) => m.id), ['m1', 'm2']);
  assert.equal(hasPath(r.records[0], 'specifications.torque_nm'), false);
});

test('review sets status + review block; note appends to notes', () => {
  const r = apply('x', recs(), [
    { id: 'r1', type: 'review', productId: 'b', note: 'đã đối chiếu catalogue', ...base },
    { id: 'n1', type: 'note', productId: 'b', text: 'Ghi chú kỹ thuật', ...base }
  ]);
  assert.equal(r.records[1].status, 'reviewed');
  assert.deepEqual(r.records[1].review, { by: 'Tester', at: base.at, note: 'đã đối chiếu catalogue' });
  assert.deepEqual(r.records[1].notes, ['Ghi chú kỹ thuật']);
  const again = apply('x', r.records, [{ id: 'n1', type: 'note', productId: 'b', text: 'Ghi chú kỹ thuật', ...base }]);
  assert.deepEqual(again.records[1].notes, ['Ghi chú kỹ thuật'], 'note not duplicated on re-apply');
});

test('checkLedger flags a manual edit that a rebuild overwrote, and malformed entries', () => {
  const led = [{ id: 'c1', type: 'set', productId: 'a', path: 'specifications.power_kw.max', old: 15, new: 11, ...base }];
  const errs = checkLedger('x', recs(), led); // records still show 15 → builder overwrote / not applied
  assert.equal(errs.length, 1);
  assert.match(errs[0], /c1 .*chưa có trong products.json/);
  const ok = apply('x', recs(), led).records;
  assert.deepEqual(checkLedger('x', ok, led), []);
  const bad = checkLedger('x', ok, [{ id: 'b1', type: 'set', productId: 'a', path: 'name', old: 1, new: 2 }]);
  assert.ok(bad.some((e) => /b1 .*thiếu reason/.test(e)) && bad.some((e) => /b1 .*thiếu by/.test(e)));
});
