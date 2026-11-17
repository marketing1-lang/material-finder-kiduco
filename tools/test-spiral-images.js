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

const {JSDOM} = require(path.join(root, 'tmp', 'nozzle-validation', 'node_modules', 'jsdom'));
const dom = new JSDOM(standaloneHtml, {
  url: 'http://localhost:8765/',
  runScripts: 'outside-only',
  pretendToBeVisual: true
});
const {window} = dom;
window.HTMLElement.prototype.scrollIntoView = function() {};
window.HTMLDialogElement.prototype.showModal = function() { this.setAttribute('open', ''); };
window.HTMLDialogElement.prototype.close = function() { this.removeAttribute('open'); };
const runtimeErrors = [];
window.addEventListener('error', event => runtimeErrors.push(event.error?.stack || event.message));
for (const script of window.document.querySelectorAll('script')) {
  if (script.textContent.trim()) window.eval(script.textContent);
}
window.document.querySelector('#productLineToggle').click();
window.document.querySelector('[data-line-id="spiral_wound_gasket"]').click();
assert.equal(window.document.querySelector('#spiralWoundResults').hidden, false);
assert.equal(window.document.querySelectorAll('.spiral-wound-card').length, 36);
for (const id of targetIds) {
  const image = window.document.querySelector(`[data-spiral-detail="${id}"] img`);
  assert.ok(image, `${id}: card must render an image`);
  assert.match(image.getAttribute('src'), /^data:image\//);
}
assert.deepEqual(runtimeErrors, []);
dom.window.close();
console.log('PASS standalone UI renders all 19 verified images without runtime errors');
console.log('ALL SPIRAL-WOUND IMAGE TESTS PASSED');
