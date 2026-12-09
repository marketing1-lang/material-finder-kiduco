'use strict';

/*
 * Khớp nối trục (Chrome headless, cổng 9363): không còn câu "Tra bảng chọn hãng", bảng thông số theo cỡ hiện trong chi tiết,
 * mô-men + tốc độ + lỗ trục phải đạt trên cùng một cỡ, điện thoại không tràn ngang.
 *   node tools/test-shaft-coupling-ui.js        (thêm --shots <thư mục> để lưu ảnh chụp màn hình)
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'shaft-coupling-ui-test-'));
const port = 9363;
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
  for (let i = 0; i < 80 && !document.querySelector('[data-line-id="shaft_coupling"]'); i += 1) await wait(200);
  document.querySelector('[data-line-id="shaft_coupling"]').click(); await wait(500);
  const host = document.getElementById('shaftCouplingResults');
  const ids = () => [...host.querySelectorAll('#shaftCards [data-shaft-detail]')].map(e => e.dataset.shaftDetail).filter((x, i, a) => a.indexOf(x) === i);
  const set = async (name, value) => { const el = document.getElementById('shaft-' + name); el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); await wait(200); };
  const detail = async id => { host.querySelector('[data-shaft-detail="' + id + '"]').click(); await wait(300); return document.getElementById('shaftDetailDialog'); };
  const out = { all: ids().length, cards: host.querySelector('#shaftCards').textContent, details: [] };
  for (const id of ids()) { const d = await detail(id); out.details.push([id, /[Tt]ra bảng|undefined|NaN|null/.test(d.textContent), d.querySelectorAll('.cable-config-table').length]); d.close(); }
  const FM = 'kyushu-fm';
  await set('torque', '700 Nm'); await set('shaft', '55 mm');
  out.fit = ids();
  const card = host.querySelector('[data-shaft-detail="' + FM + '"]')?.closest('.material-card');
  out.fitCard = card ? card.textContent.replace(/\s+/g, ' ') : '';
  const d = await detail(FM); out.highlight = [...d.querySelectorAll('tr.is-highlight td:first-child')].map(e => e.textContent); out.links = d.querySelectorAll('.detail-note a[href^="http"]').length; d.close();
  await set('shaft', ''); await set('torque', '5000 Nm'); out.torqueOnly = ids().includes(FM);
  await set('speed', '4000 rpm'); out.sameSize = ids().includes(FM);
  document.getElementById('resetBtn').click(); await wait(250); out.reset = ids().length;
  await set('torque', '400 Nm'); await set('speed', '9000 rpm'); await set('shaft', '45 mm');
  const rotex = await detail('ktr-rotex-standard'); out.rotex = [...rotex.querySelectorAll('tr.is-highlight td:first-child')].map(e => e.textContent); rotex.close();
  await set('torque', ''); await set('speed', ''); await set('shaft', '285 mm'); out.bigBore = ids();
  await set('shaft', '60 mm'); await set('torque', '900 Nm'); await set('speed', '3000 rpm');
  const grid = await detail('jac-grid-coupling'); out.grid = [...grid.querySelectorAll('tr.is-highlight td:first-child')].map(e => e.textContent); grid.close();
  document.getElementById('resetBtn').click(); await wait(250);
  return out;
}

function check(r) {
  assert.equal(r.all, 17); assert.equal(r.reset, 17);
  assert.doesNotMatch(r.cards, /[Tt]ra bảng|undefined|NaN/);
  assert.deepEqual(r.details.filter(d => d[1]).map(d => d[0]), [], 'details with look-it-up or broken text');
  assert.ok(r.details.filter(d => d[2] > 0).length >= 13, JSON.stringify(r.details));
  assert.ok(r.fit.includes('kyushu-fm'), r.fit.join(','));
  assert.match(r.fitCard, /Cỡ đạt/);
  assert.deepEqual(r.highlight, ['144', '171', '194', '223', '253']); // 785 N·m / 60 mm trở lên
  assert.ok(r.links >= 1);
  assert.deepEqual(r.grid, ['70S', '80S', '90S']); // 92 kgf·m = 902 N·m, 65 mm, 4.125 v/ph; 100S chỉ 2.440 v/ph
  assert.deepEqual(r.rotex, ['38']); // hub thép 405 N·m, 9.500 v/ph, 48 mm; hub gang cùng cỡ chỉ 8.300 v/ph
  assert.ok(r.bigBore.includes('jac-disc-coupling') && r.bigBore.includes('ktr-rigiflex-n') && !r.bigBore.includes('ktr-poly-norm'), r.bigBore.join(',')); // 289 / 400 / 280 mm
  assert.equal(r.torqueOnly, true); // cỡ 253: 5.099 N·m
  assert.equal(r.sameSize, false); // cỡ 253 chỉ 3.600 v/ph; cỡ đạt 4.000 v/ph chỉ 481 N·m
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

  await evaluate(`document.querySelector('[data-shaft-detail="kyushu-ns"]').click()`); await delay(400);
  await evaluate(`document.querySelector('#shaftDetailDialog .cable-config-table').scrollIntoView({block:'start'})`);
  await shot('shaft-detail.png');
  await evaluate(`document.getElementById('shaftDetailDialog').close()`); await delay(200);
  await shot('shaft-cards.png');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await delay(600);
  const over = await evaluate(`(async()=>{const w=document.documentElement.clientWidth,page=document.documentElement.scrollWidth-w;document.querySelector('[data-shaft-detail="kyushu-ns"]').click();await new Promise(r=>setTimeout(r,400));const d=document.getElementById('shaftDetailDialog');return {page,dialog:d.scrollWidth-d.clientWidth};})()`);
  await shot('shaft-mobile-detail.png');
  assert.ok(over.page <= 1 && over.dialog <= 1, JSON.stringify(over));

  // Đệm giảm chấn JAC CR: hãng chỉ nêu trần 90 °C.
  const jac = await evaluate(`(async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms));document.getElementById('shaftDetailDialog').close();document.querySelector('[data-line-id="coupling_insert"]').click();await wait(600);const s=document.getElementById('ktrSearch');s.value='CR3545';s.dispatchEvent(new Event('input',{bubbles:true}));await wait(500);document.querySelector('[data-ktr-detail="jac-cr-cr3545"]').click();await wait(400);return document.getElementById('ktrDetailContent').innerText})()`);
  assert.match(jac, /Nhiệt độ tối đa\s+90 °C/i);
  assert.match(jac, /JAC · trả lời hỏi đáp|không nêu mức thấp nhất/);
  const jacOver = await evaluate(`(()=>{const d=document.getElementById('ktrDetailDialog');return d.scrollWidth-d.clientWidth})()`);
  assert.ok(jacOver <= 1, `Chi tiết đệm khớp nối tràn ngang ${jacOver}px trên điện thoại`);
  await shot('jac-insert-mobile.png');

  socket.close();
  console.log('PASS shaft coupling: 17 families, no look-it-up text, size tables shown, numbers matched on the same size, no mobile overflow');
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
