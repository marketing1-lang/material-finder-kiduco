'use strict';

/*
 * Thư mục web nhiều file dist/web (tools/build/build-web-folder.js) chạy được như trên Cloudflare Pages (Chrome headless, cổng 9354):
 * dựng lại thư mục, phục vụ qua HTTP cục bộ, mở trang, bấm lần lượt mọi dòng sản phẩm trong menu.
 * Đạt khi: không lỗi JavaScript; mọi file bị 404 đều là file vốn không có trong app/ (lỗi dữ liệu cũ, bản một file cũng thiếu) —
 * tức bộ dựng không làm rơi file nào; ảnh van tải từ assets/ (không nhúng base64); không file nào vượt 25 MiB.
 *   node tools/test-web-folder-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

const { buildWebFolder, WEB_DIR } = require('./build/build-web-folder.js');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const port = 9354;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const summary = buildWebFolder();
assert.deepEqual(summary.tooBig, [], 'no file over 25 MiB');
assert.ok(!fs.existsSync(path.join(WEB_DIR, 'sources')), 'source documents are not published');

// Máy chủ tĩnh tối giản giống hosting: chỉ phục vụ file có thật trong dist/web, còn lại 404.
const served = [];
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
  const file = path.join(WEB_DIR, rel);
  if (!file.startsWith(WEB_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  served.push(rel);
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

async function scenario() {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 100 && !document.querySelector('[data-line-id="industrial_valve"]'); i += 1) await wait(200);
  const lines = [...document.querySelectorAll('[data-line-id]')].map((el) => el.dataset.lineId);
  const opened = [];
  for (const id of [...new Set(lines)]) {
    const el = document.querySelector(`[data-line-id="${id}"]`);
    if (!el) continue;
    el.click(); await wait(500);
    opened.push(id);
  }
  document.querySelector('[data-line-id="industrial_valve"]').click(); await wait(800);
  const imgs = [...document.querySelectorAll('#valveResults [data-spec-cards] .material-card img')];
  return {
    opened,
    standalone: window.STANDALONE_BUILD === true && window.WEB_FOLDER_BUILD === true,
    valveCards: document.querySelectorAll('#valveResults [data-spec-cards] .material-card').length,
    valveImgsFromFiles: imgs.filter((im) => /assets\/industrial-valve\/.+\.webp$/.test(im.getAttribute('src'))).length,
    // ảnh dưới màn hình tải lười (loading="lazy") → hỏi thẳng từng file thay vì đợi hiển thị
    valveImgsLoaded: (await Promise.all(imgs.map((im) => fetch(im.src).then((res) => res.ok && /image\/webp/.test(res.headers.get('content-type')))))).filter(Boolean).length,
    base64: document.getElementById('valveResults').innerHTML.includes('data:image/') // shaft-coupling-data.js vốn tự nhúng ảnh trong app/, không xét
  };
}

async function run() {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'web-folder-ui-test-'));
  const chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', `--remote-debugging-port=${port}`, `--user-data-dir=${profilePath}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let page;
    for (let i = 0; i < 60 && !page; i += 1) {
      try { page = (await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json())).find((p) => p.type === 'page'); } catch {}
      if (!page) await delay(100);
    }
    assert.ok(page, 'Chrome page was not ready');
    const socket = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
    let id = 0;
    const pending = new Map();
    const notFound = new Set();
    const jsErrors = [];
    socket.addEventListener('message', (event) => {
      const m = JSON.parse(event.data);
      if (m.method === 'Network.responseReceived' && m.params.response.status >= 400 && m.params.response.url.startsWith(url)) notFound.add(decodeURIComponent(new URL(m.params.response.url).pathname.slice(1)));
      if (m.method === 'Runtime.exceptionThrown') jsErrors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
      if (!m.id || !pending.has(m.id)) return;
      const p = pending.get(m.id); pending.delete(m.id);
      m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result);
    });
    const send = (method, params = {}) => new Promise((resolve, reject) => { const rid = ++id; pending.set(rid, { resolve, reject }); socket.send(JSON.stringify({ id: rid, method, params })); });
    await send('Network.enable'); await send('Runtime.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url });
    await delay(2500);
    const e = await send('Runtime.evaluate', { expression: `(${scenario.toString()})()`, awaitPromise: true, returnByValue: true });
    assert.ok(!e.exceptionDetails, JSON.stringify(e.exceptionDetails || e.result).slice(0, 800));
    const r = e.result.value;
    socket.close();

    assert.deepEqual(jsErrors, [], 'no JavaScript errors');
    assert.ok(r.opened.length >= 20, `opened ${r.opened.length} product lines`);
    assert.equal(r.standalone, true, 'web folder behaves like the single-file build (no local download links)');
    assert.equal(r.valveCards, 63);
    assert.equal(r.valveImgsFromFiles, 62, 'valve photos are separate files, not base64');
    assert.equal(r.valveImgsLoaded, 62, 'valve photos load');
    assert.equal(r.base64, false);
    // 404 chỉ được phép cho file vốn đã thiếu trong app/ (lỗi dữ liệu cũ, không do bộ dựng).
    const dropped = [...notFound].filter((p) => p !== 'favicon.ico' && fs.existsSync(path.join(root, 'app', ...p.split('/'))));
    assert.deepEqual(dropped, [], 'files present in app/ but missing from dist/web');
    const mb = (n) => (n / 1024 / 1024).toFixed(1);
    console.log(`PASS web folder dist/web: ${summary.files} files, ${mb(summary.totalBytes)} MB, largest ${summary.largest.file} ${mb(summary.largest.bytes)} MB; ${r.opened.length} product lines opened over HTTP, no JS errors, 62/63 valve photos as files; ${notFound.size} 404 for images already missing in app/`);
  } finally {
    chrome.kill();
    server.close();
  }
}

run().catch((error) => { console.error(error.stack || error.message); process.exitCode = 1; });
