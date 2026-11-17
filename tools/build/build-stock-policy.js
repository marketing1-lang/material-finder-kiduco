'use strict';

/*
 * Danh mục tồn kho / ưu tiên của KIDUCO.
 *   node tools/build/build-stock-policy.js --init    tạo database/kiduco/stock-policy.json từ luật cũ (chạy một lần)
 *   node tools/build/build-stock-policy.js           sinh lại khối INVENTORY_DB trong app/app.js
 */
const fs = require('node:fs');
const path = require('node:path');

const { APP, DATABASE } = require('../lib/workspace-paths.js');
const { recordsOf } = require('./build-runtime-data.js');
const { legacyStockMatch, catalogProduct } = require('../migration/legacy-stock-match.js');

const POLICY_PATH = path.join(DATABASE, 'kiduco', 'stock-policy.json');
const APP_JS = path.join(APP, 'app.js');
const GASKET_GLOBALS = ['KLINGER_DATA', 'GARLOCK_DATA', 'ADDITIONAL_MATERIALS', 'CHESTERTON_DATA'];
const BEGIN = '/* BEGIN GENERATED: stock-policy */';
const END = '/* END GENERATED: stock-policy */';

function gasketRecords() {
  return GASKET_GLOBALS.flatMap((global) => recordsOf(global));
}

function initPolicy(today) {
  const entries = [];
  for (const record of gasketRecords()) {
    const match = legacyStockMatch(catalogProduct(record.legacy.global, record.specifications));
    if (!match.inStock) continue;
    entries.push({
      productId: record.id,
      labels: ['ton-kho'],
      thicknessesMm: match.thicknesses,
      effectiveFrom: today,
      notes: 'Chuyển từ INVENTORY_DB trong app/app.js (giai đoạn 1).'
    });
  }
  return { schemaVersion: 1, entries };
}

function buildStockPolicy() {
  const policy = JSON.parse(fs.readFileSync(POLICY_PATH, 'utf8'));
  const byId = new Map(gasketRecords().map((record) => [record.id, record]));
  const lines = policy.entries.filter((entry) => entry.labels.includes('ton-kho')).map((entry) => {
    const record = byId.get(entry.productId);
    if (!record) throw new Error(`stock-policy: ${entry.productId} is not a gasket-sheet product`);
    const value = { name: record.name, thicknesses: entry.thicknessesMm };
    return `    ${JSON.stringify(record.legacy.id)}: ${JSON.stringify(value)}`;
  });
  return `${BEGIN}\n  /* Sinh từ database/kiduco/stock-policy.json — không sửa tay. Khóa = id sản phẩm runtime. */\n  const INVENTORY_DB = {\n${lines.join(',\n')}\n  };\n  ${END}`;
}

function writeAppJs() {
  const source = fs.readFileSync(APP_JS, 'utf8');
  const start = source.indexOf(BEGIN);
  const end = source.indexOf(END);
  if (start === -1 || end === -1) throw new Error('app.js has no generated stock-policy block');
  fs.writeFileSync(APP_JS, source.slice(0, start) + buildStockPolicy() + source.slice(end + END.length), 'utf8');
}

if (require.main === module) {
  if (process.argv.includes('--init')) {
    fs.mkdirSync(path.dirname(POLICY_PATH), { recursive: true });
    fs.writeFileSync(POLICY_PATH, `${JSON.stringify(initPolicy(new Date().toISOString().slice(0, 10)), null, 2)}\n`, 'utf8');
    console.log(`Wrote ${POLICY_PATH}`);
  } else {
    writeAppJs();
    console.log('Updated INVENTORY_DB block in app/app.js');
  }
}

module.exports = { buildStockPolicy, initPolicy };
