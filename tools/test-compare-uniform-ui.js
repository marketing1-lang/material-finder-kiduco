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
      // Mục "Thông tin bổ sung": vị trí và nội dung từng hàng (null nếu bảng không có mục này)
      const readExtra = table => {
        const rows = [...table.querySelectorAll('tbody tr')];
        const headers = rows.filter(r => r.classList.contains('compare-section-header'));
        const start = rows.findIndex(r => r.classList.contains('compare-section-header') && /· Thông tin bổ sung$/.test(r.textContent.trim()));
        if (start < 0) return null;
        const body = rows.slice(start + 1);
        return {
          isLast: headers[headers.length - 1] === rows[start],
          rows: body.map(r => ({ label: r.querySelector('th')?.textContent.trim(), cells: [...r.querySelectorAll('td')].map(td => td.textContent.trim()), links: r.querySelectorAll('a[href^="http"]').length, images: r.querySelectorAll('img').length }))
        };
      };
      for (const line of ['gasket_sheet', 'spiral_wound_gasket', 'gland_packing', 'nozzle', 'coupling_insert', 'cinchseal', 'gear_motor', 'shaft_coupling', 'locking_assembly', 'bearing_isolator', 'seal', 'oxygen_burning_equipment', 'cable_drag_chain', 'steel_hydraulics_metallurgy', 'cardan_shaft', 'steel_equipment', 'rubber_diaphragm', 'rotary_joint', 'heat_resistant_fabric', 'industrial_valve', 'chemical_pump']) {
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
          pdfButton: !!d.querySelector('[data-compare-pdf]'),
          extra: readExtra(t)
        };
        d.querySelector('.modal-heading .icon-button')?.click(); await wait(100);
        result.closed = !d.open;
        out[line] = result;
        [...document.querySelectorAll('button')].find(b => b.offsetParent && b.closest('.compare-tray') && /Bỏ chọn/.test(b.textContent))?.click(); await wait(150);
      }

      // Bìa gasket: KLINGERSIL C-4240 (id 3) với Garlock GYLON 3500 — hai hãng có nhiều thông tin riêng nhất.
      document.querySelector('[data-line-id="gasket_sheet"]').click(); await wait(500);
      document.getElementById('compareClear')?.click(); await wait(150);
      for (const id of ['3', 'g-3500']) { document.querySelector('.material-card [data-compare="' + id + '"]').click(); await wait(200); }
      document.getElementById('compareOpen').click(); await wait(400);
      const pair = document.getElementById('compareDialog');
      out.gasketPair = { heads: [...pair.querySelectorAll('table thead th')].slice(1).map(th => th.textContent.trim()), extra: readExtra(pair.querySelector('table')) };
      pair.close();
      return out;
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  const r = evaluated.result.value;
  assert.ok(r && !evaluated.exceptionDetails, JSON.stringify(evaluated.exceptionDetails || evaluated.result).slice(0, 800));
  const titles = { gasket_sheet: 'So sánh gioăng tấm', spiral_wound_gasket: 'So sánh gioăng xoắn kim loại', gland_packing: 'So sánh dây tết chèn', nozzle: 'So sánh béc phun', coupling_insert: 'So sánh đệm khớp nối', cinchseal: 'So sánh phớt trục quay', gear_motor: 'So sánh động cơ & hộp số giảm tốc', shaft_coupling: 'So sánh khớp nối trục', locking_assembly: 'So sánh khóa trục côn', bearing_isolator: 'So sánh phớt cách li ổ trục', seal: 'So sánh phớt làm kín', oxygen_burning_equipment: 'So sánh thiết bị đốt oxy', cable_drag_chain: 'So sánh cáp xích công nghiệp', steel_hydraulics_metallurgy: 'So sánh thiết bị thủy lực luyện kim', cardan_shaft: 'So sánh khớp nối Cardan', steel_equipment: 'So sánh thiết bị ngành thép VUHŽ', rubber_diaphragm: 'So sánh màng cao su kỹ thuật', rotary_joint: 'So sánh khớp nối xoay', heat_resistant_fabric: 'So sánh vật liệu chịu nhiệt', industrial_valve: 'So sánh van công nghiệp', chemical_pump: 'So sánh bơm hóa chất' };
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

  // Mục "Thông tin bổ sung": nếu có thì nằm cuối, và hàng nào hiện ra cũng phải có dữ liệu ở ít nhất một sản phẩm.
  for (const line of Object.keys(titles)) {
    const extra = r[line].extra;
    if (!extra) continue;
    assert.equal(extra.isLast, true, `${line}: "Thông tin bổ sung" is the last section`);
    assert.ok(extra.rows.length > 0, `${line}: "Thông tin bổ sung" has rows`);
    for (const row of extra.rows) assert.ok(row.images > 0 || row.cells.some(cell => cell && cell !== '—'), `${line}: row "${row.label}" has data for at least one product`);
  }
  for (const line of ['gland_packing', 'spiral_wound_gasket', 'cinchseal', 'gear_motor', 'shaft_coupling']) {
    assert.ok(r[line].extra, `${line}: has "Thông tin bổ sung"`);
  }

  const pair = r.gasketPair;
  assert.deepEqual(pair.heads.map(h => /KLINGER/.test(h) ? 'KLINGER' : /GYLON|Garlock/i.test(h) ? 'Garlock' : h), ['KLINGER', 'Garlock']);
  assert.ok(pair.extra, 'KLINGER vs Garlock: "Thông tin bổ sung" section exists');
  const row = label => pair.extra.rows.find(x => x.label === label);
  for (const label of ['Ngành ứng dụng', 'Điểm p–T đọc từ đồ thị (độ dày 2 mm)', 'Đồ thị p–T của hãng', 'Giới hạn vận hành khuyến nghị', 'P×T tối đa theo độ dày', 'Tài liệu hãng', 'Ghi chú của hãng']) {
    assert.ok(row(label), `KLINGER vs Garlock: row "${label}"`);
  }
  assert.notEqual(row('Ngành ứng dụng').cells[0], '—', 'KLINGER industries listed');
  assert.equal(row('Ngành ứng dụng').cells[1], '—', 'Garlock has no industries list');
  assert.match(row('Điểm p–T đọc từ đồ thị (độ dày 2 mm)').cells[0], /°C.*bar/, 'KLINGER p–T points');
  assert.equal(row('Đồ thị p–T của hãng').images, 1, 'KLINGER p–T chart image shown');
  assert.match(row('Giới hạn vận hành khuyến nghị').cells[1], /°C|bar/, 'Garlock operating limits');
  assert.match(row('P×T tối đa theo độ dày').cells[1], /mm/, 'Garlock P×T by thickness');
  assert.ok(row('Tài liệu hãng').links >= 2, 'manufacturer documents are links');
  const labels = pair.extra.rows.map(x => x.label);
  assert.deepEqual(labels.slice(-2), ['Tài liệu hãng', 'Ghi chú của hãng'], 'documents and manufacturer notes close the section');
  socket.close();
  console.log('PASS every comparison table uses the same layout (gasket, spiral wound, gland packing, nozzle, coupling insert, rotary shaft seal, gear motor, shaft coupling, locking assembly, bearing isolator, seal, oxygen burning equipment, cable drag chain, steel hydraulics, cardan shaft, steel equipment, rubber diaphragm)');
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
