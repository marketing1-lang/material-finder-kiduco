'use strict';

/*
 * Menu danh mục (Chrome headless, cổng 9346): bỏ dòng dịch vụ, mục có dữ liệu đứng trước theo nhóm con chức năng,
 * mục chưa có dữ liệu gom vào khối thu gọn, số đếm một đơn vị "mã".
 *   node tools/test-product-line-menu-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'menu-ui-test-'));
const port = 9346;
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
  for (let i = 0; i < 50 && !document.querySelector('[data-line-id]'); i += 1) await wait(200); // trang ~27 MB tải chậm
  document.getElementById('productLineToggle').click(); await wait(300);
  const groups = [...document.querySelectorAll('#productLineGroups .product-line-group')];
  const summary = groups.map(g => {
    const direct = g.querySelector(':scope > .product-line-options');
    const planned = g.querySelector('.product-line-planned');
    return {
      title: g.querySelector('h2').textContent.trim(),
      subgroups: [...direct.querySelectorAll('.product-line-subgroup')].map(p => p.textContent.trim()),
      activeIds: [...direct.querySelectorAll('[data-line-id]')].map(b => b.dataset.lineId),
      activeStatus: [...direct.querySelectorAll('.product-line-option-status')].map(s => s.textContent.trim()),
      plannedIds: planned ? [...planned.querySelectorAll('[data-line-id]')].map(b => b.dataset.lineId) : [],
      plannedOpen: planned ? planned.open : null,
      plannedTitle: planned ? planned.querySelector('.product-line-planned-title').textContent.trim() : ''
    };
  });
  const allIds = [...document.querySelectorAll('#productLineGroups [data-line-id]')].map(b => b.dataset.lineId);
  const labelOf = id => document.querySelector(`[data-line-id="${id}"] .product-line-option-name`)?.textContent.trim();
  const labels = Object.fromEntries(['gasket_sheet', 'steel_hydraulics_metallurgy', 'oxygen_burning_equipment', 'cable_drag_chain'].map(id => [id, labelOf(id)]));
  // Chọn một dòng chưa có dữ liệu → khối "Chưa có dữ liệu" mở ra, hiện trang giữ chỗ.
  document.querySelector('[data-line-id="industrial_gauge"]').click(); await wait(400);
  const valve = {
    placeholder: !document.getElementById('linePlaceholder').hidden,
    plannedOpen: document.querySelector('[data-line-id="industrial_gauge"]').closest('details').open,
    label: document.getElementById('currentLineLabel').textContent.trim()
  };
  document.getElementById('productLineToggle').click(); await wait(200);
  document.querySelector('[data-line-id="steel_hydraulics_metallurgy"]').click(); await wait(400);
  const evertzLabel = document.getElementById('currentLineLabel').textContent.trim();
  return { summary, allIds, labels, valve, evertzLabel };
}

function check(r) {
  const [sealing, industrial, insulation, steel] = r.summary;
  assert.deepEqual(r.summary.map(g => g.title), ['Giải pháp làm kín', 'Thiết bị công nghiệp', 'Vật liệu cách nhiệt', 'Thiết bị ngành thép']);
  assert.equal(r.allIds.includes('custom_gasket_service'), false, 'service line removed from the technical menu');
  assert.equal(r.allIds.length, 36, '36 product lines (37 categories minus the service)');
  // Mục có dữ liệu đứng trước, nhóm con theo chức năng.
  assert.deepEqual(sealing.subgroups, ['Gioăng', 'Dây tết chèn & phớt']);
  assert.deepEqual(sealing.activeIds, ['gasket_sheet', 'spiral_wound_gasket', 'gland_packing', 'seal', 'cinchseal', 'bearing_isolator']);
  assert.deepEqual(industrial.subgroups, ['Truyền động', 'Lưu chất & quy trình']);
  assert.deepEqual(industrial.activeIds, ['shaft_coupling', 'coupling_insert', 'locking_assembly', 'cardan_shaft', 'gear_motor', 'cable_drag_chain', 'bushing', 'nozzle', 'industrial_valve', 'chemical_pump', 'rubber_diaphragm', 'rotary_joint']);
  assert.deepEqual(steel.activeIds, ['oxygen_burning_equipment', 'steel_hydraulics_metallurgy', 'steel_equipment']);
  assert.deepEqual(insulation.activeIds, ['heat_resistant_fabric', 'fiber_tape', 'insulation_rope', 'insulation_sleeve', 'sight_glass', 'insulation_jacket']);
  // Mục chưa có dữ liệu gom vào khối thu gọn cuối nhóm.
  assert.deepEqual(r.summary.map(g => g.plannedIds.length), [3, 3, 0, 3]);
  assert.ok(r.summary.every(g => g.plannedIds.length === 0 || g.plannedOpen === false), 'planned blocks start collapsed');
  assert.equal(industrial.plannedTitle, 'Chưa có dữ liệu (3)');
  assert.ok(r.summary.every(g => g.activeStatus.every(s => /^\d+ mã$/.test(s))), `one count unit: ${r.summary.flatMap(g => g.activeStatus)}`);
  assert.deepEqual(r.labels, { gasket_sheet: 'Gioăng tấm (phi kim loại)', steel_hydraulics_metallurgy: 'Tẩy gỉ & làm mát trục cán (Evertz)', oxygen_burning_equipment: 'Thiết bị đốt & phun oxy (BEDA)', cable_drag_chain: 'Cáp xích & xích tải' });
  assert.equal(r.valve.placeholder, true, 'planned line shows the placeholder');
  assert.equal(r.valve.plannedOpen, true, 'selected planned line opens its block');
  assert.equal(r.evertzLabel, 'Tẩy gỉ & làm mát trục cán');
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
  console.log('PASS product line menu: 36 lines, functional subgroups, empty lines collapsed, one count unit, no service line');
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
