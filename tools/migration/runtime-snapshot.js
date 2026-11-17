'use strict';

/*
 * Chụp trạng thái cuối của các biến dữ liệu runtime trong app/.
 *   node tools/migration/runtime-snapshot.js --write   ghi database/reports/migration/runtime-baseline.json
 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const { APP, DATABASE } = require('../lib/workspace-paths.js');
const { LINES } = require('./line-config.js');

const BASELINE_PATH = path.join(DATABASE, 'reports', 'migration', 'runtime-baseline.json');

function assertNoFunctions(value, where) {
  if (typeof value === 'function') throw new Error(`function value at ${where}`);
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) assertNoFunctions(child, `${where}.${key}`);
  }
}

function normalize(value) {
  return JSON.parse(JSON.stringify(value));
}

function runScripts(appDir, scripts) {
  const sandbox = {};
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  for (const script of scripts) {
    vm.runInContext(fs.readFileSync(path.join(appDir, script), 'utf8'), sandbox, { filename: script });
  }
  return sandbox;
}

function captureRuntime(appDir = APP, lines = LINES) {
  const result = {};
  for (const line of lines) {
    let value;
    if (line.baselineFrom === 'json') {
      value = JSON.parse(fs.readFileSync(path.join(appDir, line.jsonFile), 'utf8'));
    } else {
      value = runScripts(appDir, line.scripts)[line.global];
      if (value === undefined) throw new Error(`${line.global} is not defined by ${line.scripts.join(', ')}`);
    }
    assertNoFunctions(value, line.global);
    result[line.global] = normalize(value);
  }
  return result;
}

function writeBaseline(file = BASELINE_PATH) {
  const snapshot = captureRuntime();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(snapshot)}\n`, 'utf8'); // gọn để giảm dung lượng git
  return snapshot;
}

if (require.main === module) {
  if (process.argv.includes('--write')) {
    const snapshot = writeBaseline();
    for (const [name, value] of Object.entries(snapshot)) console.log(`${name}: ${value.products.length} products`);
  } else {
    console.log('Usage: node tools/migration/runtime-snapshot.js --write');
  }
}

module.exports = { captureRuntime, writeBaseline, normalize, runScripts, BASELINE_PATH };
