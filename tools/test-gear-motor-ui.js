'use strict';

/*
 * Động cơ & hộp số giảm tốc qua khung finder dùng chung (app/spec-line-finder.js; Chrome headless, cổng 9355): 49 mục,
 * lọc chọn cỡ theo công suất + tỉ số (gợi ý đúng ô bảng chọn của hãng), chỗ lệch KIDUCO / catalogue, số cực, so sánh, điện thoại không tràn ngang.
 *   node tools/test-gear-motor-ui.js            (thêm --shots <thư mục> để lưu ảnh chụp màn hình)
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'gear-motor-ui-test-'));
const port = 9355;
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
  for (let i = 0; i < 80 && !document.querySelector('[data-line-id="gear_motor"]'); i += 1) await wait(200);
  const out = {};
  const cardsIn = host => [...host.querySelectorAll('[data-spec-cards] .material-card')];
  const set = async (id, value, ev = 'change') => { const el = document.getElementById(id); el.value = value; el.dispatchEvent(new Event(ev, { bubbles: true })); await wait(150); };
  const menu = document.querySelector('[data-line-id="gear_motor"]');
  out.menu = menu.textContent.replace(/\s+/g, ' ').trim();
  menu.click(); await wait(500);
  const host = document.getElementById('gearMotorResults');
  const ids = () => cardsIn(host).map(c => c.dataset.productId);
  const pickText = pid => cardsIn(host).find(c => c.dataset.productId === pid)?.querySelector('[data-spec-pick]')?.textContent.replace(/\s+/g, ' ').trim() || '';
  out.cards = cardsIn(host).length; out.cardText = cardsIn(host).map(c => c.textContent).join(' ');
  out.photos = cardsIn(host).filter(c => c.querySelector('img[src^="data:image/webp"]')).length;
  out.visible = !host.hidden;
  out.outline = [...document.getElementById('gearMotorFilters').querySelectorAll('.criteria-group-title, .gland-field > span')].map(el => (el.matches('.criteria-group-title') ? '# ' : '') + el.textContent.replace(/\s+/g, ' ').trim());
  await set('gearF-power', '0.75', 'input'); await set('gearF-ratio', '40', 'input');
  out.p075 = { ids: ids(), max: pickText('nara-samyang-ns-max'), noMotor: !ids().some(id => id.startsWith('hyundai')) };
  await set('gearF-power', '5.5', 'input'); await set('gearF-ratio', '30', 'input');
  out.p55 = pickText('nara-samyang-ns-helical-bevel');
  await set('gearF-power', '0.75', 'input'); await set('gearF-ratio', '40', 'input');
  out.hypo = pickText('nara-samyang-ns-hypo-max'); out.ctw = pickText('nara-samyang-ns-century-worm');
  await set('gearF-power', '400', 'input'); await set('gearF-ratio', '20', 'input'); out.box = pickText('nara-samyang-ns-gear-box');
  document.getElementById('resetBtn').click(); await wait(250);
  out.afterReset = ids().length; out.pickAfterReset = cardsIn(host).some(c => c.querySelector('[data-spec-pick]'));
  await set('gearF-poles', '4'); out.poles4 = ids();
  document.getElementById('resetBtn').click(); await wait(250);
  const open = async pid => { cardsIn(host).find(c => c.dataset.productId === pid).querySelector('.material-image').click(); await wait(400); return host.querySelector('.spec-detail-dialog'); };
  let d = await open('nara-samyang-ns-max');
  out.maxDetail = { sections: [...d.querySelectorAll('.profile-section-card > summary')].map(s => s.textContent.replace(/^\d+/, '').trim()), mg181: /MG181: 3.7 kW/.test(d.textContent), cites: d.querySelectorAll('sup.cite').length, mg153: /MG153\+V105/.test(d.textContent) };
  d.querySelector('[data-spec-close]').click(); await wait(100);
  d = await open('hyundai-hhi30-18-286ts');
  out.hyDetail = { poles: /2 cực/.test(d.textContent) && /4 cực/.test(d.textContent), converted: /quy đổi từ 30 HP/.test(d.textContent) };
  d.querySelector('[data-spec-close]').click(); await wait(100);
  const cmpBtn = pid => cardsIn(host).find(c => c.dataset.productId === pid).querySelector('[data-compare-id]');
  for (const pid of ['nara-samyang-ns-max', 'nara-samyang-ns-helical-bevel']) { cmpBtn(pid).click(); await wait(200); }
  [...document.querySelectorAll('button')].find(b => b.offsetParent && !b.closest('.material-card') && /So sánh đã chọn/.test(b.textContent))?.click(); await wait(400);
  const cmp = [...document.querySelectorAll('dialog.comparison-dialog')].find(x => x.open);
  out.compare = cmp ? { title: cmp.querySelector('.modal-heading h2')?.textContent.trim(), columns: cmp.querySelectorAll('table thead th').length - 1, ratio: /1\/5/.test(cmp.textContent) } : null;
  cmp?.close();
  [...document.querySelectorAll('button')].find(b => b.offsetParent && /Bỏ chọn/.test(b.textContent))?.click(); await wait(150);
  return out;
}

function check(r) {
  assert.match(r.menu, /49 mã/);
  assert.equal(r.visible, true);
  assert.equal(r.cards, 49);
  assert.equal(r.photos, 40);
  assert.deepEqual(r.outline, ['# Loại', 'Loại sản phẩm', '# Chọn cỡ theo điểm làm việc', 'Công suất cần (kW)', 'Tỉ số truyền 1/i (nhập i)', '# Động cơ điện', 'Số cực', '# Hãng', 'Hãng sản xuất']);
  assert.match(r.p075.max, /Gợi ý cỡ: MG153 · 0,75 kW · 1\/40/);
  assert.ok(r.p075.noMotor, 'motors have no ratio → not matched');
  assert.ok(r.p075.ids.length >= 5, r.p075.ids.join(','));
  assert.match(r.p55, /HB180 · 5,5 kW · 1\/29,59 · 843 N·m · fB 1,4/);
  assert.match(r.hypo, /HM35 · 0,75 kW · 1\/40 · 50 Hz · 168 N·m/);
  assert.match(r.ctw, /CTW-NMRV\d+ · 0,75 kW · 1\/40 · .* · fB 1/);
  assert.match(r.box, /(2H|3B)-\d+ · [\d.,]+ kW · 1\/(18|20|22,4) · vào \d+ v\/ph · công suất cho phép/);
  assert.doesNotMatch(r.cardText, /Chưa có \(tra|Chưa công bố|undefined|NaN/);
  assert.equal(r.afterReset, 49); assert.equal(r.pickAfterReset, false);
  assert.ok(r.poles4.includes('hyundai-hhi30-18-286ts') && r.poles4.includes('nara-samyang-ns-sk-motor'), r.poles4.join(','));
  assert.ok(r.maxDetail.sections.some(s => /Chỗ lệch giữa trang KIDUCO/.test(s)) && r.maxDetail.sections.some(s => /Bảng chọn của hãng/.test(s)), JSON.stringify(r.maxDetail.sections));
  assert.ok(r.maxDetail.mg181 && r.maxDetail.mg153 && r.maxDetail.cites >= 3, JSON.stringify(r.maxDetail));
  assert.ok(r.hyDetail.poles && r.hyDetail.converted, JSON.stringify(r.hyDetail));
  assert.ok(r.compare, 'compare dialog opened');
  assert.equal(r.compare.title, 'So sánh động cơ & hộp số giảm tốc'); assert.equal(r.compare.columns, 2); assert.ok(r.compare.ratio);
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

  await evaluate(`(async()=>{document.querySelector('[data-line-id="gear_motor"]').click();await new Promise(r=>setTimeout(r,300));const s=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));};s('gearF-power','0.75');s('gearF-ratio','40');await new Promise(r=>setTimeout(r,300));return 1})()`);
  await shot('gear-cards.png');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await delay(600);
  const mobile = await evaluate(`(async()=>{await new Promise(r=>setTimeout(r,300));const w=document.documentElement.clientWidth;const over=document.documentElement.scrollWidth-w;document.querySelector('#gearMotorResults [data-product-id="nara-samyang-ns-super-max"] .material-image').click();await new Promise(r=>setTimeout(r,500));const d=document.querySelector('#gearMotorResults .spec-detail-dialog');return {over,dOver:d.scrollWidth-d.clientWidth}})()`);
  await shot('gear-mobile-detail.png');
  assert.ok(mobile.over <= 1, `page overflows horizontally on mobile by ${mobile.over}px`);
  assert.ok(mobile.dOver <= 1, `detail dialog overflows on mobile by ${mobile.dOver}px`);

  socket.close();
  console.log('PASS gear motor line via shared spec finder: 49 records (Samyang 18, Hyundai 21, Marzorati 3, TECO 7), pick filter suggests catalogue frame (0.75 kW · 1/40 → MG153; 5.5 kW · 1/30 → HB180), KIDUCO-vs-catalogue discrepancies shown, poles filter, compare, mobile');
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
