'use strict';

const fs = require('fs');
const path = require('path');
const { ROOT: root, APP: modular, SINGLE_HTML: primary } = require('../lib/workspace-paths.js');

const modularTemplate = path.join(modular, 'index.template');

let html = fs.readFileSync(primary, 'utf8');
const read = name => fs.readFileSync(path.join(modular, name), 'utf8').replace(/^\uFEFF/, '').replace(/\s+$/, '');

function inlineLocalImages(body) {
  return body.replace(/assets\/spiral-wound\/[A-Za-z0-9._-]+/g, assetPath => {
    const absolute = path.join(modular, ...assetPath.split('/'));
    if (!fs.existsSync(absolute)) throw new Error(`Missing local image: ${assetPath}`);
    const extension = path.extname(absolute).toLowerCase();
    const mime = extension === '.png' ? 'image/png'
      : extension === '.webp' ? 'image/webp'
      : extension === '.svg' ? 'image/svg+xml'
      : 'image/jpeg';
    return `data:${mime};base64,${fs.readFileSync(absolute).toString('base64')}`;
  });
}

function dedupeInlineSource(file) {
  const escaped = file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`<script\\b[^>]*data-inline-source="${escaped}(?:\\?[^\"]*)?"[^>]*>[\\s\\S]*?<\\/script>`, 'gi');
  let found = false;
  html = html.replace(re, tag => {
    if (found) return '';
    found = true;
    return tag;
  });
}

function syncInlineSource(file) {
  const escaped = file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`<script\\b([^>]*data-inline-source="${escaped}(?:\\?[^\"]*)?"[^>]*)>[\\s\\S]*?<\\/script>`, 'i');
  const match = html.match(re);
  if (!match) throw new Error(`Inline source block not found: ${file}`);
  const sourceBody = read(file);
  const body = file === 'spiral-wound-data.js' ? inlineLocalImages(sourceBody) : sourceBody;
  assertSafeScript(file, body);
  html = html.replace(re, `<script${match[1]}>\n${body}\n</script>`);
}

function syncInlineStyle(file) {
  const escaped = file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`<style\\b([^>]*data-inline-source="${escaped}(?:\\?[^\"]*)?"[^>]*)>[\\s\\S]*?<\\/style>`, 'i');
  const match = html.match(re);
  if (!match) throw new Error(`Inline style block not found: ${file}`);
  html = html.replace(re, `<style${match[1]}>\n${read(file)}\n</style>`);
}

function assertSafeScript(name, body) {
  if (/<\/script/i.test(body)) throw new Error(`Unsafe </script sequence in ${name}`);
}

// These files are maintained and tested in the modular source tree. Keep the
// single-file bundles synchronized with them instead of re-importing stale code.
syncInlineStyle('styles.css');
for (const file of ['gland-packing-data.js','gland-packing-finder.js','spiral-wound-data.js','spiral-wound-finder.js']) {
  dedupeInlineSource(file);
}
syncInlineSource('nozzle-catalog.js');
for (const file of ['gland-packing-data.js','gland-packing-finder.js','spiral-wound-data.js','spiral-wound-finder.js']) {
  if (html.includes(`data-inline-source="${file}`)) syncInlineSource(file);
}

function addContainer(after, markup) {
  if (html.includes(markup.match(/id="([^"]+)"/)[0])) return;
  if (!html.includes(after)) throw new Error(`Container anchor not found: ${after}`);
  html = html.replace(after, `${after}\n${markup}`);
}

addContainer('        <div id="shaftCouplingFilters" hidden></div>', '        <div id="glandPackingFilters" hidden></div>\n        <div id="spiralWoundFilters" hidden></div>');
addContainer('        <div id="shaftCouplingResults" class="nozzle-results" hidden></div>', '        <div id="glandPackingResults" class="nozzle-results" hidden></div>\n        <div id="spiralWoundResults" class="nozzle-results" hidden></div>');

const appRe = /<script\b([^>]*data-inline-source="app\.js[^"]*"[^>]*)>[\s\S]*?<\/script>/i;
const appMatch = html.match(appRe);
if (!appMatch) throw new Error('Inline app.js block not found.');

const additions = [
  ['gland-packing-data.js', read('gland-packing-data.js')],
  ['gland-packing-finder.js', read('gland-packing-finder.js')],
  ['spiral-wound-data.js?v=20261109-images-2', inlineLocalImages(read('spiral-wound-data.js'))],
  ['spiral-wound-finder.js?v=20261109-catalog-1', read('spiral-wound-finder.js')]
];
for (const [name, body] of additions) assertSafeScript(name, body);

const inlineAdditions = additions
  .filter(([name]) => {
    const file = name.split('?')[0];
    const escaped = file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return !new RegExp(`data-inline-source="${escaped}(?:\\?[^\"]*)?"`, 'i').test(html);
  })
  .map(([name, body]) => `<script data-inline-source="${name}">\n${body}\n</script>`)
  .join('\n');

const appBody = read('app.js');
assertSafeScript('app.js', appBody);
const appTag = `<script${appMatch[1]}>\n${appBody}\n</script>`;
html = html.replace(appRe, `${inlineAdditions}${inlineAdditions ? '\n' : ''}${appTag}`);
html = html.replace(/spiral-wound-data\.js\?v=[^"]+/g, 'spiral-wound-data.js?v=20261109-images-2');

if (!html.includes('data-inline-source="spiral-wound-priority.css')) {
  const oldPath = path.join(root, 'Material-Finder.broken-20261109-110930.html');
  let spiralCss = '';
  if (fs.existsSync(oldPath)) {
    const old = fs.readFileSync(oldPath, 'utf8');
    const cssMatch = old.match(/<style\b[^>]*data-inline-source="spiral-wound-priority\.css[^"]*"[^>]*>([\s\S]*?)<\/style>/i);
    if (cssMatch) spiralCss = cssMatch[1].trim();
  }
  if (!spiralCss) spiralCss = '.spiral-filter-form{display:grid;gap:16px}.spiral-wound-visual img{display:block;width:100%;height:100%;object-fit:contain;background:#fff}.spiral-wound-card .material-image{background:#fff}';
  const closeHead = html.indexOf('</head>');
  if (closeHead < 0) throw new Error('</head> not found.');
  html = html.slice(0, closeHead) + `<style data-inline-source="spiral-wound-priority.css?v=20261109-catalog-1">\n${spiralCss}\n</style>\n` + html.slice(closeHead);
}

fs.writeFileSync(primary, html, 'utf8');

let modularHtml = html;
const styleRe = /<style\b([^>]*data-inline-source="([^"]+)"[^>]*)>([\s\S]*?)<\/style>/gi;
modularHtml = modularHtml.replace(styleRe, (_tag, _attrs, source, body) => {
  const [file, query] = source.split('?');
  fs.writeFileSync(path.join(modular, file), body.replace(/^\n|\n$/g, ''), 'utf8');
  return `<link rel="stylesheet" href="${file}${query ? `?${query}` : ''}">`;
});

const scriptRe = /<script\b([^>]*data-inline-source="([^"]+)"[^>]*)>([\s\S]*?)<\/script>/gi;
modularHtml = modularHtml.replace(scriptRe, (_tag, _attrs, source, body) => {
  const [file, query] = source.split('?');
  if (file !== 'spiral-wound-data.js') {
    fs.writeFileSync(path.join(modular, file), body.replace(/^\n|\n$/g, ''), 'utf8');
  }
  return `<script src="${file}${query ? `?${query}` : ''}"></script>`;
});

for (const [attr, file] of [['data-standalone-runtime', 'standalone-runtime.js'], ['data-standalone-downloads', 'data-downloads.js']]) {
  const re = new RegExp(`<script\\b[^>]*${attr}[^>]*>([\\s\\S]*?)<\\/script>`, 'i');
  const match = modularHtml.match(re);
  if (match) {
    fs.writeFileSync(path.join(modular, file), match[1].replace(/^\n|\n$/g, ''), 'utf8');
    modularHtml = modularHtml.replace(re, `<script src="${file}"></script>`);
  }
}
fs.writeFileSync(modularTemplate, modularHtml, 'utf8');

console.log(JSON.stringify({
  single_file_bytes: Buffer.byteLength(html),
  single_file_scripts: [...html.matchAll(/<script\b/gi)].length,
  modular_index_bytes: Buffer.byteLength(modularHtml),
  product_lines: 37,
  active_lines: 8,
  planned_lines: 29,
  files: [primary, modularTemplate]
}, null, 2));
