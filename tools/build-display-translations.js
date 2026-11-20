'use strict';

/*
 * Gộp các bản dịch chế độ "display" (database/catalogs/<group>/<category>/translations.vi.json có "mode": "display")
 * thành app/display-translations-data.js (window.DISPLAY_TRANSLATIONS_VI) cho app/display-translator.js.
 *   node tools/build-display-translations.js
 * Không sửa tay file sinh ra. Các category dịch ở builder (không có mode display) không nằm trong file này.
 */
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const database = path.join(root, 'database');
const output = path.join(root, 'app', 'display-translations-data.js');

function buildDisplayTranslations({ write = true } = {}) {
  const categories = JSON.parse(fs.readFileSync(path.join(database, '_system', 'categories.json'), 'utf8'));
  const merged = {};
  const sources = [];
  for (const category of categories) {
    const file = path.join(database, ...category.path.split('/'), 'translations.vi.json');
    if (!fs.existsSync(file)) continue;
    const content = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (content.mode !== 'display') continue;
    for (const [en, vi] of Object.entries(content.entries)) {
      if (merged[en] !== undefined && merged[en] !== vi) throw new Error(`Bản dịch khác nhau cho "${en}" giữa các category (${category.id})`);
      merged[en] = vi;
    }
    sources.push(path.relative(root, file).split(path.sep).join('/'));
  }
  const data = Object.fromEntries(Object.entries(merged).sort(([a], [b]) => a.localeCompare(b)));
  const javascript = `/* Sinh tự động từ ${sources.length} file translations.vi.json (mode display) — không sửa tay. node tools/build-display-translations.js */\n(function(root){'use strict';\nroot.DISPLAY_TRANSLATIONS_VI=${JSON.stringify(data, null, 1)};\n})(typeof window!=='undefined'?window:globalThis);\n`;
  if (write) fs.writeFileSync(output, javascript, 'utf8');
  return { output, data, sources, javascript };
}

if (require.main === module) {
  const result = buildDisplayTranslations();
  console.log(`Built ${path.relative(root, result.output)}: ${Object.keys(result.data).length} entries from ${result.sources.length} categories.`);
}

module.exports = { buildDisplayTranslations };
