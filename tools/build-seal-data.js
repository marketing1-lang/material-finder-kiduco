'use strict';

/*
 * Dựng dữ liệu app cho dòng "Phớt làm kín" từ database (một chiều: database → app).
 *   node tools/build-seal-data.js
 * Nguồn: database/catalogs/sealing/seal/products.json  →  app/seal-data.js (window.SEAL_DATA)
 * Không sửa tay app/seal-data.js. Thông số hãng không công bố giữ null, không suy đoán.
 * Ảnh: images[0].file (ảnh lưu trong app/assets/seal/, được build-standalone-html.js nhúng vào HTML) hoặc images[0].url.
 */
const fs = require('node:fs');
const path = require('node:path');
const { loadTranslations, translateDeep } = require('./lib/display-translations.js');

const root = path.resolve(__dirname, '..');
const input = path.join(root, 'database', 'catalogs', 'sealing', 'seal', 'products.json');
const output = path.join(root, 'app', 'seal-data.js');

const NUMBER_FIELDS = ['temp_min_c', 'temp_max_c', 'surface_speed_max_m_s', 'speed_max_rpm', 'pressure_max_bar', 'vacuum_max_mm_hg', 'shaft_min_mm', 'shaft_max_mm', 'runout_max_mm', 'axial_motion_mm'];
const LIST_FIELDS = ['materials', 'applications', 'features', 'media'];

function buildSealData({ write = true } = {}) {
  const records = JSON.parse(fs.readFileSync(input, 'utf8'));
  const products = records.map((record) => {
    const spec = record.specifications || {};
    const product = {
      id: record.id,
      name: record.name,
      brand: spec.brand || record.brandId,
      model: spec.model || record.model || '',
      seal_family: spec.seal_family || '',
      seal_type: spec.seal_type || '',
      configuration: spec.configuration || '',
      description: record.description || '',
      status: record.status,
      stock_status: 'Chưa xác nhận tồn kho'
    };
    for (const key of NUMBER_FIELDS) product[key] = Number.isFinite(spec[key]) ? spec[key] : null;
    for (const key of LIST_FIELDS) product[key] = Array.isArray(spec[key]) ? spec[key] : (key === 'applications' && Array.isArray(record.applications) ? record.applications : []);
    const image = (record.images || [])[0];
    product.image = image ? (image.file || image.url || null) : null;
    product.image_page_url = image ? image.pageUrl || null : null;
    product.sources = (record.sources || []).map((source) => ({ title: source.title, url: source.url, page: source.page ?? null }));
    product.notes = record.notes || [];
    product.updated_at = record.updatedAt || null;
    return product;
  });
  const data = {
    version: (records.map((r) => r.updatedAt || '').sort().pop() || 'unknown') + '-database', // ổn định: chỉ đổi khi dữ liệu đổi
    generated_from: 'database/catalogs/sealing/seal/products.json',
    products
  };
  // Bản dịch hiển thị tiếng Việt (translations.vi.json cạnh products.json); products.json giữ nguyên văn làm gốc.
  const dataVi = translateDeep(data, loadTranslations(path.dirname(input))).result;
  const javascript = `(function(root){'use strict';\nroot.SEAL_DATA=${JSON.stringify(dataVi, null, 2)};\n})(typeof window!=='undefined'?window:globalThis);\n`;
  if (write) fs.writeFileSync(output, javascript, 'utf8');
  return { input, output, data: dataVi, javascript };
}

if (require.main === module) {
  const result = buildSealData();
  console.log(`Built ${path.relative(root, result.output)} from ${result.data.products.length} database products.`);
}

module.exports = { buildSealData };
