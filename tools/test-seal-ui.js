'use strict';

/*
 * Dòng "Phớt làm kín" (Chrome headless, cổng 9340): dòng hiện trong app, bộ lọc STAMP + tốc độ theo giới hạn hãng công bố,
 * mã ngừng sản xuất có nhãn, hộp chi tiết và so sánh theo khuôn chung.
 *   node tools/test-seal-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'seal-ui-test-'));
const port = 9340;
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
      document.querySelector('[data-line-id="seal"]').click(); await wait(500);
      const host = document.getElementById('sealResults');
      const filters = document.getElementById('sealFilters');
      const cards = () => [...host.querySelectorAll('#sealCards .material-card')];
      const names = () => cards().map(c => c.querySelector('h3').textContent.trim());
      const set = async (id, value) => { const el = document.getElementById(id); el.value = value; el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); await wait(150); };
      const reset = async () => { document.getElementById('resetBtn').click(); await wait(250); };
      const out = {
        resultsVisible: !!host && !host.hidden,
        filtersVisible: !!filters && !filters.hidden,
        planned: !!document.getElementById('linePlaceholder'),
        lineLabel: document.getElementById('currentLineLabel').textContent.trim(),
        cardCount: cards().length,
        drawnVisuals: host ? host.querySelectorAll('.material-image svg').length : -1,
        cardsWithPhoto: cards().filter(c => c.querySelector('.material-image img[src^="data:image/webp"]')).length,
        compareButtons: host ? host.querySelectorAll('#sealCards [data-compare-id]').length : -1,
        outline: [...filters.querySelectorAll('.criteria-group-title, .gland-field > span')].map(el => (el.matches('.criteria-group-title') ? '# ' : '') + el.textContent.replace(/\\s+/g, ' ').trim()),
        deprecatedBadge: cards().find(c => /9220/.test(c.textContent))?.querySelector('.seal-status-badge')?.textContent.trim()
      };
      await set('sealType', 'Phớt cơ khí'); out.mechanical = cards().length; await reset();
      await set('sealTemperature', '300'); out.temp300 = names(); await reset();
      await set('sealPressure', '100'); out.pressure100 = names(); await reset();
      await set('sealSpeed', '30'); out.speed30 = names(); await reset();
      await set('sealShaft', '1000'); out.shaft1000 = names(); await reset();
      out.afterReset = cards().length;
      const card = cards().find(c => /Model 64 /.test(c.textContent) || /Model 64$/.test(c.querySelector('h3').textContent.trim()) || /Model 64\\b/.test(c.querySelector('h3').textContent));
      card.querySelector('.material-image').click(); await wait(300);
      const d = host.querySelector('#sealDetailDialog');
      out.detail = { open: d.open, frame: d.classList.contains('detail-dialog'), sections: [...d.querySelectorAll('.profile-section-card > summary')].map(s => s.textContent.replace(/^\\d+/, '').trim()), speed: [...d.querySelectorAll('tr')].find(r => /Vận tốc bề mặt/.test(r.textContent))?.querySelector('td')?.textContent.trim(), docs: d.querySelectorAll('.detail-sidebar a[href^="http"]').length };
      d.querySelector('[data-seal-close]')?.click(); await wait(100); out.detail.closed = !d.open;
      return out;
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  const r = evaluated.result.value;
  assert.ok(r && !evaluated.exceptionDetails, JSON.stringify(evaluated.exceptionDetails || evaluated.result).slice(0, 800));
  assert.equal(r.resultsVisible, true, 'seal results shown');
  assert.equal(r.filtersVisible, true, 'seal filters shown');
  assert.equal(r.planned, false, 'line is active, not a placeholder');
  assert.equal(r.cardCount, 46, 'all 46 seal records shown');
  assert.equal(r.drawnVisuals, 0, 'no drawn illustrations');
  assert.equal(r.cardsWithPhoto, 34, 'manufacturer photos embedded for 34 records');
  assert.equal(r.compareButtons, 46, 'every card has a compare button');
  assert.deepEqual(r.outline, ['# Điều kiện làm việc · STAMP + tốc độ', 'Đường kính trục (mm)', 'Nhiệt độ làm việc (°C)', 'Loại phớt', 'Áp suất làm việc (bar)', 'Vận tốc bề mặt (m/s)', '# Yêu cầu bổ sung', 'Vật liệu', '# Hãng và tồn kho', 'Hãng sản xuất', 'Tình trạng tồn kho'], 'criteria panel layout');
  assert.equal(r.deprecatedBadge, 'Ngừng sản xuất', 'discontinued GARTHANE 9220 is flagged');
  assert.equal(r.mechanical, 13, 'seal type filter');
  assert.ok(r.temp300.length === 2 && r.temp300.some(n => /Model 58/.test(n)) && r.temp300.some(n => /Style 65/.test(n)), `300 °C keeps only Model 58 (871 °C) and Style 65 (425 °C): ${r.temp300}`);
  assert.ok(r.pressure100.length === 1 && /9220/.test(r.pressure100[0]), `100 bar keeps only Style 9220 (242 bar): ${r.pressure100}`);
  assert.ok(r.speed30.length === 1 && /64/.test(r.speed30[0]), `30 m/s keeps only Model 64 (35,6 m/s): ${r.speed30}`);
  assert.ok(r.shaft1000.some(n => /Model 26\b/.test(n)) && !r.shaft1000.some(n => /GMP-II|SYNTRON/i.test(n)), `shaft 1000 mm keeps Model 26 (to 1524) and drops GMP-II / SYNTRON (to ~100): ${r.shaft1000}`);
  assert.equal(r.afterReset, 46, 'reset shows everything again');
  assert.equal(r.detail.open, true, 'detail opens');
  assert.equal(r.detail.frame, true, 'detail uses the shared detail-dialog frame');
  assert.deepEqual(r.detail.sections, ['Nhận dạng', 'Giới hạn vận hành', 'Vật liệu và ứng dụng', 'Nguồn dữ liệu']);
  assert.match(r.detail.speed || '', /35,6 m\/s/, 'surface speed shown in detail');
  assert.ok(r.detail.docs >= 1, 'manufacturer document links in sidebar');
  assert.equal(r.detail.closed, true, 'detail closes');
  socket.close();
  console.log('PASS seal line: 46 records, STAMP + speed filters, deprecated flag, detail, compare');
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
