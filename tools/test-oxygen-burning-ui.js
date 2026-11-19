'use strict';

/*
 * Dòng "Thiết bị đốt oxy & An toàn oxy" (Chrome headless, cổng 9342): dòng hiện trong app với 21 thiết bị BEDA,
 * bộ lọc chủng loại / áp suất / đầu nối theo giới hạn hãng công bố, hộp chi tiết chuẩn (có nút xuất PDF), so sánh.
 *   node tools/test-oxygen-burning-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'oxygen-ui-test-'));
const port = 9342;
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
  await delay(2000);

  const evaluated = await send('Runtime.evaluate', {
    expression: `(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const menu = document.querySelector('[data-line-id="oxygen_burning_equipment"]');
      const menuText = menu ? menu.textContent.replace(/\\s+/g, ' ').trim() : '';
      menu.click(); await wait(500);
      const host = document.getElementById('oxygenResults');
      const filters = document.getElementById('oxygenFilters');
      const cards = () => [...host.querySelectorAll('#oxygenCards .material-card')];
      const models = () => cards().map(c => c.querySelector('h3').textContent.trim());
      const set = async (id, value) => { const el = document.getElementById(id); el.value = value; el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); await wait(150); };
      const reset = async () => { document.getElementById('resetBtn').click(); await wait(250); };
      const out = {
        menuText,
        resultsVisible: !!host && !host.hidden,
        filtersVisible: !!filters && !filters.hidden,
        planned: !!document.getElementById('linePlaceholder') && !document.getElementById('linePlaceholder').hidden,
        cardCount: cards().length,
        drawnVisuals: host.querySelectorAll('.material-image svg').length,
        cardsWithPhoto: cards().filter(c => c.querySelector('.material-image img[src^="data:image/webp"]')).length,
        compareButtons: host.querySelectorAll('#oxygenCards [data-compare-id]').length,
        outline: [...filters.querySelectorAll('.criteria-group-title, .gland-field > span')].map(el => (el.matches('.criteria-group-title') ? '# ' : '') + el.textContent.replace(/\\s+/g, ' ').trim()),
        typeOptions: [...document.getElementById('oxygenType').options].slice(1).map(o => o.textContent.trim()),
        connectionOptions: [...document.getElementById('oxygenConnection').options].slice(1).map(o => o.value)
      };
      await set('oxygenType', 'supply-line-shut-off-valve'); out.shutOff = cards().length; await reset();
      await set('oxygenPressure', '35'); out.pressure35 = models(); await reset();
      await set('oxygenConnection', 'G 1/2'); out.halfInch = models(); await reset();
      document.getElementById('oxygenSearch').value = 'DMX'; document.getElementById('oxygenSearch').dispatchEvent(new Event('input', { bubbles: true })); await wait(150); out.searchDmx = models(); await reset();
      out.afterReset = cards().length;

      const open = async (pattern) => { cards().find(c => pattern.test(c.querySelector('h3').textContent)).querySelector('.material-image').click(); await wait(400); return host.querySelector('#oxygenDetailDialog'); };
      let d = await open(/DMX/);
      out.dmx = {
        open: d.open, frame: d.classList.contains('detail-dialog'),
        sections: [...d.querySelectorAll('.profile-section-card > summary')].map(s => s.textContent.replace(/^\\d+/, '').trim()),
        output: [...d.querySelectorAll('tr')].find(r => /Áp suất đầu ra/.test(r.textContent))?.querySelector('td')?.textContent.trim(),
        configRows: d.querySelectorAll('.oxygen-config-table tbody tr').length,
        capacities: [...d.querySelectorAll('.oxygen-config-table tbody tr')].map(r => r.textContent),
        pdfButton: !!d.querySelector('.detail-sidebar [data-detail-pdf]'),
        docs: d.querySelectorAll('.detail-sidebar a[href^="https://beda.com"]').length
      };
      d.querySelector('[data-oxygen-close]').click(); await wait(100); out.dmx.closed = !d.open;
      d = await open(/Adapter/);
      out.adapterNote = d.textContent.includes('Hãng chưa công bố thông số kỹ thuật');
      d.querySelector('[data-oxygen-close]').click(); await wait(100);

      const isCompare = el => el.offsetParent && el.closest('.material-card') && /So sánh/.test(el.textContent) && el.getAttribute('aria-pressed') !== 'true' && !el.classList.contains('selected');
      for (let k = 0; k < 2; k += 1) { const b = [...host.querySelectorAll('.material-card button')].filter(isCompare)[0]; b.click(); await wait(200); }
      [...document.querySelectorAll('.compare-tray button, button')].find(b => b.offsetParent && !b.closest('.material-card') && /So sánh đã chọn/.test(b.textContent))?.click(); await wait(400);
      const cmp = [...document.querySelectorAll('dialog.comparison-dialog')].find(x => x.open);
      out.compare = cmp ? { title: cmp.querySelector('.modal-heading h2')?.textContent.trim(), columns: cmp.querySelectorAll('table thead th').length - 1, pdf: !!cmp.querySelector('[data-compare-pdf]') } : null;
      cmp?.close();
      return out;
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  const r = evaluated.result.value;
  assert.ok(r && !evaluated.exceptionDetails, JSON.stringify(evaluated.exceptionDetails || evaluated.result).slice(0, 800));
  assert.match(r.menuText, /21 sản phẩm/, `menu shows 21 products: ${r.menuText}`);
  assert.equal(r.resultsVisible, true, 'results shown');
  assert.equal(r.filtersVisible, true, 'filters shown');
  assert.equal(r.planned, false, 'line is active, not a placeholder');
  assert.equal(r.cardCount, 21, 'all 21 BEDA products shown');
  assert.equal(r.drawnVisuals, 0, 'no drawn illustrations');
  assert.equal(r.cardsWithPhoto, 20, 'manufacturer photos embedded for 20 products');
  assert.equal(r.compareButtons, 21, 'every card has a compare button');
  assert.deepEqual(r.outline, ['# Điều kiện lựa chọn', 'Chủng loại thiết bị', 'Áp suất oxy làm việc (bar)', 'Đầu nối (DIN EN 560)', '# Hãng và tồn kho', 'Hãng sản xuất', 'Tình trạng tồn kho'], 'criteria panel layout');
  assert.equal(r.typeOptions.length, 12, 'twelve equipment types');
  assert.deepEqual(r.connectionOptions, ['G 1/2', 'G 3/4', 'G 1', 'G 1 1/4'], 'connections in size order');
  assert.equal(r.shutOff, 6, 'six supply-line shut-off valves');
  assert.equal(r.pressure35.length, 16, `35 bar keeps the 40-bar devices only: ${r.pressure35}`);
  assert.ok(!r.pressure35.some(n => /Hose L[FM]|Connecting|Adapter|Packed/i.test(n)), '30-bar hoses and unpublished pressures are excluded at 35 bar');
  assert.ok(r.halfInch.length === 1 && /TX-12/.test(r.halfInch[0]), `G 1/2 → only hose reel TX-12: ${r.halfInch}`);
  assert.ok(r.searchDmx.length === 1 && /DMX/.test(r.searchDmx[0]), 'search finds DMX');
  assert.equal(r.afterReset, 21, 'reset shows everything again');
  assert.equal(r.dmx.open, true, 'detail opens');
  assert.equal(r.dmx.frame, true, 'shared detail-dialog frame');
  assert.deepEqual(r.dmx.sections, ['Nhận dạng', 'Thông số kỹ thuật', 'Cấu hình theo cỡ ống thổi', 'Ứng dụng và đặc điểm', 'Nguồn dữ liệu']);
  assert.equal(r.dmx.output, '3–16', 'output pressure range');
  assert.equal(r.dmx.configRows, 3, 'three DMX configurations');
  assert.ok(r.dmx.capacities.some(t => /2\.000|2000/.test(t) && /G 1 1\/4/.test(t)), 'largest DMX: 2000 Nm³/h with G 1 1/4');
  assert.equal(r.dmx.pdfButton, true, 'technical-document PDF button in the sidebar');
  assert.ok(r.dmx.docs >= 1, 'manufacturer page link');
  assert.equal(r.dmx.closed, true, 'detail closes');
  assert.equal(r.adapterNote, true, 'adapter says the manufacturer publishes no specs');
  assert.ok(r.compare, 'comparison opens');
  assert.equal(r.compare.title, 'So sánh thiết bị đốt oxy');
  assert.equal(r.compare.columns, 2, 'two products compared');
  assert.equal(r.compare.pdf, true, 'comparison PDF button');
  socket.close();
  console.log('PASS oxygen burning line: 21 BEDA products, type / pressure / connection filters, detail with configurations, compare, PDF buttons');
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
