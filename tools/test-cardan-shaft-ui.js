'use strict';

/*
 * Dòng "Khớp nối Cardan" (Chrome headless, cổng 9345): 17 dòng (UJ Tech, MAUD, MAINA, Green Gear), lọc theo kiểu khớp,
 * mô-men, góc lệch; hộp chi tiết có bảng thông số theo cỡ (catalogue UJ Tech), nút PDF, so sánh.
 *   node tools/test-cardan-shaft-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'cardan-ui-test-'));
const port = 9345;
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
  for (let i = 0; i < 50 && !document.querySelector('[data-line-id="cardan_shaft"]'); i += 1) await wait(200); // trang ~27 MB tải chậm
  const menu = document.querySelector('[data-line-id="cardan_shaft"]');
  const menuText = menu ? menu.textContent.replace(/\s+/g, ' ').trim() : '';
  menu.click(); await wait(500);
  const host = document.getElementById('cardanResults');
  const filters = document.getElementById('cardanFilters');
  const cards = () => [...host.querySelectorAll('#cardanCards .material-card')];
  const models = () => cards().map(c => c.querySelector('h3').textContent.trim());
  const set = async (id, value) => { const el = document.getElementById(id); el.value = value; el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); await wait(150); };
  const reset = async () => { document.getElementById('resetBtn').click(); await wait(250); };
  const out = {
    menuText,
    resultsVisible: !!host && !host.hidden,
    filtersVisible: !!filters && !filters.hidden,
    planned: !!document.getElementById('linePlaceholder') && !document.getElementById('linePlaceholder').hidden,
    cardCount: cards().length,
    cardsWithPhoto: cards().filter(c => c.querySelector('.material-image img[src^="data:image/webp"]')).length,
    compareButtons: host.querySelectorAll('#cardanCards [data-compare-id]').length,
    outline: [...filters.querySelectorAll('.criteria-group-title, .gland-field > span')].map(el => (el.matches('.criteria-group-title') ? '# ' : '') + el.textContent.replace(/\s+/g, ' ').trim()),
    jointOptions: [...document.getElementById('cardanJoint').options].slice(1).map(o => o.textContent.trim())
  };
  await set('cardanJoint', 'bearing'); out.bearing = cards().length; await reset();
  await set('cardanJoint', ''); out.generic = cards().length; await reset();
  await set('cardanTorque', '100000'); out.torque100k = models(); await reset();
  await set('cardanAngle', '20'); out.angle20 = models(); await reset();
  const search = document.getElementById('cardanSearch');
  search.value = 'UL150'; search.dispatchEvent(new Event('input', { bubbles: true })); await wait(150); out.searchUl150 = models(); await reset();
  out.afterReset = cards().length;

  const open = async (pattern) => { cards().find(c => pattern.test(c.querySelector('h3').textContent)).querySelector('.material-image').click(); await wait(400); return host.querySelector('#cardanDetailDialog'); };
  const cell = (d, pattern) => [...d.querySelectorAll('tr')].find(r => pattern.test(r.querySelector('th')?.textContent || ''))?.querySelector('td')?.textContent.trim();
  let d = await open(/UT Type/);
  out.ut = {
    open: d.open, frame: d.classList.contains('detail-dialog'),
    sections: [...d.querySelectorAll('.profile-section-card > summary')].map(s => s.textContent.replace(/^\d+/, '').trim()),
    tcs: cell(d, /giới hạn chức năng/), angle: cell(d, /Góc lệch/),
    // Bảng dạng catalogue: thông số theo hàng, cỡ theo cột.
    sizeRows: d.querySelectorAll('.cardan-size-table thead th').length - 1,
    ut225: (() => {
      const heads = [...d.querySelectorAll('.cardan-size-table thead th')].map(th => th.textContent.trim());
      const col = heads.indexOf('UT225');
      const cellOf = label => [...d.querySelectorAll('.cardan-size-table tbody tr')].find(tr => tr.querySelector('th')?.textContent.trim() === label)?.children[col]?.textContent.trim();
      return col < 0 ? '' : ['UT225', cellOf('β (angle) °'), cellOf('S (tube) mm'), cellOf('A (flange) mm')].join(' | ');
    })(),
    pdfButton: !!d.querySelector('.detail-sidebar [data-detail-pdf]'),
    primary: d.querySelector('.detail-sidebar a.primary-button')?.textContent.trim()
  };
  d.querySelector('[data-cardan-close]').click(); await wait(100); out.ut.closed = !d.open;
  d = await open(/General Industrial/);
  out.maud = { torque: cell(d, /Mô-men danh định/), diameter: cell(d, /Đường kính quay/) };
  d.querySelector('[data-cardan-close]').click(); await wait(100);

  const isCompare = el => el.offsetParent && el.closest('.material-card') && /So sánh/.test(el.textContent) && el.getAttribute('aria-pressed') !== 'true' && !el.classList.contains('selected');
  for (let k = 0; k < 2; k += 1) { const b = [...host.querySelectorAll('.material-card button')].filter(isCompare)[0]; b.click(); await wait(200); }
  [...document.querySelectorAll('.compare-tray button, button')].find(b => b.offsetParent && !b.closest('.material-card') && /So sánh đã chọn/.test(b.textContent))?.click(); await wait(400);
  const cmp = [...document.querySelectorAll('dialog.comparison-dialog')].find(x => x.open);
  out.compare = cmp ? { title: cmp.querySelector('.modal-heading h2')?.textContent.trim(), columns: cmp.querySelectorAll('table thead th').length - 1, pdf: !!cmp.querySelector('[data-compare-pdf]') } : null;
  cmp?.close();
  return out;
}

function check(r) {
  assert.match(r.menuText, /22 sản phẩm/, `menu shows 22 products: ${r.menuText}`);
  assert.equal(r.resultsVisible, true, 'results shown');
  assert.equal(r.filtersVisible, true, 'filters shown');
  assert.equal(r.planned, false, 'line is active, not a placeholder');
  assert.equal(r.cardCount, 22, 'all 22 Cardan families shown');
  assert.equal(r.cardsWithPhoto, 13, 'drawings / photos embedded for 13 families');
  assert.equal(r.compareButtons, 22, 'every card has a compare button');
  assert.deepEqual(r.outline, ['# Điều kiện lựa chọn', 'Kiểu khớp / dòng', 'Mô-men cần truyền (Nm)', 'Góc lệch làm việc (°)', '# Hãng và tồn kho', 'Hãng sản xuất', 'Tình trạng tồn kho'], 'criteria panel layout');
  assert.deepEqual(r.jointOptions, ['Khớp ổ lăn (bearing type) (5)', 'Khớp chốt chữ thập (cross-pin) (3)', 'Khớp đồng tốc (CVJ) (1)', 'Trục Cardan / trục vạn năng (13)']);
  assert.equal(r.bearing, 5, 'five bearing-type UJ Tech families');
  assert.equal(r.generic, 13, 'MAUD, MAINA and Green Gear shafts');
  assert.deepEqual([...r.torque100k].sort(), ['MAINA HISHAFT® Universal Shaft', 'MAINA Universal Shafts — Series A', 'MAINA Universal Shafts — Series B', 'MAINA Universal Shafts — Series C', 'MAINA Universal Shafts — Series D - G', 'MAINA Universal Shafts — Series F - J', 'MAUD Cardan Shaft for General Industrial', 'MAUD Penetrable Cardan Shaft', 'UJ Tech UH Type Bearing Universal Joint', 'UJ Tech UK Type Bearing Universal Joint', 'UJ Tech UT Type Bearing Universal Joint'], `100 kNm: ${r.torque100k}`);
  assert.deepEqual([...r.angle20].sort(), ['UJ Tech UC Type Cross-pin Universal Joint', 'UJ Tech UD Type Cross-pin Universal Joint', 'UJ Tech UE Type Bearing Universal Joint', 'UJ Tech UL Type Bearing Universal Joint', 'UJ Tech UT Type Bearing Universal Joint'], `20°: ${r.angle20}`);
  assert.ok(r.searchUl150.length === 1 && /UL Type/.test(r.searchUl150[0]), `search by size finds UL: ${r.searchUl150}`);
  assert.equal(r.afterReset, 22, 'reset shows everything again');
  assert.equal(r.ut.open, true, 'detail opens');
  assert.equal(r.ut.frame, true, 'shared detail-dialog frame');
  assert.deepEqual(r.ut.sections, ['Nhận dạng', 'Thông số kỹ thuật', 'Bảng thông số theo cỡ (catalogue hãng)', 'Ứng dụng và ghi chú', 'Nguồn dữ liệu']);
  assert.equal(r.ut.tcs, '2.400 Nm – 320 kNm');
  assert.equal(r.ut.angle, '15° – 35°');
  assert.equal(r.ut.sizeRows, 11, 'eleven UT sizes');
  assert.equal(r.ut.ut225, 'UT225 | 24 | 145x10 | 225', 'UT225 column: β 24°, tube 145x10, flange 225');
  assert.equal(r.ut.pdfButton, true, 'technical-document PDF button in the sidebar');
  assert.equal(r.ut.primary, 'Catalogue hãng (PDF) ↗', 'manufacturer catalogue first, KIDUCO page after');
  assert.equal(r.ut.closed, true, 'detail closes');
  assert.equal(r.maud.torque, '2.500 Nm – 13.900 kNm', 'MAUD 2,5–13.900 kNm');
  assert.equal(r.maud.diameter, '100 mm – 1.320 mm');
  assert.ok(r.compare, 'comparison opens');
  assert.equal(r.compare.title, 'So sánh khớp nối Cardan');
  assert.equal(r.compare.columns, 2, 'two products compared');
  assert.equal(r.compare.pdf, true, 'comparison PDF button');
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
  check(r);
  socket.close();
  console.log('PASS cardan shaft line: 22 families, joint / torque / angle filters, detail with catalogue size table, compare, PDF buttons');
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
