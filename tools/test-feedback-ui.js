'use strict';

/*
 * Phiếu phản hồi tập trung (app/proposal.js + tools/cloud/worker.mjs) — Chrome headless cổng 9358, Worker chạy tại chỗ
 * (tools/cloud/local-server.js, kho KV bộ nhớ, dist/web). User gửi phiếu → "Phiếu của tôi" thấy "Mới"; chân trang có ngày cập nhật
 * + "Đã cập nhật gì"; admin (chữ ký Access gắn qua CDP) thấy chuông + đổi trạng thái → user thấy "Đã sửa" + ghi chú;
 * chữ có mã HTML trong phiếu hiển thị dạng chữ (không chạy); không có chữ ký thì không có chuông.
 *   node tools/test-feedback-ui.js           (dựng dist/web trước: node tools/build/build-web-folder.js)
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { buildWebFolder } = require('./build/build-web-folder.js');
const { createLocalServer } = require('./cloud/local-server.js');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const CDP = 9358;
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

async function userScenario() {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (fn, ms = 20000) => { const t0 = Date.now(); while (!fn()) { if (Date.now() - t0 > ms) throw new Error('timeout ' + fn); await wait(100); } };
  await until(() => window.ProposalBox && document.querySelector('[data-line-id="gear_motor"]'));
  await window.ProposalBox.ready;
  const out = { online: window.ProposalBox.isOnline(), admin: window.ProposalBox.isAdmin(), bell: !!document.getElementById('feedbackBell') };
  out.footer = document.getElementById('footerBuild')?.textContent || '';
  document.getElementById('footerBuild')?.click(); await wait(200);
  out.notes = document.querySelector('#releaseNotesDialog li')?.textContent || '';
  document.querySelector('#releaseNotesDialog [data-release-close]')?.click();
  document.querySelector('[data-line-id="gear_motor"]').click(); await wait(500);
  document.querySelector('#gearMotorResults [data-product-id="nara-samyang-ns-max"] .material-image').click();
  await until(() => document.querySelector('dialog[open] [data-proposal-open]'));
  const detail = document.querySelector('dialog[open] [data-proposal-open]').closest('dialog');
  detail.querySelector('[data-proposal-open]').click();
  const f = document.querySelector('#proposalFormDialog form');
  await until(() => f && f.field.options.length > 2);
  out.submitLabel = f.querySelector('[type=submit]').textContent;
  f.field.value = '1'; f.field.dispatchEvent(new Event('change'));
  f.proposed.value = '<img src=x onerror="window.__xss=1">Bánh răng nghiêng'; f.source.value = 'Catalogue MAX trang 2'; f.reporter.value = 'Kỹ sư Online';
  f.requestSubmit();
  await until(() => /Đã gửi phiếu/.test(document.getElementById('proposalToast')?.textContent || ''));
  out.pendingLocal = window.ProposalBox.list().length;
  detail.close();
  document.getElementById('adminFab').click();
  await until(() => document.querySelector('#proposalListDialog [data-proposal-sent] tbody tr'));
  out.mine = document.querySelector('#proposalListDialog [data-proposal-sent] tbody tr').textContent.replace(/\s+/g, ' ');
  document.querySelector('#proposalListDialog [data-proposal-close]').click();
  return out;
}

async function adminScenario() {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (fn, ms = 20000) => { const t0 = Date.now(); while (!fn()) { if (Date.now() - t0 > ms) throw new Error('timeout ' + fn); await wait(100); } };
  await until(() => window.ProposalBox); await window.ProposalBox.ready;
  await until(() => document.getElementById('feedbackBell') && document.querySelector('#feedbackBell span').textContent === '1');
  const out = { bellCount: document.querySelector('#feedbackBell span').textContent };
  document.getElementById('feedbackBell').click();
  await until(() => document.querySelector('#feedbackAdminDialog .fb-item'));
  const item = document.querySelector('#feedbackAdminDialog .fb-item');
  out.itemText = item.textContent.replace(/\s+/g, ' ');
  out.xssRendered = !!item.querySelector('img');
  item.querySelector('[data-fb-status]').value = 'done';
  item.querySelector('[data-fb-note]').value = 'Đã sửa theo catalogue';
  item.querySelector('[data-fb-save]').click();
  await until(() => /Đã lưu trạng thái/.test(document.getElementById('proposalToast')?.textContent || ''));
  await until(() => document.querySelector('#feedbackBell span').hidden);
  out.xss = window.__xss === 1;
  return out;
}

async function run() {
  buildWebFolder();
  const srv = await createLocalServer();
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'feedback-ui-'));
  const chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', `--remote-debugging-port=${CDP}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let page;
    for (let i = 0; i < 80 && !page; i += 1) { try { page = (await fetch(`http://127.0.0.1:${CDP}/json/list`).then((r) => r.json())).find((p) => p.type === 'page'); } catch {} if (!page) await delay(100); }
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
    let id = 0; const pending = new Map(); const errors = [];
    ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); } });
    const send = (method, params = {}) => new Promise((res, rej) => { const rid = ++id; pending.set(rid, { resolve: res, reject: rej }); ws.send(JSON.stringify({ id: rid, method, params })); });
    const evaluate = async (fn) => { const e = await send('Runtime.evaluate', { expression: `(${fn.toString()})()`, awaitPromise: true, returnByValue: true }); assert.ok(!e.exceptionDetails, JSON.stringify(e.exceptionDetails || e.result).slice(0, 900)); return e.result.value; };
    await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    const url = `http://127.0.0.1:${srv.port}/`;
    await send('Page.navigate', { url }); await delay(2500);
    const u = await evaluate(userScenario);
    await send('Network.setExtraHTTPHeaders', { headers: { 'Cf-Access-Jwt-Assertion': await srv.adminToken() } });
    await send('Page.navigate', { url }); await delay(2500);
    const a = await evaluate(adminScenario);
    await send('Network.setExtraHTTPHeaders', { headers: {} });
    await send('Page.navigate', { url }); await delay(2500);
    const after = await evaluate(async () => {
      await window.ProposalBox.ready;
      document.getElementById('adminFab').click();
      const t0 = Date.now(); while (!document.querySelector('#proposalListDialog [data-proposal-sent] tbody tr') && Date.now() - t0 < 15000) await new Promise((r) => setTimeout(r, 100));
      return { bell: !!document.getElementById('feedbackBell'), row: document.querySelector('#proposalListDialog [data-proposal-sent] tbody tr')?.textContent.replace(/\s+/g, ' ') || '' };
    });
    if (process.argv.includes('--print')) console.log(JSON.stringify({ u, a, after }, null, 1));
    ws.close();
    assert.deepEqual(errors, []);
    assert.equal(u.online, true); assert.equal(u.admin, false); assert.equal(u.bell, false, 'no bell without Access signature');
    assert.match(u.footer, /^Dữ liệu cập nhật \d{2}\/\d{2}\/\d{4} · [0-9a-f]{7}$/);
    assert.ok(u.notes.includes(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'database', '_system', 'release-notes.json'), 'utf8'))[0].items[0]), u.notes);
    assert.equal(u.submitLabel, 'Gửi phiếu');
    assert.equal(u.pendingLocal, 0, 'sent to server, nothing queued');
    assert.match(u.mine, /MAX Geared Motor.*Mới$/);
    assert.equal(a.bellCount, '1');
    assert.match(a.itemText, /<img src=x onerror="window.__xss=1">Bánh răng nghiêng/, 'HTML in a proposal shows as text');
    assert.equal(a.xssRendered, false); assert.equal(a.xss, false);
    assert.equal(after.bell, false);
    assert.match(after.row, /Đã sửa.*Đã sửa theo catalogue/);
    const stored = [...srv.env.FEEDBACK.m.values()].map((e) => e.v).join('');
    assert.ok(!stored.includes('dev-'), 'raw device id never stored on the server');
    console.log('PASS feedback online: user sends → "Phiếu của tôi" shows Mới; footer date + version + release notes; admin (Access signature) sees bell, sets Đã sửa + note → user sees it; HTML in proposals stays text; no bell without signature');
  } finally {
    chrome.kill(); await srv.close();
    setTimeout(() => { try { fs.rmSync(profile, { recursive: true, force: true }); } catch {} }, 500);
  }
}

run().catch((err) => { console.error(err.stack || err.message); process.exitCode = 1; });
