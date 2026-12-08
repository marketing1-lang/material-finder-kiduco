'use strict';

/*
 * Dòng "Khớp nối xoay" (KJC, Tengzhou Daxuan, Deublin; Chrome headless, cổng 9351): 125 họ, lọc môi chất rồi áp suất
 * (ô áp suất khóa khi chưa chọn môi chất), tốc độ / nhiệt độ / DN / số đường, hộp chi tiết (bảng giới hạn theo môi chất,
 * bảng catalogue thu gọn, nguồn [n], nguyên văn), so sánh 3 họ khác hãng, giao diện điện thoại không tràn ngang.
 *   node tools/test-rotary-joint-ui.js            (thêm --shots <thư mục> để lưu ảnh chụp màn hình)
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'rotary-joint-ui-test-'));
const port = 9351;
const shotsDir = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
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
  for (let i = 0; i < 80 && !document.querySelector('[data-line-id="rotary_joint"]'); i += 1) await wait(200);
  const menu = document.querySelector('[data-line-id="rotary_joint"]');
  const menuText = menu.textContent.replace(/\s+/g, ' ').trim();
  menu.click(); await wait(600);
  const host = document.getElementById('rotaryResults');
  const filters = document.getElementById('rotaryFilters');
  const cards = () => [...host.querySelectorAll('#rotaryCards .material-card')];
  const ids = () => cards().map(c => c.dataset.productId);
  const set = async (id, value, ev = 'change') => { const el = document.getElementById(id); el.value = value; el.dispatchEvent(new Event(ev, { bubbles: true })); await wait(150); };
  const reset = async () => { document.getElementById('resetBtn').click(); await wait(250); };
  const out = {
    menuText,
    resultsVisible: !!host && !host.hidden,
    planned: !document.getElementById('linePlaceholder').hidden,
    cardCount: cards().length,
    cardsWithPhoto: cards().filter(c => c.querySelector('.material-image img')).length,
    daxuanPhotos: cards().filter(c => c.dataset.productId.startsWith('daxuan-') && c.querySelector('.material-image img[src^="data:image/webp"]')).length,
    inlinePhotos: cards().filter(c => c.querySelector('.material-image img[src^="data:image/webp"]')).length,
    compareButtons: host.querySelectorAll('#rotaryCards [data-compare-id]').length,
    outline: [...filters.querySelectorAll('.criteria-group-title, .gland-field > span')].map(el => (el.matches('.criteria-group-title') ? '# ' : '') + el.textContent.replace(/\s+/g, ' ').trim()),
    pressureLockedAtStart: document.getElementById('rotaryPressure').disabled
  };
  await set('rotaryMedium', 'steam');
  out.steam = { count: cards().length, pressureUnlocked: !document.getElementById('rotaryPressure').disabled, kjc3000: ids().includes('kjc-3000'), deublin857: ids().includes('deublin-857'), line: cards().find(c => c.dataset.productId === 'deublin-57')?.querySelector('.garlock-limits').textContent.replace(/\s+/g, ' ').trim() };
  await set('rotaryPressure', '8', 'input');
  out.steam8 = { count: cards().length, ids: ids(), has57: ids().includes('deublin-57') };
  await set('rotarySpeed', '200', 'input');
  out.steam8s200 = { count: cards().length, has1000: ids().includes('kjc-1000') };
  await reset();
  out.afterReset = { count: cards().length, pressureLocked: document.getElementById('rotaryPressure').disabled, mediumCleared: document.getElementById('rotaryMedium').value === '' };
  await set('rotaryMedium', 'hydraulic-oil'); await set('rotaryPressure', '200', 'input');
  out.hyd200 = ids();
  await reset();
  await set('rotaryDn', '25', 'input'); out.dn25 = cards().length; await reset();
  await set('rotaryPassages', '2'); out.duo = cards().length; await reset();
  await set('rotaryBrand', 'KJC'); out.kjc = cards().length; await reset();
  await set('rotaryKiduco', 'yes'); out.kiduco = ids(); await reset();
  const search = document.getElementById('rotarySearch');
  search.value = 'KR3011'; search.dispatchEvent(new Event('input', { bubbles: true })); await wait(150); out.searchKR3011 = ids(); await reset();

  const open = async (id) => { cards().find(c => c.dataset.productId === id).querySelector('.material-image').click(); await wait(400); return host.querySelector('#rotaryDetailDialog'); };
  await set('rotaryMedium', 'steam');
  let d = await open('deublin-57');
  const limitRows = [...d.querySelectorAll('.rotary-limits-table tbody tr')];
  out.d57 = {
    open: d.open,
    sections: [...d.querySelectorAll('.profile-section-card > summary')].map(s => s.textContent.replace(/^\d+/, '').trim()),
    limitRows: limitRows.map(tr => tr.children[0].textContent.replace(/\s+/g, ' ').trim()),
    highlighted: limitRows.filter(tr => tr.classList.contains('is-highlight')).map(tr => tr.children[0].querySelector('strong').textContent),
    waterCell: limitRows.find(tr => tr.children[0].querySelector('strong')?.textContent === 'Nước')?.children[1].textContent.replace(/\s+/g, ' ').trim(),
    cites: d.querySelectorAll('.rotary-limits-table sup.cite').length,
    citeList: d.querySelectorAll('.cite-list .cite-item').length,
    collapsed: d.querySelectorAll('.rotary-catalogue-table.is-collapsed').length,
    pdfButton: !!d.querySelector('.detail-sidebar [data-detail-pdf]'),
    chart: /Biểu đồ áp suất – tốc độ/.test(d.textContent)
  };
  const expandBtn = d.querySelector('[data-rotary-expand]');
  const table = expandBtn?.previousElementSibling.querySelector('table');
  const visibleRows = () => [...table.querySelectorAll('tbody tr')].filter(tr => tr.offsetParent).length;
  out.d57.beforeExpand = visibleRows();
  expandBtn?.click(); await wait(100);
  out.d57.afterExpand = visibleRows(); out.d57.totalRows = Number(table?.dataset.rows);
  d.querySelector('[data-rotary-close]').click(); await wait(100);
  await reset();
  d = await open('kjc-1000');
  out.kjc1000 = { title: [...d.querySelectorAll('.rotary-catalogue-table')].length, firstTable: d.querySelector('.ps-body h4')?.textContent.trim(), korean: /[\uAC00-\uD7AF]/.test(d.textContent), converted: /quy đổi từ kgf\/cm²/.test(d.textContent), feature: /Ma sát thấp/.test(d.textContent) };
  d.querySelector('[data-rotary-lang]').click(); await wait(150);
  out.kjc1000.english = /Low [Ff]riction/.test(d.textContent) && d.open;
  d.querySelector('[data-rotary-lang]').click(); await wait(150);
  out.kjc1000.backToVi = /Ma sát thấp/.test(d.textContent);
  d.querySelector('[data-rotary-close]').click(); await wait(100);
  d = await open('deublin-1005');
  out.d1005 = { note: /35\.000/.test(d.querySelector('.gland-safety-note')?.textContent || ''), reviewed: /Đã rà soát tay/.test(d.textContent) };
  d.querySelector('[data-rotary-close]').click(); await wait(100);
  d = await open('deublin-6005');
  const noSpecsCard = cards().find(c => c.dataset.productId === 'deublin-6005');
  out.d6005 = {
    cardPlaceholders: /chưa công bố/i.test(noSpecsCard.querySelector('.garlock-limits')?.textContent ?? ''),
    limitsSection: [...d.querySelectorAll('summary')].some(s => s.textContent.includes('Giới hạn vận hành theo môi chất')),
    omissionsSection: [...d.querySelectorAll('summary')].some(s => s.textContent.includes('Chưa công bố')),
    sources: !!d.querySelector('.cite-list a'),
    warnings: [...d.querySelectorAll('summary')].some(s => s.textContent.includes('Cảnh báo của hãng'))
  };
  d.querySelector('[data-rotary-close]').click(); await wait(100);
  d = await open('daxuan-qd');
  out.daxuan = { storefront: /Trang gian hàng của hãng/.test(d.querySelector('.detail-sidebar').textContent), basicInfo: /Basic Info/.test(d.textContent) };
  d.querySelector('[data-rotary-close]').click(); await wait(100);

  // So sánh 3 họ khác hãng
  const pick = id => cards().find(c => c.dataset.productId === id).querySelector('[data-compare-id]');
  for (const id of ['kjc-3000', 'deublin-57', 'daxuan-qd']) { pick(id).click(); await wait(200); }
  [...document.querySelectorAll('button')].find(b => b.offsetParent && !b.closest('.material-card') && /So sánh đã chọn/.test(b.textContent))?.click(); await wait(400);
  const cmp = [...document.querySelectorAll('dialog.comparison-dialog')].find(x => x.open);
  out.compare = cmp ? { title: cmp.querySelector('.modal-heading h2')?.textContent.trim(), columns: cmp.querySelectorAll('table thead th').length - 1, limits: /Theo từng môi chất/.test(cmp.textContent), omissionsRow: [...cmp.querySelectorAll('tbody th')].some(th => th.textContent.trim() === 'Chưa công bố'), pdf: !!cmp.querySelector('[data-compare-pdf]') } : null;
  cmp?.close();
  return out;
}

function check(r) {
  assert.match(r.menuText, /125 mã/, `menu shows 125 families: ${r.menuText}`);
  assert.equal(r.resultsVisible, true);
  assert.equal(r.planned, false, 'line is active, not a placeholder');
  assert.equal(r.cardCount, 125);
  assert.ok(r.cardsWithPhoto >= 105, `photos: ${r.cardsWithPhoto}`);
  assert.equal(r.daxuanPhotos, 14, 'Daxuan gallery photos are embedded (made-in-china blocks hotlinking)');
  assert.ok(r.inlinePhotos >= 30, `catalogue crops embedded: ${r.inlinePhotos}`);
  assert.equal(r.compareButtons, 125);
  assert.deepEqual(r.outline, ['# Điều kiện vận hành', 'Môi chất', 'Áp suất làm việc (bar)', 'Tốc độ quay (vòng/phút)', 'Nhiệt độ (°C)', '# Kích thước và cấu hình', 'Cỡ danh nghĩa (DN)', 'Số đường', 'Kiểu đầu nối', '# Hãng', 'Hãng sản xuất', 'KIDUCO đang bán']);
  assert.equal(r.pressureLockedAtStart, true, 'pressure needs a medium first');
  assert.equal(r.steam.pressureUnlocked, true);
  assert.equal(r.steam.kjc3000, true);
  assert.match(r.steam.line, /Hơi nước: ≤ 1 bar/, `57 Series steam line: ${r.steam.line}`);
  assert.equal(r.steam8.has57, false, '57 Series steam limit is 1 bar — water 50 bar is not borrowed');
  assert.ok(r.steam8.count > 5 && r.steam8.count < r.steam.count, `steam ≥ 8 bar: ${r.steam8.count}`);
  assert.equal(r.steam8s200.has1000, true, 'KJC 1000: 15 kgf/cm² ≈ 14.7 bar, 300 rpm');
  assert.equal(r.afterReset.count, 125);
  assert.equal(r.afterReset.pressureLocked, true);
  assert.equal(r.afterReset.mediumCleared, true);
  assert.ok(r.hyd200.includes('deublin-1690') && r.hyd200.includes('kjc-6000') && !r.hyd200.includes('deublin-1205'), `hydraulic ≥ 200 bar: ${r.hyd200.join(',')}`);
  assert.ok(r.dn25 > 5 && r.dn25 < 125, `DN25: ${r.dn25}`);
  assert.ok(r.duo > 5 && r.duo < 125, `two-passage: ${r.duo}`);
  assert.equal(r.kjc, 13);
  assert.ok(r.kiduco.length === 7 && r.kiduco.every(id => id.startsWith('kjc-')), `KIDUCO listed: ${r.kiduco.join(',')}`);
  assert.deepEqual(r.searchKR3011, ['kjc-3000', 'kjc-3200'], 'search reaches catalogue model codes (3000 / 3200 share one catalogue table)');
  assert.equal(r.d57.open, true);
  assert.deepEqual(r.d57.sections.slice(0, 3), ['Nhận dạng', 'Giới hạn vận hành theo môi chất', 'Bảng model / kích thước catalogue (12 bảng)']);
  assert.ok(r.d57.sections.includes('Nguồn dữ liệu'));
  assert.deepEqual(r.d57.highlighted, ['Hơi nước']);
  assert.match(r.d57.waterCell, /57-357 527-657|50 bar/, `water cell keeps model groups: ${r.d57.waterCell}`);
  assert.ok(r.d57.cites >= 8, `limit citations: ${r.d57.cites}`);
  assert.ok(r.d57.citeList >= 3);
  assert.ok(r.d57.collapsed >= 1, 'long catalogue tables are collapsed');
  assert.equal(r.d57.beforeExpand, 12);
  assert.equal(r.d57.afterExpand, r.d57.totalRows);
  assert.equal(r.d57.pdfButton, true, 'technical-document PDF button');
  assert.equal(r.d57.chart, true, 'pressure–speed chart pointer');
  assert.equal(r.kjc1000.korean, false, 'Korean catalogue text hidden');
  assert.equal(r.kjc1000.converted, true, 'kgf/cm² conversion shown');
  assert.equal(r.kjc1000.feature, true);
  assert.equal(r.kjc1000.english, true, 'original English on demand');
  assert.equal(r.kjc1000.backToVi, true);
  assert.equal(r.d1005.note, true, 'source conflict note');
  assert.equal(r.d1005.reviewed, true);
  assert.deepEqual(r.d6005, { cardPlaceholders: false, limitsSection: false, omissionsSection: false, sources: true, warnings: true }, '6005 keeps sources and warnings without empty spec sections');
  assert.equal(r.daxuan.storefront, true);
  assert.equal(r.daxuan.basicInfo, true);
  assert.ok(r.compare, 'comparison opens');
  assert.equal(r.compare.title, 'So sánh khớp nối xoay');
  assert.equal(r.compare.columns, 3);
  assert.equal(r.compare.limits, true);
  assert.equal(r.compare.omissionsRow, false);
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
  const shot = async (name) => { if (!shotsDir) return; const { data } = await send('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(shotsDir, { recursive: true }); fs.writeFileSync(path.join(shotsDir, name), Buffer.from(data, 'base64')); };
  const evaluate = async (expression) => { const e = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); assert.ok(!e.exceptionDetails, JSON.stringify(e.exceptionDetails || e.result).slice(0, 800)); return e.result.value; };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send('Page.reload', { ignoreCache: true });
  await delay(2500);

  const r = await evaluate(`(${scenario.toString()})()`);
  if (process.argv.includes('--print')) console.log(JSON.stringify(r, null, 1));
  check(r);

  // ảnh chụp để rà giao diện: thẻ, chi tiết, điện thoại
  await evaluate(`(async()=>{document.getElementById('resetBtn').click();await new Promise(r=>setTimeout(r,200));const s=document.getElementById('rotaryMedium');s.value='steam';s.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,300));return 1})()`);
  await shot('rotary-cards.png');
  await evaluate(`(async()=>{document.querySelector('#rotaryCards [data-product-id="deublin-57"] .material-image').click();await new Promise(r=>setTimeout(r,500));return 1})()`);
  await shot('rotary-detail.png');
  await evaluate(`(async()=>{document.querySelector('#rotaryDetailDialog [data-rotary-close]').click();return 1})()`);
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await delay(600);
  const mobile = await evaluate(`(async()=>{await new Promise(r=>setTimeout(r,300));const w=document.documentElement.clientWidth;const over=document.documentElement.scrollWidth-w;document.querySelector('#rotaryCards [data-product-id="kjc-1000"] .material-image').click();await new Promise(r=>setTimeout(r,500));const d=document.getElementById('rotaryDetailDialog');const dOver=d.scrollWidth-d.clientWidth;return {over,dOver}})()`);
  await shot('rotary-mobile-detail.png');
  assert.ok(mobile.over <= 1, `page overflows horizontally on mobile by ${mobile.over}px`);
  assert.ok(mobile.dOver <= 1, `detail dialog overflows on mobile by ${mobile.dOver}px`);

  socket.close();
  console.log('PASS rotary joint line: 125 KJC / Daxuan / Deublin families, medium-first filters (no borrowed limits), detail with per-medium limits + collapsible catalogue tables + [n] sources + original text, compare, mobile');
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
