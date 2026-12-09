'use strict';

/* Locking assembly trong Material-Finder.html (Chrome headless). Run: node tools/test-locking-assembly-ui.js */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const database = require('../database/catalogs/industrial/locking-assembly/products.json');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'locking-assembly-ui-test-'));
const port = 9341;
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
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      document.querySelector('[data-line-id="locking_assembly"]').click(); await wait(500);
      const host = document.getElementById('lockingAssemblyResults');
      const filters = document.getElementById('lockingAssemblyFilters');
      const out = {
        resultsVisible: !!host && !host.hidden,
        filtersVisible: !!filters && !filters.hidden,
        planned: !!document.getElementById('linePlaceholder'),
        lineLabel: document.getElementById('currentLineLabel').textContent.trim()
      };
      if (!host || !filters || host.hidden || filters.hidden) return out;
      const cards = () => [...host.querySelectorAll('#lockingAssemblyCards .material-card')];
      const names = () => cards().map(card => card.querySelector('h3').textContent.trim());
      const set = async (id, value) => { const element = document.getElementById(id); element.value = value; element.dispatchEvent(new Event(element.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); element.dispatchEvent(new Event('change', { bubbles: true })); await wait(180); };
      const reset = async () => { document.getElementById('resetBtn').click(); await wait(250); };
      Object.assign(out, {
        cardCount: cards().length,
        drawnVisuals: host.querySelectorAll('.material-image svg').length,
        compareButtons: host.querySelectorAll('#lockingAssemblyCards [data-compare-id]').length,
        outline: [...filters.querySelectorAll('.criteria-group-title, .gland-field > span')].map(element => (element.matches('.criteria-group-title') ? '# ' : '') + element.textContent.replace(/\\s+/g, ' ').trim())
      });
      await set('lockingAssemblyBrand', 'KTR'); out.ktr = cards().length; await reset();
      await set('lockingAssemblyBrand', 'KTR'); await set('lockingAssemblyType', 'external-shrink-disc'); out.external = cards().length; await reset();
      const torqueExample = document.getElementById('lockingAssemblyTorque').placeholder;
      await set('lockingAssemblyBrand', 'KTR'); await set('lockingAssemblyTorque', torqueExample); out.torqueExample = { value: torqueExample, names: names() }; await reset();
      await set('lockingAssemblyBrand', 'KTR'); await set('lockingAssemblyTorque', '2000000'); out.torque2m = names(); await reset();
      await set('lockingAssemblyBrand', 'KTR'); await set('lockingAssemblyTemperature', '161'); out.temp161 = cards().length; await reset();
      await set('lockingAssemblyAxial', 'false'); await set('lockingAssemblyBrand', 'KTR'); out.ktrNoShift = cards().length; await reset();
      await set('lockingAssemblyBrand', 'MAV'); await set('lockingAssemblyShaft', '50'); await set('lockingAssemblyTorque', '3000');
      const sizedCard = cards().find(item => item.dataset.productId === 'mav-2500');
      out.sized = { mav3505: cards().some(item => item.dataset.productId === 'mav-3505'), fit: sizedCard?.querySelector('.nozzle-limits').textContent };
      sizedCard.querySelector('.material-image').click(); await wait(300);
      out.sized.highlight = [...host.querySelectorAll('#lockingAssemblyDetailDialog tr.is-highlight')].map(row => row.cells[0].textContent);
      host.querySelector('[data-locking-assembly-close]').click(); await reset();
      out.afterReset = cards().length;
      const card = cards().find(item => item.dataset.productId === 'ktr-clampex-ktr-100');
      card.querySelector('.material-image').click(); await wait(300);
      const dialog = host.querySelector('#lockingAssemblyDetailDialog');
      out.detail = {
        open: dialog.open,
        frame: dialog.classList.contains('detail-dialog'),
        sections: [...dialog.querySelectorAll('.profile-section-card > summary')].map(summary => summary.textContent.replace(/^\\d+/, '').trim()),
        torque: [...dialog.querySelectorAll('tr')].find(row => /Mô-men truyền/.test(row.textContent))?.querySelector('td')?.textContent.trim(),
        docs: dialog.querySelectorAll('.detail-sidebar a[href^="http"]').length
      };
      dialog.querySelector('[data-locking-assembly-close]').click(); await wait(100); out.detail.closed = !dialog.open;
      const compareButtons = [...host.querySelectorAll('#lockingAssemblyCards [data-compare-id]')].slice(0, 2);
      compareButtons.forEach(button => button.click()); await wait(200);
      out.switching = { traysBefore: host.querySelectorAll('.compare-tray').length };
      document.querySelector('[data-line-id="seal"]').click(); await wait(250);
      out.switching.otherLineClear = host.hidden && !document.getElementById('sealResults').hidden && !host.querySelector('dialog.comparison-dialog[open]');
      document.querySelector('[data-line-id="locking_assembly"]').click(); await wait(250);
      document.querySelector('[data-line-id="seal"]').click(); await wait(250);
      document.querySelector('[data-line-id="locking_assembly"]').click(); await wait(250);
      out.switching.traysAfter = host.querySelectorAll('.compare-tray').length;
      out.switching.resultsVisible = !host.hidden;
      return out;
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  const result = evaluated.result.value;
  assert.ok(result && !evaluated.exceptionDetails, JSON.stringify(evaluated.exceptionDetails || evaluated.result).slice(0, 800));
  assert.equal(result.resultsVisible, true, 'locking assembly results shown');
  assert.equal(result.filtersVisible, true, 'locking assembly filters shown');
  assert.equal(result.planned, false, 'line is active, not a placeholder');
  assert.equal(result.lineLabel, 'Khóa trục côn');
  assert.equal(result.cardCount, database.length, 'every database record shown after reset');
  assert.equal(result.drawnVisuals, 0, 'no invented SVG product illustrations');
  assert.equal(result.compareButtons, database.length, 'every card has compare control');
  assert.deepEqual(result.outline, ['# Điều kiện lựa chọn', 'Đường kính trục (mm)', 'Mô-men yêu cầu (Nm)', 'Nhiệt độ làm việc (°C)', 'Kiểu khóa', 'Dịch chuyển dọc trục khi lắp', '# Hãng và tồn kho', 'Hãng sản xuất', 'Tình trạng tồn kho']);
  assert.equal(result.ktr, 14, 'KTR brand filter keeps the 14 CLAMPEX families');
  assert.equal(result.external, 2, 'two KTR external shrink discs before other brands publish this type');
  assert.equal(result.torqueExample.value, '2000', 'displayed torque example is parsed as two thousand Nm');
  for (const undersized of ['CLAMPEX® KTR 105', 'CLAMPEX® KTR 131', 'CLAMPEX® KTR 225']) assert.ok(!result.torqueExample.names.includes(undersized), `${undersized} is below the displayed 2,000 Nm example`);
  assert.deepEqual(result.torque2m, ['CLAMPEX® KTR 100', 'CLAMPEX® KTR 620'], '2,000,000 Nm keeps only families with sufficient published maximum');
  assert.equal(result.temp161, 0, 'unknown or insufficient temperature limits do not pass');
  assert.equal(result.ktrNoShift, 5, 'KTR axial-shift false filter');
  assert.equal(result.sized.mav3505, false, 'MAV 3505 has a 50 mm size but only 660 Nm');
  assert.match(result.sized.fit, /50 x 90/, 'card names the size that meets shaft and torque');
  assert.deepEqual(result.sized.highlight, ['50 x 90'], 'detail highlights only the fitting size');
  assert.equal(result.afterReset, database.length, 'global reset clears locking assembly criteria');
  assert.deepEqual(result.detail.sections, ['Nhận dạng', 'Thông số lựa chọn', 'Bảng kích thước và mô-men', 'Đặc điểm và ứng dụng', 'Nguồn dữ liệu']);
  assert.equal(result.detail.open, true);
  assert.equal(result.detail.frame, true);
  assert.match(result.detail.torque, /260.*3[.]017[.]100 Nm/);
  assert.ok(result.detail.docs >= 1, 'manufacturer documents shown');
  assert.equal(result.detail.closed, true, 'detail closes');
  assert.equal(result.switching.traysBefore, 1, 'one locking assembly comparison tray');
  assert.equal(result.switching.otherLineClear, true, 'switching away hides locking UI and closes its comparison');
  assert.equal(result.switching.traysAfter, 1, 'repeated switching does not duplicate the comparison tray');
  assert.equal(result.switching.resultsVisible, true, 'locking results return after repeated switching');
  socket.close();
  console.log(`PASS locking assembly UI (${database.length} products)`);
}

run()
  .catch(error => { console.error(error.stack || error.message); process.exitCode = 1; })
  .finally(() => {
    chrome.kill();
    try { fs.rmSync(profilePath, { recursive: true, force: true }); } catch {}
  });
