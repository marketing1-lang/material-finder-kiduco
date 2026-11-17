'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const { APP, SINGLE_HTML } = require('../lib/workspace-paths.js');
const { syncStandalone, staleBlocks } = require('../build/build-standalone-html.js');

function fixture(t, files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'standalone-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const [name, body] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), body);
  return dir;
}

test('syncStandalone replaces every inline block with the app file and keeps the attributes', (t) => {
  const dir = fixture(t, { 'a.js': 'window.A = 2;', 'b.css': 'body{color:red}' });
  const html = '<style data-inline-source="b.css?v=1">\nold\n</style><script data-inline-source="a.js?v=9">\nwindow.A = 1;\n</script>';
  const out = syncStandalone(html, dir);
  assert.equal(out, '<style data-inline-source="b.css?v=1">\nbody{color:red}\n</style><script data-inline-source="a.js?v=9">\nwindow.A = 2;\n</script>');
  assert.deepEqual(staleBlocks(out, dir), []);
  assert.deepEqual(staleBlocks(html, dir), ['b.css', 'a.js']);
});

test('syncStandalone refuses a missing app file or an unsafe script body', (t) => {
  const dir = fixture(t, { 'bad.js': 'x = "</script>";' });
  assert.throws(() => syncStandalone('<script data-inline-source="missing.js">\n</script>', dir), /missing\.js/);
  assert.throws(() => syncStandalone('<script data-inline-source="bad.js">\n</script>', dir), /Unsafe <\/script/);
});

test('Material-Finder.html is in sync with app/', { skip: !fs.existsSync(SINGLE_HTML) }, () => {
  assert.deepEqual(staleBlocks(fs.readFileSync(SINGLE_HTML, 'utf8'), APP), []);
});

test('syncStandalone inlines gland packing images taken from manufacturer PDFs', (t) => {
  const dir = fixture(t, { 'gland-packing-data.js': 'x={"image_url":"assets/gland-packing/a.webp"};' });
  fs.mkdirSync(path.join(dir, 'assets', 'gland-packing'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'assets', 'gland-packing', 'a.webp'), Buffer.from('RIFF'));
  const out = syncStandalone('<script data-inline-source="gland-packing-data.js">\n</script>', dir);
  assert.match(out, /"image_url":"data:image\/webp;base64,UklGRg=="/);
});
