'use strict';
/*
 * Dựng lại Material-Finder.html từ mã nguồn trong app/.
 *
 *  - 4 khối dữ liệu được sinh lại từ 4 file JSON của bản modular.
 *  - Mọi ảnh được nhúng MỘT lần vào window.EMBEDDED_ASSETS theo đúng đường dẫn
 *    của bản modular; local_assets trỏ tới "asset:<đường dẫn>".
 *  - 6 khối <script> logic được đồng bộ từ các file .js của bản modular.
 *  - Dropdown hãng / phân khúc được đếm lại từ dữ liệu thực.
 */
const fs = require('fs');
const path = require('path');
const { ROOT, APP: MOD, SINGLE_HTML } = require('../lib/workspace-paths.js');

const SINGLE_FILES = [SINGLE_HTML];

/* Thứ tự đúng như thứ tự khối <script> trong bản 1 file. */
const DATA_BLOCKS = [
  { global: 'KLINGER_DATA', file: 'klinger-data.json', js: 'data.js' },
  { global: 'GARLOCK_DATA', file: 'garlock-data.json', js: 'garlock-data.js' },
  { global: 'ADDITIONAL_MATERIALS', file: 'materials-data.json', js: 'materials-data.js' },
  { global: 'CHESTERTON_DATA', file: 'chesterton-data.json', js: 'chesterton-data.js' }
];

/* Khối <script> inline (1-based) -> file .js nguồn trong bản modular. */
const INLINE_SCRIPTS = {
  2: 'rules.js',
  3: 'stamp.js',
  7: 'additional-rules.js',
  8: 'profile-engine.js',
  9: 'catalog.js',
  10: 'app.js'
};

const MIME = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.gif': 'image/gif' };

/* Phải khớp BRAND_SEGMENTS trong catalog.js. */
const SEG_OF = {
  KLINGER: 'eu_g7_high', Garlock: 'eu_g7_high', Chesterton: 'eu_g7_high', Flexitallic: 'eu_g7_high',
  FRENZELIT: 'eu_g7_high', Lamons: 'eu_g7_high',
  TEADIT: 'eu_mid', 'DONIT TESNIT': 'eu_mid', Gambit: 'eu_mid', Temac: 'eu_mid',
  Champion: 'asian', Valqua: 'asian', TOMBO: 'asian', TAEHWA: 'asian', JEIL: 'asian', Kukil: 'asian'
};
const SEG_LABEL = { eu_g7_high: 'Nhóm xuất xứ EU/G7 cao', eu_mid: 'Xuất xứ EU trung bình', asian: 'Xuất xứ Asian' };
const SEG_ORDER = ['eu_g7_high', 'eu_mid', 'asian'];
const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function scriptBlocks(html) {
  const out = [];
  const re = /<script\b[^>]*>/g;
  let m;
  while ((m = re.exec(html))) {
    const bodyStart = m.index + m[0].length;
    out.push({ bodyStart, bodyEnd: html.indexOf('</script>', bodyStart) });
  }
  return out;
}

/* Tìm trọn dòng chứa "window.<global>=" (mỗi global nằm riêng một dòng).
   Chỉ nhận khi phép gán nằm đầu dòng, để không khớp với chỗ đọc biến trong app.js. */
function lineOf(html, global) {
  const needle = 'window.' + global + '=';
  let at = html.indexOf(needle);
  while (at >= 0) {
    const start = html.lastIndexOf('\n', at) + 1;
    if (/^[ \t]*$/.test(html.slice(start, at))) return { start, end: html.indexOf('\n', at) };
    at = html.indexOf(needle, at + 1);
  }
  return null;
}

function brandCounts() {
  const counts = {};
  for (const b of DATA_BLOCKS) {
    const o = JSON.parse(fs.readFileSync(path.join(MOD, b.file), 'utf8'));
    if (b.global === 'KLINGER_DATA') counts.KLINGER = o.products.length;
    else if (b.global === 'GARLOCK_DATA') counts.Garlock = o.products.length;
    else if (b.global === 'CHESTERTON_DATA') counts.Chesterton = o.products.length;
    else for (const p of o.products) counts[p.brand] = (counts[p.brand] || 0) + 1;
  }
  return counts;
}

function updateCounts(html) {
  const counts = brandCounts();
  const segCounts = {};
  for (const [b, n] of Object.entries(counts)) {
    const s = SEG_OF[b] || 'other';
    segCounts[s] = (segCounts[s] || 0) + n;
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  /* Sinh lại từng optgroup: giữ thứ tự hãng đang có, thêm hãng mới vào cuối nhóm,
     bỏ hãng không còn vật liệu nào. */
  const unknownSegment = [];
  for (const seg of SEG_ORDER) {
    const label = SEG_LABEL[seg];
    const re = new RegExp(`([ \\t]*)<optgroup label="${rx(label)} \\(\\d+ vật liệu\\)">([\\s\\S]*?)</optgroup>`);
    const m = html.match(re);
    if (!m) continue;
    const indent = m[1];
    const inner = indent + '  ';
    const present = [...m[2].matchAll(/<option value="([^"]+)">/g)].map(x => x[1]);
    const brands = [
      ...present.filter(b => counts[b] && (SEG_OF[b] || 'other') === seg),
      ...Object.keys(counts).filter(b => (SEG_OF[b] || 'other') === seg && !present.includes(b))
    ];
    const opts = brands.map(b => `${inner}<option value="${b}">${b} (${counts[b]} vật liệu)</option>`).join('\n');
    html = html.replace(re, `${indent}<optgroup label="${label} (${segCounts[seg] || 0} vật liệu)">\n${opts}\n${indent}</optgroup>`);
    html = html.replace(new RegExp(`(<option value="${rx(seg)}">${rx(label)} \\()\\d+( vật liệu\\)</option>)`), `$1${segCounts[seg] || 0}$2`);
  }
  for (const b of Object.keys(counts)) if (!SEG_OF[b]) unknownSegment.push(b);
  html = html.replace(/(<option value="all">Tất cả hãng \()\d+( vật liệu\)<\/option>)/, `$1${total}$2`);
  html = html.replace(/(<option value="all">Tất cả phân khúc \()\d+( vật liệu\)<\/option>)/, `$1${total}$2`);
  return { html, counts, segCounts, total, unknownSegment };
}

/* Đồng bộ phần tĩnh (thẻ head, markup và CSS) từ bản modular sang bản 1 file.
   Vùng sau <dialog id="aboutDialog"> được giữ nguyên vì bản 1 file dùng nút tải
   dữ liệu ngoại tuyến (data-offline-download) thay cho link tới file .json. */
const BODY_END = '<dialog id="aboutDialog"';

function syncStatic(html, mod) {
  /* 1. Thẻ head có nội dung đọc được. */
  for (const re of [/<title>[\s\S]*?<\/title>/, /<meta name="theme-color"[^>]*>/, /<meta name="description"[^>]*>/]) {
    const m = mod.match(re);
    if (m && re.test(html)) html = html.replace(re, m[0]);
  }

  /* 2. Markup tĩnh: từ <body> tới trước hộp thoại "Về dữ liệu". */
  const cut = t => {
    const a = t.indexOf('<body>');
    const b = t.indexOf(BODY_END, a);
    return a < 0 || b < 0 ? null : { a, b };
  };
  const s = cut(html), m2 = cut(mod);
  if (!s || !m2) throw new Error('Không xác định được vùng markup tĩnh.');
  html = html.slice(0, s.a) + mod.slice(m2.a, m2.b) + html.slice(s.b);

  /* 3. CSS: khối <style> đầu tiên nhận toàn bộ styles.css; các khối <style>
        còn lại trong <head> bị bỏ vì trước đây styles.css bị nhúng hai lần. */
  const css = fs.readFileSync(path.join(MOD, 'styles.css'), 'utf8');
  const headEnd = html.indexOf('</head>');
  let head = html.slice(0, headEnd), tail = html.slice(headEnd);
  const blocks = [];
  const re = /<style[^>]*>[\s\S]*?<\/style>/g;
  let mm;
  while ((mm = re.exec(head))) blocks.push({ start: mm.index, end: mm.index + mm[0].length });
  if (!blocks.length) throw new Error('Không tìm thấy khối <style> trong bản 1 file.');
  for (let i = blocks.length - 1; i >= 1; i--) head = head.slice(0, blocks[i].start) + head.slice(blocks[i].end);
  head = head.slice(0, blocks[0].start) + '<style>\n' + css + '\n</style>' + head.slice(blocks[0].end);
  return head + tail;
}

function rebuild() {
  /* 1. Các file .js mà bản modular nạp luôn khớp file .json tương ứng
        (giữ đường dẫn assets/... vì bản modular phục vụ file thật). */
  for (const b of DATA_BLOCKS) {
    const raw = fs.readFileSync(path.join(MOD, b.file), 'utf8');
    fs.writeFileSync(path.join(MOD, b.js), 'window.' + b.global + ' = ' + raw + ';\n');
  }

  /* 2. Sinh lại 4 khối dữ liệu của bản 1 file, nhúng mỗi ảnh một lần. */
  const embedded = {};
  let embedMissing = 0;
  const payload = {};
  for (const b of DATA_BLOCKS) {
    const o = JSON.parse(fs.readFileSync(path.join(MOD, b.file), 'utf8'));
    for (const p of o.products || []) {
      if (!p.local_assets) continue;
      for (const k of Object.keys(p.local_assets)) {
        const v = p.local_assets[k];
        if (!v || v.startsWith('data:') || v.startsWith('asset:')) continue;
        const abs = path.join(MOD, v);
        if (!fs.existsSync(abs)) { embedMissing++; continue; }
        if (!embedded[v]) embedded[v] = `data:${MIME[path.extname(v).toLowerCase()] || 'application/octet-stream'};base64,` + fs.readFileSync(abs).toString('base64');
        p.local_assets[k] = 'asset:' + v;
      }
    }
    payload[b.global] = 'window.' + b.global + '=' + JSON.stringify(o) + ';';
  }
  const assetsLine = 'window.EMBEDDED_ASSETS=' + JSON.stringify(embedded) + ';';

  const result = { files: DATA_BLOCKS.map(b => 'app/' + b.js), embedded_unique: Object.keys(embedded).length, embed_missing: embedMissing };
  for (const file of SINGLE_FILES) {
    let html = fs.readFileSync(file, 'utf8');

    /* 2a. Dòng EMBEDDED_ASSETS: thay nếu có, chèn trước ADDITIONAL_MATERIALS nếu chưa. */
    const el = lineOf(html, 'EMBEDDED_ASSETS');
    if (el) {
      /* Bản cũ có thể gán EMBEDDED_ASSETS và ADDITIONAL_MATERIALS trên cùng một dòng:
         giữ lại phần gán phía sau, tách thành dòng riêng. */
      const lineText = html.slice(el.start, el.end);
      const next = lineText.indexOf(';window.');
      const rest = next >= 0 ? lineText.slice(next + 1) : '';
      html = html.slice(0, el.start) + assetsLine + (rest ? '\n' + rest : '') + html.slice(el.end);
    } else {
      const al = lineOf(html, 'ADDITIONAL_MATERIALS');
      if (!al) throw new Error('Không tìm thấy window.ADDITIONAL_MATERIALS trong ' + file);
      html = html.slice(0, al.start) + assetsLine + '\n' + html.slice(al.start);
    }

    /* 2b. 4 khối dữ liệu. */
    for (const b of DATA_BLOCKS) {
      const l = lineOf(html, b.global);
      if (!l) throw new Error('Không tìm thấy window.' + b.global + ' trong ' + file);
      html = html.slice(0, l.start) + payload[b.global] + html.slice(l.end);
    }

    /* 3. Đồng bộ script inline (từ cuối lên để offset không lệch). */
    const blocks = scriptBlocks(html);
    for (const idx of Object.keys(INLINE_SCRIPTS).map(Number).sort((a, b) => b - a)) {
      const blk = blocks[idx - 1];
      if (!blk) throw new Error('Thiếu khối script ' + idx + ' trong ' + file);
      const body = fs.readFileSync(path.join(MOD, INLINE_SCRIPTS[idx]), 'utf8').replace(/\s+$/, '');
      html = html.slice(0, blk.bodyStart) + '\n' + body + '\n  ' + html.slice(blk.bodyEnd);
    }

    /* 4. Số đếm dropdown. */
    const up = updateCounts(html);
    html = up.html;
    Object.assign(result, { counts: up.counts, segCounts: up.segCounts, total: up.total, unknownSegment: up.unknownSegment });
    if (up.unknownSegment.length) throw new Error('Hãng chưa gán phân khúc trong SEG_OF: ' + up.unknownSegment.join(', '));

    fs.writeFileSync(file, html);
    result.files.push(path.basename(file));
  }

  return result;
}

module.exports = { rebuild, brandCounts, MOD, ROOT, SINGLE_FILES };

if (require.main === module) console.log(JSON.stringify(rebuild(), null, 2));
