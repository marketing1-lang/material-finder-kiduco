'use strict';

/*
 * Đồng bộ MỘT CHIỀU app/ → Material-Finder.html.
 *   node tools/build/build-standalone-html.js
 *
 * Mỗi khối <script|style data-inline-source="<file>?..."> trong HTML được thay bằng nội dung app/<file>.
 * Không bao giờ ghi ngược vào app/ (khác tools/legacy/rebuild-catalog-bundles.js, vốn chép HTML → app/).
 */
const fs = require('node:fs');
const path = require('node:path');

const { APP, SINGLE_HTML } = require('../lib/workspace-paths.js');

const BLOCK_RE = /<(script|style)\b([^>]*data-inline-source="([^"?]+)(?:\?[^"]*)?"[^>]*)>([\s\S]*?)<\/\1>/gi;
const MIME = { '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };
const STANDALONE_ONLY_SCRIPTS = new Set(['standalone-runtime.js', 'data-downloads.js']);

// Ảnh nội bộ của gioăng xoắn và dây tết chèn (ảnh cắt từ PDF hãng) được nhúng base64 để file HTML tự chạy.
const INLINE_IMAGE_FILES = { 'spiral-wound-data.js': 'spiral-wound', 'gland-packing-data.js': 'gland-packing', 'bearing-isolator-data.js': 'bearing-isolator', 'seal-data.js': 'seal', 'locking-assembly-data.js': 'locking-assembly', 'compare-pdf.js': 'brand', 'oxygen-burning-data.js': 'oxygen-burning', 'cable-drag-chain-data.js': 'cable-drag-chain', 'steel-hydraulics-data.js': 'steel-hydraulics', 'cardan-shaft-data.js': 'cardan-shaft', 'steel-equipment-data.js': 'steel-equipment', 'rubber-diaphragm-data.js': 'rubber-diaphragm' };

function inlineLocalImages(body, appDir, folder) {
  return body.replace(new RegExp(`assets/${folder}/[A-Za-z0-9._-]+`, 'g'), (assetPath) => {
    const absolute = path.join(appDir, ...assetPath.split('/'));
    if (!fs.existsSync(absolute)) throw new Error(`Missing local image: ${assetPath}`);
    const mime = MIME[path.extname(absolute).toLowerCase()] || 'image/jpeg';
    return `data:${mime};base64,${fs.readFileSync(absolute).toString('base64')}`;
  });
}

function bodyFor(file, appDir) {
  const absolute = path.join(appDir, file);
  if (!fs.existsSync(absolute)) throw new Error(`Inline source ${file} has no app file`);
  let body = fs.readFileSync(absolute, 'utf8').replace(/^﻿/, '').replace(/\s+$/, '');
  if (INLINE_IMAGE_FILES[file]) body = inlineLocalImages(body, appDir, INLINE_IMAGE_FILES[file]);
  if (/<\/script/i.test(body)) throw new Error(`Unsafe </script sequence in ${file}`);
  return body;
}

function syncTemplateMarkup(html, template) {
  const bodyContentStart = value => {
    const body = value.search(/<body\b/i);
    return body < 0 ? -1 : value.indexOf('>', body) + 1;
  };
  const templateStart = bodyContentStart(template);
  const htmlStart = bodyContentStart(html);
  const templateScripts = template.indexOf('<script src="standalone-runtime.js"', templateStart);
  const htmlScripts = html.indexOf('<script data-standalone-runtime', htmlStart);
  if ([templateStart, htmlStart, templateScripts, htmlScripts].some(index => index < 0)) throw new Error('Cannot locate standalone body markers');
  return html.slice(0, htmlStart) + template.slice(templateStart, templateScripts) + html.slice(htmlScripts);
}

function ensureTemplateScripts(html, template, appDir) {
  const sources = [...template.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/gi)]
    .map(match => match[1])
    .filter(source => !STANDALONE_ONLY_SCRIPTS.has(source.split('?')[0]));
  const downloads = html.indexOf('<script data-standalone-downloads');
  if (downloads < 0) throw new Error('Cannot order inline sources: standalone downloads block not found');
  const marker = '<!-- app-template-script-order -->';
  html = html.slice(0, downloads) + marker + html.slice(downloads);
  for (let index = 0; index < sources.length; index += 1) { // mỗi khối chèn ngay trước marker → đi xuôi để giữ đúng thứ tự template
    const source = sources[index];
    const [file] = source.split('?');
    const escaped = file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const blockPattern = new RegExp(`<script\\b[^>]*data-inline-source="${escaped}(?:\\?[^\"]*)?"[^>]*>[\\s\\S]*?<\\/script>\\s*`, 'gi');
    let block = null;
    html = html.replace(blockPattern, match => {
      if (block === null) block = match.trimEnd();
      return '';
    });
    if (block === null) block = `<script data-inline-source="${source}">\n${bodyFor(file, appDir)}\n</script>`;
    const markerIndex = html.indexOf(marker);
    html = html.slice(0, markerIndex) + block + '\n' + html.slice(markerIndex);
  }
  return html.replace(marker, '');
}

function syncStandalone(html, appDir = APP, template = null) {
  let result = html;
  if (template) {
    result = syncTemplateMarkup(result, template);
    result = ensureTemplateScripts(result, template, appDir);
  }
  return result.replace(BLOCK_RE, (_tag, kind, attrs, file) => `<${kind}${attrs}>\n${bodyFor(file, appDir)}\n</${kind}>`);
}

function staleBlocks(html, appDir = APP) {
  const stale = [];
  for (const match of html.matchAll(BLOCK_RE)) {
    const [, , , file, body] = match;
    if (body !== `\n${bodyFor(file, appDir)}\n`) stale.push(file);
  }
  return stale;
}

if (require.main === module) {
  const before = fs.readFileSync(SINGLE_HTML, 'utf8');
  const stale = staleBlocks(before);
  const template = fs.readFileSync(path.join(APP, 'index.template'), 'utf8');
  const after = syncStandalone(before, APP, template);
  fs.writeFileSync(SINGLE_HTML, after, 'utf8');
  console.log(`Updated ${stale.length} inline block(s): ${stale.join(', ') || '(none)'}; ${Buffer.byteLength(after)} bytes`);
}

module.exports = { syncStandalone, staleBlocks, syncTemplateMarkup, ensureTemplateScripts };
