'use strict';

/*
 * Sinh lại file dữ liệu runtime trong app/ từ database.
 *   node tools/build/build-runtime-data.js --global KLINGER_DATA
 *   node tools/build/build-runtime-data.js --all        (mọi biến đã migrate)
 *
 * Bản ghi trong _incoming vẫn được phát ra runtime của app hiện tại để app không mất sản phẩm;
 * web mới (giai đoạn 2) không dùng _incoming.
 */
const fs = require('node:fs');
const path = require('node:path');

const { APP, DATABASE } = require('../lib/workspace-paths.js');
const { LINES, LOCAL_CATALOGUE_LINKS } = require('../migration/line-config.js');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

function lineOf(global) {
  const line = LINES.find((entry) => entry.global === global);
  if (!line || line.migrated === false || !line.outputs) throw new Error(`${global} is not a migratable runtime global`);
  return line;
}

function categoryDir(databaseRoot, categoryId) {
  const category = readJson(path.join(databaseRoot, '_system', 'categories.json')).find((entry) => entry.id === categoryId);
  return path.join(databaseRoot, ...category.path.split('/'));
}

function recordsOf(global, { databaseRoot = DATABASE } = {}) {
  const line = lineOf(global);
  const files = [
    path.join(categoryDir(databaseRoot, line.categoryId), 'products.json'),
    path.join(databaseRoot, '_incoming', line.categoryId, 'products.json')
  ];
  return files.filter((file) => fs.existsSync(file)).flatMap(readJson)
    .filter((record) => record.legacy && record.legacy.global === global && record.legacy.runtime !== false)
    .sort((a, b) => a.legacy.order - b.legacy.order);
}

function derive(global, key, products) {
  if (global === 'KTR_SPIDER_DATA' && key === 'jac_products') return products.filter((product) => product.brand === 'JAC');
  throw new Error(`No rule to derive ${global}.${key}`);
}

/*
 * Link nguồn trỏ về PDF trên ổ đĩa máy dựng (không mở được trên web) → link công khai đã tra ở LOCAL_CATALOGUE_LINKS.
 * Ấn bản trên mạng khác ấn bản đã trích: ghi rõ ở tên và bỏ số trang PDF (nhảy trang sẽ sai). Không có bản trên mạng: bỏ link, giữ tên tài liệu.
 */
function publicLinks(node) {
  if (Array.isArray(node)) return node.map(publicLinks);
  if (!node || typeof node !== 'object') return node;
  const out = Object.fromEntries(Object.entries(node).map(([key, value]) => [key, publicLinks(value)]));
  const local = typeof out.url === 'string' && out.url.match(/^[A-Za-z]:\/.*?\/(database\/sources\/[^#]+)(#.*)?$/);
  if (!local) return out;
  const link = LOCAL_CATALOGUE_LINKS[local[1]];
  if (!link) throw new Error(`No public link rule for ${local[1]}`);
  if (!link.url) { out.url = null; return out; }
  out.url = link.url + (link.sameEdition ? local[2] || '' : '');
  if (!link.sameEdition) { out.title = `${out.title} (link mở ấn bản khác bản đã trích)`; delete out.pdf_page; }
  return out;
}

function assembleGlobal(global, options = {}) {
  const line = lineOf(global);
  const meta = readJson(path.join(categoryDir(options.databaseRoot || DATABASE, line.categoryId), 'runtime', `${global}.meta.json`));
  const products = recordsOf(global, options).map((record) => record.specifications);
  const out = {};
  for (const key of meta.keyOrder) {
    if (key === 'products') out.products = products;
    else if (meta.derived.includes(key)) out[key] = derive(global, key, products);
    else out[key] = meta.value[key];
  }
  return publicLinks(out);
}

const pretty = (value) => JSON.stringify(value, null, 2);

/*
 * Biểu thức JS cho `value`; chuỗi dài lặp lại (vd. ảnh base64 dùng chung) chỉ viết một lần trong mảng __S.
 * Trả về { prelude, expression }: prelude rỗng khi không có chuỗi lặp.
 */
function jsLiteral(value, { minLength = 1000 } = {}) {
  const counts = new Map();
  const walk = (node) => {
    if (typeof node === 'string') {
      if (node.includes('\u0001')) throw new Error('value contains the reserved \\u0001 character');
      if (node.length >= minLength) counts.set(node, (counts.get(node) || 0) + 1);
    } else if (node && typeof node === 'object') {
      Object.values(node).forEach(walk);
    }
  };
  walk(value);
  const shared = [...counts].filter(([, count]) => count > 1).map(([text]) => text);
  if (!shared.length) return { prelude: '', expression: pretty(value) };
  const index = new Map(shared.map((text, i) => [text, i]));
  const json = JSON.stringify(value, (_key, node) => (typeof node === 'string' && index.has(node) ? `\u0001S${index.get(node)}\u0001` : node), 2);
  return {
    prelude: `const __S = ${JSON.stringify(shared)};\n`,
    expression: json.replace(/"\\u0001S(\d+)\\u0001"/g, '__S[$1]')
  };
}

function assignment(target, value) {
  const { prelude, expression } = jsLiteral(value);
  return prelude ? `(function () {\n${prelude}${target} = ${expression};\n})();\n` : `${target} = ${expression};\n`;
}

function writeRuntime(global, { appDir = APP } = {}) {
  const line = lineOf(global);
  const value = assembleGlobal(global);
  const written = [];
  const write = (name, text) => {
    fs.writeFileSync(path.join(appDir, name), text, 'utf8');
    written.push(name);
  };
  if (line.outputs.json) write(line.outputs.json, `${pretty(value)}\n`);
  if (global === 'NOZZLE_DATA') {
    write(line.outputs.js, `window.NOZZLE_DATA = ${JSON.stringify(value)};\n`);
  } else if (global === 'KTR_SPIDER_DATA') {
    const jac = value.jac_products;
    const { jac_products: _omit, ...rest } = value;
    const ktrOnly = { ...rest, products: value.products.filter((product) => product.brand !== 'JAC') };
    write(line.outputs.js, `/* Sinh tự động từ database — không sửa tay. */\n${assignment('window.KTR_SPIDER_DATA', ktrOnly)}`);
    const jacLiteral = jsLiteral(jac);
    write(line.outputs.jacJs, `/* Sinh tự động từ database — không sửa tay. */\n(function (root) {\n  'use strict';\n  const data = root.KTR_SPIDER_DATA;\n  if (!data || !Array.isArray(data.products)) return;\n${jacLiteral.prelude}  const jacProducts = ${jacLiteral.expression};\n  data.products.push(...jacProducts);\n  data.jac_products = jacProducts;\n})(typeof window !== 'undefined' ? window : globalThis);\n`);
  } else if (line.outputs.keepCodeAfterFirstLine) {
    // Dòng 1 là dữ liệu; phần sau là mã (vd. CinchSealFinder) — giữ nguyên.
    const existing = fs.readFileSync(path.join(appDir, line.outputs.js), 'utf8');
    if (!/^window\.[A-Z_]+ ?=/.test(existing) || !existing.startsWith(`window.${global}`)) {
      throw new Error(`${line.outputs.js} does not start with window.${global}`);
    }
    const code = existing.slice(existing.indexOf('\n') + 1);
    write(line.outputs.js, `window.${global}=${JSON.stringify(value)};\n${code}`);
  } else if (line.outputs.js) {
    write(line.outputs.js, assignment(`window.${global}`, value));
  }
  return written;
}

function migratedGlobals() {
  return LINES.filter((line) => line.migrated !== false && line.outputs).filter((line) => {
    const file = path.join(categoryDir(DATABASE, line.categoryId), 'category.json');
    return readJson(file).migrationStatus === 'complete';
  }).map((line) => line.global);
}

if (require.main === module) {
  const index = process.argv.indexOf('--global');
  const globals = process.argv.includes('--all') ? migratedGlobals() : index === -1 ? [] : [process.argv[index + 1]];
  if (!globals.length) {
    console.log('Usage: node tools/build/build-runtime-data.js --global <GLOBAL> | --all');
    process.exitCode = 2;
  }
  for (const global of globals) console.log(`${global}: ${writeRuntime(global).join(', ')}`);
}

module.exports = { assembleGlobal, writeRuntime, recordsOf, jsLiteral };
