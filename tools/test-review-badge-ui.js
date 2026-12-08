'use strict';

/*
 * Nhãn "Đã kiểm tra" trên thẻ của MỌI dòng (app/review-badge.js; Chrome headless, cổng 9361): đánh dấu thử thẻ đầu mỗi dòng
 * bằng đúng mã trong dữ liệu app, kiểm tra nhãn hiện đúng một thẻ, vẫn đúng sau khi vẽ lại. Đồng thời mở hộp chi tiết đầu mỗi dòng
 * và bắt mọi lỗi JavaScript.
 *   node tools/test-review-badge-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'review-badge-ui-test-'));
const port = 9361;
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

// Chạy trong trang.
async function scenario() {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !document.querySelector('[data-line-id="seal"]'); i += 1) await wait(200);
  const errors = []; window.addEventListener('error', e => errors.push(e.message)); window.addEventListener('unhandledrejection', e => errors.push(String(e.reason)));
  const visible = () => [...document.querySelectorAll('.material-card')].filter(c => c.offsetParent);
  const idOf = c => { if (c.dataset.productId) return c.dataset.productId; for (const el of c.querySelectorAll('*')) { const k = Object.keys(el.dataset).find(x => x === 'product' || /Detail$/.test(x)); if (k) return el.dataset[k]; } };
  const spec = new Set(['industrial_valve', 'chemical_pump', 'gear_motor', 'bushing']);
  const lines = [...document.querySelectorAll('[data-line-id]')].map(b => b.dataset.lineId), bad = [], counts = {};
  const go = async id => { document.querySelector('[data-line-id="' + id + '"]').click(); await wait(350); };
  for (const id of lines) {
    await go(id);
    const cards = visible(); counts[id] = cards.length;
    if (!cards.length) { bad.push(id + ': không có thẻ'); continue; }
    if (cards.some(c => !c.querySelector('.product-brand-row'))) bad.push(id + ': thẻ thiếu hàng hãng');
    if (!spec.has(id)) {
      window.REVIEW_DATA[id] = { [idOf(cards[0])]: { by: 'Kiểm thử', at: '2026-12-08T09:00:00+07:00' } };
      await go(id === 'seal' ? 'cinchseal' : 'seal'); await go(id);
      document.body.appendChild(document.createElement('i')).remove(); await wait(120);
      const tags = visible().filter(c => c.querySelectorAll('.spec-reviewed').length === 1);
      if (tags.length !== 1 || idOf(tags[0]) !== idOf(cards[0]) || !tags[0].querySelector('.spec-reviewed').offsetParent) bad.push(id + ': nhãn ' + tags.length);
      delete window.REVIEW_DATA[id];
    }
    const opener = visible()[0].querySelector('.material-image'); (opener.matches('button,[data-product]') ? opener : opener.querySelector('button') || opener).click(); await wait(250);
    const dlg = [...document.querySelectorAll('dialog')].find(d => d.open);
    if (!dlg) bad.push(id + ': không mở được chi tiết'); else dlg.close();
  }
  return { lines: lines.length, bad, counts, errors };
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

  const r = await evaluate(`(${scenario.toString()})()`);
  if (process.argv.includes('--print')) console.log(JSON.stringify(r, null, 1));
  assert.equal(r.lines, 27); assert.deepEqual(r.bad, []); assert.deepEqual(r.errors, []);
  socket.close();
  console.log(`PASS review badge on all ${r.lines} lines, first detail opens on every line, no JS errors`);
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
