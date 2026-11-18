'use strict';

const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'spiral-ui-test-'));
const port = 9335;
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
      const pick = id => document.querySelector('[data-line-id="' + id + '"]').click();
      pick('spiral_wound_gasket'); await wait(400);
      const results = document.querySelector('#spiralWoundResults');
      const icon = results.querySelector('.search-input-wrap svg');
      const cards = [...results.querySelectorAll('#spiralCards .material-card')];
      const buttons = cards.map(c => c.querySelector('.card-actions [data-compare-id]')).filter(Boolean);
      buttons[0].click(); buttons[1].click(); await wait(100);
      const tray = results.querySelector('.compare-tray');
      const trayVisible = !!tray && !tray.hidden;
      const trayText = tray?.textContent || '';
      const selectedPressed = buttons[0].getAttribute('aria-pressed');
      tray.querySelector('[data-compare-open]').click(); await wait(200);
      const dialog = results.querySelector('dialog.comparison-dialog');
      const table = dialog?.querySelector('table');
      const out = {
        iconPosition: icon && getComputedStyle(icon).position,
        cardCount: cards.length,
        buttonCount: buttons.length,
        trayVisible, trayText, selectedPressed,
        dialogOpen: !!dialog?.open,
        productColumns: table ? table.querySelectorAll('thead th').length - 1 : 0,
        factRows: table ? table.querySelectorAll('tbody tr:not(.compare-section-header):not(.compare-image-row):not(.compare-extra-row)').length : 0
      };
      dialog?.close();
      pick('gasket_sheet'); await wait(300);
      out.trayHiddenElsewhere = !results.querySelector('.compare-tray') || results.querySelector('.compare-tray').hidden || results.hidden;
      pick('spiral_wound_gasket'); await wait(300);
      out.trayCountAfterReturn = results.querySelectorAll('.compare-tray').length;
      out.dialogCountAfterReturn = results.querySelectorAll('dialog.comparison-dialog').length;
      return out;
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  const r = evaluated.result.value;
  assert.ok(r, JSON.stringify(evaluated));
  assert.equal(r.iconPosition, 'absolute', 'search icon sits inside the box');
  assert.equal(r.cardCount, 36);
  assert.equal(r.buttonCount, 36, 'every spiral card has a compare button');
  assert.equal(r.trayVisible, true);
  assert.match(r.trayText, /2/);
  assert.equal(r.selectedPressed, 'true');
  assert.equal(r.dialogOpen, true);
  assert.equal(r.productColumns, 2);
  assert.equal(r.factRows, 13, 'fact rows (Nhận dạng gains Xuất xứ)');
  assert.equal(r.trayHiddenElsewhere, true);
  assert.equal(r.trayCountAfterReturn, 1, 'no duplicate tray after switching lines');
  assert.equal(r.dialogCountAfterReturn, 1, 'no duplicate dialog after switching lines');
  socket.close();
  console.log('PASS spiral wound search icon and product compare');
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
