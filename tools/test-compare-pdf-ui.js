'use strict';

/*
 * Kiểm tra nút "Xuất PDF" trên các bảng so sánh (Chrome headless):
 *   - nút xuất hiện ở đầu hộp so sánh của bìa gasket, gioăng xoắn, dây tết chèn, béc phun
 *   - tài liệu in có tiêu đề, ngày, tên sản phẩm, đủ dòng của bảng, không còn nút bấm
 *   - tài liệu in ra được thành PDF thật (Page.printToPDF), khổ A4 ngang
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
      const pick = async id => { document.querySelector('[data-line-id="' + id + '"]').click(); await wait(400); };
      if (!window.ComparePdf) return { error: 'ComparePdf missing' };
      const captured = [];
      window.ComparePdf.print = (html, filename) => captured.push({ html, filename });
      const exportOpenDialog = async () => {
        const dialog = [...document.querySelectorAll('dialog.comparison-dialog')].find(d => d.open);
        if (!dialog) return { error: 'no open comparison dialog' };
        const button = dialog.querySelector('.modal-heading [data-compare-pdf]');
        const tableRows = dialog.querySelectorAll('table tbody tr').length;
        const products = [...dialog.querySelectorAll('table thead th')].slice(1).map(th => th.textContent.trim());
        if (!button) { dialog.close(); return { button: false }; }
        const before = captured.length;
        button.click(); await wait(100);
        const doc = captured[before];
        dialog.close();
        if (!doc) return { button: true, exported: false };
        const parsed = new DOMParser().parseFromString(doc.html, 'text/html');
        return {
          button: true, buttonText: button.textContent.trim(), exported: true, filename: doc.filename,
          title: parsed.querySelector('h1')?.textContent.trim(),
          hasDate: /\\d{2}\\/\\d{2}\\/\\d{4}/.test(parsed.querySelector('.pdf-meta')?.textContent || ''),
          hasLogo: !!parsed.querySelector('.pdf-header img[src^="data:image"]'),
          landscape: /size:\\s*A4 landscape/.test(doc.html),
          rows: parsed.querySelectorAll('table tbody tr').length, tableRows,
          productsInPdf: products.every(name => parsed.querySelector('table thead').textContent.includes(name)),
          productCount: products.length,
          controls: parsed.querySelectorAll('button, input, select, dialog').length,
          disclaimer: /tham khảo/i.test(parsed.querySelector('.pdf-footer')?.textContent || '')
        };
      };
      const out = {};

      await pick('gasket_sheet');
      for (let k = 0; k < 2; k += 1) { // thẻ được vẽ lại sau mỗi lần chọn: tìm lại nút mỗi lần
        [...document.querySelectorAll('.material-card [data-compare]')].filter(b => b.offsetParent && b.getAttribute('aria-pressed') !== 'true')[0].click();
        await wait(150);
      }
      document.getElementById('compareOpen').click(); await wait(400);
      out.gasket = await exportOpenDialog();
      out.gasketHtml = captured[0]?.html.length || 0;

      for (const [line, results] of [['spiral_wound_gasket', '#spiralWoundResults'], ['gland_packing', '#glandPackingResults']]) {
        await pick(line);
        const host = document.querySelector(results);
        [...host.querySelectorAll('.material-card [data-compare-id]')].slice(0, 3).forEach(b => b.click());
        await wait(100); host.querySelector('.compare-tray [data-compare-open]').click(); await wait(300);
        out[line] = await exportOpenDialog();
        host.querySelector('.compare-tray [data-compare-clear]')?.click();
      }

      await pick('nozzle');
      for (let k = 0; k < 2; k += 1) {
        [...document.querySelectorAll('.material-card [data-nozzle-compare]')].filter(b => b.offsetParent && b.getAttribute('aria-pressed') !== 'true')[0].click();
        await wait(150);
      }
      document.querySelector('[data-nozzle-open-compare]').click(); await wait(300);
      out.nozzle = await exportOpenDialog();

      out.requestedHasButton = !!document.querySelector('#requestedDialog [data-compare-pdf]');
      out.gasketPdfHtml = captured[0]?.html || '';
      return out;
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  const r = evaluated.result.value;
  assert.ok(r && !r.error, JSON.stringify(evaluated.exceptionDetails || r));

  for (const [line, expectedProducts] of [['gasket', 2], ['spiral_wound_gasket', 3], ['gland_packing', 3], ['nozzle', 2]]) {
    const x = r[line];
    assert.equal(x.button, true, `${line}: "Xuất PDF" button in the comparison dialog heading`);
    assert.equal(x.buttonText, 'Xuất PDF', `${line}: button label`);
    assert.equal(x.exported, true, `${line}: clicking exports`);
    assert.equal(x.productCount, expectedProducts, `${line}: products compared`);
    assert.equal(x.productsInPdf, true, `${line}: every compared product appears in the PDF header row`);
    assert.equal(x.rows, x.tableRows, `${line}: PDF keeps every table row`);
    assert.equal(x.title, 'Bảng so sánh kỹ thuật', `${line}: PDF title`);
    assert.equal(x.hasDate, true, `${line}: PDF shows the export date`);
    assert.equal(x.hasLogo, true, `${line}: PDF shows the KIDUCO logo`);
    assert.equal(x.landscape, true, `${line}: A4 landscape`);
    assert.equal(x.controls, 0, `${line}: no buttons or form controls in the PDF`);
    assert.equal(x.disclaimer, true, `${line}: PDF footer says the data is for reference`);
    assert.match(x.filename, /^KIDUCO-So-sanh-[A-Za-z0-9-]+-\d{4}-\d{2}-\d{2}$/, `${line}: file name`);
  }
  assert.equal(r.requestedHasButton, false, 'the image-request dialog is not a product comparison');

  // In tài liệu thành PDF thật để chắc chắn bản in dựng được.
  const htmlFile = path.join(os.tmpdir(), 'kiduco-compare-pdf-test.html');
  fs.writeFileSync(htmlFile, r.gasketPdfHtml, 'utf8');
  await send('Page.navigate', { url: `file:///${htmlFile.replace(/\\/g, '/')}` });
  await delay(1200);
  const pdf = await send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true });
  const bytes = Buffer.from(pdf.data, 'base64');
  const pdfFile = path.join(os.tmpdir(), 'kiduco-compare-pdf-test.pdf');
  fs.writeFileSync(pdfFile, bytes);
  assert.equal(bytes.subarray(0, 5).toString(), '%PDF-', 'a real PDF is produced');
  const pageCount = (bytes.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  assert.ok(pageCount >= 1, 'PDF has at least one page');
  const mediaBox = bytes.toString('latin1').match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)/);
  assert.ok(mediaBox && Number(mediaBox[1]) > Number(mediaBox[2]), 'PDF pages are landscape');

  socket.close();
  console.log(`PASS compare tables export to PDF (gasket, spiral wound, gland packing, nozzle); sample: ${pdfFile} (${pageCount} page(s))`);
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
