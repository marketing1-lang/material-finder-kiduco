'use strict';

/*
 * Phớt cách li ổ trục (Chrome headless, cổng 9339): dòng hiện trong app, ảnh thật của hãng,
 * lọc theo đường kính trục dùng dải cỡ hãng công bố, áp suất không công bố không bị ghi thành "khí quyển".
 *   node tools/test-bearing-isolator-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'bearing-isolator-test-'));
const port = 9339;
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

  const evaluated = await send('Runtime.evaluate', {
    expression: `(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      document.querySelector('[data-line-id="bearing_isolator"]').click(); await wait(500);
      const host = document.getElementById('bearingIsolatorResults');
      const cards = () => [...host.querySelectorAll('#bearingCards .material-card')];
      const out = {
        resultsVisible: !host.hidden,
        filtersVisible: !document.getElementById('bearingIsolatorFilters').hidden,
        planned: !!document.getElementById('linePlaceholder') && !document.getElementById('linePlaceholder').hidden,
        cardCount: cards().length,
        cardsWithPhoto: cards().filter(c => c.querySelector('.material-image img[src^="data:image/webp"]')).length,
        drawnVisuals: host.querySelectorAll('.material-image svg').length,
        compareButtons: host.querySelectorAll('#bearingCards [data-compare-id]').length
      };
      const shaft = document.getElementById('bearing-shaft');
      if (shaft) { shaft.value = '200'; shaft.dispatchEvent(new Event('input', { bubbles: true })); await wait(200); }
      out.shaft200 = cards().map(c => c.querySelector('h3').textContent.trim());
      document.getElementById('resetBtn').click(); await wait(300);
      out.afterReset = cards().length;
      const openDetail = async name => {
        const card = cards().find(c => c.querySelector('h3').textContent.includes(name));
        if (!card) return { open: false };
        card.querySelector('.material-image').click(); await wait(300);
        const d = host.querySelector('#bearingDetailDialog');
        const cell = label => [...d.querySelectorAll('tr')].find(r => label.test(r.querySelector('th')?.textContent || ''))?.querySelector('td')?.textContent.trim();
        const res = { open: d.open, sidebarPhoto: !!d.querySelector('.detail-sidebar-image img'), pressure: cell(/Áp suất/), shaftRange: cell(/Dải cỡ trục/) };
        d.close(); return res;
      };
      out.micro = await openDetail('MICRO-TEC');
      out.pur = await openDetail('PUR-GARD');
      return out;
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  const r = evaluated.result.value;
  assert.ok(r && !evaluated.exceptionDetails, JSON.stringify(evaluated.exceptionDetails || evaluated.result).slice(0, 800));
  assert.equal(r.resultsVisible, true, 'bearing isolator results are shown');
  assert.equal(r.filtersVisible, true, 'bearing isolator filters are shown');
  assert.equal(r.planned, false, 'line is active, not a planned placeholder');
  assert.equal(r.cardCount, 7, 'all 7 KLOZURE lines');
  assert.equal(r.cardsWithPhoto, 7, 'every card shows the manufacturer photo (embedded)');
  assert.equal(r.drawnVisuals, 0, 'no drawn illustrations');
  assert.equal(r.compareButtons, 7, 'every card has a compare button');
  assert.ok(!r.shaft200.some(n => /SGi/.test(n)), 'shaft 200 mm excludes SGi (22,2–152,4 mm)');
  assert.ok(r.shaft200.some(n => /ISO-GARD/.test(n)), 'shaft 200 mm keeps ISO-GARD (to 279,4 mm)');
  assert.equal(r.afterReset, 7, 'reset shows all lines again');
  assert.equal(r.micro.open, true, 'MICRO-TEC II detail opens');
  assert.equal(r.micro.sidebarPhoto, true, 'detail shows the photo');
  assert.equal(r.micro.pressure, 'Chưa công bố', 'MICRO-TEC II pressure is not published');
  assert.match(r.micro.shaftRange || '', /22,2.*590,6 mm/, 'MICRO-TEC II shaft range');
  assert.match(r.pur.pressure || '', /khí quyển/i, 'PUR-GARD pressure is ambient');
  socket.close();
  console.log('PASS bearing isolator line: 7 lines with photos, shaft-range filter, compare, detail');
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

