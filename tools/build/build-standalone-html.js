'use strict';

/*
 * Đồng bộ MỘT CHIỀU app/ → Material-Finder.html.
 *   node tools/build/build-standalone-html.js
 *
 * Mỗi khối <script|style data-inline-source="<file>?..."> trong HTML được thay bằng nội dung app/<file>.
 * Không bao giờ ghi ngược vào app/ (khác tools/rebuild-catalog-bundles.js, vốn chép HTML → app/).
 */
const fs = require('node:fs');
const path = require('node:path');

const { APP, SINGLE_HTML } = require('../lib/workspace-paths.js');

const BLOCK_RE = /<(script|style)\b([^>]*data-inline-source="([^"?]+)(?:\?[^"]*)?"[^>]*)>([\s\S]*?)<\/\1>/gi;
const MIME = { '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };

// Ảnh nội bộ của gioăng xoắn và dây tết chèn (ảnh cắt từ PDF hãng) được nhúng base64 để file HTML tự chạy.
const INLINE_IMAGE_FILES = { 'spiral-wound-data.js': 'spiral-wound', 'gland-packing-data.js': 'gland-packing', 'bearing-isolator-data.js': 'bearing-isolator', 'seal-data.js': 'seal' };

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

function syncStandalone(html, appDir = APP) {
  return html.replace(BLOCK_RE, (_tag, kind, attrs, file) => `<${kind}${attrs}>\n${bodyFor(file, appDir)}\n</${kind}>`);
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
  const after = syncStandalone(before);
  fs.writeFileSync(SINGLE_HTML, after, 'utf8');
  console.log(`Updated ${stale.length} inline block(s): ${stale.join(', ') || '(none)'}; ${Buffer.byteLength(after)} bytes`);
}

module.exports = { syncStandalone, staleBlocks };
