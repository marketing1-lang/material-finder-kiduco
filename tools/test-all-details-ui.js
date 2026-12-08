'use strict';

/*
 * Rà trước khi triển khai (Chrome headless, cổng 9362): mở hộp chi tiết của MỌI sản phẩm ở MỌI dòng, bắt link không dùng được trên web
 * (ổ đĩa, file:, đường dẫn tương đối), chữ hỏng (undefined / NaN / [object Object]), hộp không mở được và lỗi JavaScript;
 * kèm bảng đánh giá gioăng tấm theo mọi môi chất.
 *   node tools/test-all-details-ui.js [--print]
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'all-details-ui-test-'));
const port = 9362;
const chrome = spawn(chromePath, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  `--remote-debugging-port=${port}`, `--user-data-dir=${profilePath}`,
  '--allow-file-access-from-files', `file:///${path.join(root, 'Material-Finder.html').replace(/\\/g, '/')}`
], { stdio: 'ignore' });

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function pageTarget() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const pages = await fetch(`http://127.0.0.1:${port}/json/list`).then(response => response.json());
      const page = pages.find(item => item.type === 'page' && item.url.startsWith('file:'));
      if (page) return page;
    } catch {}
    await delay(100);
  }
  throw new Error('Chrome page was not ready');
}

// Chạy trong trang: một dòng mỗi lần gọi.
async function scanLine(id) {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  if (!window.__errs) { window.__errs = []; window.addEventListener('error', e => window.__errs.push(e.message)); window.addEventListener('unhandledrejection', e => window.__errs.push(String(e.reason))); }
  document.querySelector('[data-line-id="' + id + '"]').click(); await wait(400);
  const out = {}; const add = (k, v) => { (out[k] = out[k] || { n: 0, ex: [] }).n += 1; if (out[k].ex.length < 3) out[k].ex.push(v); };
  const BAD = /\bundefined\b|\bNaN\b|\[object Object\]|\bnull\b|\{"/g;
  const inspect = (el, name) => {
    const text = el.innerText; for (const m of text.matchAll(BAD)) { const i = m.index; add('chữ hỏng', name + ': …' + text.slice(Math.max(0, i - 50), i + 40).replace(/\s+/g, ' ')); }
    el.querySelectorAll('a[href]').forEach(a => { const h = a.getAttribute('href'); if (!/^(https?:|mailto:|tel:|#)/i.test(h)) add('link hỏng', name + ': ' + h.slice(0, 120)); });
  };
  const count = [...document.querySelectorAll('.material-card')].filter(c => c.offsetParent).length;
  for (let i = 0; i < count; i += 1) {
    const card = [...document.querySelectorAll('.material-card')].filter(c => c.offsetParent)[i];
    const name = card.querySelector('h3').textContent.trim().slice(0, 50);
    inspect(card, name);
    card.querySelector('.material-image').click(); await wait(15);
    const d = [...document.querySelectorAll('dialog')].find(x => x.open);
    if (!d) { add('không mở được', name); continue; }
    d.querySelectorAll('details').forEach(x => { x.open = true; });
    const tabs = [...d.querySelectorAll('[role="tab"]')];
    inspect(d, name);
    for (const t of tabs) { if (!t.isConnected) continue; t.click(); await wait(5); d.querySelectorAll('details').forEach(x => { x.open = true; }); inspect(d, name); }
    d.close();
  }
  return { count, out, errs: window.__errs.splice(0) };
}

// Bảng đánh giá gioăng tấm theo MỌI môi chất × MỌI sản phẩm (chữ chỉ sinh khi người dùng nhập điều kiện).
function scanAssessments() {
  const w = window, catalog = w.MaterialCatalog.create(w.KLINGER_DATA, w.GARLOCK_DATA, w.KlingerRules, w.ADDITIONAL_MATERIALS, w.AdditionalRules, w.CHESTERTON_DATA);
  const opt = (f, v) => w.KLINGER_DATA.input_options[f].find(x => +x.value >= v) || null;
  const bad = []; let n = 0;
  for (const medium of catalog.media) for (const p of catalog.products) {
    n += 1;
    try {
      const ev = w.ProfileEngine.evaluateApplication(p, { segment: 'all', brand: 'all', medium, temperature: opt('temperature', 100), pressure: opt('pressure', 10), certificate: [], tightness: null, thickness: null }, catalog);
      const text = [ev.overall_summary, ...ev.missing_data_points, ...ev.criteria_table.flatMap(r => [r.requirement, r.material_limit, r.reason_source])].join(' | ');
      const m = text.match(/\bundefined\b|\bNaN\b|\[object Object\]|\bnull\b|\{"/);
      if (m) bad.push(`${p.title || p.style} × ${medium.title}: …${text.slice(Math.max(0, m.index - 60), m.index + 40)}`);
    } catch (e) { bad.push(`${p.title || p.style} × ${medium.title}: ${e.message}`); }
  }
  return { n, count: bad.length, ex: bad.slice(0, 6) };
}

async function run() {
  const page = await pageTarget();
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const promise = pending.get(message.id);
    pending.delete(message.id);
    message.error ? promise.reject(new Error(message.error.message)) : promise.resolve(message.result);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const requestId = ++id;
    pending.set(requestId, { resolve, reject });
    socket.send(JSON.stringify({ id: requestId, method, params }));
  });
  const evaluate = async (expression) => { const e = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); assert.ok(!e.exceptionDetails, JSON.stringify(e.exceptionDetails || e.result).slice(0, 800)); return e.result.value; };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send('Page.reload', { ignoreCache: true });
  await delay(2500);

  const lines = await evaluate("(async()=>{for(let i=0;i<100&&!document.querySelector('[data-line-id]');i++)await new Promise(r=>setTimeout(r,200));return [...document.querySelectorAll('[data-line-id]')].map(b=>b.dataset.lineId)})()");
  let total = 0; const bad = {};
  for (const line of lines) {
    const r = await evaluate(`(${scanLine.toString()})(${JSON.stringify(line)})`);
    total += r.count;
    if (process.argv.includes('--print')) console.log(line, r.count, JSON.stringify(r.out), r.errs.slice(0, 3));
    if (Object.keys(r.out).length || r.errs.length || !r.count) bad[line] = r;
  }
  const assess = await evaluate(`(${scanAssessments.toString()})()`);
  if (process.argv.includes('--print')) console.log('đánh giá', JSON.stringify(assess));
  if (assess.count) bad.assessments = assess;
  socket.close();
  assert.deepEqual(bad, {});
  console.log(`PASS ${total} product details on ${lines.length} lines: ${assess.n} gasket × medium assessments: no dead links, no broken text, no JS errors`);
}

run()
  .catch(error => {
    console.error(error.stack || error.message);
    process.exitCode = 1;
  })
  .finally(() => {
    chrome.kill();
    try { fs.rmSync(profilePath, { recursive: true, force: true }); } catch {}
  });
