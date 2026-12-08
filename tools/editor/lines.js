'use strict';

/*
 * Danh mục → lệnh dựng lại dữ liệu app sau khi sửa (trình biên tập tools/editor/).
 * Dòng migrate cũ (tools/migration/line-config.js) dựng bằng build-runtime-data --all rồi cập nhật baseline runtime
 * (sửa có chủ đích là thay đổi hợp lệ — xem database/README.md). Dòng mới: builder dữ liệu riêng của dòng.
 * Không chạy builder danh mục: sửa đã áp thẳng vào products.json, builder danh mục lần sau cũng áp lại sổ sửa.
 */
const { LINES } = require('../migration/line-config.js');

const DATA_BUILDERS = {
  'gland-packing': 'tools/build-gland-packing-data.js',
  seal: 'tools/build-seal-data.js',
  'locking-assembly': 'tools/build-locking-assembly-data.js',
  'cardan-shaft': 'tools/build-cardan-shaft-data.js',
  'rotary-joint': 'tools/build-rotary-joint-data.js',
  'gear-motor': 'tools/build-gear-motor-data.js',
  bushing: 'tools/build-bushing-data.js',
  'cable-drag-chain': 'tools/build-cable-drag-chain-data.js',
  'industrial-valve': 'tools/build-valve-pump-data.js',
  'chemical-pump': 'tools/build-valve-pump-data.js',
  'rubber-diaphragm': 'tools/build-rubber-diaphragm-data.js',
  'oxygen-burning-equipment': 'tools/build-oxygen-burning-data.js',
  'steel-hydraulics-metallurgy': 'tools/build-steel-hydraulics-data.js',
  'steel-equipment': 'tools/build-steel-equipment-data.js',
  'heat-resistant-fabric': 'tools/build-heat-insulation-data.js',
  'fiber-tape': 'tools/build-heat-insulation-data.js',
  'insulation-rope': 'tools/build-heat-insulation-data.js',
  'insulation-sleeve': 'tools/build-heat-insulation-data.js',
  'sight-glass': 'tools/build-heat-insulation-data.js',
  'insulation-jacket': 'tools/build-heat-insulation-data.js'
};
const MIGRATED = new Set(LINES.filter((l) => l.migrated !== false && l.outputs).map((l) => l.categoryId));

/** Trả { commands: [[node args…]], migrated } ; commands rỗng = danh mục chưa có dữ liệu app. */
function categoryBuild(categoryId) {
  if (MIGRATED.has(categoryId)) return { migrated: true, commands: [['tools/build/build-runtime-data.js', '--all'], ['tools/migration/runtime-snapshot.js', '--write']] };
  const b = DATA_BUILDERS[categoryId];
  return { migrated: false, commands: b ? [[b]] : [] };
}
const FINAL_COMMANDS = [['tools/build-review-data.js'], ['tools/build/build-standalone-html.js'], ['tools/build/build-web-folder.js']];

module.exports = { categoryBuild, FINAL_COMMANDS, DATA_BUILDERS, MIGRATED };
