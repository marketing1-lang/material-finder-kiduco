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
const { LINES } = require('../migration/line-config.js');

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
    .filter((record) => record.legacy && record.legacy.global === global)
    .sort((a, b) => a.legacy.order - b.legacy.order);
}

function derive(global, key, products) {
  if (global === 'KTR_SPIDER_DATA' && key === 'jac_products') return products.filter((product) => product.brand === 'JAC');
  throw new Error(`No rule to derive ${global}.${key}`);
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
  return out;
}

const pretty = (value) => JSON.stringify(value, null, 2);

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
    write(line.outputs.js, `/* Sinh tự động từ database — không sửa tay. */\nwindow.KTR_SPIDER_DATA = ${pretty(ktrOnly)};\n`);
    write(line.outputs.jacJs, `/* Sinh tự động từ database — không sửa tay. */\n(function (root) {\n  'use strict';\n  const data = root.KTR_SPIDER_DATA;\n  if (!data || !Array.isArray(data.products)) return;\n  const jacProducts = ${pretty(jac)};\n  data.products.push(...jacProducts);\n  data.jac_products = jacProducts;\n})(typeof window !== 'undefined' ? window : globalThis);\n`);
  } else if (line.outputs.keepCodeAfterFirstLine) {
    // Dòng 1 là dữ liệu; phần sau là mã (vd. CinchSealFinder) — giữ nguyên.
    const existing = fs.readFileSync(path.join(appDir, line.outputs.js), 'utf8');
    if (!/^window\.[A-Z_]+ ?=/.test(existing) || !existing.startsWith(`window.${global}`)) {
      throw new Error(`${line.outputs.js} does not start with window.${global}`);
    }
    const code = existing.slice(existing.indexOf('\n') + 1);
    write(line.outputs.js, `window.${global}=${JSON.stringify(value)};\n${code}`);
  } else if (line.outputs.js) {
    write(line.outputs.js, `window.${global} = ${pretty(value)};\n`);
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

module.exports = { assembleGlobal, writeRuntime, recordsOf };
