'use strict';
/*
 * Chỉ giữ gioăng tấm phẳng (gasket sheet) trong danh mục Material Finder.
 * Loại bỏ mọi loại không phải gioăng tấm: gioăng xoắn, bọc kim loại, Kammprofile,
 * RTJ, gioăng kim loại, metal O-ring, dây chèn trục, gioăng nắp hầm, băng/dây đệm
 * tự dính, bộ cách điện, vật liệu dệt cách nhiệt, vật liệu màng (diaphragm)...
 *
 * Chạy:  node tools/prune-non-sheet.js
 * Sau khi lọc, dựng lại 2 bản 1 file và các số đếm bằng tools/build-single-file.js.
 */
const fs = require('fs');
const path = require('path');
const { rebuild, MOD, ROOT } = require('./build-single-file.js');
const { REPORT_FILES } = require('../lib/workspace-paths.js');

/* Các product_type được coi là gioăng tấm phẳng. Tấm có lá/lưới kim loại gia cường
   vẫn là gioăng tấm; "bán kim loại" (spiral wound / jacketed / kammprofile) thì không. */
const SHEET_TYPES = new Set([
  'flat_gasket_sheet',
  'sheet_gasket',
  'compressed_fiber_sheet',
  'graphite_sheet',
  'ptfe_sheet',
  'mica_sheet',
  'rubber_sheet_gasket',
  /* Frenzelit: tấm nguyên liệu cắt gioăng cho nắp oval và cho khí xả vẫn là dạng tấm. */
  'oval_closure_gasket_sheet',
  'exhaust_gasket_sheet'
]);

const FILES = ['klinger-data.json', 'garlock-data.json', 'chesterton-data.json', 'materials-data.json'];

const report = {
  generated_at: new Date().toISOString().slice(0, 10),
  rule: 'Chỉ giữ gioăng tấm phẳng (gasket sheet). Loại bỏ gioăng bán kim loại, dây chèn, băng/dây đệm tự dính, bộ cách điện, vật liệu dệt và vật liệu màng.',
  kept_product_types: [...SHEET_TYPES],
  removed: [], kept_total: 0, removed_total: 0,
  removed_by_type: {}, removed_by_brand: {},
  assets_deleted: [], files_written: []
};

/* -- 1. Lọc từng bộ dữ liệu ------------------------------------------- */
const keptAssets = new Set();
const droppedAssets = new Set();
for (const file of FILES) {
  const abs = path.join(MOD, file);
  const o = JSON.parse(fs.readFileSync(abs, 'utf8'));
  const keep = [], drop = [];
  for (const p of o.products || []) {
    /* Không có product_type: KLINGER chỉ gồm gioăng tấm nên giữ nguyên. */
    const t = p.product_type || (file === 'klinger-data.json' ? 'flat_gasket_sheet' : null);
    (t && SHEET_TYPES.has(t) ? keep : drop).push(p);
  }
  for (const p of drop) {
    report.removed.push({ brand: p.brand || (file === 'garlock-data.json' ? 'Garlock' : 'KLINGER'), style: p.style || p.title, id: p.id, product_type: p.product_type || null });
    report.removed_by_type[p.product_type || '(không có)'] = (report.removed_by_type[p.product_type || '(không có)'] || 0) + 1;
    const b = p.brand || (file === 'garlock-data.json' ? 'Garlock' : 'KLINGER');
    report.removed_by_brand[b] = (report.removed_by_brand[b] || 0) + 1;
  }
  for (const p of keep) for (const v of Object.values(p.local_assets || {})) if (v && !v.startsWith('data:')) keptAssets.add(v);
  for (const p of drop) for (const v of Object.values(p.local_assets || {})) if (v && !v.startsWith('data:')) droppedAssets.add(v);

  o.products = keep;
  /* Dọn metadata trỏ tới bản ghi đã bỏ. */
  const droppedIds = new Set(drop.map(p => p.id));
  if (o.existing_aliases) for (const k of Object.keys(o.existing_aliases)) if (droppedIds.has(k)) delete o.existing_aliases[k];
  if (Array.isArray(o.requested_materials)) o.requested_materials = o.requested_materials.filter(r => !droppedIds.has(r.product_id));
  if (Array.isArray(o.alias_sources)) o.alias_sources = o.alias_sources.filter(r => !droppedIds.has(r.product_id));
  if (file === 'materials-data.json') {
    o.total_supplementary_products = keep.length;
    o.catalogue_scope = 'Chỉ gioăng tấm phẳng (gasket sheet). Các loại gioăng bán kim loại, dây chèn trục, băng/dây đệm tự dính, bộ cách điện, vật liệu dệt cách nhiệt và vật liệu màng đã được loại khỏi danh mục.';
    if (o.jeil_source_catalogue) o.jeil_source_catalogue += ' Chỉ nhập phần gioăng tấm; các loại khác của catalogue không đưa vào danh mục.';
    o.limitations = (o.limitations || []).filter(l => !/130\/152/.test(l));
  }

  fs.writeFileSync(abs, JSON.stringify(o, null, 2));
  report.files_written.push('app/' + file);
  report.kept_total += keep.length;
  report.removed_total += drop.length;
}

/* -- 2. Xóa ảnh của bản ghi đã bỏ và không còn bản ghi nào dùng --------
   Chỉ xóa ảnh mất tham chiếu VÌ lần lọc này; các file vốn đã không dùng
   từ trước được giữ nguyên, không dọn thêm. */
for (const rel of droppedAssets) {
  if (keptAssets.has(rel)) continue;
  const abs = path.join(MOD, rel);
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) continue;
  fs.unlinkSync(abs);
  report.assets_deleted.push(rel);
}

/* -- 3. Dựng lại bản 1 file + số đếm ----------------------------------- */
const built = rebuild();
report.rebuild = built;
report.files_written.push(...built.files);

fs.writeFileSync(REPORT_FILES.pruneNonSheet, JSON.stringify(report, null, 2));
report.files_written.push('database/reports/maintenance/prune-non-sheet-report.json');

console.log(JSON.stringify({
  removed_total: report.removed_total,
  kept_total: report.kept_total,
  removed_by_brand: report.removed_by_brand,
  removed_by_type: report.removed_by_type,
  assets_deleted: report.assets_deleted.length,
  catalogue_total: built.total,
  by_brand: built.counts,
  by_segment: built.segCounts,
  embedded_images: built.embedded_unique,
  files: report.files_written
}, null, 2));
