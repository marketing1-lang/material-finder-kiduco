'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const { APP, SINGLE_HTML } = require('../lib/workspace-paths.js');
const { buildStandalone } = require('../build/build-standalone-html.js');

function fixture(t, files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'standalone-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const [name, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), body);
  }
  return dir;
}

test('buildStandalone inlines local CSS and scripts from app/ and keeps remote links', (t) => {
  const dir = fixture(t, { 'a.js': 'window.A = 2;\n', 'b.css': 'body{color:red}' });
  const template = '<head><link href="https://fonts.example/x.css" rel="stylesheet"><link rel="stylesheet" href="b.css?v=1"></head><body><script src="a.js?v=9"></script></body>';
  assert.equal(
    buildStandalone(template, dir, []),
    '<head><link href="https://fonts.example/x.css" rel="stylesheet"><style data-inline-source="b.css?v=1">\nbody{color:red}\n</style></head><body><script data-inline-source="a.js?v=9">\nwindow.A = 2;\n</script></body>'
  );
});

test('buildStandalone builds the embedded-asset runtime and download blocks from app/ only', (t) => {
  const dir = fixture(t, { 'assets/x.webp': 'RIFF', 'data-downloads.js': 'window.D = 1;' });
  const out = buildStandalone('<script src="standalone-runtime.js"></script><script src="data-downloads.js"></script>', dir, ['assets/x.webp']);
  assert.match(out, /^<script data-standalone-runtime>\nwindow\.STANDALONE_BUILD=true;\nwindow\.EMBEDDED_ASSETS=\{"assets\/x\.webp":"data:image\/webp;base64,UklGRg=="\};\nwindow\.APP_BUILD=\{"version":"[0-9a-f]{7}",[^\n]*\};\n<\/script><script data-standalone-downloads>\nwindow\.D = 1;\n<\/script>$/);
  assert.throws(() => buildStandalone('<script src="standalone-runtime.js"></script>', dir, ['assets/missing.jpg']), /missing\.jpg/);
});

test('buildStandalone refuses a missing app file, an unsafe script body or a file included twice', (t) => {
  const dir = fixture(t, { 'bad.js': 'x = "</script>";', 'ok.js': '1' });
  assert.throws(() => buildStandalone('<script src="missing.js"></script>', dir, []), /missing\.js/);
  assert.throws(() => buildStandalone('<script src="bad.js"></script>', dir, []), /Unsafe <\/script/);
  assert.throws(() => buildStandalone('<script src="ok.js"></script><script src="ok.js?v=2"></script>', dir, []), /twice/);
});

test('buildStandalone inlines gland packing images taken from manufacturer PDFs', (t) => {
  const dir = fixture(t, { 'gland-packing-data.js': 'x={"image_url":"assets/gland-packing/a.webp"};', 'assets/gland-packing/a.webp': 'RIFF' });
  const out = buildStandalone('<script src="gland-packing-data.js"></script>', dir, []);
  assert.match(out, /"image_url":"data:image\/webp;base64,UklGRg=="/);
});

test('every embedded asset listed for the standalone build exists in app/', () => {
  const list = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'build', 'embedded-assets.json'), 'utf8'));
  assert.ok(list.length > 0);
  assert.deepEqual(list.filter((asset) => !fs.existsSync(path.join(APP, ...asset.split('/')))), []);
});

test('Material-Finder.html is exactly what app/ builds', { skip: !fs.existsSync(SINGLE_HTML) }, () => {
  const expected = buildStandalone(fs.readFileSync(path.join(APP, 'index.template'), 'utf8'));
  assert.ok(fs.readFileSync(SINGLE_HTML, 'utf8') === expected, 'Material-Finder.html is stale: run node tools/build/build-standalone-html.js');
});
