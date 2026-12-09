'use strict';

/*
 * Dòng "Cáp xích công nghiệp" (Chrome headless, cổng 9343): 81 mã (76 CKS + 5 Kasin), lọc theo nhóm/dòng, lòng xích,
 * bán kính uốn, tốc độ theo giới hạn hãng công bố; hộp chi tiết chuẩn (nút xuất PDF), so sánh.
 *   node tools/test-cable-drag-chain-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'cable-ui-test-'));
const port = 9343;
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

// Chạy trong trang (chuyển thành chuỗi khi gửi qua CDP).
async function scenario() {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const menu = document.querySelector('[data-line-id="cable_drag_chain"]');
  const menuText = menu ? menu.textContent.replace(/\s+/g, ' ').trim() : '';
  menu.click(); await wait(500);
  const host = document.getElementById('cableResults');
  const filters = document.getElementById('cableFilters');
  const cards = () => [...host.querySelectorAll('#cableCards .material-card')];
  const models = () => cards().map(c => c.querySelector('h3').textContent.trim());
  const set = async (id, value) => { const el = document.getElementById(id); el.value = value; el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); await wait(150); };
  const reset = async () => { document.getElementById('resetBtn').click(); await wait(250); };
  const out = {
    menuText,
    resultsVisible: !!host && !host.hidden,
    filtersVisible: !!filters && !filters.hidden,
    planned: !!document.getElementById('linePlaceholder'),
    cardCount: cards().length,
    drawnVisuals: host.querySelectorAll('.material-image svg').length,
    cardsWithPhoto: cards().filter(c => c.querySelector('.material-image img[src^="data:image/webp"]')).length,
    compareButtons: host.querySelectorAll('#cableCards [data-compare-id]').length,
    outline: [...filters.querySelectorAll('.criteria-group-title, .gland-field > span')].map(el => (el.matches('.criteria-group-title') ? '# ' : '') + el.textContent.replace(/\s+/g, ' ').trim()),
    familyOptions: [...document.getElementById('cableFamily').options].slice(1).map(o => o.textContent.trim())
  };
  await set('cableFamily', 'conveyor-chain'); out.conveyor = models(); out.seriesAfterFamily = document.getElementById('cableSeries').options.length - 1; await reset();
  await set('cableSeries', 'steel'); out.steel = cards().length; await reset();
  await set('cableHeight', '200'); out.height200 = models(); await reset();
  await set('cableSpeed', '8'); out.speed8 = models(); await reset();
  await set('cableWidth', '1200'); out.width1200 = models(); await reset();
  await set('cableRadius', '1200'); out.radius1200 = models(); await reset();
  const search = document.getElementById('cableSearch');
  search.value = 'X348'; search.dispatchEvent(new Event('input', { bubbles: true })); await wait(150); out.searchX348 = models(); await reset();
  out.afterReset = cards().length;

  const open = async (pattern) => { cards().find(c => pattern.test(c.querySelector('h3').textContent)).querySelector('.material-image').click(); await wait(400); return host.querySelector('#cableDetailDialog'); };
  const cell = (d, pattern) => [...d.querySelectorAll('tr')].find(r => pattern.test(r.querySelector('th')?.textContent || ''))?.querySelector('td')?.textContent.trim();
  let d = await open(/CK40 A —/);
  out.ck40 = {
    open: d.open, frame: d.classList.contains('detail-dialog'),
    sections: [...d.querySelectorAll('.profile-section-card > summary')].map(s => s.textContent.replace(/^\d+/, '').trim()),
    temp: cell(d, /Nhiệt độ làm việc/),
    configRows: d.querySelectorAll('.cable-config-table tbody tr').length,
    pdfButton: !!d.querySelector('.detail-sidebar [data-detail-pdf]'),
    docs: d.querySelectorAll('.detail-sidebar a[href^="https://www.cks.com.tr"]').length
  };
  d.querySelector('[data-cable-close]').click(); await wait(100); out.ck40.closed = !d.open;
  d = await open(/CS180 B —/);
  out.cs180bHole = cell(d, /^Đường kính lỗ luồn cáp lớn nhất/);
  d.querySelector('[data-cable-close]').click(); await wait(100);
  d = await open(/X678/);
  out.x678 = { pitch: cell(d, /^Bước xích$/), note: d.textContent.includes('102,4') };
  d.querySelector('[data-cable-close]').click(); await wait(100);
  d = await open(/Caterpillar/);
  out.caterpillar = d.textContent.includes('chưa công bố thông số');
  d.querySelector('[data-cable-close]').click(); await wait(100);

  const isCompare = el => el.offsetParent && el.closest('.material-card') && /So sánh/.test(el.textContent) && el.getAttribute('aria-pressed') !== 'true' && !el.classList.contains('selected');
  for (let k = 0; k < 2; k += 1) { const b = [...host.querySelectorAll('.material-card button')].filter(isCompare)[0]; b.click(); await wait(200); }
  [...document.querySelectorAll('.compare-tray button, button')].find(b => b.offsetParent && !b.closest('.material-card') && /So sánh đã chọn/.test(b.textContent))?.click(); await wait(400);
  const cmp = [...document.querySelectorAll('dialog.comparison-dialog')].find(x => x.open);
  out.compare = cmp ? { title: cmp.querySelector('.modal-heading h2')?.textContent.trim(), columns: cmp.querySelectorAll('table thead th').length - 1, pdf: !!cmp.querySelector('[data-compare-pdf]') } : null;
  cmp?.close();
  return out;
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

  const evaluated = await send('Runtime.evaluate', { expression: `(${scenario.toString()})()`, awaitPromise: true, returnByValue: true });
  const r = evaluated.result.value;
  assert.ok(r && !evaluated.exceptionDetails, JSON.stringify(evaluated.exceptionDetails || evaluated.result).slice(0, 800));
  assert.match(r.menuText, /81 mã/, `menu shows 81 records: ${r.menuText}`);
  assert.equal(r.resultsVisible, true, 'results shown');
  assert.equal(r.filtersVisible, true, 'filters shown');
  assert.equal(r.planned, false, 'line is active, not a placeholder');
  assert.equal(r.cardCount, 81, 'all 81 records shown');
  assert.equal(r.drawnVisuals, 0, 'no drawn illustrations');
  assert.equal(r.cardsWithPhoto, 79, 'photos embedded for 79 records');
  assert.equal(r.compareButtons, 81, 'every card has a compare button');
  assert.deepEqual(r.outline, ['# Loại xích', 'Nhóm sản phẩm', 'Dòng / loại xích', 'Kiểu kết cấu', '# Điều kiện lắp đặt (cáp xích dẫn cáp)', 'Chiều cao trong cần có (mm)', 'Chiều rộng trong cần có (mm)', 'Bán kính uốn tối thiểu (mm)', 'Tốc độ di chuyển (m/s)', '# Hãng và tồn kho', 'Hãng sản xuất', 'Tình trạng tồn kho'], 'criteria panel layout');
  assert.deepEqual(r.familyOptions, ['Cáp xích dẫn cáp (76)', 'Xích tải (5)']);
  assert.equal(r.conveyor.length, 5, 'conveyor-chain family keeps the 5 Kasin chains');
  assert.equal(r.seriesAfterFamily, 4, 'series list narrows to the 4 Kasin chain types');
  assert.equal(r.steel, 22, '22 CKS steel variants');
  assert.ok(r.height200.length >= 1 && r.height200.every(n => /CS250/.test(n)), `inner height 200 keeps only CS250 (published 250): ${r.height200}`);
  assert.ok(r.speed8.length && r.speed8.every(n => /CK(07|10|15|18|20|24|34|41) /.test(n)), `8 m/s keeps light-series chains only: ${r.speed8}`);
  assert.ok(r.width1200.length && r.width1200.every(n => /CS(180|250)/.test(n)), `1200 mm width keeps only big steel chains: ${r.width1200}`);
  assert.ok(r.radius1200.length && r.radius1200.every(n => /CS(180|250) [ABK]/.test(n)) && r.radius1200.length === 5, `radius 1200 keeps CS180 A/K/B and CS250 A/B (radii to 1400): ${r.radius1200}`);
  assert.equal(r.cs180bHole, '160', 'B variants show the largest cable hole');
  assert.ok(r.searchX348.length === 1 && /X348/.test(r.searchX348[0]), `search finds X348: ${r.searchX348}`);
  assert.equal(r.afterReset, 81, 'reset shows everything again');
  assert.equal(r.ck40.open, true, 'detail opens');
  assert.equal(r.ck40.frame, true, 'shared detail-dialog frame');
  assert.deepEqual(r.ck40.sections, ['Nhận dạng', 'Thông số kỹ thuật', 'Bảng kích thước theo mã', 'Bảng bán kính uốn', 'Ứng dụng và ghi chú', 'Nguồn dữ liệu']);
  assert.equal(r.ck40.temp, '-30 … +130 °C');
  assert.ok(r.ck40.configRows >= 2, `CK40 A size table: ${r.ck40.configRows}`);
  assert.equal(r.ck40.pdfButton, true, 'technical-document PDF button in the sidebar');
  assert.ok(r.ck40.docs >= 1, 'manufacturer page link');
  assert.equal(r.ck40.closed, true, 'detail closes');
  assert.equal(r.x678.pitch, '153,2 mm', 'manufacturer pitch');
  assert.equal(r.x678.note, true, 'KIDUCO pitch conflict note shown');
  assert.equal(r.caterpillar, true, 'caterpillar says no published specs');
  assert.ok(r.compare, 'comparison opens');
  assert.equal(r.compare.title, 'So sánh cáp xích công nghiệp');
  assert.equal(r.compare.columns, 2, 'two products compared');
  assert.equal(r.compare.pdf, true, 'comparison PDF button');
  socket.close();
  console.log('PASS cable drag chain line: 81 records (CKS + Kasin), family / size / radius / speed filters, detail with size tables, compare, PDF buttons');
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
