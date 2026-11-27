'use strict';

/*
 * Kiểm tra xuất PDF theo mẫu văn bản KIDUCO trên cả 11 dòng sản phẩm (Chrome headless, Material-Finder.html):
 *   - hộp chi tiết có nút "Xuất PDF tài liệu kỹ thuật" → TÀI LIỆU KỸ THUẬT, A4 dọc, băng đầu + chân trang, watermark
 *   - hộp so sánh có nút "Xuất PDF" → BẢNG SO SÁNH KỸ THUẬT, A4 ngang, chỉ băng đầu trang (không chân trang)
 *   - không số trang; bỏ thông tin nội bộ (phân khúc, tồn kho, trạng thái dữ liệu); không còn nút/ô nhập trong bản in
 *   - gioăng tấm: bảng hóa chất chỉ có hóa chất phù hợp, sắp ABC; biểu đồ p–T kèm chú thích vùng
 *   - in ra được thành PDF thật (Page.printToPDF): tài liệu kỹ thuật khổ dọc, bảng so sánh khổ ngang
 *   node tools/test-compare-pdf-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'compare-pdf-test-'));
const port = 9336;
const chrome = spawn(chromePath, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  `--remote-debugging-port=${port}`, `--user-data-dir=${profilePath}`,
  '--allow-file-access-from-files', `file:///${path.join(root, 'Material-Finder.html').replace(/\\/g, '/')}`
], { stdio: 'ignore' });

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const LINES = ['gasket_sheet', 'gland_packing', 'spiral_wound_gasket', 'seal', 'cinchseal', 'bearing_isolator', 'coupling_insert', 'shaft_coupling', 'locking_assembly', 'nozzle', 'gear_motor', 'oxygen_burning_equipment', 'cable_drag_chain', 'steel_hydraulics_metallurgy', 'cardan_shaft', 'steel_equipment', 'rubber_diaphragm', 'rotary_joint', 'heat_resistant_fabric', 'industrial_valve', 'chemical_pump'];

async function connect(filter) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const pages = await fetch(`http://127.0.0.1:${port}/json/list`).then(response => response.json());
      const page = pages.find(filter);
      if (page) {
        const socket = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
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
        return { send, socket };
      }
    } catch {}
    await delay(150);
  }
  throw new Error('Chrome page was not ready');
}

async function printPdf(send, html) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const tab = await connect(item => item.id === targetId);
  await tab.send('Page.enable');
  const tree = await tab.send('Page.getFrameTree');
  await tab.send('Page.setDocumentContent', { frameId: tree.frameTree.frame.id, html });
  await delay(1200);
  const pdf = await tab.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true });
  tab.socket.close();
  return Buffer.from(pdf.data, 'base64');
}

async function run() {
  const { send, socket } = await connect(item => item.type === 'page' && item.url.startsWith('file:'));
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send('Page.reload', { ignoreCache: true });
  await delay(3000);

  const evaluated = await send('Runtime.evaluate', {
    expression: `(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      if (!window.ComparePdf || !window.ComparePdf.exportDetail) return { error: 'ComparePdf missing' };
      const captured = [];
      window.ComparePdf.print = (html, filename) => captured.push({ html, filename });
      const INTERNAL = /phân khúc|tồn kho|trạng thái dữ liệu|trạng thái xác minh/i;
      const capture = async (button) => { const n = captured.length; button.click(); for (let i = 0; i < 60 && captured.length === n; i++) await wait(100); return captured[n]; };
      const read = (doc) => {
        const parsed = new DOMParser().parseFromString(doc.html, 'text/html');
        const style = parsed.querySelector('style')?.textContent || '';
        const body = parsed.body;
        return {
          filename: doc.filename,
          doctype: body.querySelector('.kp-doctype')?.textContent.trim(),
          docNumber: /^Số: KDC-/.test(body.querySelector('.kp-band .kp-doc')?.textContent.trim() || ''),
          portrait: /size:\\s*A4 portrait/.test(style), landscape: /size:\\s*A4 landscape/.test(style),
          headerImage: /@top-center\\s*\\{\\s*content:\\s*url\\("data:image\\/svg\\+xml/.test(style) && /data%3Aimage%2Fpng%3Bbase64|data:image\\/png;base64/.test(style),
          footer: /@bottom-left\\s*\\{\\s*content:\\s*url\\(/.test(style), pageNumber: /counter\\(page/.test(style),
          browserSlotsBlocked: ['top-left', 'top-right', 'bottom-center', 'bottom-right'].every(slot => new RegExp('@' + slot + '\\\\s*\\\\{\\\\s*content:\\\\s*""').test(style)) && /@top-center\\s*\\{\\s*content:/.test(style) && /@bottom-left\\s*\\{\\s*content:/.test(style),
          watermark: !!body.querySelector('img.kp-watermark'),
          font: /Times New Roman/.test(style),
          internal: INTERNAL.test(body.textContent),
          controls: body.querySelectorAll('button, input, select, textarea, dialog').length,
          sections: [...body.querySelectorAll('.kp-section-head')].map(h => h.textContent.trim()),
          title: body.querySelector('.kp-title')?.textContent.trim(),
          refs: [...body.querySelectorAll('.kp-refs li a')].map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') })),
          chemNames: [...body.querySelectorAll('table.kp-chem tbody td:nth-child(2) b, table.kp-chem tbody td:nth-child(5) b')].map(b => b.textContent.trim()),
          ptZones: body.querySelectorAll('.kp-pt-zones p').length,
          ptImage: !!body.querySelector('.kp-pt-img img'),
          cmpHead: [...body.querySelectorAll('table.kp-cmp tr.kp-head-first th')].slice(1).map(th => th.textContent.trim()),
          cmpRows: body.querySelectorAll('table.kp-cmp tbody tr:not(.kp-group):not(.kp-headrow)').length,
          cmpThead: !!body.querySelector('table.kp-cmp thead'),
          cmpHeadImages: body.querySelectorAll('table.kp-cmp tr.kp-head-first .kp-head-img img').length,
          cmpCards: !!body.querySelector('.kp-cards, .kp-card'),
          cmpLetters: [...body.querySelectorAll('table.kp-cmp tr.kp-head-first small')].some(s => /^[A-H]\\.\\s/.test(s.textContent.trim())),
          disclaimer: /tổng hợp từ catalogue/i.test(body.querySelector('.kp-disclaimer')?.textContent || ''),
          paginate: /function paginate\\(\\)/.test(doc.html) && /PAPER \\/ 3/.test(doc.html),
          endBlock: !!body.querySelector('.kp-end > .kp-disclaimer') && (!body.querySelector('.kp-refs') || !!body.querySelector('.kp-end > .kp-refs')) && /\\.kp-end\\s*\\{[^}]*break-inside:\\s*avoid/.test(style.replace(/\\.kp-refs,\\s*/, ''))
        };
      };
      const out = {};
      for (const id of ${JSON.stringify(LINES)}) {
        document.querySelectorAll('dialog[open]').forEach(d => d.close());
        document.querySelector('[data-line-id="' + id + '"]').click(); await wait(600);
        const card = [...document.querySelectorAll('.material-card')].find(c => c.offsetParent);
        (card.querySelector('.material-image') || card.querySelector('h3 button')).click(); await wait(600);
        const dlg = [...document.querySelectorAll('dialog[open]')][0];
        const detailButton = dlg?.querySelector('.detail-sidebar [data-detail-pdf]');
        const dialogTitle = dlg?.querySelector('h2')?.textContent.trim();
        const dialogSections = dlg?.querySelectorAll('.profile-section-card').length || 0;
        const det = detailButton ? await capture(detailButton) : null;
        dlg?.close(); await wait(150);

        const isCompare = el => el.offsetParent && el.closest('.material-card') && /So sánh/.test(el.textContent) && el.getAttribute('aria-pressed') !== 'true' && !el.classList.contains('selected');
        for (let k = 0; k < 2; k += 1) { const b = [...document.querySelectorAll('.material-card button')].filter(isCompare)[0]; if (!b) break; b.click(); await wait(200); }
        [...document.querySelectorAll('.compare-tray button, button')].find(b => b.offsetParent && !b.closest('.material-card') && /So sánh đã chọn/.test(b.textContent))?.click(); await wait(600);
        const cmp = [...document.querySelectorAll('dialog.comparison-dialog')].find(d => d.open);
        const cmpButton = cmp?.querySelector('.modal-heading [data-compare-pdf]');
        const heads = cmp ? [...cmp.querySelectorAll('table thead th')].slice(1).map(th => { const t = th.cloneNode(true); t.querySelectorAll('.cmp-brand, .cmp-sub').forEach(e => e.remove()); return t.textContent.trim(); }) : [];
        const expectedRows = cmp ? [...cmp.querySelectorAll('table tbody tr')].filter(r => !r.classList.contains('compare-section-header') && !r.classList.contains('compare-image-row') && !(r.cells.length === 1) && !INTERNAL.test(r.cells[0].textContent)).length : 0;
        const cmpDoc = cmpButton ? await capture(cmpButton) : null;
        cmp?.close();
        [...document.querySelectorAll('button')].find(b => b.offsetParent && b.closest('.compare-tray') && /Bỏ chọn/.test(b.textContent))?.click(); await wait(150);

        out[id] = {
          detailButton: detailButton?.textContent.trim(), dialogTitle, dialogSections, detail: det ? read(det) : null,
          compareButton: cmpButton?.textContent.trim(), heads, expectedRows, compare: cmpDoc ? read(cmpDoc) : null,
          dialogImages: cmp ? cmp.querySelectorAll('.compare-image-row img').length : 0
        };
      }
      out.requestedHasButton = !!document.querySelector('#requestedDialog [data-compare-pdf]');
      out.samples = { detail: captured.find(c => /Tai-lieu-ky-thuat/.test(c.filename))?.html, compare: captured.find(c => /So-sanh/.test(c.filename))?.html };
      return out;
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  const r = evaluated.result.value;
  assert.ok(r && !r.error && !evaluated.exceptionDetails, JSON.stringify(evaluated.exceptionDetails || r).slice(0, 800));

  for (const line of LINES) {
    const x = r[line];
    assert.equal(x.detailButton, 'Xuất PDF tài liệu kỹ thuật', `${line}: detail dialog has the PDF button`);
    const d = x.detail;
    assert.ok(d, `${line}: detail export captured`);
    assert.equal(d.doctype, 'Tài liệu kỹ thuật', `${line}: detail title`);
    assert.equal(d.docNumber, true, `${line}: document number on the right`);
    assert.equal(d.portrait, true, `${line}: A4 portrait`);
    assert.equal(d.headerImage, true, `${line}: header banner embedded`);
    assert.equal(d.footer, true, `${line}: footer banner`);
    assert.equal(d.watermark, true, `${line}: watermark`);
    assert.equal(d.pageNumber, false, `${line}: no page number`);
    assert.equal(d.browserSlotsBlocked, true, `${line}: browser header/footer (date, file:/// URL, page) cannot print`);
    assert.equal(d.font, true, `${line}: Times New Roman`);
    assert.equal(d.internal, false, `${line}: no internal-only info`);
    assert.equal(d.controls, 0, `${line}: no controls in the printout`);
    assert.equal(d.title, x.dialogTitle, `${line}: product name`);
    assert.ok(d.sections.length >= x.dialogSections, `${line}: every detail section printed`);
    assert.equal(d.disclaimer, true, `${line}: disclaimer`);
    assert.equal(d.endBlock, true, `${line}: references + note form one unbreakable block`);
    assert.equal(d.paginate, true, `${line}: sections move to a new page unless too long or the gap would be ≥ 1/3 page`);
    assert.ok(d.refs.every(ref => /^https?:\/\//.test(ref.href) && !/^https?:/.test(ref.text)), `${line}: references are named links`);
    assert.match(d.filename, /^KIDUCO-Tai-lieu-ky-thuat-[A-Za-z0-9-]+-\d{8}$/, `${line}: detail file name`);

    assert.equal(x.compareButton, 'Xuất PDF', `${line}: comparison dialog has the PDF button`);
    const c = x.compare;
    assert.ok(c, `${line}: comparison export captured`);
    assert.equal(c.doctype, 'Bảng so sánh kỹ thuật', `${line}: comparison title`);
    assert.equal(c.landscape, true, `${line}: A4 landscape`);
    assert.equal(c.headerImage, true, `${line}: comparison header banner`);
    assert.equal(c.footer, false, `${line}: comparison has no footer`);
    assert.equal(c.pageNumber, false, `${line}: comparison has no page number`);
    assert.equal(c.browserSlotsBlocked, true, `${line}: comparison: browser header/footer (file:/// URL) cannot print`);
    assert.equal(c.internal, false, `${line}: comparison has no internal-only info`);
    assert.equal(c.controls, 0, `${line}: no controls in the comparison printout`);
    assert.equal(c.endBlock, true, `${line}: comparison references + note form one unbreakable block`);
    assert.equal(c.paginate, true, `${line}: comparison groups follow the page-break rule`);
    assert.equal(c.cmpHead.length, x.heads.length, `${line}: every compared product is a column`);
    assert.equal(c.cmpThead, false, `${line}: no <thead> (Chrome would repeat the photo header on every page)`);
    assert.equal(c.cmpHeadImages, x.dialogImages, `${line}: product photos sit above the names in the first header row`);
    assert.equal(c.cmpCards, false, `${line}: no separate product cards`);
    assert.equal(c.cmpLetters, false, `${line}: no A/B/C letters`);
    x.heads.forEach((name, i) => assert.ok(c.cmpHead[i].includes(name), `${line}: product ${name} in the header row`));
    assert.equal(c.cmpRows, x.expectedRows, `${line}: every (non-internal) comparison row printed`);
    assert.match(c.filename, /^KIDUCO-So-sanh-[A-Za-z0-9-]+-\d{8}$/, `${line}: comparison file name`);
  }

  const g = r.gasket_sheet.detail;
  assert.ok(g.sections.some(s => /Hóa chất phù hợp/i.test(s)), 'gasket: chemical section renamed to "Hóa chất phù hợp"');
  assert.ok(g.chemNames.length > 50, 'gasket: chemical table lists the suitable chemicals');
  const sorted = [...g.chemNames].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base', numeric: true }));
  assert.deepEqual(g.chemNames.filter((_, i) => i % 2 === 0), sorted.filter((_, i) => i % 2 === 0), 'gasket: chemicals in alphabetical order (left to right)');
  assert.equal(g.ptImage, true, 'gasket: p–T chart printed');
  assert.equal(g.ptZones, 3, 'gasket: p–T legend explains 3 zones');
  assert.equal(r.requestedHasButton, false, 'the image-request dialog is not a product comparison');

  // In thành PDF thật: tài liệu kỹ thuật khổ dọc, bảng so sánh khổ ngang.
  for (const [kind, html, landscape] of [['detail', r.samples.detail, false], ['compare', r.samples.compare, true]]) {
    const bytes = await printPdf(send, html);
    const pdfFile = path.join(os.tmpdir(), `kiduco-${kind}-pdf-test.pdf`);
    fs.writeFileSync(pdfFile, bytes);
    assert.equal(bytes.subarray(0, 5).toString(), '%PDF-', `${kind}: a real PDF is produced`);
    const mediaBox = bytes.toString('latin1').match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)/);
    assert.ok(mediaBox, `${kind}: page size present`);
    assert.equal(Number(mediaBox[1]) > Number(mediaBox[2]), landscape, `${kind}: ${landscape ? 'landscape' : 'portrait'} pages`);
  }

  socket.close();
  console.log(`PASS PDF export on ${LINES.length} lines (technical document A4 portrait + comparison A4 landscape, KIDUCO letterhead)`);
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
