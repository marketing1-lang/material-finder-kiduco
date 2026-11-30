'use strict';

/*
 * Sổ sửa tay cho dữ liệu sản phẩm (thiết kế docs/superpowers/specs/2026-11-30-data-review-editor-design.md).
 * database/corrections/<category-id>.json — mảng mục theo thời gian:
 *   { id, type: 'set'|'review'|'note', productId, path?, old?, new?, note?, text?, reason, by, at, source?, proposalId? }
 * Áp (apply): set — hiện tại = new → bỏ qua; = old → áp; khác cả hai → xung đột (không áp). Không tạo khóa mới.
 *   review → status 'reviewed' + review {by, at, note}; note → thêm text vào notes (không lặp).
 * Được gọi bởi trình biên tập (tools/editor/) và bởi các builder danh mục ngay trước khi ghi products.json,
 * để sửa tay không bị dựng lại ghi đè. Validator dùng checkLedger để chặn khi sửa tay bị mất.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const DIR = path.join(ROOT, 'database', 'corrections');
const TYPES = new Set(['set', 'review', 'note']);

const split = (p) => String(p).split('.').filter((s) => s !== '');
const isIndex = (s) => /^\d+$/.test(s);
function getPath(obj, p) {
  let cur = obj;
  for (const k of split(p)) {
    if (cur === null || cur === undefined) return undefined;
    cur = Array.isArray(cur) && isIndex(k) ? cur[Number(k)] : cur[k];
  }
  return cur;
}
function hasPath(obj, p) {
  let cur = obj;
  for (const k of split(p)) {
    if (cur === null || typeof cur !== 'object') return false;
    if (Array.isArray(cur)) { if (!isIndex(k) || Number(k) >= cur.length) return false; cur = cur[Number(k)]; continue; }
    if (!Object.prototype.hasOwnProperty.call(cur, k)) return false;
    cur = cur[k];
  }
  return true;
}
function setPath(obj, p, value) {
  const ks = split(p);
  let cur = obj;
  for (const k of ks.slice(0, -1)) cur = Array.isArray(cur) && isIndex(k) ? cur[Number(k)] : cur[k];
  const last = ks[ks.length - 1];
  if (Array.isArray(cur) && isIndex(last)) cur[Number(last)] = value; else cur[last] = value;
}
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

const ledgerFile = (categoryId) => path.join(DIR, `${categoryId}.json`);
function loadLedger(categoryId) {
  const f = ledgerFile(categoryId);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : [];
}
function appendEntries(categoryId, entries) {
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(ledgerFile(categoryId), `${JSON.stringify([...loadLedger(categoryId), ...entries], null, 2)}\n`);
}
const ledgerCategories = () => (fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => /^[a-z0-9-]+\.json$/.test(f)).map((f) => f.replace(/\.json$/, '')) : []);

function apply(categoryId, records, ledger = loadLedger(categoryId)) {
  const out = JSON.parse(JSON.stringify(records));
  const byId = new Map(out.map((r) => [r.id, r]));
  const res = { records: out, applied: [], skipped: [], conflicts: [], missing: [] };
  for (const e of ledger) {
    const r = byId.get(e.productId);
    if (!r) { res.missing.push({ id: e.id, reason: `không có sản phẩm ${e.productId}` }); continue; }
    if (e.type === 'set') {
      if (!hasPath(r, e.path)) { res.missing.push({ id: e.id, reason: `không có trường ${e.path} ở ${e.productId}` }); continue; }
      const cur = getPath(r, e.path);
      if (same(cur, e.new)) res.skipped.push(e.id);
      else if (same(cur, e.old)) { setPath(r, e.path, JSON.parse(JSON.stringify(e.new))); res.applied.push(e.id); }
      else res.conflicts.push({ id: e.id, productId: e.productId, path: e.path, current: cur, old: e.old, new: e.new });
    } else if (e.type === 'review') {
      const review = { by: e.by, at: e.at, note: e.note || '' };
      if (r.status === 'reviewed' && same(r.review, review)) res.skipped.push(e.id);
      else { r.status = 'reviewed'; r.review = review; res.applied.push(e.id); }
    } else if (e.type === 'note') {
      if (!Array.isArray(r.notes)) r.notes = [];
      if (r.notes.includes(e.text)) res.skipped.push(e.id);
      else { r.notes.push(e.text); res.applied.push(e.id); }
    }
  }
  return res;
}

function catalogFile(categoryId) {
  const cats = JSON.parse(fs.readFileSync(path.join(ROOT, 'database', '_system', 'categories.json'), 'utf8'));
  const c = cats.find((x) => x.id === categoryId);
  if (!c) throw new Error(`Danh mục không có trong registry: ${categoryId}`);
  return path.join(ROOT, 'database', ...c.path.split('/'), 'products.json');
}
function applyToCatalog(categoryId) {
  const f = catalogFile(categoryId);
  const res = apply(categoryId, JSON.parse(fs.readFileSync(f, 'utf8')));
  if (res.applied.length) fs.writeFileSync(f, `${JSON.stringify(res.records, null, 2)}\n`);
  return res;
}
/* Gọi trong builder danh mục: trả bản ghi đã áp, in tóm tắt (xung đột / thiếu thì in cảnh báo, validator sẽ chặn). */
function applyInBuilder(categoryId, records, log = console.log) {
  const res = apply(categoryId, records);
  const n = res.applied.length + res.skipped.length;
  if (n || res.conflicts.length || res.missing.length) log(`  sổ sửa ${categoryId}: áp ${n} mục${res.conflicts.length ? `, ⚠ ${res.conflicts.length} xung đột` : ''}${res.missing.length ? `, ⚠ ${res.missing.length} không tìm thấy` : ''}`);
  return res.records;
}

function checkLedger(categoryId, records, ledger = loadLedger(categoryId)) {
  const errs = [];
  const byId = new Map(records.map((r) => [r.id, r]));
  const ids = new Set();
  for (const e of ledger) {
    const tag = `corrections/${categoryId}: ${e.id || '(không id)'}`;
    if (!e.id) errs.push(`${tag} thiếu id`);
    else if (ids.has(e.id)) errs.push(`${tag} trùng id`);
    ids.add(e.id);
    if (!TYPES.has(e.type)) errs.push(`${tag} type không hợp lệ`);
    for (const k of ['productId', 'reason', 'by', 'at']) if (!e[k]) errs.push(`${tag} thiếu ${k}`);
    const r = byId.get(e.productId);
    if (!r) { errs.push(`${tag} sản phẩm ${e.productId} không có trong products.json`); continue; }
    if (e.type === 'set') {
      if (!e.path || !('old' in e) || !('new' in e)) { errs.push(`${tag} set thiếu path / old / new`); continue; }
      if (!hasPath(r, e.path) || !same(getPath(r, e.path), e.new)) errs.push(`${tag} (${e.productId} · ${e.path}) chưa có trong products.json — bị dựng lại ghi đè hoặc chưa áp; chạy: node tools/apply-corrections.js ${categoryId}`);
    }
    if (e.type === 'review' && r.status !== 'reviewed') errs.push(`${tag} (${e.productId}) đánh dấu đã kiểm tra nhưng status chưa là reviewed`);
    if (e.type === 'note' && !(r.notes || []).includes(e.text)) errs.push(`${tag} (${e.productId}) ghi chú chưa có trong notes`);
  }
  return errs;
}

module.exports = { getPath, hasPath, setPath, ledgerFile, loadLedger, appendEntries, ledgerCategories, apply, applyToCatalog, applyInBuilder, checkLedger, catalogFile, CORRECTIONS_DIR: DIR };
