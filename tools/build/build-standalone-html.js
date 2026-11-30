'use strict';

/*
 * Dựng Material-Finder.html HOÀN TOÀN từ app/ (một chiều, không đọc file HTML cũ):
 *   node tools/build/build-standalone-html.js            # dựng và ghi file
 *   node tools/build/build-standalone-html.js --check    # chỉ kiểm tra file hiện có có khớp app/ không
 *
 * Từ app/index.template:
 *   <link rel="stylesheet" href="x.css?..."> → <style data-inline-source="x.css?...">nội dung app/x.css</style>
 *   <script src="x.js?..."></script>          → <script data-inline-source="x.js?...">nội dung app/x.js</script>
 *   <script src="standalone-runtime.js">      → <script data-standalone-runtime> ảnh nhúng (danh sách: embedded-assets.json)
 *   <script src="data-downloads.js">          → <script data-standalone-downloads> nội dung app/data-downloads.js
 * Link http(s) (font Google) giữ nguyên.
 */
const fs = require('node:fs');
const path = require('node:path');

const { APP, SINGLE_HTML } = require('../lib/workspace-paths.js');
const { buildInfo, buildInfoScript } = require('./build-info.js'); // window.APP_BUILD: phiên bản theo nội dung + ghi chú phát hành

const EMBEDDED_ASSETS_LIST = path.join(__dirname, 'embedded-assets.json');
const MIME = { '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };

// Ảnh nội bộ cắt từ PDF hãng của các dòng mới: đường dẫn assets/<thư mục>/… trong file dữ liệu được thay bằng data URI.
const INLINE_IMAGE_FILES = { 'spiral-wound-data.js': 'spiral-wound', 'gland-packing-data.js': 'gland-packing', 'bearing-isolator-data.js': 'bearing-isolator', 'seal-data.js': 'seal', 'locking-assembly-data.js': 'locking-assembly', 'compare-pdf.js': 'brand', 'oxygen-burning-data.js': 'oxygen-burning', 'cable-drag-chain-data.js': 'cable-drag-chain', 'steel-hydraulics-data.js': 'steel-hydraulics', 'cardan-shaft-data.js': 'cardan-shaft', 'steel-equipment-data.js': 'steel-equipment', 'rubber-diaphragm-data.js': 'rubber-diaphragm', 'rotary-joint-data.js': 'rotary-joint', 'valve-pump-data.js': ['industrial-valve', 'chemical-pump'], 'gear-motor-data.js': 'gear-motor', 'bushing-data.js': 'bushing' };

function dataUri(absolute) {
  const mime = MIME[path.extname(absolute).toLowerCase()] || 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(absolute).toString('base64')}`;
}

function inlineLocalImages(body, appDir, folder) {
  return body.replace(new RegExp(`assets/${folder}/[A-Za-z0-9._-]+`, 'g'), (assetPath) => {
    const absolute = path.join(appDir, ...assetPath.split('/'));
    if (!fs.existsSync(absolute)) throw new Error(`Missing local image: ${assetPath}`);
    return dataUri(absolute);
  });
}

function bodyFor(file, appDir) {
  const absolute = path.join(appDir, file);
  if (!fs.existsSync(absolute)) throw new Error(`Inline source ${file} has no app file`);
  let body = fs.readFileSync(absolute, 'utf8').replace(/^﻿/, '').replace(/\s+$/, '');
  for (const folder of [].concat(INLINE_IMAGE_FILES[file] || [])) body = inlineLocalImages(body, appDir, folder); // một file dữ liệu có thể dùng nhiều thư mục ảnh
  if (/<\/script/i.test(body)) throw new Error(`Unsafe </script sequence in ${file}`);
  return body;
}

/* Khối ảnh nhúng cho các dòng cũ (béc phun, gioăng tấm…): app.js đọc window.EMBEDDED_ASSETS thay cho file ảnh. */
function runtimeBody(appDir, assetList) {
  const assets = {};
  for (const assetPath of assetList) {
    const absolute = path.join(appDir, ...assetPath.split('/'));
    if (!fs.existsSync(absolute)) throw new Error(`Missing embedded asset: ${assetPath}`);
    assets[assetPath] = dataUri(absolute);
  }
  return `window.STANDALONE_BUILD=true;\nwindow.EMBEDDED_ASSETS=${JSON.stringify(assets)};`;
}

function buildStandalone(template, appDir = APP, assetList = JSON.parse(fs.readFileSync(EMBEDDED_ASSETS_LIST, 'utf8'))) {
  const seen = new Set();
  const once = (file) => {
    if (seen.has(file)) throw new Error(`${file} is included twice in index.template`);
    seen.add(file);
  };
  let html = template.replace(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>/gi, (tag, href) => {
    if (/^https?:/i.test(href)) return tag;
    const [file] = href.split('?');
    once(file);
    return `<style data-inline-source="${href}">\n${bodyFor(file, appDir)}\n</style>`;
  });
  html = html.replace(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/gi, (tag, src) => {
    if (/^https?:/i.test(src)) return tag;
    const [file] = src.split('?');
    once(file);
    if (file === 'standalone-runtime.js') return `<script data-standalone-runtime>\n${runtimeBody(appDir, assetList)}\n${buildInfoScript(buildInfo(template, appDir))}\n</script>`;
    if (file === 'data-downloads.js') return `<script data-standalone-downloads>\n${bodyFor(file, appDir)}\n</script>`;
    return `<script data-inline-source="${src}">\n${bodyFor(file, appDir)}\n</script>`;
  });
  return html;
}

if (require.main === module) {
  const template = fs.readFileSync(path.join(APP, 'index.template'), 'utf8');
  const html = buildStandalone(template);
  if (process.argv.includes('--check')) {
    const current = fs.existsSync(SINGLE_HTML) ? fs.readFileSync(SINGLE_HTML, 'utf8') : '';
    if (current !== html) {
      console.error('Material-Finder.html chưa khớp app/ — chạy: node tools/build/build-standalone-html.js');
      process.exitCode = 1;
    } else console.log('Material-Finder.html khớp app/');
  } else {
    const changed = !fs.existsSync(SINGLE_HTML) || fs.readFileSync(SINGLE_HTML, 'utf8') !== html;
    fs.writeFileSync(SINGLE_HTML, html, 'utf8');
    console.log(`${changed ? 'Đã dựng lại' : 'Không đổi'} Material-Finder.html; ${Buffer.byteLength(html)} bytes`);
  }
}

module.exports = { buildStandalone, runtimeBody, bodyFor };
