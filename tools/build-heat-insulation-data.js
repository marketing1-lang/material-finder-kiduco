'use strict';

/*
 * Dựng dữ liệu app cho nhóm "Vật liệu cách nhiệt" (6 dòng, hàng KIDUCO) từ database (một chiều: database → app).
 *   node tools/build-heat-insulation-data.js
 * Nguồn: database/catalogs/insulation/<danh mục>/products.json → app/heat-insulation-data.js
 *   window.HEAT_INSULATION_DATA (toàn bộ) + một biến theo dòng (menu đếm số mã, app.js kích hoạt dòng).
 * Thiết kế: docs/superpowers/specs/2026-11-26-heat-insulation-app-design.md. Không sửa tay file sinh.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const CATALOGS = path.join(ROOT, 'database', 'catalogs', 'insulation');
const OUTPUT = path.join(ROOT, 'app', 'heat-insulation-data.js');
const LINES = {
  'heat-resistant-fabric': { line: 'heat_resistant_fabric', global: 'HEAT_INSULATION_FABRIC_DATA' },
  'fiber-tape': { line: 'fiber_tape', global: 'HEAT_INSULATION_TAPE_DATA' },
  'insulation-rope': { line: 'insulation_rope', global: 'HEAT_INSULATION_ROPE_DATA' },
  'insulation-sleeve': { line: 'insulation_sleeve', global: 'HEAT_INSULATION_SLEEVE_DATA' },
  'sight-glass': { line: 'sight_glass', global: 'HEAT_INSULATION_GLASS_DATA' },
  'insulation-jacket': { line: 'insulation_jacket', global: 'HEAT_INSULATION_JACKET_DATA' }
};
const MATERIAL_LABELS = { fiberglass: 'Sợi thủy tinh', silica: 'Silica', ceramic: 'Sợi gốm (ceramic)', glass: 'Kính chịu nhiệt', mixed: 'Nhiều loại (thủy tinh / gốm / silica)' };
const COATING_LABELS = { none: 'Không phủ', silicone: 'Phủ silicone', aluminum: 'Phủ nhôm', vermiculite: 'Phủ vermiculite', adhesive: 'Một mặt keo dính', options: 'Nhiều lựa chọn lớp phủ' };

function buildHeatInsulationData({ write = true } = {}) {
  const products = [];
  for (const [category, { line }] of Object.entries(LINES)) {
    const label = JSON.parse(fs.readFileSync(path.join(CATALOGS, category, 'category.json'), 'utf8')).label;
    for (const r of JSON.parse(fs.readFileSync(path.join(CATALOGS, category, 'products.json'), 'utf8'))) {
      const s = r.specifications;
      const src = r.sources[0];
      const cite = { title: src.title, url: src.url, pdf_page: null, printed_page: null };
      products.push({
        id: r.id,
        line,
        category_label: label,
        name: r.name,
        page_title: r.model,
        brand: 'KIDUCO',
        description: r.description,
        status: r.status,
        stock_status: 'Có trên website KIDUCO',
        material: s.material,
        coating: s.coating || 'none',
        form: s.form || null,
        temp_continuous_max_c: s.temp_continuous_max_c,
        temperature_limits: s.temperature_limits,
        published: s.published || null,
        features: s.features,
        applications: r.applications,
        tables: s.catalogue_tables.filter((t) => t.rows.length),
        notes: [...r.notes, s.data_authority_note],
        omissions: s.omissions,
        image: (r.images[0] || {}).url || null,
        cite,
        sources: r.sources.map((x) => ({ title: x.title, url: x.url, page: x.page, notes: x.notes }))
      });
    }
  }
  const data = {
    generated_from: 'database/catalogs/insulation/*/products.json',
    design: 'docs/superpowers/specs/2026-11-26-heat-insulation-app-design.md',
    material_labels: MATERIAL_LABELS,
    coating_labels: COATING_LABELS,
    lines: Object.fromEntries(Object.values(LINES).map(({ line, global }) => [line, global])),
    products
  };
  if (write) {
    const perLine = Object.values(LINES).map(({ line, global }) => `window.${global} = { products: window.HEAT_INSULATION_DATA.products.filter((p) => p.line === '${line}') };`).join('\n');
    fs.writeFileSync(OUTPUT, `/* Sinh tự động từ database — không sửa tay. node tools/build-heat-insulation-data.js */\nwindow.HEAT_INSULATION_DATA = ${JSON.stringify(data)};\n${perLine}\n`, 'utf8');
  }
  return data;
}

if (require.main === module) {
  const data = buildHeatInsulationData();
  console.log(`${data.products.length} mã vật liệu chịu nhiệt → ${path.relative(ROOT, OUTPUT)} (${(fs.statSync(OUTPUT).size / 1024).toFixed(0)} KB)`);
}

module.exports = { buildHeatInsulationData, LINES };
