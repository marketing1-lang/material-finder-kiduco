'use strict';

/*
 * Dựng thư mục web tĩnh nhiều file từ app/ (một chiều, chỉ đọc app/, chỉ ghi dist/web/) để đưa lên Cloudflare Pages
 * hoặc bất kỳ hosting tĩnh nào:
 *   node tools/build/build-web-folder.js
 *
 * Khác bản một file Material-Finder.html (tools/build/build-standalone-html.js) ở chỗ: CSS / JS / ảnh là file riêng,
 * trình duyệt tải ảnh khi cần và lưu cache; không file nào vượt 25 MiB (giới hạn mỗi file của Cloudflare Pages).
 * Hành vi trang giống bản một file (STANDALONE_BUILD = true: không hiện link tải JSON / PDF lưu trên máy).
 *
 * Từ app/index.template:
 *   <link rel="stylesheet" href="x.css?v=…"> → x.css?h=<băm nội dung> (chép file)
 *   <script src="x.js?v=…">                  → x.js?h=<băm nội dung> (chép file; trình duyệt nạp lại khi nội dung đổi)
 *   <script src="standalone-runtime.js">     → runtime.js: EMBEDDED_ASSETS trỏ mỗi khóa ảnh về chính đường dẫn file
 * Chép toàn bộ app/assets/. KHÔNG chép app/sources (tài liệu gốc không đưa lên web, theo thiết kế web online 2026-11-17).
 * dist/ là thư mục sinh, không đưa vào git; xóa được bất cứ lúc nào.
 */
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const { APP } = require('../lib/workspace-paths.js');
const { buildInfo, buildInfoScript } = require('./build-info.js');

const ROOT = path.resolve(__dirname, '..', '..');
const WEB_DIR = path.join(ROOT, 'dist', 'web');
const EMBEDDED_ASSETS_LIST = path.join(__dirname, 'embedded-assets.json');
const MAX_FILE_BYTES = 25 * 1024 * 1024;
// Trang nội bộ: không cho máy tìm kiếm lập chỉ mục; index.html luôn hỏi lại máy chủ để thấy bản mới ngay.
const HEADERS = '/*\n  X-Robots-Tag: noindex, nofollow\n\n/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n';

const hash = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10);

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, entry.name);
    const b = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(a, b);
    else fs.copyFileSync(a, b);
  }
}

/* Dựng nội dung index.html + danh sách file cần chép (không ghi đĩa) — tách riêng để test. */
function planWebFolder(template, appDir = APP, assetList = JSON.parse(fs.readFileSync(EMBEDDED_ASSETS_LIST, 'utf8'))) {
  const files = new Map(); // tên file trong dist/web → Buffer
  const local = (ref) => {
    const [file] = ref.split('?');
    if (files.has(file)) throw new Error(`${file} is included twice in index.template`);
    const absolute = path.join(appDir, file);
    if (!fs.existsSync(absolute)) throw new Error(`index.template points at missing app file ${file}`);
    const body = fs.readFileSync(absolute);
    files.set(file, body);
    return `${file}?h=${hash(body)}`;
  };
  let html = template.replace(/(<link\b[^>]*\brel="stylesheet"[^>]*\bhref=")([^"]+)(")/gi, (tag, a, href, b) => (/^https?:/i.test(href) ? tag : a + local(href) + b));
  html = html.replace(/(<script\b[^>]*\bsrc=")([^"]+)("[^>]*><\/script>)/gi, (tag, a, src, b) => {
    if (/^https?:/i.test(src)) return tag;
    if (src.split('?')[0] === 'standalone-runtime.js') {
      for (const p of assetList) if (!fs.existsSync(path.join(appDir, ...p.split('/')))) throw new Error(`Missing embedded asset: ${p}`);
      const body = Buffer.from(`window.STANDALONE_BUILD=true;\nwindow.WEB_FOLDER_BUILD=true;\nwindow.EMBEDDED_ASSETS=${JSON.stringify(Object.fromEntries(assetList.map((p) => [p, p])))};\n${buildInfoScript(buildInfo(template, appDir))}\n`);
      files.set('runtime.js', body);
      return `${a}runtime.js?h=${hash(body)}${b}`;
    }
    return a + local(src) + b;
  });
  files.set('_headers', Buffer.from(HEADERS));
  return { html, files };
}

function buildWebFolder({ appDir = APP, outDir = WEB_DIR } = {}) {
  const { html, files } = planWebFolder(fs.readFileSync(path.join(appDir, 'index.template'), 'utf8'), appDir);
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  for (const [name, body] of files) {
    fs.mkdirSync(path.dirname(path.join(outDir, name)), { recursive: true });
    fs.writeFileSync(path.join(outDir, name), body);
  }
  copyDir(path.join(appDir, 'assets'), path.join(outDir, 'assets'));
  return summarize(outDir);
}

function summarize(outDir) {
  const all = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else all.push({ file: path.relative(outDir, p).split(path.sep).join('/'), bytes: fs.statSync(p).size });
    }
  };
  walk(outDir);
  all.sort((a, b) => b.bytes - a.bytes);
  const tooBig = all.filter((f) => f.bytes > MAX_FILE_BYTES);
  return { files: all.length, totalBytes: all.reduce((s, f) => s + f.bytes, 0), largest: all[0], tooBig };
}

if (require.main === module) {
  const s = buildWebFolder();
  const mb = (n) => `${(n / 1024 / 1024).toFixed(1)} MB`;
  console.log(`Đã dựng ${path.relative(ROOT, WEB_DIR)}: ${s.files} file, ${mb(s.totalBytes)}; file lớn nhất ${s.largest.file} (${mb(s.largest.bytes)})`);
  if (s.tooBig.length) {
    console.error(`Vượt 25 MiB (Cloudflare Pages không nhận): ${s.tooBig.map((f) => f.file).join(', ')}`);
    process.exitCode = 1;
  }
}

module.exports = { planWebFolder, buildWebFolder, summarize, WEB_DIR, MAX_FILE_BYTES };
