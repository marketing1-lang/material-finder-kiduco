'use strict';

/*
 * Dựng dữ liệu app cho dòng "Cáp xích công nghiệp" từ database (một chiều: database → app).
 *   node tools/build-cable-drag-chain-data.js
 * Nguồn: database/catalogs/industrial/cable-drag-chain/products.json  →  app/cable-drag-chain-data.js (window.CABLE_DRAG_CHAIN_DATA)
 * Không sửa tay app/cable-drag-chain-data.js. Thông số hãng không công bố giữ null, không suy đoán.
 * Gồm hai nhóm: cáp xích dẫn cáp (CKS) và xích tải (Kasin) — phân biệt bằng specifications.product_family.
 */
const fs = require('node:fs');
const path = require('node:path');
const { loadTranslations, translateDeep } = require('./lib/display-translations.js');

const root = path.resolve(__dirname, '..');
const input = path.join(root, 'database', 'catalogs', 'industrial', 'cable-drag-chain', 'products.json');
const brandsInput = path.join(root, 'database', '_system', 'brands.json');
const output = path.join(root, 'app', 'cable-drag-chain-data.js');

// Các trường đã đưa ra ngoài (khỏi phần "thông số khác") để không lặp trong hộp chi tiết.
const LIFTED = new Set(['product_family', 'series_family', 'series_family_label', 'variant_type', 'variant_type_label', 'chain_type', 'chain_type_label',
  'configurations', 'radius_table', 'bending_radii_mm', 'inner_height_mm', 'inner_width_min_mm', 'inner_width_max_mm', 'speed_max_m_s',
  'temp_min_c', 'temp_max_c', 'pitch_mm', 'pitch_min_mm', 'pitch_max_mm', 'material', 'materials', 'material_as_published']);
const finite = (value) => (Number.isFinite(value) ? value : null);

function buildCableDragChainData({ write = true } = {}) {
  const records = JSON.parse(fs.readFileSync(input, 'utf8'));
  const brandLabels = new Map(JSON.parse(fs.readFileSync(brandsInput, 'utf8')).map((brand) => [brand.id, brand.label]));
  const products = records.map((record) => {
    const spec = record.specifications || {};
    const configurations = Array.isArray(spec.configurations) ? spec.configurations : [];
    const pitches = configurations.map((row) => row.pitch_mm).filter(Number.isFinite);
    const strengths = configurations.map((row) => row.ultimate_tensile_strength_kn).filter(Number.isFinite);
    const image = (record.images || [])[0];
    return {
      id: record.id,
      name: record.name,
      brand: brandLabels.get(record.brandId) || record.brandId,
      model: record.model || '',
      family: spec.product_family || '',
      series: spec.series_family || spec.chain_type || '',
      series_label: spec.series_family_label || spec.chain_type_label || '',
      variant: spec.variant_type || '',
      variant_label: spec.variant_type_label || '',
      description: record.description || '',
      status: record.status,
      stock_status: 'Chưa xác nhận tồn kho',
      material: spec.material || (Array.isArray(spec.materials) ? spec.materials.join(', ') : ''),
      material_as_published: spec.material_as_published || '',
      inner_height_mm: finite(spec.inner_height_mm),
      inner_width_min_mm: finite(spec.inner_width_min_mm),
      inner_width_max_mm: finite(spec.inner_width_max_mm),
      bending_radii_mm: Array.isArray(spec.bending_radii_mm) ? spec.bending_radii_mm : [],
      speed_max_m_s: finite(spec.speed_max_m_s),
      temp_min_c: finite(spec.temp_min_c),
      temp_max_c: finite(spec.temp_max_c),
      // Bước xích: giá trị đơn (X348/X678) hoặc dải theo bảng cấu hình (xích cào, xích gầu tải).
      pitch_min_mm: finite(spec.pitch_mm) ?? finite(spec.pitch_min_mm) ?? (pitches.length ? Math.min(...pitches) : null),
      pitch_max_mm: finite(spec.pitch_mm) ?? finite(spec.pitch_max_mm) ?? (pitches.length ? Math.max(...pitches) : null),
      tensile_strength_max_kn: finite(spec.tensile_strength_avg_kn) ?? finite(spec.ultimate_tensile_strength_max_kn) ?? (strengths.length ? Math.max(...strengths) : null),
      configurations,
      radius_table: Array.isArray(spec.radius_table) ? spec.radius_table : [],
      applications: Array.isArray(record.applications) ? record.applications : [],
      spec: Object.fromEntries(Object.entries(spec).filter(([key]) => !LIFTED.has(key))),
      image: image ? (image.file || image.url || null) : null,
      sources: (record.sources || []).map((source) => ({ title: source.title, url: source.url || null, page: source.page ?? null })),
      notes: Array.isArray(record.notes) ? record.notes : [],
      updated_at: record.updatedAt || null
    };
  });
  const data = {
    version: `${records.map((r) => r.updatedAt || '').sort().pop() || 'unknown'}-database`,
    generated_from: 'database/catalogs/industrial/cable-drag-chain/products.json',
    products
  };
  // Bản dịch hiển thị tiếng Việt (translations.vi.json cạnh products.json); products.json giữ nguyên văn làm gốc.
  const dataVi = translateDeep(data, loadTranslations(path.dirname(input))).result;
  const javascript = `(function(root){'use strict';\nroot.CABLE_DRAG_CHAIN_DATA=${JSON.stringify(dataVi, null, 2)};\n})(typeof window!=='undefined'?window:globalThis);\n`;
  if (write) fs.writeFileSync(output, javascript, 'utf8');
  return { input, output, data: dataVi, javascript };
}

if (require.main === module) {
  const result = buildCableDragChainData();
  console.log(`Built ${path.relative(root, result.output)} from ${result.data.products.length} database products.`);
}

module.exports = { buildCableDragChainData };
