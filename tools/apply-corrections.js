'use strict';

/*
 * Áp sổ sửa tay (database/corrections/<category-id>.json) vào products.json:
 *   node tools/apply-corrections.js                 # mọi danh mục có sổ sửa
 *   node tools/apply-corrections.js gear-motor      # một / vài danh mục
 * Dùng khi một công cụ khác (import cũ, builder chưa móc sổ sửa) vừa ghi đè products.json và validator báo
 * "chưa có trong products.json". Xung đột (giá trị hiện tại khác cả cũ lẫn mới) không áp — mở trình biên tập để xử lý.
 */
const { applyToCatalog, ledgerCategories } = require('./lib/corrections.js');

const ids = process.argv.slice(2).length ? process.argv.slice(2) : ledgerCategories();
let bad = 0;
for (const id of ids) {
  const r = applyToCatalog(id);
  console.log(`${id}: áp ${r.applied.length}, đã có ${r.skipped.length}, xung đột ${r.conflicts.length}, không tìm thấy ${r.missing.length}`);
  for (const c of r.conflicts) console.log(`  ⚠ ${c.id} ${c.productId} · ${c.path}: hiện ${JSON.stringify(c.current)}, sổ ghi ${JSON.stringify(c.old)} → ${JSON.stringify(c.new)}`);
  for (const m of r.missing) console.log(`  ⚠ ${m.id}: ${m.reason}`);
  bad += r.conflicts.length + r.missing.length;
}
if (!ids.length) console.log('Chưa có sổ sửa nào.');
process.exitCode = bad ? 1 : 0;
