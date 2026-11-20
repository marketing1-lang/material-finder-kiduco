'use strict';

/*
 * Dựng dữ liệu app cho dòng "Thiết bị thủy lực & Bôi trơn luyện kim" (Evertz Hydrotechnik) từ database (một chiều).
 *   node tools/build-steel-hydraulics-data.js
 * Nguồn: database/catalogs/steel/steel-hydraulics-metallurgy/products.json  →  app/steel-hydraulics-data.js (window.STEEL_HYDRAULICS_DATA)
 * Không sửa tay app/steel-hydraulics-data.js. Giá trị hãng không công bố giữ null / để trống, không suy đoán.
 * Hai mức dữ liệu: dòng/hệ thống chính hãng (record_level "product-family") và mã phụ tùng KIDUCO công bố ("part-number").
 */
const fs = require('node:fs');
const path = require('node:path');
const { loadTranslations, translateDeep } = require('./lib/display-translations.js');

const root = path.resolve(__dirname, '..');
const input = path.join(root, 'database', 'catalogs', 'steel', 'steel-hydraulics-metallurgy', 'products.json');
const brandsInput = path.join(root, 'database', '_system', 'brands.json');
const output = path.join(root, 'app', 'steel-hydraulics-data.js');

// Các trường đã đưa ra ngoài (khỏi phần "thông số khác") để không lặp trong hộp chi tiết.
const LIFTED = new Set(['record_level', 'equipment_family', 'equipment_type', 'nominal_sizes', 'nominal_size', 'control_medium', 'activation',
  'spray_medium', 'target_processes', 'published_limits', 'published_switching_limits', 'data_authority', 'reference_installations']);
const list = (value) => (Array.isArray(value) ? value : value == null || value === '' ? [] : [value]);
const unique = (values) => [...new Set(values.filter((value) => value != null && value !== ''))];
const dnOrder = (value) => Number(String(value).replace(/\D+/g, '')) || 0;

function buildSteelHydraulicsData({ write = true } = {}) {
  const records = JSON.parse(fs.readFileSync(input, 'utf8'));
  const brandLabels = new Map(JSON.parse(fs.readFileSync(brandsInput, 'utf8')).map((brand) => [brand.id, brand.label]));
  const products = records.map((record) => {
    const spec = record.specifications || {};
    const image = (record.images || [])[0];
    // Giới hạn công bố theo từng nguồn (trang hiện hành / brochure 2020) giữ nguyên từng dòng, không gộp.
    const limits = [...list(spec.published_limits), ...list(spec.published_switching_limits)].map((row) => ({
      source: row.source || '',
      pitch_min_exclusive_mm: Number.isFinite(row.pitch_min_exclusive_mm) ? row.pitch_min_exclusive_mm : null,
      switching_frequency_max_hz: Number.isFinite(row.switching_frequency_max_hz) ? row.switching_frequency_max_hz : Number.isFinite(row.max_hz) ? row.max_hz : null,
      qualifier: row.qualifier || ''
    }));
    return {
      id: record.id,
      name: record.name,
      brand: brandLabels.get(record.brandId) || record.brandId,
      model: record.model || '',
      record_level: spec.record_level || '',
      family: spec.equipment_family || '',
      equipment_type: spec.equipment_type || '',
      description: record.description || '',
      status: record.status,
      stock_status: 'Chưa xác nhận tồn kho',
      data_authority: spec.data_authority || '',
      nominal_sizes: unique([...list(spec.nominal_sizes), ...list(spec.nominal_size)]).sort((a, b) => dnOrder(a) - dnOrder(b)),
      control_medium: spec.control_medium || '',
      activation: list(spec.activation),
      spray_media: list(spec.spray_medium),
      processes: list(spec.target_processes),
      limits,
      // Dự án tham chiếu hãng công bố (brochure 2020): ví dụ áp dụng, không phải giới hạn sản phẩm.
      references: list(spec.reference_installations),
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
    generated_from: 'database/catalogs/steel/steel-hydraulics-metallurgy/products.json',
    products
  };
  // Bản dịch hiển thị tiếng Việt (translations.vi.json cạnh products.json); products.json giữ nguyên văn làm gốc.
  const dataVi = translateDeep(data, loadTranslations(path.dirname(input))).result;
  const javascript = `(function(root){'use strict';\nroot.STEEL_HYDRAULICS_DATA=${JSON.stringify(dataVi, null, 2)};\n})(typeof window!=='undefined'?window:globalThis);\n`;
  if (write) fs.writeFileSync(output, javascript, 'utf8');
  return { input, output, data: dataVi, javascript };
}

if (require.main === module) {
  const result = buildSteelHydraulicsData();
  console.log(`Built ${path.relative(root, result.output)} from ${result.data.products.length} database products.`);
}

module.exports = { buildSteelHydraulicsData };
