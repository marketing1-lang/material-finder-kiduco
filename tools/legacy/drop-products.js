'use strict';
/*
 * Gỡ một hoặc nhiều mã khỏi danh mục theo yêu cầu, rồi dựng lại cả hai bản.
 *
 *   node tools/drop-products.js <id|mã> [<id|mã> ...] [--reason "..."]
 *
 * Nhận cả `id` nội bộ (jeil-jic-8305g) lẫn `style` in trên thẻ (JIC 8305G).
 * Chỉ xóa file ảnh KHÔNG còn mã nào khác dùng, và chỉ xóa file (không xóa thư mục).
 * Ghi nhật ký vào drop-products-report.json để đối chiếu về sau.
 */
const fs = require('fs');
const path = require('path');
const { rebuild } = require('./build-single-file');
const { APP: MOD, REPORT_FILES } = require('../lib/workspace-paths.js');

const FILES = ['klinger-data.json', 'garlock-data.json', 'chesterton-data.json', 'materials-data.json'];
const REPORT = REPORT_FILES.dropProducts;

const norm = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

function run(targets, reason) {
  if (!targets.length) throw new Error('Chưa nêu mã cần gỡ.');
  const want = targets.map(norm);
  const report = {
    generated_at: new Date().toISOString().slice(0, 10),
    requested: targets, reason: reason || null,
    removed: [], not_found: [], assets_deleted: [], assets_kept_shared: [], files_written: []
  };

  const keptAssets = new Set();
  const droppedAssets = new Set();
  const datasets = {};

  /* 1. Lọc từng bộ dữ liệu. */
  for (const f of FILES) {
    const abs = path.join(MOD, f);
    const o = JSON.parse(fs.readFileSync(abs, 'utf8'));
    const keep = [];
    for (const p of o.products || []) {
      const hit = want.includes(norm(p.id)) || want.includes(norm(p.style));
      const assets = Object.values(p.local_assets || {})
        .filter(v => v && !v.startsWith('data:'))
        .map(v => v.replace(/^asset:/, ''));
      if (hit) {
        report.removed.push({ file: f, id: p.id, brand: p.brand, style: p.style, title: p.title, assets });
        assets.forEach(a => droppedAssets.add(a));
      } else {
        keep.push(p);
        assets.forEach(a => keptAssets.add(a));
      }
    }
    o.products = keep;
    datasets[f] = { abs, o };
  }

  const found = new Set(report.removed.map(r => norm(r.id)).concat(report.removed.map(r => norm(r.style))));
  report.not_found = targets.filter(t => !found.has(norm(t)));
  if (report.not_found.length) throw new Error('Không tìm thấy mã: ' + report.not_found.join(', '));

  /* 2. Ghi lại dữ liệu, cập nhật số đếm phụ trợ. */
  for (const f of FILES) {
    const { abs, o } = datasets[f];
    if (f === 'materials-data.json' && o.total_supplementary_products != null)
      o.total_supplementary_products = o.products.length;
    fs.writeFileSync(abs, JSON.stringify(o, null, 2));
    report.files_written.push('app/' + f);
  }

  /* 3. Chỉ xóa ảnh vừa mồ côi, không đụng tới ảnh dùng chung hay ảnh mồ côi từ trước. */
  for (const a of droppedAssets) {
    if (keptAssets.has(a)) { report.assets_kept_shared.push(a); continue; }
    const abs = path.join(MOD, a);
    if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
      fs.unlinkSync(abs);
      report.assets_deleted.push(a);
    }
  }

  report.build = rebuild();
  fs.writeFileSync(REPORT, JSON.stringify(report, null, 2));
  return report;
}

if (require.main === module) {
  const argv = process.argv.slice(2);
  let reason = null;
  const i = argv.indexOf('--reason');
  if (i >= 0) { reason = argv[i + 1] || null; argv.splice(i, 2); }
  const r = run(argv, reason);
  console.log(JSON.stringify({
    removed: r.removed.map(x => x.brand + ' ' + x.style + ' — ' + x.title),
    assets_deleted: r.assets_deleted,
    assets_kept_shared: r.assets_kept_shared,
    total: r.build.total,
    counts: r.build.counts
  }, null, 2));
}
module.exports = { run };
