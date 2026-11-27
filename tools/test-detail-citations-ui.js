'use strict';

/*
 * Trích dẫn nguồn kiểu tài liệu nghiên cứu ở hộp chi tiết của mọi dòng (Chrome headless, cổng 9349): danh sách nguồn đánh số [n],
 * mọi chỗ dẫn nguồn trong nội dung đã có số, không còn chú thích "(trang PDF …)" hay dòng nguồn chữ nhỏ.
 *   node tools/test-detail-citations-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'detail-citations-ui-test-'));
const port = 9349;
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
  for (let i = 0; i < 60 && !document.querySelector('[data-line-id="gasket_sheet"]'); i += 1) await wait(200);
  const LINES = { gasket_sheet: /C-4430/, spiral_wound_gasket: /MAXIFLEX/, gland_packing: /K10/, seal: /./, cinchseal: /7520/, bearing_isolator: /FLOOD/, shaft_coupling: /Gear/, coupling_insert: /ROTEX 14/, locking_assembly: /./, cardan_shaft: /UB/, gear_motor: /./, cable_drag_chain: /CK07/, nozzle: /./, rubber_diaphragm: /Rolling/, rotary_joint: /57 Series/, heat_resistant_fabric: /Ceramic Fiber Cloth/, industrial_valve: /KVN-VIII/, chemical_pump: /IHW/, oxygen_burning_equipment: /./, steel_hydraulics_metallurgy: /Coolectro/, steel_equipment: /Mold Level/ };
  const out = {};
  for (const [id, pattern] of Object.entries(LINES)) {
    document.querySelector(`[data-line-id="${id}"]`).click(); await wait(600);
    const card = [...document.querySelectorAll('.material-card')].filter(c => c.offsetParent).find(c => pattern.test(c.textContent));
    if (!card) { out[id] = { missing: true }; continue; }
    (card.querySelector('.material-image') || card.querySelector('h3 button')).click(); await wait(500);
    const d = [...document.querySelectorAll('dialog')].find(x => x.open);
    if (!d) { out[id] = { noDialog: true }; continue; }
    await wait(100);
    d.querySelectorAll('details').forEach(x => { x.open = true; });
    const items = [...d.querySelectorAll('.cite-list .cite-item')].map(p => p.textContent.replace(/\s+/g, ' ').trim());
    const sups = [...d.querySelectorAll('sup.cite')].map(s => s.textContent.trim());
    const outside = [...d.querySelectorAll('.ps-body')].map(b => { const c = b.cloneNode(true); c.querySelectorAll('.cite-list, table').forEach(x => x.remove()); return c.textContent; }).join(' ');
    out[id] = {
      items, sups,
      unresolved: d.querySelectorAll('sup.cite[data-cite-url]:not([data-cite-done])').length,
      pageNotes: (outside.match(/\((?:trang PDF|trang in)[^)]*\)/g) || []).slice(0, 3),
      sourceSmall: [...d.querySelectorAll('.ps-body small')].filter(s => /^\s*(Nguồn|Trang in|trang PDF)/i.test(s.textContent)).length
    };
    d.close(); await wait(100);
  }
  return out;
}

function check(r) {
  for (const [id, x] of Object.entries(r)) {
    assert.ok(!x.missing && !x.noDialog, `${id}: detail opened`);
    assert.ok(x.items.length >= 1, `${id}: numbered source list (${JSON.stringify(x)})`);
    x.items.forEach((t, i) => assert.ok(t.startsWith(`[${i + 1}]`), `${id}: item ${i + 1} numbered: ${t}`));
    assert.equal(x.unresolved, 0, `${id}: every in-text citation resolved`);
    assert.deepEqual(x.pageNotes, [], `${id}: no "(trang PDF …)" notes left in the text`);
    assert.equal(x.sourceSmall, 0, `${id}: no small-print source lines`);
    x.sups.forEach(s => assert.match(s, /^\[\d+(, \d+)*\]$/, `${id}: citation mark ${s}`));
  }
  assert.ok(r.cardan_shaft.sups.length >= 1, 'cardan size table cites its catalogue page');
  assert.ok(r.steel_equipment.sups.length >= 2, 'VUHŽ source conflict cites both sources');
  assert.ok(r.rubber_diaphragm.sups.length >= 3, 'diaphragm tables / capability groups cite sources');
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
  console.log('PASS numbered source citations on 17 product lines (detail dialogs and PDF source)');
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
