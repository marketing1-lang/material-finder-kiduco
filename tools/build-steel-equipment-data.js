'use strict';

/*
 * Dựng dữ liệu app cho dòng "Thiết bị đúc liên tục & lò thép" (VUHŽ) từ database (một chiều: database → app).
 *   node tools/build-steel-equipment-data.js
 * Nguồn: database/catalogs/steel/steel-equipment/products.json  →  app/steel-equipment-data.js (window.STEEL_EQUIPMENT_DATA)
 * Không sửa tay app/steel-equipment-data.js. Không suy đoán thông số; thông số lồng nhiều tầng giữ nguyên cấu trúc để giao diện trải phẳng.
 * Theo yêu cầu bàn giao của Codex: bảng theo cỡ (MLM, VUN4) giữ nguyên; mâu thuẫn nguồn hiện riêng; năng lực đúc ly tâm chung
 * của xưởng VUHŽ tách khỏi thông số trục cán (không phải giới hạn đặt hàng riêng).
 */
const fs = require('node:fs');
const path = require('node:path');
const { loadTranslations, translateDeep } = require('./lib/display-translations.js');

const root = path.resolve(__dirname, '..');
const input = path.join(root, 'database', 'catalogs', 'steel', 'steel-equipment', 'products.json');
const brandsInput = path.join(root, 'database', '_system', 'brands.json');
const output = path.join(root, 'app', 'steel-equipment-data.js');

// Phân nhóm điều hướng theo nơi lắp đặt / công đoạn nêu trong mô tả nguồn của từng dòng (không phải thông số kỹ thuật).
const AREA = {
  'vuhz-electromagnetic-mold-level-measuring-system': 'continuous-casting',
  'vuhz-stopper-rod-drive': 'continuous-casting',
  'vuhz-wire-and-cored-wire-feeders': 'metal-treatment',
  'vuhz-mawis-treatment-station': 'metal-treatment',
  'vuhz-purging-plug-testing-equipment': 'metal-treatment',
  'vuhz-gas-regulation-control-systems': 'metal-treatment',
  'vuhz-roller-conveyors-rolling-mills': 'rolling',
  'vuhz-cooling-beds-rolling-mills': 'rolling',
  'vuhz-special-rolled-sections': 'rolling',
  'vuhz-centrifugal-reduction-sizing-rolls': 'rolling'
};
const LIFTED = new Set(['catalogue_size_table', 'catalogue_size_table_note', 'centrifugal_casting_capabilities', 'product_level']);
const CONFLICT = /mâu thuẫn|khác nhau|xung đột|Ba nguồn|hai nguồn/i;

// Tên đoạn đường dẫn trong câu báo mâu thuẫn (khóa không có trong bảng → đổi "_" thành khoảng trắng).
const TRAIL_LABELS = {
  measurement_ranges: 'dải đo',
  slab_min_100x600_or_bloom_min_260x350_mm: 'khuôn slab ≥ 100 × 600 mm hoặc bloom ≥ 260 × 350 mm',
  bloom_min_200x200_mm: 'khuôn bloom ≥ 200 × 200 mm',
  typical_mm: 'dải đo điển hình'
};
const trailLabel = (key) => TRAIL_LABELS[key] || String(key).replace(/_/g, ' ');

// Trường "<tên>_by_source" (cùng một thông số, mỗi nguồn hãng ghi khác nhau) → câu mô tả mâu thuẫn để hiện riêng.
// Dấu dẫn nguồn ⟦cite|url|trang⟧: app đổi thành số [n] khớp mục Nguồn dữ liệu (tên file trong dữ liệu → URL nguồn của bản ghi).
const citeMark = (s, recordSources) => {
  const src = (recordSources || []).find((r) => r.url && s.source && r.url.split('#')[0].endsWith('/' + s.source));
  return src ? `⟦cite|${src.url}|${s.page ?? ''}⟧` : ` (${[s.source, s.page ? `tr. ${s.page}` : '', s.revision].filter(Boolean).join(', ')})`;
};
function sourceConflicts(value, trail = [], recordSources = []) {
  if (!value || typeof value !== 'object') return [];
  if (Array.isArray(value)) return value.flatMap((item) => sourceConflicts(item, trail, recordSources));
  return Object.entries(value).flatMap(([key, v]) => {
    if (/_by_source$/.test(key) && Array.isArray(v) && v.length > 1) {
      const parts = v.map((s) => `${Number.isFinite(s.min) ? `${s.min}–${s.max}` : JSON.stringify(s.value ?? s)}${/_mm$/.test(key.replace(/_by_source$/, '')) ? ' mm' : ''}${citeMark(s, recordSources)}`);
      const what = [...trail, key.replace(/_by_source$/, '')].map(trailLabel).join(' › ');
      return [`Nguồn hãng ghi khác nhau cho ${what}: ${parts.join(' và ')}; cần VUHŽ xác nhận trước khi chọn.`];
    }
    return sourceConflicts(v, [...trail, key], recordSources);
  });
}

function supplyType(spec) {
  if (spec.catalogue_size_table && Array.isArray(spec.catalogue_size_table.rows) && spec.catalogue_size_table.rows.length) return 'catalogue-table';
  const custom = spec.product_level === 'engineered-system' || /customer|tailor|individual/i.test(String(spec.design_basis || ''));
  return custom ? 'project-specific' : 'published-ranges';
}

function buildSteelEquipmentData({ write = true } = {}) {
  const records = JSON.parse(fs.readFileSync(input, 'utf8'));
  const brandLabels = new Map(JSON.parse(fs.readFileSync(brandsInput, 'utf8')).map((brand) => [brand.id, brand.label]));
  const products = records.map((record) => {
    const spec = record.specifications || {};
    const table = spec.catalogue_size_table && Array.isArray(spec.catalogue_size_table.rows) ? spec.catalogue_size_table : null;
    const image = (record.images || [])[0];
    const notes = Array.isArray(record.notes) ? record.notes : [];
    return {
      id: record.id,
      name: record.name,
      brand: brandLabels.get(record.brandId) || record.brandId,
      model: record.model || '',
      description: record.description || '',
      status: record.status,
      stock_status: 'Chưa xác nhận tồn kho',
      area: AREA[record.id] || '',
      supply_type: supplyType(spec),
      size_table: table ? { page: table.page ?? null, source_format: table.source_format || '', columns: table.columns, rows: table.rows } : null,
      size_table_note: spec.catalogue_size_table_note || '',
      workshop_capabilities: spec.centrifugal_casting_capabilities || null,
      conflicts: [...sourceConflicts(spec, [], record.sources), ...notes.filter((note) => CONFLICT.test(note))],
      notes: notes.filter((note) => !CONFLICT.test(note)),
      applications: Array.isArray(record.applications) ? record.applications : [],
      spec: Object.fromEntries(Object.entries(spec).filter(([key]) => !LIFTED.has(key))),
      image: image ? (image.file || image.url || null) : null,
      sources: (record.sources || []).map((source) => ({ title: source.title, url: source.url || null, page: source.page ?? null, notes: source.notes || '' })),
      updated_at: record.updatedAt || null
    };
  });
  const data = {
    version: `${records.map((r) => r.updatedAt || '').sort().pop() || 'unknown'}-database`,
    generated_from: 'database/catalogs/steel/steel-equipment/products.json',
    products
  };
  // Bản dịch hiển thị tiếng Việt (translations.vi.json cạnh products.json); products.json giữ nguyên văn làm gốc.
  const dataVi = translateDeep(data, loadTranslations(path.dirname(input))).result;
  const javascript = `(function(root){'use strict';\nroot.STEEL_EQUIPMENT_DATA=${JSON.stringify(dataVi, null, 2)};\n})(typeof window!=='undefined'?window:globalThis);\n`;
  if (write) fs.writeFileSync(output, javascript, 'utf8');
  return { input, output, data: dataVi, javascript };
}

if (require.main === module) {
  const result = buildSteelEquipmentData();
  console.log(`Built ${path.relative(root, result.output)} from ${result.data.products.length} database products.`);
}

module.exports = { buildSteelEquipmentData };
