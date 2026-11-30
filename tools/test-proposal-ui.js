'use strict';

/*
 * Phiếu đề xuất sửa dữ liệu trong app (app/proposal.js) — Chrome headless, cổng 9357, mở Material-Finder.html:
 * không còn hộp mật khẩu / chế độ sửa cũ; 3 dòng (gioăng tấm, động cơ & hộp số, béc phun) → "Đề xuất sửa dữ liệu" → phiếu có
 * lineId + productId; nút bánh răng liệt kê phiếu; xuất file đúng định dạng; localStorage bị chặn vẫn chạy; nhãn "Đã kiểm tra" trên thẻ.
 *   node tools/test-proposal-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const port = 9357;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'proposal-ui-'));
const chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  '--allow-file-access-from-files', `file:///${path.join(root, 'Material-Finder.html').replace(/\\/g, '/')}`], { stdio: 'ignore' });
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

async function scenario() {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (fn, ms = 20000) => { const t0 = Date.now(); while (!fn()) { if (Date.now() - t0 > ms) throw new Error('timeout ' + fn); await wait(100); } };
  await until(() => window.ProposalBox && document.querySelector('[data-line-id="gear_motor"]'));
  try { localStorage.clear(); } catch {}
  const out = { oldAdmin: !!document.getElementById('adminPassInput') || !!document.getElementById('adminEditorDialog'), proposals: [] };
  const openDetail = async (clickEl) => { clickEl.click(); await until(() => [...document.querySelectorAll('dialog[open]')].some((d) => /detail/.test(d.className) && d.querySelector('[data-proposal-open]'))); return [...document.querySelectorAll('dialog[open]')].find((d) => /detail/.test(d.className)); };
  const propose = async (detail, value) => {
    detail.querySelector('[data-proposal-open]').click();
    const f = document.querySelector('#proposalFormDialog form');
    await until(() => f && f.field.options.length > 2);
    f.field.value = '1'; f.field.dispatchEvent(new Event('change'));
    f.proposed.value = value; f.source.value = 'Catalogue trang 2'; f.reporter.value = 'Kỹ sư Test'; f.note.value = 'kiểm thử';
    f.requestSubmit(); await wait(200);
    out.fieldCount = Math.max(out.fieldCount || 0, f.field.options.length);
    detail.close(); await wait(150);
  };
  // 1. gioăng tấm (dòng mặc định)
  document.querySelector('[data-line-id="gasket_sheet"]').click(); await wait(500);
  let d = await openDetail(document.querySelector('#results .material-card [data-product], #results .material-card .material-image, .material-card .material-image'));
  await propose(d, 'giá trị đúng 1');
  // 2. động cơ & hộp số
  document.querySelector('[data-line-id="gear_motor"]').click(); await wait(500);
  d = await openDetail(document.querySelector('#gearMotorResults [data-product-id="nara-samyang-ns-max"] .material-image'));
  await propose(d, 'giá trị đúng 2');
  // 3. béc phun
  document.querySelector('[data-line-id="nozzle"]').click(); await wait(600);
  d = await openDetail(document.querySelector('[data-nozzle-detail]'));
  await propose(d, 'giá trị đúng 3');
  out.proposals = window.ProposalBox.list().map((p) => ({ lineId: p.lineId, productId: p.productId, fieldLabel: p.fieldLabel, current: !!p.currentValue, proposed: p.proposedValue, reporter: p.reporter }));
  // bánh răng → danh sách
  document.getElementById('adminFab').click(); await wait(200);
  out.listRows = document.querySelectorAll('#proposalListDialog tbody tr').length;
  // xuất file (bắt Blob)
  let blob = null; const orig = URL.createObjectURL; URL.createObjectURL = (b) => { blob = b; return 'blob:test'; };
  document.querySelector('[data-proposal-export]').click(); await wait(100);
  URL.createObjectURL = orig;
  out.exported = blob ? JSON.parse(await blob.text()) : null;
  document.querySelector('#proposalListDialog [data-proposal-close]').click();
  // localStorage bị chặn → vẫn chạy (giữ trong bộ nhớ)
  const g = Storage.prototype.getItem, s = Storage.prototype.setItem;
  Storage.prototype.getItem = () => { throw new Error('blocked'); }; Storage.prototype.setItem = () => { throw new Error('blocked'); };
  try {
    d = await openDetail(document.querySelector('[data-nozzle-detail]'));
    await propose(d, 'giá trị đúng 4');
    out.blockedCount = window.ProposalBox.list().length;
  } finally { Storage.prototype.getItem = g; Storage.prototype.setItem = s; }
  // nhãn Đã kiểm tra trên thẻ dòng spec-line khi bản ghi reviewed
  document.querySelector('[data-line-id="gear_motor"]').click(); await wait(400);
  window.GEAR_MOTOR_DATA.products.find((p) => p.id === 'nara-samyang-ns-max').review = { by: 'Trưởng KT', at: '2026-11-30T10:00:00+07:00' };
  document.getElementById('resetBtn').click(); await wait(300);
  out.reviewedBadge = document.querySelector('#gearMotorResults [data-product-id="nara-samyang-ns-max"] .spec-reviewed')?.textContent || '';
  return out;
}

async function run() {
  let page;
  for (let i = 0; i < 80 && !page; i += 1) { try { page = (await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json())).find((p) => p.type === 'page' && p.url.startsWith('file:')); } catch {} if (!page) await delay(100); }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
  let id = 0; const pending = new Map(); const errors = [];
  ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); } });
  const send = (method, params = {}) => new Promise((res, rej) => { const rid = ++id; pending.set(rid, { resolve: res, reject: rej }); ws.send(JSON.stringify({ id: rid, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send('Page.reload', { ignoreCache: true }); await delay(2500);
  const e = await send('Runtime.evaluate', { expression: `(${scenario.toString()})()`, awaitPromise: true, returnByValue: true });
  assert.ok(!e.exceptionDetails, JSON.stringify(e.exceptionDetails || e.result).slice(0, 900));
  const r = e.result.value;
  if (process.argv.includes('--print')) console.log(JSON.stringify(r, null, 1));
  ws.close();
  assert.deepEqual(errors, [], 'no JavaScript errors');
  assert.equal(r.oldAdmin, false, 'old password editor removed');
  const html = fs.readFileSync(path.join(root, 'Material-Finder.html'), 'utf8');
  assert.ok(!/ADMIN_PASS|adminPassInput/.test(html), 'no password in the built page');
  assert.equal(r.proposals.length, 3);
  assert.deepEqual(r.proposals.map((p) => p.lineId), ['gasket_sheet', 'gear_motor', 'nozzle']);
  assert.ok(r.proposals.every((p) => p.productId && p.fieldLabel && p.current && p.reporter === 'Kỹ sư Test'), JSON.stringify(r.proposals));
  assert.equal(r.proposals[1].productId, 'nara-samyang-ns-max');
  assert.ok(r.fieldCount > 5, 'field list comes from the detail rows');
  assert.equal(r.listRows, 3);
  assert.equal(r.exported.schema, 'kiduco-proposals/1');
  assert.equal(r.exported.proposals.length, 3);
  assert.equal(r.blockedCount, 4, 'blocked localStorage → proposals kept in memory');
  assert.equal(r.reviewedBadge, 'Đã kiểm tra');
  console.log('PASS proposals: old password editor gone, "Đề xuất sửa dữ liệu" on gasket / gear motor / nozzle details (lineId + productId captured), gear button list + JSON export, works with blocked localStorage, "Đã kiểm tra" badge');
}

run().catch((err) => { console.error(err.stack || err.message); process.exitCode = 1; }).finally(() => { chrome.kill(); try { fs.rmSync(profile, { recursive: true, force: true }); } catch {} });
