'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const { planWebFolder, buildWebFolder } = require('../build/build-web-folder.js');

function fixture(t, files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'web-folder-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const [name, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), body);
  }
  return dir;
}

test('planWebFolder keeps CSS / JS as separate files with a content hash and keeps remote links', (t) => {
  const dir = fixture(t, { 'a.js': 'window.A = 2;\n', 'b.css': 'body{color:red}', 'assets/x.png': 'png' });
  const template = '<link href="https://fonts.example/x.css" rel="stylesheet"><link rel="stylesheet" href="b.css?v=1"><script src="standalone-runtime.js"></script><script src="a.js?v=9"></script>';
  const { html, files } = planWebFolder(template, dir, ['assets/x.png']);
  assert.match(html, /^<link href="https:\/\/fonts\.example\/x\.css" rel="stylesheet"><link rel="stylesheet" href="b\.css\?h=[0-9a-f]{10}"><script src="runtime\.js\?h=[0-9a-f]{10}"><\/script><script src="a\.js\?h=[0-9a-f]{10}"><\/script>$/);
  assert.equal(files.get('a.js').toString(), 'window.A = 2;\n');
  const runtime = files.get('runtime.js').toString();
  assert.match(runtime, /window\.STANDALONE_BUILD=true;/);
  assert.match(runtime, /"assets\/x\.png":"assets\/x\.png"/, 'embedded asset keys point at the file itself, not base64');
  assert.ok(files.has('_headers'));
});

test('planWebFolder hash changes with content so browsers reload an updated file', (t) => {
  const dir = fixture(t, { 'a.js': 'one' });
  const first = planWebFolder('<script src="a.js"></script>', dir, []).html;
  fs.writeFileSync(path.join(dir, 'a.js'), 'two');
  assert.notEqual(planWebFolder('<script src="a.js"></script>', dir, []).html, first);
});

test('planWebFolder refuses a missing app file or a duplicate include', (t) => {
  const dir = fixture(t, { 'a.js': '' });
  assert.throws(() => planWebFolder('<script src="nope.js"></script>', dir, []), /missing app file nope\.js/);
  assert.throws(() => planWebFolder('<script src="a.js"></script><script src="a.js?v=2"></script>', dir, []), /included twice/);
});

test('buildWebFolder writes index.html + assets and never copies app/sources', (t) => {
  const dir = fixture(t, { 'index.template': '<script src="a.js"></script>', 'a.js': '', 'assets/p/x.webp': 'w', 'sources/doc.pdf': 'pdf' });
  const out = path.join(dir, 'out');
  const s = buildWebFolder({ appDir: dir, outDir: out });
  assert.ok(fs.existsSync(path.join(out, 'index.html')));
  assert.ok(fs.existsSync(path.join(out, 'assets', 'p', 'x.webp')));
  assert.ok(!fs.existsSync(path.join(out, 'sources')));
  assert.deepEqual(s.tooBig, []);
});
