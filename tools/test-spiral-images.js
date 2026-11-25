'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const app = path.join(root, 'app');
const dataFile = path.join(app, 'spiral-wound-data.js');
const targetIds = [
  'klinger-maxiflex-ptfe',
  'klinger-maxiflex-rj',
  'garlock-thermapur-rwi',
  'garlock-flexseal-heatshield',
  'taehwa-th4060',
  'taehwa-th4061',
  'taehwa-th4062',
  'taehwa-th4063',
  'taehwa-th4064-fsg',
  'kukil-kig-100',
  'kukil-kig-200',
  'kukil-kig-300',
  'kukil-kig-400',
  'kukil-kig-500',
  'sunwel-sw600-r',
  'sunwel-sw600-ir',
  'sunwel-sw600-cg',
  'sunwel-sw600-cgi',
  'sunwel-sw600-he'
];

function loadData(source) {
  const sandbox = {window: {}};
  vm.runInNewContext(source, sandbox);
  return sandbox.window.SPIRAL_WOUND_DATA;
}

const modularData = loadData(fs.readFileSync(dataFile, 'utf8'));
const modularTargets = targetIds.map(id => modularData.products.find(product => product.id === id));
assert.ok(modularTargets.every(Boolean), 'All verified local-image products must exist');
assert.equal(modularTargets.filter(product => product.brand === 'TAEHWA').length, 5);
assert.equal(modularTargets.filter(product => product.brand === 'Ningbo Sunwell').length, 5);
assert.equal(modularTargets.filter(product => product.brand === 'KUKIL INNOT').length, 5);
assert.equal(modularTargets.filter(product => product.brand === 'KLINGER').length, 2);
assert.equal(modularTargets.filter(product => product.brand === 'Garlock').length, 2);
assert.equal(modularData.products.filter(product => !product.image).length, 0);

for (const product of modularTargets) {
  assert.match(product.image, /^assets\/spiral-wound\//);
  assert.match(product.image_source_url, /^https:\/\//);
  const imageFile = path.join(app, ...product.image.split('/'));
  assert.ok(fs.existsSync(imageFile), `${product.id}: image file must exist`);
  assert.ok(fs.statSync(imageFile).size > 10000, `${product.id}: image file must not be empty`);
}
console.log('PASS 19 verified local spiral-wound product images; all 36 records have images');

const standaloneHtml = fs.readFileSync(path.join(root, 'Material-Finder.html'), 'utf8');
const inlineMatch = standaloneHtml.match(/<script\b[^>]*data-inline-source="spiral-wound-data\.js[^"]*"[^>]*>([\s\S]*?)<\/script>/i);
assert.ok(inlineMatch, 'Standalone spiral-wound data block must exist');
const standaloneData = loadData(inlineMatch[1]);
for (const id of targetIds) {
  const product = standaloneData.products.find(item => item.id === id);
  assert.match(product.image, /^data:image\/(?:png|jpeg|webp);base64,/);
}
console.log('PASS standalone HTML embeds all 19 local images for offline use');

const inlineSources = [...standaloneHtml.matchAll(/<script\b[^>]*data-inline-source="([^"?]+)(?:\?[^\"]*)?"/gi)].map(match => match[1]);
assert.equal(new Set(inlineSources).size, inlineSources.length, 'Standalone HTML must not duplicate an inline source module');
console.log(`PASS standalone HTML has ${inlineSources.length} unique inline source modules`);

// Giao diện bản một file: chạy bằng Chrome headless (như các test giao diện khác), không cần jsdom.
async function renderCheck() {
  const { spawn } = require('node:child_process');
  const os = require('node:os');
  const port = 9350;
  const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'spiral-images-test-'));
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--remote-debugging-port=${port}`, `--user-data-dir=${profilePath}`,
    '--allow-file-access-from-files', `file:///${path.join(root, 'Material-Finder.html').replace(/\\/g, '/')}`
  ], { stdio: 'ignore' });
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  try {
    let page = null;
    for (let attempt = 0; attempt < 80 && !page; attempt += 1) {
      try { page = (await fetch(`http://127.0.0.1:${port}/json/list`).then(r => r.json())).find(item => item.type === 'page' && item.url.startsWith('file:')); } catch {}
      if (!page) await delay(150);
    }
    if (!page) throw new Error('Chrome page was not ready');
    const socket = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
    let id = 0; const pending = new Map(); const errors = [];
    socket.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
      if (!message.id || !pending.has(message.id)) return;
      const p = pending.get(message.id); pending.delete(message.id);
      message.error ? p.reject(new Error(message.error.message)) : p.resolve(message.result);
    });
    const send = (method, params = {}) => new Promise((resolve, reject) => { const requestId = ++id; pending.set(requestId, { resolve, reject }); socket.send(JSON.stringify({ id: requestId, method, params })); });
    await send('Runtime.enable');
    await send('Page.reload', { ignoreCache: true });
    await delay(2000);
    const expression = `(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      for (let i = 0; i < 60 && !document.querySelector('[data-line-id="spiral_wound_gasket"]'); i += 1) await wait(200);
      document.querySelector('[data-line-id="spiral_wound_gasket"]').click(); await wait(600);
      const ids = ${JSON.stringify(targetIds)};
      return {
        visible: !document.querySelector('#spiralWoundResults').hidden,
        cards: document.querySelectorAll('.spiral-wound-card').length,
        images: ids.map(id => (document.querySelector('[data-spiral-detail="' + id + '"] img') || {}).getAttribute?.('src') || '')
      };
    })()`;
    const evaluated = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    const r = evaluated.result.value;
    assert.equal(r.visible, true);
    assert.equal(r.cards, 36);
    r.images.forEach((src, i) => assert.match(src, /^data:image\//, `${targetIds[i]}: card must render an embedded image`));
    assert.deepEqual(errors, [], 'no runtime errors');
    socket.close();
  } finally {
    chrome.kill();
    try { fs.rmSync(profilePath, { recursive: true, force: true }); } catch {}
  }
  console.log('PASS standalone UI renders all 19 verified images without runtime errors');
  console.log('ALL SPIRAL-WOUND IMAGE TESTS PASSED');
}
renderCheck().catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
