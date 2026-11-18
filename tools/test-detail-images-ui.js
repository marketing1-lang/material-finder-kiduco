'use strict';

/*
 * Ảnh trong hộp chi tiết không được tràn khỏi khung (Chrome headless, cổng 9338):
 * mở hộp chi tiết của MỌI sản phẩm ở MỌI dòng có thẻ, đo ảnh / hình vẽ so với khung .detail-sidebar-image.
 *   node tools/test-detail-images-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'detail-images-test-'));
const port = 9338;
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

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send('Page.reload', { ignoreCache: true });
  await delay(1500);

  const lines = (await send('Runtime.evaluate', { expression: `[...document.querySelectorAll('[data-line-id]')].map(b => b.dataset.lineId)`, returnByValue: true })).result.value;
  const report = {};
  for (const [width, height, label] of [[1440, 1000, 'desktop'], [390, 844, 'mobile']]) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send('Page.reload', { ignoreCache: true });
  await delay(1500);
  for (const line of lines) {
    const evaluated = await send('Runtime.evaluate', {
      expression: `(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        document.querySelector('[data-line-id="${line}"]').click(); await wait(400);
        const visible = () => [...document.querySelectorAll('.material-card .material-image')].filter(e => e.offsetParent);
        const total = visible().length, bad = [];
        let checked = 0;
        for (let i = 0; i < total; i += 1) {
          visible()[i]?.click(); await wait(120);
          const d = [...document.querySelectorAll('dialog')].find(x => x.open);
          if (!d) continue;
          checked += 1;
          const box = d.querySelector('.detail-sidebar-image');
          const media = box && [...box.querySelectorAll('img, svg')].find(m => !m.closest('svg') || m.tagName === 'svg');
          if (media && media.tagName === 'IMG' && !media.complete) await new Promise(r => { media.addEventListener('load', r, { once: true }); media.addEventListener('error', r, { once: true }); setTimeout(r, 1500); });
          if (box && media) {
            const B = box.getBoundingClientRect(), M = media.getBoundingClientRect();
            const over = Math.max(B.left - M.left, M.right - B.right, B.top - M.top, M.bottom - B.bottom);
            if (over > 1) bad.push({ title: (d.querySelector('h2')?.textContent || '').trim().slice(0, 50), over: Math.round(over), box: [Math.round(B.width), Math.round(B.height)], media: [Math.round(M.width), Math.round(M.height)], boxClass: box.className, mediaClass: String(media.className.baseVal ?? media.className) });
          }
          d.close(); history.replaceState(null, '', location.pathname + location.search); await wait(30);
        }
        return { total, checked, overflow: bad.length, samples: bad.slice(0, 3) };
      })()`,
      awaitPromise: true,
      returnByValue: true
    });
    const value = evaluated.result.value;
    assert.ok(value && !evaluated.exceptionDetails, `${line}: ${JSON.stringify(evaluated.exceptionDetails || evaluated.result).slice(0, 400)}`);
    if (value.total) report[`${label} ${line}`] = value;
  }
  }
  const overflowing = Object.entries(report).filter(([, value]) => value.overflow);
  console.log(Object.entries(report).map(([line, value]) => `${line}: ${value.checked}/${value.total} detail dialogs, overflow ${value.overflow}`).join(String.fromCharCode(10)));
  if (overflowing.length) console.log(JSON.stringify(Object.fromEntries(overflowing.map(([line, value]) => [line, value.samples])), null, 1));
  for (const [line, value] of Object.entries(report)) {
    assert.equal(value.checked, value.total, `${line}: every product card opens a detail dialog`);
    assert.equal(value.overflow, 0, `${line}: ${value.overflow} detail images overflow their frame`);
  }
  socket.close();
  console.log('PASS no detail image overflows its frame (' + Object.values(report).reduce((n, v) => n + v.checked, 0) + ' products)');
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
