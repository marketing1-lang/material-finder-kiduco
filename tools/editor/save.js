'use strict';

/*
 * Lưu một lần sửa từ trình biên tập (thiết kế 2026-11-30-data-review-editor-design.md §4.3), tuần tự:
 *   0. thử áp các mục lên bản sao → có xung đột / thiếu trường thì từ chối, chưa ghi gì;
 *   1. ghi mục vào sổ sửa  2. ghi products.json đã áp
 *   3. kiểm tra bắt buộc (validator + database-foundation) → lỗi: khôi phục y nguyên sổ sửa + products.json, dừng
 *   4. (build) builder dữ liệu dòng [+ baseline runtime với dòng migrate] → HTML một file → dist/web
 *   5. (commit) git add CHỈ những file sạch trước khi lưu mà nay đổi → commit "[chu-du-an] Sửa …"
 * runner(args) và git {status(), commit(files, message)} tiêm được để test chạy trên bản sao database.
 */
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const { apply } = require('../lib/corrections.js');
const { categoryBuild, FINAL_COMMANDS } = require('./lines.js');

const rel = (root, f) => path.relative(root, f).split(path.sep).join('/');

function nodeRunner(root) {
  return (args) => {
    const r = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', timeout: 20 * 60 * 1000 });
    return { ok: r.status === 0, output: `${r.stdout || ''}${r.stderr || ''}`.trim().slice(-4000) };
  };
}
function realGit(root) {
  const run = (args) => spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  return {
    status: () => run(['status', '--porcelain', '--untracked-files=all']).stdout.split('\n').filter(Boolean).map((l) => l.slice(3).trim().replace(/^"|"$/g, '')),
    commit: (files, message) => {
      const a = run(['add', '--', ...files]);
      if (a.status !== 0) throw new Error(a.stderr);
      const c = run(['commit', '-m', message, '--', ...files]);
      if (c.status !== 0) throw new Error(c.stderr || c.stdout);
    }
  };
}

function catalogPath(root, categoryId) {
  const cats = JSON.parse(fs.readFileSync(path.join(root, 'database', '_system', 'categories.json'), 'utf8'));
  const c = cats.find((x) => x.id === categoryId);
  if (!c) throw new Error(`Danh mục không có trong registry: ${categoryId}`);
  return path.join(root, 'database', ...c.path.split('/'), 'products.json');
}
const ledgerPath = (root, categoryId) => path.join(root, 'database', 'corrections', `${categoryId}.json`);

function describe(entries) {
  const ids = [...new Set(entries.map((e) => e.productId))];
  const what = entries.map((e) => (e.type === 'set' ? e.path.replace(/^specifications\./, '') : e.type === 'review' ? 'đã kiểm tra' : 'ghi chú')).slice(0, 4).join(', ');
  return `[chu-du-an] Sửa ${ids.slice(0, 3).join(', ')}${ids.length > 3 ? ` (+${ids.length - 3})` : ''}: ${what}${entries.length > 4 ? '…' : ''}`;
}

async function saveEntries({ root, categoryId, entries, build = true, commit = true, runner = nodeRunner(root), git = realGit(root), onStep = () => {} }) {
  const steps = [];
  const step = (name, ok, output = '') => { const s = { name, ok, output }; steps.push(s); onStep(s); return s; };
  const pFile = catalogPath(root, categoryId);
  const lFile = ledgerPath(root, categoryId);
  const prodBefore = fs.readFileSync(pFile, 'utf8');
  const ledBefore = fs.existsSync(lFile) ? fs.readFileSync(lFile, 'utf8') : null;
  const restore = () => {
    fs.writeFileSync(pFile, prodBefore);
    if (ledBefore === null) { if (fs.existsSync(lFile)) fs.rmSync(lFile); } else fs.writeFileSync(lFile, ledBefore);
  };
  // 0. thử áp
  const records = JSON.parse(prodBefore);
  const trial = apply(categoryId, records, entries);
  const bad = [...trial.conflicts.map((c) => `xung đột ${c.productId} · ${c.path}: hiện ${JSON.stringify(c.current)}, phiếu ghi cũ ${JSON.stringify(c.old)}`), ...trial.missing.map((m) => m.reason)];
  for (const e of entries) for (const k of ['id', 'type', 'productId', 'reason', 'by', 'at']) if (!e[k]) bad.push(`mục thiếu ${k}`);
  if (bad.length) { step('Kiểm tra trước khi ghi', false, bad.join('\n')); return { ok: false, steps, error: bad.join('\n') }; }
  if (!trial.applied.length) { step('Kiểm tra trước khi ghi', false, 'Không có thay đổi nào (giá trị đã như vậy).'); return { ok: false, steps, error: 'Không có thay đổi nào.' }; }
  step('Kiểm tra trước khi ghi', true, `${trial.applied.length} thay đổi`);
  const dirtyBefore = new Set(commit ? git.status() : []);
  // 1–2. ghi
  fs.mkdirSync(path.dirname(lFile), { recursive: true });
  fs.writeFileSync(lFile, `${JSON.stringify([...(ledBefore ? JSON.parse(ledBefore) : []), ...entries], null, 2)}\n`);
  fs.writeFileSync(pFile, `${JSON.stringify(trial.records, null, 2)}\n`);
  step('Ghi sổ sửa + products.json', true);
  // 3. kiểm tra bắt buộc
  for (const args of [['tools/validators/validate-database.js'], ['--test', 'tools/tests/database-foundation.test.js']]) {
    const r = runner(args);
    if (!r.ok) { restore(); step(`Kiểm tra: ${args.join(' ')}`, false, r.output); step('Đã hoàn tác', true); return { ok: false, steps, error: r.output || 'Kiểm tra thất bại' }; }
    step(`Kiểm tra: ${args.join(' ')}`, true);
  }
  // 4. dựng lại
  if (build) {
    for (const args of [...categoryBuild(categoryId).commands, ...FINAL_COMMANDS]) {
      const r = runner(args);
      step(`Dựng: ${args.join(' ')}`, r.ok, r.ok ? '' : r.output);
      if (!r.ok) return { ok: false, steps, error: `Dữ liệu đã lưu và hợp lệ nhưng bước dựng lỗi: ${args.join(' ')}\n${r.output}`, saved: true };
    }
  }
  // 5. commit
  if (commit) {
    const files = git.status().filter((f) => !dirtyBefore.has(f));
    if (files.length) {
      try { git.commit(files, describe(entries)); step(`Commit (${files.length} file)`, true, files.join('\n')); }
      catch (e) { step('Commit', false, String(e.message || e)); return { ok: false, steps, error: `Đã lưu và dựng nhưng commit lỗi: ${e.message || e}`, saved: true }; }
    }
  }
  return { ok: true, steps, applied: trial.applied, files: [rel(root, lFile), rel(root, pFile)] };
}

module.exports = { saveEntries, catalogPath, ledgerPath, describe, nodeRunner, realGit };
