'use strict';

/*
 * Dòng "Màng cao su kỹ thuật / màng bơm" (INEM + Garlock, Chrome headless, cổng 9348): 10 dòng, tra mã màng bơm theo hãng / model bơm,
 * lọc lớp lót và mã GY (FDA), bảng catalogue INEM, khối chênh lệch nguồn, năng lực chung INEM tách riêng, so sánh, nút PDF.
 *   node tools/test-rubber-diaphragm-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'rubber-diaphragm-ui-test-'));
const port = 9348;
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
  for (let i = 0; i < 60 && !document.querySelector('[data-line-id="rubber_diaphragm"]'); i += 1) await wait(200); // trang ~28 MB tải chậm
  const menu = document.querySelector('[data-line-id="rubber_diaphragm"]');
  const menuText = menu.textContent.replace(/\s+/g, ' ').trim();
  menu.click(); await wait(500);
  const host = document.getElementById('diaphragmResults');
  const filters = document.getElementById('diaphragmFilters');
  const cards = () => [...host.querySelectorAll('#diaphragmCards .material-card')];
  const names = () => cards().map(c => c.querySelector('h3').textContent.trim());
  const pumpRows = () => [...host.querySelectorAll('#diaphragmPumpPanel tbody tr[data-pump-row]')];
  const set = async (id, value, ev = 'change') => { const el = document.getElementById(id); el.value = value; el.dispatchEvent(new Event(ev, { bubbles: true })); await wait(150); };
  const reset = async () => { document.getElementById('resetBtn').click(); await wait(250); };
  const out = {
    menuText,
    resultsVisible: !!host && !host.hidden,
    planned: !document.getElementById('linePlaceholder').hidden,
    cardCount: cards().length,
    cardsWithPhoto: cards().filter(c => c.querySelector('.material-image img[src^="data:image/webp"]')).length,
    compareButtons: host.querySelectorAll('#diaphragmCards [data-compare-id]').length,
    outline: [...filters.querySelectorAll('.criteria-group-title, .gland-field > span')].map(el => (el.matches('.criteria-group-title') ? '# ' : '') + el.textContent.replace(/\s+/g, ' ').trim()),
    pumpOptions: document.getElementById('diaphragmPump').options.length - 1,
    panelHiddenAtStart: host.querySelector('#diaphragmPumpPanel').innerHTML === ''
  };
  await set('diaphragmPump', 'WILDEN');
  out.wilden = { rows: pumpRows().length, allWilden: pumpRows().every(tr => tr.children[0].textContent === 'WILDEN'), cards: names(), dims: host.querySelectorAll('#diaphragmPumpPanel h4').length };
  await set('diaphragmPumpModel', 'P400', 'input');
  out.p400 = pumpRows().map(tr => [...tr.children].map(td => td.textContent.trim()));
  await reset();
  await set('diaphragmFda', 'gy');
  out.gy = { rows: pumpRows().length, cards: names() };
  await reset();
  await set('diaphragmKind', 'formed-diaphragm'); out.formed = names().length; await reset();
  const search = document.getElementById('diaphragmSearch');
  search.value = '8798'; search.dispatchEvent(new Event('input', { bubbles: true })); await wait(150); out.search8798 = names(); await reset();
  out.afterReset = cards().length;

  const open = async (pattern) => { cards().find(c => pattern.test(c.querySelector('h3').textContent)).querySelector('.material-image').click(); await wait(400); return host.querySelector('#diaphragmDetailDialog'); };
  let d = await open(/GYLON ONE-UP/);
  out.gylon = {
    open: d.open, frame: d.classList.contains('detail-dialog'),
    sections: [...d.querySelectorAll('.profile-section-card > summary')].map(s => s.textContent.replace(/^\d+/, '').trim()),
    conflict: d.querySelector('.diaphragm-conflicts')?.textContent.replace(/\s+/g, ' ').trim() || '',
    rows: d.querySelectorAll('.diaphragm-pump-table tbody tr').length,
    pdfButton: !!d.querySelector('.detail-sidebar [data-detail-pdf]'),
    construction: [...d.querySelectorAll('tr')].find(r => /Kết cấu/.test(r.querySelector('th')?.textContent || ''))?.querySelector('td')?.textContent.trim() || ''
  };
  // Nút xem nguyên văn tiếng Anh, bấm lại để về tiếng Việt.
  d.querySelector('[data-diaphragm-lang]').click(); await wait(200);
  out.gylon.conflictEn = d.querySelector('.diaphragm-conflicts')?.textContent.replace(/\s+/g, ' ').trim() || '';
  out.gylon.stillOpen = d.open;
  d.querySelector('[data-diaphragm-lang]').click(); await wait(200);
  out.gylon.backToVi = /Vật liệu màng PTFE GYLON/.test(d.textContent);
  d.querySelector('[data-diaphragm-close]').click(); await wait(100); out.gylon.closed = !d.open;
  d = await open(/Rolling/);
  out.rolling = { sections: [...d.querySelectorAll('.profile-section-card > summary')].map(s => s.textContent.replace(/^\d+/, '').trim()), firstRow: [...([...d.querySelectorAll('.diaphragm-catalogue-table')][0]?.querySelector('tbody tr')?.children || [])].map(td => td.textContent.trim()).join(' '), warning: /không dùng làm giới hạn vận hành/.test(d.textContent) };
  d.querySelector('[data-diaphragm-close]').click(); await wait(100);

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
  assert.equal(r.cardCount, 10, '5 INEM + 5 Garlock families');
  assert.equal(r.cardsWithPhoto, 10, 'every family has a photo');
  assert.equal(r.compareButtons, 10, 'every card has a compare button');
  assert.deepEqual(r.outline, ['# Tra màng bơm theo bơm (Garlock ONE-UP)', 'Hãng bơm', 'Model / nhóm bơm', 'Lớp lót có mã đặt hàng', 'Yêu cầu thực phẩm / dược', '# Loại màng và hãng', 'Loại sản phẩm', 'Hãng sản xuất', 'Tình trạng tồn kho']);
  assert.equal(r.pumpOptions, 16, '16 compatible pump makers');
  assert.equal(r.panelHiddenAtStart, true, 'pump lookup appears only when used');
  assert.ok(r.wilden.rows > 0 && r.wilden.allWilden, `Wilden rows: ${r.wilden.rows}`);
  assert.deepEqual([...r.wilden.cards].sort(), ['Garlock GYLON ONE-UP', 'Garlock ONE-UP'], 'pump lookup narrows cards to pump diaphragms');
  assert.ok(r.wilden.dims >= 1, 'dimension block for the chosen pump maker');
  assert.ok(r.p400.length >= 1 && r.p400.every(cells => /P400/.test(cells[2])), `P400 rows: ${JSON.stringify(r.p400).slice(0, 300)}`);
  assert.equal(r.gy.rows, 44, 'FDA filter keeps the 44 GY rows');
  assert.ok(r.gy.cards.includes('Garlock GYLON ONE-UP'));
  assert.equal(r.formed, 5, 'five INEM formed families');
  assert.deepEqual(r.search8798, ['Garlock Style 8798']);
  assert.equal(r.afterReset, 10);
  assert.equal(r.gylon.open, true, 'detail opens');
  assert.equal(r.gylon.frame, true, 'shared detail-dialog frame');
  assert.ok(r.gylon.sections.includes('Bảng tra mã theo bơm (44 dòng)'), JSON.stringify(r.gylon.sections));
  assert.ok(/1,5 in/.test(r.gylon.conflict) && /1-1\/4 in/.test(r.gylon.conflict), `GY0045 outlet conflict shown in Vietnamese: ${r.gylon.conflict.slice(0, 200)}`);
  assert.match(r.gylon.conflict, /Lưu ý: Cần xác nhận cỡ cửa xả/, 'conflict guidance in plain Vietnamese');
  assert.match(r.gylon.construction, /^Vật liệu màng PTFE GYLON, lớp lót cao su EPDM/, 'source wording shown in Vietnamese');
  assert.ok(/prints 1\.5 in \(38 mm\)/.test(r.gylon.conflictEn), `original English on demand: ${r.gylon.conflictEn.slice(0, 200)}`);
  assert.equal(r.gylon.stillOpen, true, 'language toggle keeps the dialog open');
  assert.equal(r.gylon.backToVi, true, 'toggle returns to Vietnamese');
  assert.equal(r.gylon.rows, 44);
  assert.equal(r.gylon.pdfButton, true, 'technical-document PDF button');
  assert.equal(r.gylon.closed, true);
  assert.ok(r.rolling.sections.includes('Bảng thông số catalogue hãng') && r.rolling.sections.includes('Năng lực chung của hãng INEM'), JSON.stringify(r.rolling.sections));
  assert.match(r.rolling.firstRow, /^250 12×Φ8 250Φ 188Φ/, 'INEM table kept as printed');
  assert.equal(r.rolling.warning, true, 'INEM capability is not an operating limit');
  assert.ok(r.compare, 'comparison opens');
  assert.equal(r.compare.title, 'So sánh màng cao su kỹ thuật');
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
  console.log('PASS rubber diaphragm line: 10 INEM + Garlock families, pump lookup (maker / model / backing / GY), catalogue tables, source conflicts, INEM capability, compare, PDF');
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
