'use strict';

/*
 * Bạc lót tự bôi trơn qua khung finder dùng chung (app/spec-line-finder.js; Chrome headless, cổng 9359): 85 họ / 6 nguồn,
 * tìm mã trùng cỡ d × D × L giữa các hãng, lọc giới hạn P / V theo đúng điều kiện bôi trơn (không gộp điều kiện), tìm theo mã,
 * chỗ lệch KIDUCO / tài liệu hãng, so sánh, điện thoại không tràn ngang. Thiết kế: docs/superpowers/specs/2026-11-30-bushing-design.md.
 *   node tools/test-bushing-ui.js            (thêm --shots <thư mục> để lưu ảnh, --print để in kết quả)
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'bushing-ui-test-'));
const port = 9359;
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
  for (let i = 0; i < 80 && !document.querySelector('[data-line-id="bushing"]'); i += 1) await wait(200);
  const out = {};
  const cardsIn = host => [...host.querySelectorAll('[data-spec-cards] .material-card')];
  const set = async (id, value, ev = 'change') => { const el = document.getElementById(id); el.value = value; el.dispatchEvent(new Event(ev, { bubbles: true })); await wait(200); };
  const menu = document.querySelector('[data-line-id="bushing"]');
  out.menu = menu.textContent.replace(/\s+/g, ' ').trim();
  out.menuPlanned = !!menu.closest('.product-line-planned');
  menu.click(); await wait(600);
  const host = document.getElementById('bushingResults');
  const ids = () => cardsIn(host).map(c => c.dataset.productId);
  const brandsShown = () => [...new Set(cardsIn(host).map(c => c.querySelector('.product-brand').textContent.split(' · ')[0].trim()))];
  const lineOf = (pid, attr) => cardsIn(host).find(c => c.dataset.productId === pid)?.querySelector(`[${attr}]`)?.textContent.replace(/\s+/g, ' ').trim() || '';
  out.visible = !host.hidden; out.cards = cardsIn(host).length;
  out.photos = cardsIn(host).filter(c => c.querySelector('img[src^="data:image/webp"]')).length;
  out.outline = [...document.getElementById('bushingFilters').querySelectorAll('.criteria-group-title, .gland-field > span')].map(el => (el.matches('.criteria-group-title') ? '# ' : '') + el.textContent.replace(/\s+/g, ' ').trim());
  // Trùng cỡ 40 × 50 × 40 giữa các hãng (mặc định chỉ bảng hiện hành)
  await set('bushF-sd', '40', 'input'); await set('bushF-sD', '50', 'input'); await set('bushF-sL', '40', 'input');
  out.s405040 = { ids: ids(), brands: brandsShown(), spb: lineOf('oiles-spb', 'data-spec-size'), db: lineOf('ggb-db', 'data-spec-size') };
  await set('bushF-sD', '44', 'input'); out.s404440 = { ids: ids(), du: lineOf('ggb-du', 'data-spec-size') }; await set('bushF-sD', '50', 'input');
  await set('bushF-sOld', 'yes'); out.s405040all = ids().length;
  document.getElementById('resetBtn').click(); await wait(300);
  out.afterReset = ids().length; out.sizeAfterReset = cardsIn(host).some(c => c.querySelector('[data-spec-size]'));
  // Điều kiện làm việc: khô, 20 MPa, 0,3 m/s
  await set('bushF-llub', 'dry'); await set('bushF-lp', '20', 'input'); await set('bushF-lv', '0.3', 'input');
  out.dry = { ids: ids(), limit: lineOf(ids()[0], 'data-spec-limit') };
  await set('bushF-llub', 'lubricated'); out.lub = ids();
  document.getElementById('resetBtn').click(); await wait(300);
  // Oiles SPB: khô 0,5 m/s, bôi trơn định kỳ 1 m/s — 0,8 m/s chỉ đạt khi có bôi trơn (không gộp điều kiện)
  await set('bushF-lv', '0.8', 'input'); await set('bushF-llub', 'dry'); out.spbDry08 = ids().includes('oiles-spb');
  await set('bushF-llub', 'lubricated'); out.spbLub08 = ids().includes('oiles-spb');
  document.getElementById('resetBtn').click(); await wait(300);
  // Tìm theo mã trong bảng
  const q = host.querySelector('[data-spec-search]');
  out.hasSearch = !!q;
  if (q) { q.value = '4040DU'; q.dispatchEvent(new Event('input', { bubbles: true })); await wait(400); out.q4040 = ids(); q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); await wait(300); }
  const open = async pid => { cardsIn(host).find(c => c.dataset.productId === pid).querySelector('.material-image').click(); await wait(500); return host.querySelector('.spec-detail-dialog'); };
  const sections = dd => [...dd.querySelectorAll('.profile-section-card > summary')].map(s => s.textContent.replace(/^\d+/, '').trim());
  let d = await open('oiles-spb');
  out.spbDetail = { sections: sections(d), cites: d.querySelectorAll('sup.cite').length };
  d.querySelector('[data-spec-close]').click(); await wait(150);
  d = await open('kiduco-cnp-jdb');
  out.jdbDetail = { sections: sections(d) };
  d.querySelector('[data-spec-close]').click(); await wait(150);
  const cmpBtn = pid => cardsIn(host).find(c => c.dataset.productId === pid).querySelector('[data-compare-id]');
  for (const pid of ['oiles-spb', 'ggb-du']) { cmpBtn(pid).click(); await wait(200); }
  [...document.querySelectorAll('button')].find(b => b.offsetParent && !b.closest('.material-card') && /So sánh đã chọn/.test(b.textContent))?.click(); await wait(500);
  const cmp = [...document.querySelectorAll('dialog.comparison-dialog')].find(x => x.open);
  out.compare = cmp ? { title: cmp.querySelector('.modal-heading h2')?.textContent.trim(), columns: cmp.querySelectorAll('table thead th').length - 1, limit: /Giới hạn 1/.test(cmp.textContent) } : null;
  cmp?.close();
  [...document.querySelectorAll('button')].find(b => b.offsetParent && /Bỏ chọn/.test(b.textContent))?.click(); await wait(150);
  return out;
}

function check(r) {
  assert.match(r.menu, /85 /); assert.equal(r.menuPlanned, false, 'bushing no longer in planned block');
  assert.equal(r.visible, true); assert.equal(r.cards, 85); assert.equal(r.photos, 83);
  assert.deepEqual(r.outline, ['# Loại', 'Dạng bạc', 'Nhóm vật liệu', '# Tìm theo kích thước (mm)', 'Lỗ d / trục (mm)', 'Ngoài D / lỗ lắp (mm)', 'Dài L (mm)', 'Phạm vi bảng mã', '# Điều kiện làm việc', 'Bôi trơn', 'Tải P (MPa)', 'Vận tốc trượt V (m/s)', 'Nhiệt độ (°C)', '# Hãng', 'Hãng / nguồn']);
  assert.ok(r.s405040.brands.length >= 3, JSON.stringify(r.s405040.brands));
  assert.ok(r.s405040.ids.includes('oiles-spb') && r.s405040.ids.includes('ggb-db') && !r.s405040.ids.includes('ggb-du'), r.s405040.ids.join(','));
  assert.match(r.s405040.spb, /Mã khớp \(\d+\):.*405040/); assert.match(r.s404440.du, /4040DU/); assert.ok(r.s404440.ids.includes('ggb-du'));
  assert.match(r.s405040.spb, /Chỉ trùng kích thước/);
  assert.ok(r.s405040all >= r.s405040.ids.length);
  assert.equal(r.afterReset, 85); assert.equal(r.sizeAfterReset, false);
  assert.ok(r.dry.ids.length >= 3 && !r.dry.ids.includes('oiles-spb'), `dry 20 MPa / 0.3 m/s: ${r.dry.ids.join(',')}`);
  assert.match(r.dry.limit, /^Đạt: .* · P ≤ /);
  assert.equal(r.spbDry08, false, 'SPB dry V max 0.5 m/s'); assert.equal(r.spbLub08, true, 'SPB periodic lubrication V max 1 m/s');
  assert.ok(r.hasSearch); assert.deepEqual(r.q4040, ['ggb-du']);
  assert.ok(r.spbDetail.sections.some(s => /Giới hạn vận hành theo điều kiện bôi trơn \(2\)/.test(s)), JSON.stringify(r.spbDetail.sections));
  assert.ok(r.spbDetail.sections.some(s => /Bảng mã theo cỡ/.test(s)) && r.spbDetail.cites >= 1, JSON.stringify(r.spbDetail));
  assert.ok(r.jdbDetail.sections.some(s => /Chỗ lệch giữa trang KIDUCO/.test(s)), JSON.stringify(r.jdbDetail.sections));
  assert.ok(r.compare, 'compare dialog opened');
  assert.equal(r.compare.title, 'So sánh bạc lót tự bôi trơn'); assert.equal(r.compare.columns, 2); assert.ok(r.compare.limit);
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

  await evaluate(`(async()=>{document.querySelector('[data-line-id="bushing"]').click();await new Promise(r=>setTimeout(r,300));const s=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));};s('bushF-sd','40');s('bushF-sD','50');s('bushF-sL','40');await new Promise(r=>setTimeout(r,300));return 1})()`);
  await shot('bushing-cards.png');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await delay(600);
  const mobile = await evaluate(`(async()=>{await new Promise(r=>setTimeout(r,300));const w=document.documentElement.clientWidth;const over=document.documentElement.scrollWidth-w;document.querySelector('#bushingResults [data-product-id="oiles-spb"] .material-image').click();await new Promise(r=>setTimeout(r,500));const d=document.querySelector('#bushingResults .spec-detail-dialog');return {over,dOver:d.scrollWidth-d.clientWidth}})()`);
  await shot('bushing-mobile-detail.png');
  assert.ok(mobile.over <= 1, `page overflows horizontally on mobile by ${mobile.over}px`);
  assert.ok(mobile.dOver <= 1, `detail dialog overflows on mobile by ${mobile.dOver}px`);

  socket.close();
  console.log('PASS bushing line via shared spec finder: 85 families / 6 sources, 40 × 50 × 40 matches across 5 brands, 40 × 44 × 40 → GGB 4040DU, P·V filter per published lubrication condition, code search, KIDUCO discrepancies, compare, mobile');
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
