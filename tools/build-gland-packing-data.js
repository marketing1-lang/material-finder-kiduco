'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const input = path.join(root, 'database', 'catalogs', 'sealing', 'gland-packing', 'products.json');
const output = path.join(root, 'app', 'gland-packing-data.js');

function nullable(value) {
  return Number.isFinite(value) ? value : null;
}

function buildGlandPackingData({ write = true } = {}) {
  const records = JSON.parse(fs.readFileSync(input, 'utf8'));
  const sourceMap = new Map();

  for (const record of records) {
    for (const source of record.sources) {
      const existing = sourceMap.get(source.id);
      if (existing && existing.url !== source.url) {
        throw new Error(`Source id ${source.id} points to multiple URLs`);
      }
      sourceMap.set(source.id, {
        id: source.id,
        title: source.title,
        url: source.url,
        page: source.page ?? null,
        scope: source.scope || `Nguồn kỹ thuật chính thức cho ${record.name}`
      });
    }
  }

  const products = records.map(record => {
    const spec = record.specifications;
    return {
      id: record.id,
      brand: record.brandLabel,
      country: record.country,
      name: record.name,
      style: `${record.model} — ${record.description}`,
      family: spec.family || 'Chưa xác minh',
      material_structure: spec.materialStructure || 'Chưa xác minh',
      lubricant: spec.lubricant || 'Không công bố',
      temp_min_c: nullable(spec.tempMinC),
      temp_max_c: nullable(spec.tempMaxC),
      temp_steam_c: nullable(spec.tempSteamC),
      pressure_valves_bar: nullable(spec.pressureValvesBar),
      pressure_pumps_bar: nullable(spec.pressurePumpsBar),
      pressure_reciprocating_bar: nullable(spec.pressureReciprocatingBar),
      pressure_rotating_equipment_bar: nullable(spec.pressureRotatingEquipmentBar),
      pressure_dynamic_bar: nullable(spec.pressureDynamicBar),
      speed_max_ms: nullable(spec.speedMaxMs),
      speed_pumps_ms: nullable(spec.speedPumpsMs),
      speed_reciprocating_ms: nullable(spec.speedReciprocatingMs),
      speed_rotating_equipment_ms: nullable(spec.speedRotatingEquipmentMs),
      ph_min: nullable(spec.phMin),
      ph_max: nullable(spec.phMax),
      cross_sections_mm: Array.isArray(spec.crossSectionsMm) ? spec.crossSectionsMm : [],
      mediums: Array.isArray(spec.mediums) ? spec.mediums : [],
      applications: record.applications,
      features: Array.isArray(spec.features) ? spec.features : [],
      standards: Array.isArray(spec.standards) ? spec.standards : [],
      stock_status: 'Chưa xác nhận tồn kho',
      source_ids: record.sources.map(source => source.id),
      spec_mode: spec.specMode || 'Chưa xác minh',
      // Ảnh từ web hãng (url) hoặc ảnh cắt từ PDF hãng (file trong app/assets/, được nhúng vào HTML khi build).
      image_url: record.images?.[0]?.url || record.images?.[0]?.file || null,
      image_page_url: record.images?.[0]?.pageUrl || null,
      image_page: record.images?.[0]?.page ?? null,
      status: record.status,
      notes: record.notes || [],
      updated_at: record.updatedAt
    };
  });

  const data = {
    version: '2026-11-17-official-source-repair',
    generated_from: 'database/catalogs/sealing/gland-packing/products.json',
    sources: [...sourceMap.values()],
    products
  };
  const javascript = `(function(root){'use strict';\nroot.GLAND_PACKING_DATA=${JSON.stringify(data, null, 2)};\n})(typeof window!=='undefined'?window:globalThis);\n`;
  if (write) fs.writeFileSync(output, javascript, 'utf8');
  return { input, output, data, javascript };
}

if (require.main === module) {
  const result = buildGlandPackingData();
  console.log(`Built ${path.relative(root, result.output)} from ${result.data.products.length} database products and ${result.data.sources.length} sources.`);
}

module.exports = { buildGlandPackingData };
