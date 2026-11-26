'use strict';

/*
 * Nhóm "Vật liệu cách nhiệt" (6 dòng hàng KIDUCO, một finder dùng chung; Chrome headless, cổng 9352): menu có dữ liệu cho 6 dòng,
 * đổi dòng đổi danh mục, lọc nhiệt độ làm việc liên tục / vật liệu / lớp phủ, chi tiết (bảng nhiệt theo kiểu, bảng thông số giữ ô gộp,
 * nguồn [n]), so sánh, điện thoại không tràn ngang.
 *   node tools/test-heat-insulation-ui.js            (thêm --shots <thư mục> để lưu ảnh chụp màn hình)
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'heat-insulation-ui-test-'));
const port = 9352;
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
  for (let i = 0; i < 80 && !document.querySelector('[data-line-id="heat_resistant_fabric"]'); i += 1) await wait(200);
  const host = document.getElementById('insulationResults');
  const filters = document.getElementById('insulationFilters');
  const cards = () => [...host.querySelectorAll('#insulationCards .material-card')];
  const ids = () => cards().map(c => c.dataset.productId);
  const set = async (id, value, ev = 'change') => { const el = document.getElementById(id); el.value = value; el.dispatchEvent(new Event(ev, { bubbles: true })); await wait(150); };
  const out = { lines: {} };
  for (const line of ['heat_resistant_fabric', 'fiber_tape', 'insulation_rope', 'insulation_sleeve', 'sight_glass', 'insulation_jacket']) {
    const menu = document.querySelector(`[data-line-id="${line}"]`);
    const menuText = menu.textContent.replace(/\s+/g, ' ').trim();
    menu.click(); await wait(400);
    out.lines[line] = { menuText, visible: !host.hidden, planned: !document.getElementById('linePlaceholder').hidden, cards: cards().length };
  }
  document.querySelector('[data-line-id="heat_resistant_fabric"]').click(); await wait(400);
  out.outline = [...filters.querySelectorAll('.criteria-group-title, .gland-field > span')].map(el => (el.matches('.criteria-group-title') ? '# ' : '') + el.textContent.replace(/\s+/g, ' ').trim());
  await set('insulationTemp', '1000', 'input');
  out.temp1000 = ids();
  await set('insulationTemp', '', 'input');
  await set('insulationMaterial', 'silica'); out.silica = cards().length;
  await set('insulationCoating', 'silicone'); out.silicaSilicone = ids();
  document.getElementById('resetBtn').click(); await wait(250);
  out.afterReset = cards().length;
  const open = async (id) => { cards().find(c => c.dataset.productId === id).querySelector('.material-image').click(); await wait(400); return host.querySelector('#insulationDetailDialog'); };
  let d = await open('vai-soi-gom-chiu-nhiet-cao-kiduco-ceramic-fiber-cloth');
  out.ceramic = {
    open: d.open,
    sections: [...d.querySelectorAll('.profile-section-card > summary')].map(s => s.textContent.replace(/^\d+/, '').trim()),
    tempRows: [...d.querySelectorAll('.insulation-temp-table tbody tr')].map(tr => tr.children[1].querySelector('strong')?.textContent.trim()),
    merged: d.querySelectorAll('.insulation-spec-table td[colspan]').length,
    cites: d.querySelectorAll('sup.cite').length,
    citeList: d.querySelectorAll('.cite-list .cite-item').length,
    note: /cần nhà cung cấp xác nhận/.test(d.querySelector('.gland-safety-note')?.textContent || ''),
    pdfButton: !!d.querySelector('.detail-sidebar [data-detail-pdf]')
  };
  d.querySelector('[data-insulation-close]').click(); await wait(100);
  document.querySelector('[data-line-id="sight_glass"]').click(); await wait(400);
  d = await open('kinh-chiu-nhiet-chong-chay');
  out.glass = { pressure: /0 – 16 Bar/.test(d.textContent), rating: /1\.000 °C/.test(d.textContent) && /Không ghi/.test(d.querySelector('.insulation-temp-table')?.textContent || '') };
  d.querySelector('[data-insulation-close]').click(); await wait(100);
  document.querySelector('[data-line-id="heat_resistant_fabric"]').click(); await wait(400);
  const pick = id => cards().find(c => c.dataset.productId === id).querySelector('[data-compare-id]');
  for (const id of ['vai-soi-gom-chiu-nhiet-cao-kiduco-ceramic-fiber-cloth', 'vai-silica-chong-chay-chiu-nhiet']) { pick(id).click(); await wait(200); }
  [...document.querySelectorAll('button')].find(b => b.offsetParent && !b.closest('.material-card') && /So sánh đã chọn/.test(b.textContent))?.click(); await wait(400);
  const cmp = [...document.querySelectorAll('dialog.comparison-dialog')].find(x => x.open);
  out.compare = cmp ? { title: cmp.querySelector('.modal-heading h2')?.textContent.trim(), columns: cmp.querySelectorAll('table thead th').length - 1, temps: /liên tục 850 °C/.test(cmp.textContent), pdf: !!cmp.querySelector('[data-compare-pdf]') } : null;
  cmp?.close();
  [...document.querySelectorAll('button')].find(b => b.offsetParent && /Bỏ chọn/.test(b.textContent))?.click(); await wait(150);
  return out;
}

function check(r) {
  const expected = { heat_resistant_fabric: 9, fiber_tape: 6, insulation_rope: 5, insulation_sleeve: 5, sight_glass: 1, insulation_jacket: 1 };
  for (const [line, n] of Object.entries(expected)) {
    const l = r.lines[line];
    assert.match(l.menuText, new RegExp(`${n} mã`), `${line} menu: ${l.menuText}`);
    assert.equal(l.visible, true, `${line} results visible`);
    assert.equal(l.planned, false, `${line} no longer a placeholder`);
    assert.equal(l.cards, n, `${line} cards`);
  }
  assert.deepEqual(r.outline, ['# Điều kiện làm việc', 'Nhiệt độ làm việc liên tục (°C)', '# Vật liệu', 'Vật liệu nền', 'Lớp phủ']);
  assert.deepEqual([...r.temp1000].sort(), ['aluminized-silica-fabric', 'silicone-coated-silica-fabric', 'vai-silica-chong-chay-chiu-nhiet', 'vai-soi-gom-chiu-nhiet-cao-kiduco-ceramic-fiber-cloth', 'vermiculite-coated-silica-fabric'], `continuous ≥ 1000 °C: ${r.temp1000}`);
  assert.equal(r.silica, 6);
  assert.deepEqual(r.silicaSilicone, ['silicone-coated-silica-fabric']);
  assert.equal(r.afterReset, 9);
  assert.equal(r.ceramic.open, true);
  assert.deepEqual(r.ceramic.sections.slice(0, 3), ['Nhận dạng', 'Giới hạn nhiệt độ', 'Bảng thông số trên trang (2 bảng)']);
  assert.ok(r.ceramic.sections.includes('Nguồn dữ liệu'));
  assert.deepEqual(r.ceramic.tempRows, ['850 °C', '1.050 °C'], 'one row per reinforcement, continuous values as printed');
  assert.ok(r.ceramic.merged >= 4, `merged cells kept: ${r.ceramic.merged}`);
  assert.ok(r.ceramic.cites >= 4 && r.ceramic.citeList === 1);
  assert.equal(r.ceramic.note, true, 'KIDUCO source caveat');
  assert.equal(r.ceramic.pdfButton, true, 'technical-document PDF button');
  assert.equal(r.glass.pressure, true);
  assert.equal(r.glass.rating, true, 'sight glass 1000 °C shown as "chịu đến", not continuous');
  assert.ok(r.compare, 'comparison opens');
  assert.equal(r.compare.title, 'So sánh vật liệu chịu nhiệt');
  assert.equal(r.compare.columns, 2);
  assert.equal(r.compare.temps, true);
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

  await shot('insulation-cards.png');
  await evaluate(`(async()=>{document.querySelector('#insulationCards [data-product-id="vai-soi-gom-chiu-nhiet-cao-kiduco-ceramic-fiber-cloth"] .material-image').click();await new Promise(r=>setTimeout(r,500));return 1})()`);
  await shot('insulation-detail.png');
  await evaluate(`(async()=>{document.querySelector('#insulationDetailDialog [data-insulation-close]').click();return 1})()`);
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await delay(600);
  const mobile = await evaluate(`(async()=>{await new Promise(r=>setTimeout(r,300));const w=document.documentElement.clientWidth;const over=document.documentElement.scrollWidth-w;document.querySelector('[data-line-id="fiber_tape"]').click();await new Promise(r=>setTimeout(r,400));document.querySelector('#insulationCards [data-product-id="bang-cuon-chiu-nhiet-kiduco-silicone-coated-fiberglass-sleeve-tape"] .material-image').click();await new Promise(r=>setTimeout(r,500));const d=document.getElementById('insulationDetailDialog');return {over,dOver:d.scrollWidth-d.clientWidth}})()`);
  await shot('insulation-mobile-detail.png');
  assert.ok(mobile.over <= 1, `page overflows horizontally on mobile by ${mobile.over}px`);
  assert.ok(mobile.dOver <= 1, `detail dialog overflows on mobile by ${mobile.dOver}px`);

  socket.close();
  console.log('PASS heat insulation lines: 27 KIDUCO products in 6 menu lines via one shared finder, continuous-temperature filter, per-variant temperature table, merged cells, [n] source, compare, mobile');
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
