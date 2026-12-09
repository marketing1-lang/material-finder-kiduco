'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..', '..');

// Thư mục công cụ của AI (git bỏ qua): .superpowers (kế hoạch / sổ theo dõi), .worktrees (bản làm việc tách riêng). Không phải nội dung dự án.
// dist/: thư mục web sinh bởi tools/build/build-web-folder.js (git bỏ qua; ngoại lệ .html duy nhất theo AGENTS.md).
const TOOL_DIRS = new Set(['.git', '.superpowers', '.worktrees', 'dist', '.vscode', '.wrangler']); // .vscode: cấu hình trình soạn thảo trên máy; .wrangler: cache của lệnh deploy Cloudflare — không phải nội dung dự án

const expectedRootEntries = [
  'AGENTS.md',
  'Material-Finder.html',
  'README.md', // trang giới thiệu kho GitHub material-finder-kiduco (gộp từ kho GitHub)
  'app',
  'database',
  'docs',
  'tools'
];

const expectedLocations = [
  'app/app.js',
  'database/sources/frenzelit/full-catalog/manifest.json',
  'database/sources/frenzelit/gasket-sheet/manifest.json',
  'database/sources/garlock/review/chemical-guide-2023.pdf',
  'database/sources/jeil/catalogue/manifest.json',
  'database/sources/taehwa/catalogue/manifest.json',
  'database/sources/tombo/catalogue/manifest.json',
  'database/sources/valqua/catalogue/manifest.json',
  'database/legacy/catalogs/chesterton-data.json',
  'database/legacy/catalogs/garlock-data.json',
  'database/legacy/catalogs/danh-muc-vat-lieu-bo-sung.json',
  'database/legacy/catalogs/supplementary-gasket-sheet-catalog.json',
  'database/reports/imports/frenzelit-import-report.json',
  'database/reports/imports/jeil-import-report.json',
  'database/reports/imports/jp-kr-reimport-report.json',
  'database/reports/maintenance/drop-products-report.json',
  'database/reports/maintenance/prune-non-sheet-report.json',
  'database/reports/verification/material-finder-deployment-verification.json',
  'database/reports/verification/material-finder-web-repair-checks.json',
  'docs/reports/bao-cao-bo-sung-danh-muc-kiduco.md'
];

test('workspace root contains only the approved entry points and main folders', () => {
  const gitEntries = new Set([...TOOL_DIRS, '.gitignore']);
  const actual = fs.readdirSync(root).filter((entry) => !gitEntries.has(entry)).sort();
  assert.deepEqual(actual, expectedRootEntries.slice().sort());
});

test('legacy assets, sources and reports are moved to their approved locations', () => {
  for (const relativePath of expectedLocations) {
    assert.equal(fs.existsSync(path.join(root, ...relativePath.split('/'))), true, relativePath);
  }
});

test('central path registry resolves every live workspace location', () => {
  const paths = require('../lib/workspace-paths.js');
  assert.equal(paths.ROOT, root);
  assert.equal(paths.APP, path.join(root, 'app'));
  assert.equal(paths.SINGLE_HTML, path.join(root, 'Material-Finder.html'));
  for (const packagePath of Object.values(paths.SOURCE_PACKAGES)) {
    assert.equal(fs.existsSync(packagePath), true, packagePath);
  }
  for (const reportPath of Object.values(paths.REPORT_FILES)) {
    assert.equal(path.relative(root, reportPath).startsWith('..'), false, reportPath);
  }
});

test('Material-Finder remains the only HTML file', () => {
  const htmlFiles = [];
  const visit = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const absolute = path.join(directory, entry.name);
      if (entry.isDirectory()) { if (directory === root && TOOL_DIRS.has(entry.name)) continue; visit(absolute); }
      else if (entry.name.toLowerCase().endsWith('.html')) htmlFiles.push(absolute);
    }
  };
  visit(root);
  assert.deepEqual(htmlFiles, [path.join(root, 'Material-Finder.html'), path.join(root, 'tools', 'editor', 'index.html')]); // trang công cụ cục bộ của trình biên tập dữ liệu (AGENTS.md)
});

test('live application data no longer references the old top-level source folders', () => {
  const liveFiles = [
    'app/materials-data.js',
    'Material-Finder.html'
  ];
  const retiredPrefixes = [
    'JEIL-Antigravity',
    'TAEHWA-Antigravity',
    'TOMBO-Antigravity',
    'VALQUA-Antigravity',
    'klinger-material-finder'
  ];
  for (const relativePath of liveFiles) {
    const body = fs.readFileSync(path.join(root, ...relativePath.split('/')), 'utf8');
    for (const prefix of retiredPrefixes) {
      assert.equal(body.includes(prefix), false, `${relativePath} still contains ${prefix}`);
    }
  }
});

test('all relocated source references in live material data resolve to real files', () => {
  const { runScripts } = require('../migration/runtime-snapshot.js');
  const data = runScripts(path.join(root, 'app'), ['materials-data.js']).ADDITIONAL_MATERIALS;
  const sourceReferences = new Set();
  const visit = (value) => {
    if (typeof value === 'string' && value.startsWith('database/sources/')) {
      sourceReferences.add(value.split('#')[0]);
    } else if (Array.isArray(value)) {
      value.forEach(visit);
    } else if (value && typeof value === 'object') {
      Object.values(value).forEach(visit);
    }
  };
  visit(data);
  assert.ok(sourceReferences.size > 0, 'expected traceable source references');
  const missing = [...sourceReferences].filter((reference) =>
    !fs.existsSync(path.join(root, ...reference.split('/')))
  );
  assert.deepEqual(missing, []);
});

