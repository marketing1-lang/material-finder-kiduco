'use strict';

/*
 * Dòng "Thiết bị đúc liên tục & lò thép" (VUHŽ, Chrome headless, cổng 9347): 10 dòng, lọc khu vực / mức thông số,
 * bảng theo model (MLM, VUN4), khối chênh lệch nguồn, năng lực đúc ly tâm tách riêng, so sánh, nút PDF.
 *   node tools/test-steel-equipment-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'steel-equipment-ui-test-'));
const port = 9347;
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
  for (let i = 0; i < 50 && !document.querySelector('[data-line-id="steel_equipment"]'); i += 1) await wait(200); // trang ~28 MB tải chậm
  const menu = document.querySelector('[data-line-id="steel_equipment"]');
  const menuText = menu.textContent.replace(/\s+/g, ' ').trim();
  menu.click(); await wait(500);
  const host = document.getElementById('steelEquipmentResults');
  const filters = document.getElementById('steelEquipmentFilters');
  const cards = () => [...host.querySelectorAll('#steelEquipmentCards .material-card')];
  const models = () => cards().map(c => c.querySelector('h3').textContent.trim());
  const set = async (id, value) => { const el = document.getElementById(id); el.value = value; el.dispatchEvent(new Event('change', { bubbles: true })); await wait(150); };
  const reset = async () => { document.getElementById('resetBtn').click(); await wait(250); };
  const out = {
    menuText,
    resultsVisible: !!host && !host.hidden,
    planned: !document.getElementById('linePlaceholder').hidden,
    cardCount: cards().length,
    cardsWithPhoto: cards().filter(c => c.querySelector('.material-image img[src^="data:image/webp"]')).length,
    compareButtons: host.querySelectorAll('#steelEquipmentCards [data-compare-id]').length,
    outline: [...filters.querySelectorAll('.criteria-group-title, .gland-field > span')].map(el => (el.matches('.criteria-group-title') ? '# ' : '') + el.textContent.replace(/\s+/g, ' ').trim()),
    areaOptions: [...document.getElementById('steelEquipmentArea').options].slice(1).map(o => o.textContent.trim()),
    conflictTags: cards().filter(c => /Có chênh lệch nguồn/.test(c.textContent)).length
  };
  await set('steelEquipmentArea', 'continuous-casting'); out.ccm = models(); await reset();
  await set('steelEquipmentSupply', 'catalogue-table'); out.tables = models(); await reset();
  const search = document.getElementById('steelEquipmentSearch');
  search.value = 'VUN4'; search.dispatchEvent(new Event('input', { bubbles: true })); await wait(150); out.searchVun4 = models(); await reset();
  out.afterReset = cards().length;

  const open = async (pattern) => { cards().find(c => pattern.test(c.querySelector('h3').textContent)).querySelector('.material-image').click(); await wait(400); return host.querySelector('#steelEquipmentDetailDialog'); };
  const cell = (d, pattern) => [...d.querySelectorAll('tr')].find(r => pattern.test(r.querySelector('th')?.textContent || ''))?.querySelector('td')?.textContent.trim();
  let d = await open(/Mold Level/);
  out.mlm = {
    open: d.open, frame: d.classList.contains('detail-dialog'),
    sections: [...d.querySelectorAll('.profile-section-card > summary')].map(s => s.textContent.replace(/^\d+/, '').trim()),
    conflict: d.querySelector('.steel-equipment-conflicts')?.textContent.replace(/\s+/g, ' ').trim() || '',
    response: cell(d, /Thời gian đáp ứng/),
    pdfButton: !!d.querySelector('.detail-sidebar [data-detail-pdf]')
  };
  d.querySelector('[data-steel-equipment-close]').click(); await wait(100); out.mlm.closed = !d.open;
  d = await open(/Stopper Rod Drive/);
  const heads = [...d.querySelectorAll('.cardan-size-table thead th')].map(th => th.textContent.trim());
  out.stopper = { heads, peak: [...d.querySelectorAll('.cardan-size-table tbody tr')].find(tr => tr.querySelector('th')?.textContent.trim() === 'Peak Force')?.children[heads.indexOf('VUN4-1130/5')]?.textContent.trim() };
  d.querySelector('[data-steel-equipment-close]').click(); await wait(100);
  d = await open(/Reduction and Sizing Rolls/);
  out.rolls = { sections: [...d.querySelectorAll('.profile-section-card > summary')].map(s => s.textContent.replace(/^\d+/, '').trim()), warning: /không phải giới hạn đặt hàng riêng/.test(d.textContent) };
  d.querySelector('[data-steel-equipment-close]').click(); await wait(100);

  const isCompare = el => el.offsetParent && el.closest('.material-card') && /So sánh/.test(el.textContent) && el.getAttribute('aria-pressed') !== 'true' && !el.classList.contains('selected');
  for (let k = 0; k < 2; k += 1) { const b = [...host.querySelectorAll('.material-card button')].filter(isCompare)[0]; b.click(); await wait(200); }
  [...document.querySelectorAll('.compare-tray button, button')].find(b => b.offsetParent && !b.closest('.material-card') && /So sánh đã chọn/.test(b.textContent))?.click(); await wait(400);
  const cmp = [...document.querySelectorAll('dialog.comparison-dialog')].find(x => x.open);
  out.compare = cmp ? { title: cmp.querySelector('.modal-heading h2')?.textContent.trim(), columns: cmp.querySelectorAll('table thead th').length - 1, pdf: !!cmp.querySelector('[data-compare-pdf]') } : null;
  cmp?.close();
  return out;
}

function check(r) {
  assert.match(r.menuText, /10 mã/, `menu shows 10 records: ${r.menuText}`);
  assert.equal(r.resultsVisible, true, 'results shown');
  assert.equal(r.planned, false, 'line is active, not a placeholder');
  assert.equal(r.cardCount, 10, 'all 10 VUHŽ families shown');
  assert.equal(r.cardsWithPhoto, 7, 'photos / catalogue images for 7 families');
  assert.equal(r.compareButtons, 10, 'every card has a compare button');
  assert.deepEqual(r.outline, ['# Điều kiện lựa chọn', 'Khu vực công đoạn', 'Mức thông số công bố', '# Hãng và tồn kho', 'Hãng sản xuất', 'Tình trạng tồn kho']);
  assert.deepEqual(r.areaOptions, ['Đúc liên tục (CCM) (2)', 'Luyện & xử lý kim loại lỏng (4)', 'Cán thép (4)']);
  assert.equal(r.conflictTags, 3, 'three families flagged with source differences');
  assert.equal(r.ccm.length, 2);
  assert.deepEqual([...r.tables].sort(), ['VUHŽ Electromagnetic Mold Level Measuring System', 'VUHŽ Stopper Rod Drive']);
  assert.deepEqual(r.searchVun4, ['VUHŽ Stopper Rod Drive'], 'search by VUN4 model');
  assert.equal(r.afterReset, 10);
  assert.equal(r.mlm.open, true, 'detail opens');
  assert.equal(r.mlm.frame, true, 'shared detail-dialog frame');
  assert.deepEqual(r.mlm.sections, ['Nhận dạng', 'Thông số kỹ thuật', 'Bảng thông số theo model (catalogue hãng)', 'Ghi chú', 'Nguồn dữ liệu']);
  assert.ok(/20–160/.test(r.mlm.conflict) && /20–180/.test(r.mlm.conflict), `MLM source conflict shown: ${r.mlm.conflict}`);
  assert.equal(r.mlm.response, '0,1 – 2,5');
  assert.equal(r.mlm.pdfButton, true, 'technical-document PDF button');
  assert.equal(r.mlm.closed, true);
  assert.deepEqual(r.stopper.heads, ['Thông số / Model', 'VUN4-0750/10', 'VUN4-0750/5', 'VUN4-0960/5', 'VUN4-1130/5']);
  assert.equal(r.stopper.peak, '32 740 N', 'VUN4-1130/5 peak force');
  assert.ok(r.rolls.sections.includes('Năng lực chung của xưởng đúc ly tâm VUHŽ'), 'workshop capability in its own section');
  assert.equal(r.rolls.warning, true, 'not an order limit for reduction rolls');
  assert.ok(r.compare, 'comparison opens');
  assert.equal(r.compare.title, 'So sánh thiết bị ngành thép VUHŽ');
  assert.equal(r.compare.columns, 2);
  assert.equal(r.compare.pdf, true);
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
  console.log('PASS steel equipment line: 10 VUHŽ families, area / supply filters, model tables, source conflicts, workshop capability, compare, PDF');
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
