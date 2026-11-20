'use strict';

/*
 * Dựng dữ liệu app cho dòng "Khớp nối Cardan" từ database (một chiều: database → app).
 *   node tools/build-cardan-shaft-data.js
 * Nguồn: database/catalogs/industrial/cardan-shaft/products.json  →  app/cardan-shaft-data.js (window.CARDAN_SHAFT_DATA)
 * Không sửa tay app/cardan-shaft-data.js. Giá trị hãng không công bố giữ null, không suy đoán.
 * Mô-men: mỗi hãng công bố một loại khác nhau (UJ Tech: Tcs giới hạn chức năng / Tdw mỏi; UB: TD1/TD2; MAUD: mô-men danh định);
 * giữ nguyên loại mô-men kèm theo để hiển thị, không quy đổi giữa các loại.
 */
const fs = require('node:fs');
const path = require('node:path');
const { loadTranslations, translateDeep } = require('./lib/display-translations.js');

const root = path.resolve(__dirname, '..');
const input = path.join(root, 'database', 'catalogs', 'industrial', 'cardan-shaft', 'products.json');
const brandsInput = path.join(root, 'database', '_system', 'brands.json');
const output = path.join(root, 'app', 'cardan-shaft-data.js');

const LIFTED = new Set(['product_level', 'joint_type', 'size_count', 'catalogue_size_table', 'functional_limit_torque_nm', 'fatigue_torque_nm',
  'td1_torque_nm', 'td2_torque_nm', 'nominal_torque_knm', 'max_deflection_angle_deg', 'max_axis_angle_deg', 'flange_diameter_mm', 'swing_diameter_mm',
  'outer_diameter_mm', 'bore_diameter_mm', 'turning_diameter_mm', 'rotation_diameter_mm', 'max_rotation_diameter_mm', 'max_speed_rpm',
  'rating_torque_mk_knm', 'pulsating_torque_mdsch_knm', 'alternating_torque_mdw_knm', 'catalogue_series',
  'length_compensation_mm', 'max_shaft_length_mm']);
const range = (v, scale = 1) => (v && Number.isFinite(v.min) ? { min: v.min * scale, max: v.max * scale } : null);

// Loại mô-men chính để lọc: ưu tiên mô-men giới hạn chức năng (UJ Tech), rồi TD1 (UB), rồi Mk (MAINA), rồi mô-men danh định (MAUD).
function torque(spec) {
  const tcs = range(spec.functional_limit_torque_nm);
  if (tcs) return { kind: 'functional-limit', range: tcs };
  const td1 = range(spec.td1_torque_nm);
  if (td1) return { kind: 'td1', range: td1 };
  const mk = range(spec.rating_torque_mk_knm, 1000);
  if (mk) return { kind: 'mk', range: mk };
  const nominal = range(spec.nominal_torque_knm, 1000);
  if (nominal) return { kind: 'nominal', range: nominal };
  return { kind: null, range: null };
}
// Đường kính quay / mặt bích để hiển thị (giữ đúng tên đại lượng hãng dùng).
function diameter(spec) {
  if (spec.flange_diameter_mm) return { kind: 'flange', range: range(spec.flange_diameter_mm) };
  if (spec.turning_diameter_mm) return { kind: 'turning', range: range(spec.turning_diameter_mm) };
  if (spec.rotation_diameter_mm) return { kind: 'rotation', range: range(spec.rotation_diameter_mm) };
  if (Number.isFinite(spec.max_rotation_diameter_mm)) return { kind: 'rotation', range: { min: null, max: spec.max_rotation_diameter_mm } };
  if (spec.outer_diameter_mm) return { kind: 'outer', range: range(spec.outer_diameter_mm) };
  return { kind: null, range: null };
}

function buildCardanShaftData({ write = true } = {}) {
  const records = JSON.parse(fs.readFileSync(input, 'utf8'));
  const brandLabels = new Map(JSON.parse(fs.readFileSync(brandsInput, 'utf8')).map((brand) => [brand.id, brand.label]));
  const products = records.map((record) => {
    const spec = record.specifications || {};
    const table = spec.catalogue_size_table || null;
    const image = (record.images || [])[0];
    const angle = range(spec.max_deflection_angle_deg) || (Number.isFinite(spec.max_axis_angle_deg) ? { min: null, max: spec.max_axis_angle_deg } : null);
    return {
      id: record.id,
      name: record.name,
      brand: brandLabels.get(record.brandId) || record.brandId,
      model: record.model || '',
      joint_type: spec.joint_type || '',
      product_level: spec.product_level || '',
      description: record.description || '',
      status: record.status,
      stock_status: 'Chưa xác nhận tồn kho',
      torque: torque(spec),
      fatigue_torque_nm: range(spec.fatigue_torque_nm) || range(spec.td2_torque_nm) || range(spec.alternating_torque_mdw_knm, 1000),
      fatigue_kind: spec.fatigue_torque_nm ? 'fatigue' : spec.td2_torque_nm ? 'td2' : spec.alternating_torque_mdw_knm ? 'mdw' : null,
      pulsating_torque_nm: range(spec.pulsating_torque_mdsch_knm, 1000),
      catalogue_series: spec.catalogue_series || '',
      length_compensation_mm: range(spec.length_compensation_mm),
      max_shaft_length_mm: range(spec.max_shaft_length_mm),
      angle_max_deg: angle,
      diameter: diameter(spec),
      bore_diameter_mm: range(spec.bore_diameter_mm),
      max_speed_rpm: range(spec.max_speed_rpm),
      size_count: Number.isFinite(spec.size_count) ? spec.size_count : 0,
      size_table: table ? { page: table.page, columns: table.columns, rows: table.rows } : null,
      applications: Array.isArray(record.applications) ? record.applications : [],
      spec: Object.fromEntries(Object.entries(spec).filter(([key]) => !LIFTED.has(key))),
      image: image ? (image.file || image.url || null) : null,
      sources: (record.sources || []).map((source) => ({ title: source.title, url: source.url || null, page: source.page ?? null, notes: source.notes || '' })),
      notes: Array.isArray(record.notes) ? record.notes : [],
      updated_at: record.updatedAt || null
    };
  });
  const data = {
    version: `${records.map((r) => r.updatedAt || '').sort().pop() || 'unknown'}-database`,
    generated_from: 'database/catalogs/industrial/cardan-shaft/products.json',
    products
  };
  // Bản dịch hiển thị tiếng Việt (translations.vi.json cạnh products.json); products.json giữ nguyên văn làm gốc.
  const dataVi = translateDeep(data, loadTranslations(path.dirname(input))).result;
  const javascript = `(function(root){'use strict';\nroot.CARDAN_SHAFT_DATA=${JSON.stringify(dataVi, null, 2)};\n})(typeof window!=='undefined'?window:globalThis);\n`;
  if (write) fs.writeFileSync(output, javascript, 'utf8');
  return { input, output, data: dataVi, javascript };
}

if (require.main === module) {
  const result = buildCardanShaftData();
  console.log(`Built ${path.relative(root, result.output)} from ${result.data.products.length} database products.`);
}

module.exports = { buildCardanShaftData };
