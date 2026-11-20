'use strict';

/*
 * Dựng dữ liệu app cho dòng "Màng cao su kỹ thuật / màng bơm" (INEM + Garlock) từ database (một chiều: database → app).
 *   node tools/build-rubber-diaphragm-data.js
 * Nguồn: database/catalogs/industrial/rubber-diaphragm/products.json → app/rubber-diaphragm-data.js (window.RUBBER_DIAPHRAGM_DATA)
 * Không sửa tay app/rubber-diaphragm-data.js. Không suy đoán thông số: bảng catalogue, dòng đặt hàng ONE-UP và xung đột nguồn chép nguyên.
 * Hãng bơm (Wilden, ARO, …) chỉ là thuộc tính tương thích của dòng tra mã, không phải hãng sản phẩm.
 */
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const input = path.join(root, 'database', 'catalogs', 'industrial', 'rubber-diaphragm', 'products.json');
const brandsInput = path.join(root, 'database', '_system', 'brands.json');
const output = path.join(root, 'app', 'rubber-diaphragm-data.js');
// Bản dịch hiển thị (nguyên văn tiếng Anh vẫn là gốc trong products.json; app có nút xem nguyên văn).
const translationsInput = path.join(root, 'database', 'catalogs', 'industrial', 'rubber-diaphragm', 'translations.vi.json');

// Nhóm điều hướng theo cấp sản phẩm do nguồn nêu (product_level), không phải thông số.
const KIND = {
  'manufacturer-named family': 'formed-diaphragm',
  'diaphragm sheet material line': 'sheet-material',
  'PTFE diaphragm material and custom formed diaphragm line': 'ptfe-material',
  'industrial pump diaphragm line': 'pump-diaphragm',
  'sanitary pump diaphragm line': 'pump-diaphragm'
};
const LIFTED = new Set(['product_level', 'catalogue_tables', 'catalogue_size_table_status', 'pump_ordering', 'pump_ordering_ref', 'source_conflicts',
  'manufacturer_capabilities', 'manufacturer_application_evidence', 'application_evidence', 'selection_input_requirements', 'omissions',
  'compatible_pump_manufacturers', 'compatible_pump_manufacturers_note', 'pump_manufacturer_name_variants']);
const BACKINGS = ['neoprene', 'epdm', 'viton', 'extraAbrasiveNeoprene', 'ptfe100PercentNoRubber'];

// Nguồn trích dẫn có cấu trúc (app đánh số [n] và liệt kê chi tiết ở mục Nguồn dữ liệu).
const cite = (c) => (c && c.source ? { title: c.source, url: c.url || null, pdf_page: c.pdf_page ?? null, printed_page: c.printed_page ?? null } : null);
function conflictText(c) {
  return { subject: c.subject, a: { claim: c.sourceA.claim, src: cite(c.sourceA) }, b: { claim: c.sourceB.claim, src: cite(c.sourceB) }, treatment: c.treatment };
}

function buildRubberDiaphragmData({ write = true } = {}) {
  const records = JSON.parse(fs.readFileSync(input, 'utf8'));
  const brandLabels = new Map(JSON.parse(fs.readFileSync(brandsInput, 'utf8')).map((b) => [b.id, b.label]));
  const oneUp = records.find((r) => r.id === 'garlock-one-up');
  const ordering = oneUp ? oneUp.specifications.pump_ordering : null;

  const products = records.map((record) => {
    const spec = record.specifications || {};
    const image = (record.images || [])[0];
    let pumpRowIds = [];
    if (spec.pump_ordering) pumpRowIds = spec.pump_ordering.rows.filter((r) => r.availableFor.includes('industrial-one-up')).map((r) => r.id);
    if (spec.pump_ordering_ref) {
      const src = records.find((r) => r.id === spec.pump_ordering_ref.record);
      pumpRowIds = src.specifications.pump_ordering.rows.filter((r) => r.availableFor.includes(spec.pump_ordering_ref.available_for)).map((r) => r.id);
    }
    return {
      id: record.id,
      name: record.name,
      brand: brandLabels.get(record.brandId) || record.brandId,
      model: record.model || '',
      description: record.description || '',
      status: record.status,
      stock_status: 'Chưa xác nhận tồn kho',
      kind: KIND[spec.product_level] || 'other',
      product_level: spec.product_level || '',
      tables: (spec.catalogue_tables || []).map((t) => ({ id: t.id, title: t.title, columns: t.columns, rows: t.rows, note: [t.unitsNote, t.dataScope].filter(Boolean), notes: t.notes || [], source: cite(t.source) })),
      conflicts: (spec.source_conflicts || []).map(conflictText),
      capabilities: (spec.manufacturer_capabilities || []).map((c) => ({ facts: c.facts, scope: c.dataScope, sources: (c.sources || []).map(cite).filter(Boolean),
        tables: (c.tables || []).map((t) => ({ id: t.id, title: t.title, columns: t.columns, rows: t.rows, note: [t.unitsNote].filter(Boolean), notes: [], source: cite(t.source) })) })),
      manufacturer_evidence: spec.manufacturer_application_evidence || [],
      evidence: spec.application_evidence || [],
      selection_inputs: spec.selection_input_requirements ? spec.selection_input_requirements.fields : [],
      omissions: spec.omissions || [],
      compatible_pumps: spec.compatible_pump_manufacturers || [],
      pump_row_ids: pumpRowIds,
      notes: Array.isArray(record.notes) ? record.notes : [],
      applications: Array.isArray(record.applications) ? record.applications : [],
      spec: Object.fromEntries(Object.entries(spec).filter(([key]) => !LIFTED.has(key))),
      image: image ? image.file : null,
      sources: (record.sources || []).map((s) => ({ title: s.title, url: s.url || null, page: s.page ?? null, notes: s.notes || '' })),
      updated_at: record.updatedAt || null
    };
  });

  // Bảng tra màng bơm theo hãng / model bơm (catalogue Garlock DIA 6-3, 2020): mỗi dòng giữ nguyên chuỗi catalogue.
  const pumpRows = ordering ? ordering.rows.map((r) => ({
    id: r.id, pump: r.pumpManufacturer, section: r.section || '', group: r.group || '', model_code: r.modelCode || '', model: r.model || '',
    outlet: r.pumpOutlet || '', backings: Object.fromEntries(BACKINGS.map((k) => [k, r.backings[k] ?? null])), part_numbers: r.partNumbers,
    gylon: r.availableFor.includes('gylon-one-up'), page: r.sourcePage
  })) : [];
  const dimensionRows = ordering ? ordering.dimension_rows.map((r) => ({ pump: r.pumpManufacturer, group: r.groupOrPart, columns: r.columns, values: r.values, page: r.sourcePage })) : [];
  const pageNotes = ordering ? ordering.page_contexts.map((c) => ({ pump: c.pumpManufacturer, page: c.sourcePage, facts: c.facts })) : [];

  const data = {
    version: `${records.map((r) => r.updatedAt || '').sort().pop() || 'unknown'}-database`,
    generated_from: 'database/catalogs/industrial/rubber-diaphragm/products.json',
    ordering_source: ordering ? { title: ordering.source, url: ordering.url, pages: ordering.page_range, rules: ordering.normalization_rules } : null,
    products, pump_rows: pumpRows, dimension_rows: dimensionRows, page_notes: pageNotes,
    translations: fs.existsSync(translationsInput) ? JSON.parse(fs.readFileSync(translationsInput, 'utf8')).entries : {}
  };
  const javascript = `(function(root){'use strict';\nroot.RUBBER_DIAPHRAGM_DATA=${JSON.stringify(data, null, 2)};\n})(typeof window!=='undefined'?window:globalThis);\n`;
  if (write) fs.writeFileSync(output, javascript, 'utf8');
  return { input, output, data, javascript };
}

if (require.main === module) {
  const result = buildRubberDiaphragmData();
  console.log(`Built ${path.relative(root, result.output)} from ${result.data.products.length} database products, ${result.data.pump_rows.length} pump ordering rows.`);
}

module.exports = { buildRubberDiaphragmData };
