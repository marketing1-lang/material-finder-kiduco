'use strict';

/*
 * Mọi bảng so sánh dùng chung một khuôn (Chrome headless):
 *   tiêu đề "So sánh <dòng>", ghi chú chuẩn, cột đầu "Thông số", tên cột = hãng (.cmp-brand) + tên sản phẩm,
 *   hàng "Ảnh sản phẩm", nhóm mục đánh số bắt đầu bằng "1 · Nhận dạng" (Hãng sản xuất … Tình trạng tồn kho), nút đóng hoạt động.
 *   node tools/test-compare-uniform-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'compare-uniform-test-'));
const port = 9337;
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
  await delay(1500);

  const evaluated = await send('Runtime.evaluate', {
    expression: `(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const out = {};
      for (const line of ['gasket_sheet', 'spiral_wound_gasket', 'gland_packing', 'nozzle', 'coupling_insert', 'cinchseal', 'gear_motor', 'shaft_coupling']) {
        document.querySelector('[data-line-id="' + line + '"]').click(); await wait(500);
        const isCompare = el => el.offsetParent && el.closest('.material-card') && /So sánh/.test(el.textContent) && el.getAttribute('aria-pressed') !== 'true' && !el.classList.contains('selected');
        for (let k = 0; k < 2; k += 1) { const b = [...document.querySelectorAll('.material-card button')].filter(isCompare)[0]; if (!b) break; b.click(); await wait(200); }
        const open = [...document.querySelectorAll('.compare-tray button, button')].find(b => b.offsetParent && !b.closest('.material-card') && /So sánh đã chọn/.test(b.textContent));
        open?.click(); await wait(400);
        const d = [...document.querySelectorAll('dialog.comparison-dialog')].find(x => x.open);
        if (!d) { out[line] = { open: false }; continue; }
        const t = d.querySelector('table');
        const rows = [...t.querySelectorAll('tbody tr')];
        const sections = rows.filter(r => r.classList.contains('compare-section-header')).map(r => r.textContent.trim());
        const firstSectionIndex = rows.findIndex(r => r.classList.contains('compare-section-header'));
        const secondSectionIndex = rows.findIndex((r, i) => i > firstSectionIndex && r.classList.contains('compare-section-header'));
        const identity = rows.slice(firstSectionIndex + 1, secondSectionIndex).map(r => r.querySelector('th')?.textContent.trim());
        const heads = [...t.querySelectorAll('thead th')].slice(1);
        const result = {
          open: true,
          title: d.querySelector('.modal-heading h2')?.textContent.trim(),
          note: d.querySelector('.modal-heading ~ .detail-note, .detail-note')?.textContent.trim(),
          tableClass: t.className,
          firstHeader: t.querySelector('thead th')?.textContent.trim(),
          brandsInHeader: heads.length > 0 && heads.every(th => th.querySelector('.cmp-brand')?.textContent.trim()),
          productColumns: heads.length,
          firstRowIsImage: rows[0]?.classList.contains('compare-image-row') && rows[0].querySelector('th')?.textContent.trim() === 'Ảnh sản phẩm',
          firstSection: sections[0], sectionCount: sections.length,
          sectionsNumbered: sections.every((s, i) => s.startsWith((i + 1) + ' · ')),
          identityFirst: identity[0], identityHasStock: identity.includes('Tình trạng tồn kho'),
          pdfButton: !!d.querySelector('[data-compare-pdf]')
        };
        d.querySelector('.modal-heading .icon-button')?.click(); await wait(100);
        result.closed = !d.open;
        out[line] = result;
        [...document.querySelectorAll('button')].find(b => b.offsetParent && b.closest('.compare-tray') && /Bỏ chọn/.test(b.textContent))?.click(); await wait(150);
      }
      return out;
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  const r = evaluated.result.value;
  assert.ok(r, JSON.stringify(evaluated.exceptionDetails || evaluated.result));
  const titles = { gasket_sheet: 'So sánh gioăng tấm', spiral_wound_gasket: 'So sánh gioăng xoắn kim loại', gland_packing: 'So sánh dây tết chèn', nozzle: 'So sánh béc phun', coupling_insert: 'So sánh đệm khớp nối', cinchseal: 'So sánh phớt trục quay', gear_motor: 'So sánh động cơ hộp số', shaft_coupling: 'So sánh khớp nối trục' };
  const notes = new Set();
  for (const [line, title] of Object.entries(titles)) {
    const x = r[line];
    assert.equal(x.open, true, `${line}: comparison opens`);
    assert.equal(x.title, title, `${line}: title`);
    assert.match(x.tableClass, /comparison-table/, `${line}: table class`);
    assert.equal(x.firstHeader, 'Thông số', `${line}: first header`);
    assert.equal(x.productColumns, 2, `${line}: two products compared`);
    assert.equal(x.brandsInHeader, true, `${line}: every column header shows the brand above the name`);
    assert.equal(x.firstRowIsImage, true, `${line}: first row is "Ảnh sản phẩm"`);
    assert.equal(x.firstSection, '1 · Nhận dạng', `${line}: first section`);
    assert.ok(x.sectionCount >= 3, `${line}: grouped into numbered sections (${x.sectionCount})`);
    assert.equal(x.sectionsNumbered, true, `${line}: sections numbered 1, 2, 3…`);
    assert.equal(x.identityFirst, 'Hãng sản xuất', `${line}: identity section starts with the brand`);
    assert.equal(x.identityHasStock, true, `${line}: stock status sits in the identity section`);
    assert.equal(x.pdfButton, true, `${line}: PDF export button`);
    assert.equal(x.closed, true, `${line}: close button closes the dialog`);
    assert.match(x.note, /^Bảng tổng hợp từ tài liệu kỹ thuật của hãng./, `${line}: standard note`);
    notes.add(x.note.split('.')[0]);
  }
  assert.equal(notes.size, 1, 'every comparison starts with the same note');
  socket.close();
  console.log('PASS every comparison table uses the same layout (gasket, spiral wound, gland packing, nozzle, coupling insert, rotary shaft seal, gear motor, shaft coupling)');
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
