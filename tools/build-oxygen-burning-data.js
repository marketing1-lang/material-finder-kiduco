'use strict';

/*
 * Dựng dữ liệu app cho dòng "Thiết bị đốt oxy & An toàn oxy" từ database (một chiều: database → app).
 *   node tools/build-oxygen-burning-data.js
 * Nguồn: database/catalogs/steel/oxygen-burning-equipment/products.json  →  app/oxygen-burning-data.js (window.OXYGEN_BURNING_DATA)
 * Không sửa tay app/oxygen-burning-data.js. Thông số hãng không công bố giữ null / để trống, không suy đoán.
 * Ảnh: images[0].file (lưu trong app/assets/oxygen-burning/, được build-standalone-html.js nhúng vào HTML) hoặc images[0].url.
 */
const fs = require('node:fs');
const path = require('node:path');
const { loadTranslations, translateDeep } = require('./lib/display-translations.js');

const root = path.resolve(__dirname, '..');
const input = path.join(root, 'database', 'catalogs', 'steel', 'oxygen-burning-equipment', 'products.json');
const brandsInput = path.join(root, 'database', '_system', 'brands.json');
const output = path.join(root, 'app', 'oxygen-burning-data.js');

// Các trường đã đưa ra ngoài (khỏi phần "thông số khác") để không lặp trong hộp chi tiết.
const LIFTED = new Set(['equipment_family', 'equipment_type', 'model', 'features', 'configurations']);
const list = (value) => (Array.isArray(value) ? value : value == null || value === '' ? [] : [value]);
const unique = (values) => [...new Set(values.filter((value) => value != null && value !== ''))];

function buildOxygenBurningData({ write = true } = {}) {
  const records = JSON.parse(fs.readFileSync(input, 'utf8'));
  const brandLabels = new Map(JSON.parse(fs.readFileSync(brandsInput, 'utf8')).map((brand) => [brand.id, brand.label]));
  const products = records.map((record) => {
    const spec = record.specifications || {};
    const configurations = Array.isArray(spec.configurations) ? spec.configurations : [];
    const pressure = Number.isFinite(spec.working_pressure_max_bar) ? spec.working_pressure_max_bar
      : Number.isFinite(spec.input_pressure_max_bar) ? spec.input_pressure_max_bar : null;
    const image = (record.images || [])[0];
    const other = Object.fromEntries(Object.entries(spec).filter(([key]) => !LIFTED.has(key)));
    return {
      id: record.id,
      name: record.name,
      brand: brandLabels.get(record.brandId) || record.brandId,
      model: spec.model || record.model || '',
      equipment_type: spec.equipment_type || '',
      description: record.description || '',
      status: record.status,
      stock_status: 'Chưa xác nhận tồn kho',
      pressure_max_bar: pressure,
      // Đầu nối DIN EN 560 và dải cỡ ống thổi: gộp từ danh sách chung và từng cấu hình (bảng hãng).
      // Chuẩn hóa về ký hiệu ren (vd. "G 3/4 inlet" → "G 3/4") để lọc theo đầu nối.
      connections: unique([...list(spec.connection_options), ...list(spec.connections), ...configurations.flatMap((row) => [row.connection, row.connection_a1, row.connection_a2])]
        .map((value) => (String(value ?? '').match(/^G\s+(\d+\s+\d+\/\d+|\d+\/\d+|\d+)/) || [])[0]).filter(Boolean)),
      pipe_ranges: unique([...list(spec.lance_pipe_range), ...configurations.map((row) => row.lance_pipe_range)]),
      features: list(spec.features),
      applications: Array.isArray(record.applications) ? record.applications : [],
      configurations,
      spec: other,
      image: image ? (image.file || image.url || null) : null,
      image_page_url: image ? image.pageUrl || null : null,
      sources: (record.sources || []).map((source) => ({ title: source.title, url: source.url || null, page: source.page ?? null })),
      notes: Array.isArray(record.notes) ? record.notes : [],
      updated_at: record.updatedAt || null
    };
  });
  const data = {
    version: `${records.map((r) => r.updatedAt || '').sort().pop() || 'unknown'}-database`, // ổn định: chỉ đổi khi dữ liệu đổi
    generated_from: 'database/catalogs/steel/oxygen-burning-equipment/products.json',
    products
  };
  // Bản dịch hiển thị tiếng Việt (translations.vi.json cạnh products.json); products.json giữ nguyên văn làm gốc.
  const dataVi = translateDeep(data, loadTranslations(path.dirname(input))).result;
  const javascript = `(function(root){'use strict';\nroot.OXYGEN_BURNING_DATA=${JSON.stringify(dataVi, null, 2)};\n})(typeof window!=='undefined'?window:globalThis);\n`;
  if (write) fs.writeFileSync(output, javascript, 'utf8');
  return { input, output, data: dataVi, javascript };
}

if (require.main === module) {
  const result = buildOxygenBurningData();
  console.log(`Built ${path.relative(root, result.output)} from ${result.data.products.length} database products.`);
}

module.exports = { buildOxygenBurningData };
