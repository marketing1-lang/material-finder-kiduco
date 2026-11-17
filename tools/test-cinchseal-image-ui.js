'use strict';

/*
 * Kiểm tra ảnh minh họa CinchSeal chiếm tỷ lệ cân đối trong khung thẻ.
 * Chạy: node tools/test-cinchseal-image-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'cinchseal-image-test-'));
const port = 9338;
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
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false
  });
  await send('Page.reload', { ignoreCache: true });
  await delay(1200);

  const evaluated = await send('Runtime.evaluate', {
    expression: `(async () => {
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      const line = document.querySelector('[data-line-id="cinchseal"]');
      if (!line) return { error: 'Không tìm thấy dòng CinchSeal' };
      line.click();
      await wait(700);

      const frame = [...document.querySelectorAll('.cinchseal-card-image')]
        .find(element => element.offsetParent);
      const image = frame?.querySelector('img');
      if (!frame || !image) return { error: 'Không tìm thấy ảnh thẻ CinchSeal' };
      if (!image.complete) await image.decode();

      const frameRect = frame.getBoundingClientRect();
      const imageRect = image.getBoundingClientRect();
      const style = getComputedStyle(image);
      const verticalPadding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      const drawableHeight = imageRect.height - verticalPadding;

      return {
        cardCount: document.querySelectorAll('.cinchseal-card').length,
        frameHeight: frameRect.height,
        imageHeight: imageRect.height,
        verticalPadding,
        drawableHeight,
        drawableHeightRatio: drawableHeight / frameRect.height,
        objectFit: style.objectFit,
        naturalWidth: image.naturalWidth,
        naturalHeight: image.naturalHeight
      };
    })()`,
    awaitPromise: true,
    returnByValue: true
  });

  const metrics = evaluated.result.value;
  assert.ok(metrics, JSON.stringify(evaluated.exceptionDetails || evaluated.result));
  assert.equal(metrics.error, undefined, metrics.error);
  assert.ok(metrics.cardCount > 0, 'CinchSeal renders product cards');
  assert.ok(metrics.naturalWidth > 0 && metrics.naturalHeight > 0, 'illustration loads');
  assert.equal(metrics.objectFit, 'contain', 'illustration remains fully visible');
  assert.ok(
    metrics.drawableHeightRatio >= 0.67,
    `illustration drawable height should fill at least 67% of its frame; received ${(metrics.drawableHeightRatio * 100).toFixed(1)}% (${metrics.drawableHeight.toFixed(1)}px of ${metrics.frameHeight.toFixed(1)}px, padding ${metrics.verticalPadding.toFixed(1)}px)`
  );

  socket.close();
  console.log(`PASS CinchSeal illustration fills ${(metrics.drawableHeightRatio * 100).toFixed(1)}% of the card image frame while remaining contained`);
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
