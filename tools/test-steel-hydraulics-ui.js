'use strict';

/*
 * Dòng "Thiết bị thủy lực & Bôi trơn luyện kim" (Evertz, Chrome headless, cổng 9344): 27 mã, lọc theo ứng dụng, mức dữ liệu,
 * chủng loại, cỡ DN, cách điều khiển; hộp chi tiết chuẩn (giới hạn theo từng nguồn, nút PDF), so sánh.
 *   node tools/test-steel-hydraulics-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'hydraulics-ui-test-'));
const port = 9344;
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
  for (let i = 0; i < 50 && !document.querySelector('[data-line-id="steel_hydraulics_metallurgy"]'); i += 1) await wait(200); // trang ~26 MB tải chậm
  const menu = document.querySelector('[data-line-id="steel_hydraulics_metallurgy"]');
  const menuText = menu ? menu.textContent.replace(/\s+/g, ' ').trim() : '';
  menu.click(); await wait(500);
  const host = document.getElementById('hydraulicsResults');
  const filters = document.getElementById('hydraulicsFilters');
  const cards = () => [...host.querySelectorAll('#hydraulicsCards .material-card')];
  const models = () => cards().map(c => c.querySelector('h3').textContent.trim());
  const set = async (id, value) => { const el = document.getElementById(id); el.value = value; el.dispatchEvent(new Event('change', { bubbles: true })); await wait(150); };
  const reset = async () => { document.getElementById('resetBtn').click(); await wait(250); };
  const out = {
    menuText,
    resultsVisible: !!host && !host.hidden,
    filtersVisible: !!filters && !filters.hidden,
    planned: !!document.getElementById('linePlaceholder') && !document.getElementById('linePlaceholder').hidden,
    cardCount: cards().length,
    drawnVisuals: host.querySelectorAll('.material-image svg').length,
    cardsWithPhoto: cards().filter(c => c.querySelector('.material-image img[src^="data:image/webp"]')).length,
    compareButtons: host.querySelectorAll('#hydraulicsCards [data-compare-id]').length,
    outline: [...filters.querySelectorAll('.criteria-group-title, .gland-field > span')].map(el => (el.matches('.criteria-group-title') ? '# ' : '') + el.textContent.replace(/\s+/g, ' ').trim()),
    familyOptions: [...document.getElementById('hydraulicsFamily').options].slice(1).map(o => o.textContent.trim()),
    levelOptions: [...document.getElementById('hydraulicsLevel').options].slice(1).map(o => o.textContent.trim()),
    sizeOptions: [...document.getElementById('hydraulicsSize').options].slice(1).map(o => o.value)
  };
  await set('hydraulicsFamily', 'descaling'); out.descaling = cards().length; out.typesAfterFamily = document.getElementById('hydraulicsType').options.length - 1; await reset();
  await set('hydraulicsLevel', 'part-number'); out.parts = models(); await reset();
  await set('hydraulicsSize', 'DN20'); out.dn20 = models(); await reset();
  await set('hydraulicsControl', 'Electrical only'); out.electrical = models(); await reset();
  const search = document.getElementById('hydraulicsSearch');
  search.value = 'HE011628'; search.dispatchEvent(new Event('input', { bubbles: true })); await wait(150); out.searchPart = models(); await reset();
  out.afterReset = cards().length;

  const open = async (pattern) => { cards().find(c => pattern.test(c.querySelector('h3').textContent)).querySelector('.material-image').click(); await wait(400); return host.querySelector('#hydraulicsDetailDialog'); };
  const cell = (d, pattern) => [...d.querySelectorAll('tr')].find(r => pattern.test(r.querySelector('th')?.textContent || ''))?.querySelector('td')?.textContent.trim();
  let d = await open(/Coolectro®PRO/);
  out.coolectro = {
    open: d.open, frame: d.classList.contains('detail-dialog'),
    sections: [...d.querySelectorAll('.profile-section-card > summary')].map(s => s.textContent.replace(/^\d+/, '').trim()),
    sizes: cell(d, /^Cỡ van \(DN\)$/), control: cell(d, /^Môi chất điều khiển$/), pilot: cell(d, /Công suất van pilot/),
    limitRows: [...d.querySelectorAll('.oxygen-config-table tbody tr')].map(r => r.textContent.replace(/\s+/g, ' ').trim()),
    pdfButton: !!d.querySelector('.detail-sidebar [data-detail-pdf]'),
    makerFirst: d.querySelector('.detail-sidebar a.primary-button')?.getAttribute('href') || ''
  };
  d.querySelector('[data-hydraulics-close]').click(); await wait(100); out.coolectro.closed = !d.open;
  d = await open(/HP²duraseal/);
  out.duraseal = { sections: [...d.querySelectorAll('.profile-section-card > summary')].map(s => s.textContent.replace(/^\d+/, '').trim()), refRows: [...d.querySelectorAll('.oxygen-config-table tbody tr')].map(r => r.textContent.replace(/\s+/g, ' ').trim()), opening: cell(d, /Đặc tính mở van/) };
  d.querySelector('[data-hydraulics-close]').click(); await wait(100);
  d = await open(/Coolectro®PRO/); out.coolectroFlow = cell(d, /^Lưu lượng/); d.querySelector('[data-hydraulics-close]').click(); await wait(100);
  d = await open(/HE011628/);
  out.part = { level: cell(d, /^Mức dữ liệu$/), angle: cell(d, /Góc nghiêng/), primary: d.querySelector('.detail-sidebar a.primary-button')?.textContent.trim(), note: /đối chiếu datasheet/.test(d.textContent) };
  d.querySelector('[data-hydraulics-close]').click(); await wait(100);

  const isCompare = el => el.offsetParent && el.closest('.material-card') && /So sánh/.test(el.textContent) && el.getAttribute('aria-pressed') !== 'true' && !el.classList.contains('selected');
  for (let k = 0; k < 2; k += 1) { const b = [...host.querySelectorAll('.material-card button')].filter(isCompare)[0]; b.click(); await wait(200); }
  [...document.querySelectorAll('.compare-tray button, button')].find(b => b.offsetParent && !b.closest('.material-card') && /So sánh đã chọn/.test(b.textContent))?.click(); await wait(400);
  const cmp = [...document.querySelectorAll('dialog.comparison-dialog')].find(x => x.open);
  out.compare = cmp ? { title: cmp.querySelector('.modal-heading h2')?.textContent.trim(), columns: cmp.querySelectorAll('table thead th').length - 1, pdf: !!cmp.querySelector('[data-compare-pdf]') } : null;
  cmp?.close();
  return out;
}

function check(r) {
  assert.match(r.menuText, /27 sản phẩm/, `menu shows 27 products: ${r.menuText}`);
  assert.equal(r.resultsVisible, true, 'results shown');
  assert.equal(r.filtersVisible, true, 'filters shown');
  assert.equal(r.planned, false, 'line is active, not a placeholder');
  assert.equal(r.cardCount, 27, 'all 27 Evertz records shown');
  assert.equal(r.drawnVisuals, 0, 'no drawn illustrations');
  assert.equal(r.cardsWithPhoto, 12, 'manufacturer photos embedded for 12 records');
  assert.equal(r.compareButtons, 27, 'every card has a compare button');
  assert.deepEqual(r.outline, ['# Điều kiện lựa chọn', 'Ứng dụng', 'Mức dữ liệu', 'Chủng loại', 'Cỡ van (DN)', 'Cách điều khiển van', '# Hãng và tồn kho', 'Hãng sản xuất', 'Tình trạng tồn kho'], 'criteria panel layout');
  assert.deepEqual(r.familyOptions, ['Tẩy gỉ cao áp (descaling) (7)', 'Làm mát trục cán (roll cooling) (10)', 'Làm mát dây chuyền cán (7)', 'Truyền động thủy lực (1)']);
  assert.deepEqual(r.levelOptions, ['Dòng / hệ thống chính hãng (17)', 'Mã phụ tùng (KIDUCO công bố) (10)']);
  assert.deepEqual(r.sizeOptions, ['DN8', 'DN12', 'DN16', 'DN20'], 'DN sizes in order');
  assert.equal(r.descaling, 7, 'seven descaling records');
  assert.equal(r.typesAfterFamily, 7, 'type list narrows to the descaling types');
  assert.equal(r.parts.length, 10, 'ten KIDUCO part numbers');
  assert.deepEqual(r.dn20, ['Evertz Pistonspray®', 'Evertz Pistonspray®PRO'], 'DN20 → Pistonspray only');
  assert.deepEqual(r.electrical, ['Evertz Coolectro®', 'Evertz Coolectro®PRO'], 'electrical-only control → Coolectro');
  assert.ok(r.searchPart.length === 1 && /HE011628/.test(r.searchPart[0]), `search finds HE011628: ${r.searchPart}`);
  assert.equal(r.afterReset, 27, 'reset shows everything again');
  assert.equal(r.coolectro.open, true, 'detail opens');
  assert.equal(r.coolectro.frame, true, 'shared detail-dialog frame');
  assert.deepEqual(r.coolectro.sections, ['Nhận dạng', 'Thông số kỹ thuật', 'Giới hạn hãng công bố theo từng nguồn', 'Ứng dụng và ghi chú', 'Nguồn dữ liệu']);
  assert.equal(r.coolectro.sizes, 'DN12 · DN16');
  assert.equal(r.coolectro.control, 'Chỉ dùng điện');
  assert.equal(r.coolectro.pilot, '8');
  assert.equal(r.coolectro.limitRows.length, 2, 'both published limits kept, not merged');
  assert.ok(/25/.test(r.coolectro.limitRows[0]) && /10/.test(r.coolectro.limitRows[0]) && /Brochure 2020, trang 37/.test(r.coolectro.limitRows[1]), r.coolectro.limitRows.join(' | '));
  assert.equal(r.coolectro.pdfButton, true, 'technical-document PDF button in the sidebar');
  assert.match(r.coolectro.makerFirst, /evertz-hydro\.com/, 'manufacturer page first');
  assert.equal(r.coolectro.closed, true, 'detail closes');
  assert.deepEqual(r.duraseal.sections, ['Nhận dạng', 'Thông số kỹ thuật', 'Dự án tham chiếu của hãng', 'Ứng dụng và ghi chú', 'Nguồn dữ liệu']);
  assert.equal(r.duraseal.refRows.length, 5, 'five manufacturer references');
  assert.ok(r.duraseal.refRows.some(row => /Salzgitter/.test(row) && /PN 475/.test(row) && row.includes('400 / 200')), r.duraseal.refRows.join(' | '));
  assert.match(r.duraseal.opening || '', /0–20 %: vùng nạp trước/);
  assert.equal(r.coolectroFlow, '130', 'Coolectro PRO flow from brochure');
  assert.equal(r.part.level, 'Mã phụ tùng (KIDUCO công bố)');
  assert.equal(r.part.angle, '37');
  assert.equal(r.part.primary, 'Trang sản phẩm của hãng ↗', 'part shows the Evertz page first');
  assert.equal(r.part.note, true, 'part keeps the datasheet confirmation note');
  assert.ok(r.compare, 'comparison opens');
  assert.equal(r.compare.title, 'So sánh thiết bị thủy lực luyện kim');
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
  console.log('PASS steel hydraulics line: 27 Evertz records, application / data level / type / DN / control filters, detail with per-source limits, compare, PDF buttons');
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
