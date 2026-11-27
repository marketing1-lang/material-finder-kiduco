'use strict';

/*
 * Van công nghiệp + Bơm hóa chất qua khung finder dùng chung (app/spec-line-finder.js; Chrome headless, cổng 9353): 63 họ van, 34 họ bơm,
 * lọc loại / DN / áp suất / nhiệt độ / vật liệu (van) và lưu lượng / cột áp / nhiệt độ (bơm), chi tiết có nguồn [n], so sánh, điện thoại không tràn ngang.
 *   node tools/test-valve-pump-ui.js            (thêm --shots <thư mục> để lưu ảnh chụp màn hình)
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'valve-pump-ui-test-'));
const port = 9353;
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
  for (let i = 0; i < 80 && !document.querySelector('[data-line-id="industrial_valve"]'); i += 1) await wait(200);
  const out = {};
  const cardsIn = host => [...host.querySelectorAll('[data-spec-cards] .material-card')];
  const set = async (id, value, ev = 'change') => { const el = document.getElementById(id); el.value = value; el.dispatchEvent(new Event(ev, { bubbles: true })); await wait(150); };
  // ---- Van
  let menu = document.querySelector('[data-line-id="industrial_valve"]');
  out.valveMenu = menu.textContent.replace(/\s+/g, ' ').trim();
  menu.click(); await wait(500);
  let host = document.getElementById('valveResults');
  const vids = () => cardsIn(host).map(c => c.dataset.productId);
  out.valve = { visible: !host.hidden, planned: !document.getElementById('linePlaceholder').hidden, cards: cardsIn(host).length, photos: cardsIn(host).filter(c => c.querySelector('img[src^="data:image/webp"]')).length,
    outline: [...document.getElementById('valveFilters').querySelectorAll('.criteria-group-title, .gland-field > span')].map(el => (el.matches('.criteria-group-title') ? '# ' : '') + el.textContent.replace(/\s+/g, ' ').trim()) };
  await set('valveF-kind', 'Van piston'); out.valve.piston = vids().length;
  await set('valveF-pressure', '30', 'input'); out.valve.piston30 = vids();
  await set('valveF-kind', ''); await set('valveF-pressure', '', 'input');
  await set('valveF-dn', '400', 'input'); out.valve.dn400 = vids();
  await set('valveF-dn', '', 'input');
  await set('valveF-temp', '90', 'input'); out.valve.temp90 = vids().length;
  await set('valveF-material', 'PVDF'); out.valve.temp90pvdf = vids().length;
  document.getElementById('resetBtn').click(); await wait(250); out.valve.afterReset = vids().length;
  const open = async (h, pid) => { cardsIn(h).find(c => c.dataset.productId === pid).querySelector('.material-image').click(); await wait(400); return h.querySelector('.spec-detail-dialog'); };
  let d = await open(host, 'klinger-kvn-viii');
  out.kvn = { open: d.open, sections: [...d.querySelectorAll('.profile-section-card > summary')].map(s => s.textContent.replace(/^\d+/, '').trim()), cites: d.querySelectorAll('sup.cite').length, citeList: d.querySelectorAll('.cite-list .cite-item').length, collapsed: d.querySelectorAll('.is-collapsed').length, pdf: !!d.querySelector('.detail-sidebar [data-detail-pdf]'), pt: /22 bar/.test(d.textContent) && /400 °C/.test(d.textContent) };
  d.querySelector('[data-spec-close]').click(); await wait(100);
  d = await open(host, 'reineke-e-222-1');
  out.reineke = { envelope: /không phải giới hạn model/.test(d.textContent), noLimits: /chưa công bố áp suất/.test(d.textContent) };
  d.querySelector('[data-spec-close]').click(); await wait(100);
  d = await open(host, 'sanking-true-union-ball-valve');
  out.sanking = { byMaterial: /thân PVC/.test(d.textContent) && /thân CPVC/.test(d.textContent), psi: /quy đổi từ psi/.test(d.textContent) };
  d.querySelector('[data-spec-close]').click(); await wait(100);
  const pick = (h, pid) => cardsIn(h).find(c => c.dataset.productId === pid).querySelector('[data-compare-id]');
  for (const pid of ['klinger-kvn-viii', 'garlock-gar-seal']) { pick(host, pid).click(); await wait(200); }
  [...document.querySelectorAll('button')].find(b => b.offsetParent && !b.closest('.material-card') && /So sánh đã chọn/.test(b.textContent))?.click(); await wait(400);
  let cmp = [...document.querySelectorAll('dialog.comparison-dialog')].find(x => x.open);
  out.valveCompare = cmp ? { title: cmp.querySelector('.modal-heading h2')?.textContent.trim(), columns: cmp.querySelectorAll('table thead th').length - 1, pressure: /40 bar/.test(cmp.textContent) } : null;
  cmp?.close();
  [...document.querySelectorAll('button')].find(b => b.offsetParent && /Bỏ chọn/.test(b.textContent))?.click(); await wait(150);
  // ---- Bơm
  menu = document.querySelector('[data-line-id="chemical_pump"]');
  out.pumpMenu = menu.textContent.replace(/\s+/g, ' ').trim();
  menu.click(); await wait(500);
  host = document.getElementById('pumpResults');
  const pids = () => cardsIn(host).map(c => c.dataset.productId);
  out.pump = { visible: !host.hidden, cards: cardsIn(host).length, photos: cardsIn(host).filter(c => c.querySelector('img[src^="data:image/webp"]')).length };
  await set('pumpF-flow', '1000', 'input'); out.pump.flow1000 = pids();
  await set('pumpF-head', '150', 'input'); out.pump.flow1000head150 = pids();
  document.getElementById('resetBtn').click(); await wait(250);
  await set('pumpF-kind', 'Bơm truyền động từ'); out.pump.magnetic = pids().length;
  await set('pumpF-temp', '200', 'input'); out.pump.magnetic200 = pids();
  document.getElementById('resetBtn').click(); await wait(250);
  d = await open(host, 'yamei-ihw');
  out.ihw = { sections: [...d.querySelectorAll('.profile-section-card > summary')].map(s => s.textContent.replace(/^\d+/, '').trim()), cites: d.querySelectorAll('sup.cite').length, curveNote: /đường cong Q–H/.test(d.textContent) };
  d.querySelector('[data-spec-close]').click(); await wait(100);
  for (const pid of ['yamei-ycz', 'yamei-wfb']) { pick(host, pid).click(); await wait(200); }
  [...document.querySelectorAll('button')].find(b => b.offsetParent && !b.closest('.material-card') && /So sánh đã chọn/.test(b.textContent))?.click(); await wait(400);
  cmp = [...document.querySelectorAll('dialog.comparison-dialog')].find(x => x.open);
  out.pumpCompare = cmp ? { title: cmp.querySelector('.modal-heading h2')?.textContent.trim(), columns: cmp.querySelectorAll('table thead th').length - 1, source: /nguồn KIDUCO/.test(cmp.textContent) } : null;
  cmp?.close();
  [...document.querySelectorAll('button')].find(b => b.offsetParent && /Bỏ chọn/.test(b.textContent))?.click(); await wait(150);
  return out;
}

function check(r) {
  assert.match(r.valveMenu, /63 mã/);
  assert.equal(r.valve.visible, true); assert.equal(r.valve.planned, false);
  assert.equal(r.valve.cards, 63);
  assert.equal(r.valve.photos, 62, 'valve photos embedded (web + cut from saved PDFs)');
  assert.deepEqual(r.valve.outline, ['# Loại và cỡ', 'Loại van', 'Cỡ danh nghĩa (DN)', '# Điều kiện làm việc', 'Áp suất làm việc (bar)', 'Nhiệt độ làm việc (°C)', '# Vật liệu và kết nối', 'Vật liệu', '# Hãng', 'Hãng sản xuất']);
  assert.equal(r.valve.piston, 4);
  assert.deepEqual([...r.valve.piston30].sort(), ['klinger-kvn-viii', 'klinger-kvn-xc', 'klinger-kvsn-viii']);
  assert.ok(r.valve.dn400.includes('garlock-gar-seal') && r.valve.dn400.includes('reineke-k-600-1') && !r.valve.dn400.some(id => id.startsWith('sanking-')), `DN400: ${r.valve.dn400}`);
  assert.ok(r.valve.temp90 > 20 && r.valve.temp90pvdf < r.valve.temp90, `90 °C: ${r.valve.temp90}, PVDF ${r.valve.temp90pvdf}`);
  assert.equal(r.valve.afterReset, 63);
  assert.equal(r.kvn.open, true);
  assert.deepEqual(r.kvn.sections.slice(0, 3), ['Nhận dạng', 'Giới hạn vận hành', 'Bảng catalogue (10 bảng)']);
  assert.ok(r.kvn.sections.includes('Nguồn dữ liệu'));
  assert.ok(r.kvn.cites >= 5 && r.kvn.citeList >= 2, `KVN citations ${r.kvn.cites}/${r.kvn.citeList}`);
  assert.equal(r.kvn.pdf, true); assert.equal(r.kvn.pt, true, 'pressure–temperature pairs');
  assert.equal(r.reineke.envelope, true, 'Reineke manufacturer envelope marked as not a model limit');
  assert.equal(r.reineke.noLimits, true);
  assert.equal(r.sanking.byMaterial, true); assert.equal(r.sanking.psi, true);
  assert.equal(r.valveCompare.title, 'So sánh van công nghiệp'); assert.equal(r.valveCompare.columns, 2); assert.equal(r.valveCompare.pressure, true);
  assert.match(r.pumpMenu, /34 mã/);
  assert.equal(r.pump.visible, true); assert.equal(r.pump.cards, 34); assert.equal(r.pump.photos, 34);
  assert.ok(r.pump.flow1000.length >= 3 && r.pump.flow1000.includes('yamei-ycz'), `flow 1000: ${r.pump.flow1000}`);
  assert.deepEqual(r.pump.flow1000head150, ['yamei-ycz']);
  assert.equal(r.pump.magnetic, 6);
  assert.deepEqual(r.pump.magnetic200, ['yamei-ymcq-b']);
  assert.ok(r.ihw.sections.includes('Thông số của hãng (jsyamei.com)') && r.ihw.sections.includes('Thông số trên trang KIDUCO (cần hãng xác nhận)'), JSON.stringify(r.ihw.sections));
  assert.ok(r.ihw.cites >= 2); assert.equal(r.ihw.curveNote, true);
  assert.equal(r.pumpCompare.title, 'So sánh bơm hóa chất'); assert.equal(r.pumpCompare.columns, 2); assert.equal(r.pumpCompare.source, true, 'compare tells the KIDUCO source');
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

  await shot('valve-cards.png');
  await evaluate(`(async()=>{document.querySelector('[data-line-id="industrial_valve"]').click();await new Promise(r=>setTimeout(r,400));document.querySelector('#valveResults [data-product-id="klinger-kvn-viii"] .material-image').click();await new Promise(r=>setTimeout(r,500));return 1})()`);
  await shot('valve-detail.png');
  await evaluate(`(async()=>{document.querySelector('#valveResults .spec-detail-dialog [data-spec-close]').click();document.querySelector('[data-line-id="chemical_pump"]').click();await new Promise(r=>setTimeout(r,400));return 1})()`);
  await shot('pump-cards.png');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await delay(600);
  const mobile = await evaluate(`(async()=>{await new Promise(r=>setTimeout(r,300));const w=document.documentElement.clientWidth;const over=document.documentElement.scrollWidth-w;document.querySelector('[data-line-id="industrial_valve"]').click();await new Promise(r=>setTimeout(r,400));document.querySelector('#valveResults [data-product-id="sanking-true-union-ball-valve"] .material-image').click();await new Promise(r=>setTimeout(r,500));const d=document.querySelector('#valveResults .spec-detail-dialog');return {over,dOver:d.scrollWidth-d.clientWidth}})()`);
  await shot('valve-mobile-detail.png');
  assert.ok(mobile.over <= 1, `page overflows horizontally on mobile by ${mobile.over}px`);
  assert.ok(mobile.dOver <= 1, `detail dialog overflows on mobile by ${mobile.dOver}px`);

  socket.close();
  console.log('PASS valve + pump lines via shared spec finder: 63 valve families (type / DN / pressure / temperature / material), 34 Yamei pump families (flow / head / temperature, manufacturer vs KIDUCO sources), [n] sources, compare, mobile');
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
