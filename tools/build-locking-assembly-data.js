'use strict';

/*
 * Build một chiều: database/catalogs/industrial/locking-assembly/products.json
 * → app/locking-assembly-data.js (window.LOCKING_ASSEMBLY_DATA).
 * Không sửa tay file runtime. Giá trị hãng chưa công bố giữ null.
 */
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const input = path.join(root, 'database', 'catalogs', 'industrial', 'locking-assembly', 'products.json');
const brandsInput = path.join(root, 'database', '_system', 'brands.json');
const output = path.join(root, 'app', 'locking-assembly-data.js');
const NUMBER_FIELDS = ['shaft_min_mm', 'shaft_max_mm', 'torque_min_nm', 'torque_max_nm', 'temp_min_c', 'temp_max_c'];

function buildLockingAssemblyData({ write = true } = {}) {
  const records = JSON.parse(fs.readFileSync(input, 'utf8'));
  const brandLabels = new Map(JSON.parse(fs.readFileSync(brandsInput, 'utf8')).map(brand => [brand.id, brand.label]));
  const products = records.map(record => {
    const spec = record.specifications || {};
    const product = {
      id: record.id,
      name: record.name,
      brand: spec.brand || brandLabels.get(record.brandId) || record.brandId,
      model: spec.model || record.model || '',
      series: spec.series || '',
      assembly_type: spec.assembly_type || '',
      configuration: spec.configuration || '',
      centering: spec.centering || '',
      connection_type: spec.connection_type || '',
      description: record.description || '',
      axial_hub_shift: typeof spec.axial_hub_shift === 'boolean' ? spec.axial_hub_shift : null,
      features: Array.isArray(spec.features) ? spec.features : [],
      materials: Array.isArray(spec.materials) ? spec.materials : [],
      standards: Array.isArray(spec.standards) ? spec.standards : [],
      applications: Array.isArray(record.applications) ? record.applications : [],
      status: record.status,
      stock_status: 'Chưa xác nhận tồn kho'
    };
    for (const key of NUMBER_FIELDS) product[key] = Number.isFinite(spec[key]) ? spec[key] : null;
    // Mỗi dòng của values: [trục từ, trục đến, mô-men] của đúng cỡ đó — bộ lọc xét trục và mô-men trên cùng một cỡ.
    product.size_tables = Array.isArray(spec.size_tables) ? spec.size_tables : [];
    const image = (record.images || [])[0];
    product.image = image ? (image.file || image.url || null) : null;
    product.image_page_url = image ? (image.pageUrl || null) : null;
    product.sources = (record.sources || []).map(source => ({
      title: source.title,
      url: source.url || null,
      document: source.document || null,
      page: source.page ?? null
    }));
    product.notes = Array.isArray(record.notes) ? record.notes : [];
    product.updated_at = record.updatedAt || null;
    return product;
  });
  const data = {
    version: `${records.map(record => record.updatedAt || '').sort().pop() || 'unknown'}-database`,
    generated_from: 'database/catalogs/industrial/locking-assembly/products.json',
    products
  };
  const javascript = `(function(root){'use strict';\nroot.LOCKING_ASSEMBLY_DATA=${JSON.stringify(data, null, 2)};\n})(typeof window!=='undefined'?window:globalThis);\n`;
  if (write) fs.writeFileSync(output, javascript, 'utf8');
  return { input, output, data, javascript };
}

if (require.main === module) {
  const result = buildLockingAssemblyData();
  console.log(`Built ${path.relative(root, result.output)} from ${result.data.products.length} database products.`);
}

module.exports = { buildLockingAssemblyData };
