'use strict';

const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'gland-ui-test-'));
const port = 9334;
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

  async function inspect(width, height, label) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    await send('Page.reload', { ignoreCache: true });
    await delay(1200);
    const evaluated = await send('Runtime.evaluate', {
      expression: `(() => {
        document.querySelector('[data-line-id="gland_packing"]').click();
        const grid = document.querySelector('#glandCards');
        const card = grid?.querySelector('.gland-card');
        const disclosure = document.querySelector('#glandPackingFilters .gland-filter-disclosure');
        const disclosureSummary = disclosure?.querySelector('summary');
        const gridCss = grid && getComputedStyle(grid);
        const cardCss = card && getComputedStyle(card);
        return {
          cardCount: grid?.querySelectorAll('.gland-card').length || 0,
          gridDisplay: gridCss?.display,
          gridColumns: gridCss?.gridTemplateColumns,
          cardBorderStyle: cardCss?.borderTopStyle,
          cardBackground: cardCss?.backgroundColor,
          disclosureOpen: disclosure?.open,
          disclosureSummaryDisplay: disclosureSummary && getComputedStyle(disclosureSummary).display,
          overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth
        };
      })()`,
      returnByValue: true
    });
    const image = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    const screenshotPath = path.join(os.tmpdir(), `material-finder-gland-fixed-${label}.png`);
    fs.writeFileSync(screenshotPath, Buffer.from(image.data, 'base64'));
    return { ...evaluated.result.value, screenshotPath };
  }

  const desktop = await inspect(1440, 1000, 'desktop');
  assert.equal(desktop.cardCount, 17);
  assert.equal(desktop.gridDisplay, 'grid');
  assert.ok(desktop.gridColumns.split(' ').length >= 2, `Expected desktop columns, got ${desktop.gridColumns}`);
  assert.equal(desktop.cardBorderStyle, 'solid');
  assert.notEqual(desktop.cardBackground, 'rgba(0, 0, 0, 0)');
  assert.equal(desktop.disclosureOpen, true);
  assert.equal(desktop.disclosureSummaryDisplay, 'none');

  const mobile = await inspect(390, 844, 'mobile');
  assert.equal(mobile.cardCount, 17);
  assert.equal(mobile.gridDisplay, 'grid');
  assert.equal(mobile.gridColumns.split(' ').length, 1);
  assert.equal(mobile.disclosureOpen, false);
  assert.equal(mobile.disclosureSummaryDisplay, 'flex');
  assert.equal(mobile.overflowX, false);

  socket.close();
  console.log('PASS gland packing desktop and mobile computed layout');
  console.log(`Screenshots: ${desktop.screenshotPath} | ${mobile.screenshotPath}`);
}

run()
  .catch(error => {
    console.error(error.stack || error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    chrome.kill();
    await delay(200);
    fs.rmSync(profilePath, { recursive: true, force: true });
  });
