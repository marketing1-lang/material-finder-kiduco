'use strict';

/*
 * Chuyển dữ liệu runtime (baseline) sang database.
 *   node tools/migration/migrate-runtime.js --category <categoryId>
 *
 * Mỗi sản phẩm runtime → một bản ghi database; `specifications` giữ NGUYÊN VĂN bản ghi runtime.
 * Phần chung của biến (bỏ mảng products) → catalogs/<...>/runtime/<GLOBAL>.meta.json.
 * Sản phẩm không truy được nguồn → _incoming/<categoryId>/products.json.
 */
const fs = require('node:fs');
const path = require('node:path');

const { DATABASE } = require('../lib/workspace-paths.js');
const { LINES, BRAND_ALIASES, LOCAL_CATALOGUE_LINKS, RUNTIME_EXCLUDED } = require('./line-config.js');
const { BASELINE_PATH } = require('./runtime-snapshot.js');

const DERIVED_KEYS = { KTR_SPIDER_DATA: ['jac_products'] };
const REPORT_PATH = path.join(DATABASE, 'reports', 'migration', 'phase1-migration-report.json');

const normLabel = (label) => String(label).toLowerCase().replace(/\s+/g, ' ').trim();
const isHttp = (value) => typeof value === 'string' && /^https?:\/\//i.test(value);
const writeJson = (file, value) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
};

function slug(value) {
  return String(value).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function brandLabelOf(value) {
  if (!value) return null;
  if (typeof value === 'string') return value;
  return value.id || value.label || null;
}

function resolveBrand(product, meta, line) {
  const label = [product.brand, product.manufacturer, meta.brand, meta.manufacturer].map(brandLabelOf).find(Boolean);
  if (!label) {
    if (line.defaultBrand) return line.defaultBrand;
    throw new Error(`No brand label in ${line.global} product ${product.id}`);
  }
  const brandId = BRAND_ALIASES[normLabel(label)];
  if (!brandId) throw new Error(`Unknown brand label "${label}" in ${line.global} product ${product.id}`);
  return brandId;
}

function makeId(brandId, legacyId) {
  const tail = slug(legacyId);
  return tail === brandId || tail.startsWith(`${brandId}-`) ? tail : `${brandId}-${tail}`;
}

function localDocument(value) {
  if (typeof value !== 'string') return null;
  const normalized = value.replace(/\\/g, '/');
  const index = normalized.indexOf('/database/sources/');
  return index === -1 ? null : normalized.slice(index + 1);
}

function toSource(raw, fallbackTitle, page) {
  const location = raw.url || raw.document;
  const source = { title: String(raw.title || raw.short_title || fallbackTitle) };
  if (isHttp(location)) {
    source.url = location;
  } else {
    const document = localDocument(location);
    if (!document) return null;
    source.document = document;
    const link = LOCAL_CATALOGUE_LINKS[document];
    if (link && link.url) source.url = link.url;
    if (link && link.revision) source.revision = link.revision;
    if (link && link.notes) source.notes = link.notes;
  }
  const pageValue = page ?? raw.pdf_page ?? raw.page;
  if (Number.isInteger(pageValue) && pageValue >= 1) source.page = pageValue;
  if (typeof raw.revision === 'string' && raw.revision && !source.revision) source.revision = raw.revision;
  return source;
}

function collectSources(product, meta) {
  const name = product.name || product.title || product.id || '';
  const fallback = `${brandLabelOf(product.brand) || brandLabelOf(meta.brand) || ''} — ${name}`.trim();
  const out = [];
  const push = (source) => { if (source) out.push(source); };

  for (const raw of Array.isArray(product.sources) ? product.sources : []) {
    push(typeof raw === 'string' ? toSource({ url: raw }, fallback) : toSource(raw || {}, fallback));
  }
  for (const key of ['source_url', 'official_url']) {
    if (isHttp(product[key])) push({ title: fallback, url: product[key] });
  }
  if (product.document_urls && typeof product.document_urls === 'object') {
    for (const [kind, url] of Object.entries(product.document_urls)) {
      if (isHttp(url)) push({ title: `${fallback} — ${kind}`, url });
    }
  }
  const metaSources = new Map((Array.isArray(meta.sources) ? meta.sources : []).filter((s) => s && s.id).map((s) => [s.id, s]));
  const refs = [].concat(product.source_ids || [], product.source_id || [], product.dimension_source_id || []);
  for (const ref of refs) {
    const raw = metaSources.get(ref);
    if (raw) push(toSource(raw, fallback, ref === product.source_id ? product.source_page : undefined));
  }

  const seen = new Set();
  return out.filter((source) => {
    const key = `${source.url || source.document}#${source.page || ''}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function firstText(...values) {
  return values.find((value) => typeof value === 'string' && value.trim());
}

function migrateLine(line, runtimeValue, { today }) {
  const { products, ...rest } = runtimeValue;
  const derived = DERIVED_KEYS[line.global] || [];
  const value = Object.fromEntries(Object.entries(rest).filter(([key]) => !derived.includes(key)));
  const meta = { global: line.global, keyOrder: Object.keys(runtimeValue), derived, value };
  const records = [];
  const held = [];
  const owners = new Map();

  products.forEach((product, order) => {
    const brandId = resolveBrand(product, runtimeValue, line);
    const legacyId = String(product.id);
    const id = makeId(brandId, legacyId);
    if (owners.has(id)) {
      throw new Error(`${line.global}: products "${owners.get(id)}" and "${legacyId}" both map to id ${id}`);
    }
    owners.set(id, legacyId);
    const model = firstText(product.model, product.style, product.code);
    const record = {
      schemaVersion: 1,
      id,
      categoryId: line.categoryId,
      brandId,
      name: firstText(product.name, product.title, product.style, product.model, product.code) || legacyId,
      ...(model ? { model } : {}),
      status: 'needs-review',
      specifications: product,
      applications: [],
      sources: collectSources(product, runtimeValue),
      legacy: { global: line.global, id: legacyId, order },
      notes: [],
      updatedAt: today
    };
    const excluded = (RUNTIME_EXCLUDED[line.global] || {})[legacyId];
    if (excluded) {
      record.legacy.runtime = false;
      record.notes.push(excluded);
      held.push(record);
    } else {
      (record.sources.length ? records : held).push(record);
    }
  });
  return { line, meta, records, held };
}

function categoryPath(databaseRoot, categoryId) {
  const categories = JSON.parse(fs.readFileSync(path.join(databaseRoot, '_system', 'categories.json'), 'utf8'));
  const category = categories.find((entry) => entry.id === categoryId);
  if (!category) throw new Error(`Unknown category ${categoryId}`);
  return path.join(databaseRoot, ...category.path.split('/'));
}

function writeCategory(categoryId, results, { databaseRoot = DATABASE } = {}) {
  const dir = categoryPath(databaseRoot, categoryId);
  const globalOrder = LINES.map((line) => line.global);
  const rank = (record) => [globalOrder.indexOf(record.legacy.global), record.legacy.order];
  const sort = (rows) => rows.slice().sort((a, b) => {
    const [ga, oa] = rank(a);
    const [gb, ob] = rank(b);
    return ga - gb || oa - ob;
  });
  const records = sort(results.flatMap((result) => result.records));
  const held = sort(results.flatMap((result) => result.held));
  const ids = new Map();
  for (const record of [...records, ...held]) {
    if (ids.has(record.id)) throw new Error(`Duplicate id ${record.id} (${ids.get(record.id)} and ${record.legacy.global}:${record.legacy.id})`);
    ids.set(record.id, `${record.legacy.global}:${record.legacy.id}`);
  }
  const productsFile = path.join(dir, 'products.json');
  const incoming = path.join(databaseRoot, '_incoming', categoryId, 'products.json');
  const readRows = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : []);
  const previousProducts = readRows(productsFile);
  const previousIncoming = readRows(incoming);
  const previous = new Map([...previousProducts, ...previousIncoming].map((record) => [record.id, record]));
  const mergedProducts = keepEdits(records, previous, previousProducts, ids);
  const mergedHeld = keepEdits(held, previous, previousIncoming, ids);
  writeJson(productsFile, mergedProducts);
  for (const result of results) writeJson(path.join(dir, 'runtime', `${result.meta.global}.meta.json`), result.meta);
  if (mergedHeld.length || fs.existsSync(incoming)) writeJson(incoming, mergedHeld);
  return { records: mergedProducts.length, held: mergedHeld.length };
}

/* Trường do người duyệt sửa trong database — chạy lại migration không được ghi đè. */
const REVIEWER_FIELDS = ['status', 'applications', 'notes'];
const sameData = (a, b) => JSON.stringify({ ...a, ...Object.fromEntries([...REVIEWER_FIELDS, 'updatedAt'].map((k) => [k, null])) })
  === JSON.stringify({ ...b, ...Object.fromEntries([...REVIEWER_FIELDS, 'updatedAt'].map((k) => [k, null])) });

function keepEdits(fresh, previous, previousInFile, freshIds) {
  const merged = fresh.map((record) => {
    const old = previous.get(record.id);
    if (!old) return record;
    const next = { ...record };
    for (const key of REVIEWER_FIELDS) if (old[key] !== undefined) next[key] = old[key];
    if (sameData(old, record) && old.updatedAt) next.updatedAt = old.updatedAt;
    return next;
  });
  // Bản ghi thêm tay (không có trong lần chuyển này) được giữ nguyên ở cuối file.
  for (const record of previousInFile) if (!freshIds.has(record.id)) merged.push(record);
  return merged;
}

function assertCanMigrate(categoryMeta, force) {
  if (categoryMeta.migrationStatus === 'complete' && !force) {
    throw new Error('Danh mục đã migrate xong; database là nguồn dữ liệu. Chạy lại sẽ dựng lại bản ghi từ baseline — thêm --force nếu thật sự cần.');
  }
}

function updateReport(results, brandLabels) {
  const report = fs.existsSync(REPORT_PATH) ? JSON.parse(fs.readFileSync(REPORT_PATH, 'utf8')) : { globals: {} };
  for (const result of results) {
    report.globals[result.line.global] = {
      categoryId: result.line.categoryId,
      runtimeProducts: result.records.length + result.held.length,
      migrated: result.records.length,
      held: result.held.map((record) => ({ legacyId: record.legacy.id, id: record.id, runtime: record.legacy.runtime !== false, reason: record.notes[0] || 'Không truy được nguồn nào (url/document)' })),
      brands: brandLabels[result.line.global]
    };
  }
  writeJson(REPORT_PATH, report);
}

function main() {
  const index = process.argv.indexOf('--category');
  const categoryId = index === -1 ? null : process.argv[index + 1];
  if (!categoryId) {
    console.log('Usage: node tools/migration/migrate-runtime.js --category <categoryId>');
    process.exitCode = 2;
    return;
  }
  const lines = LINES.filter((line) => line.categoryId === categoryId && line.migrated !== false);
  if (!lines.length) throw new Error(`No migratable runtime globals for ${categoryId}`);
  assertCanMigrate(JSON.parse(fs.readFileSync(path.join(categoryPath(DATABASE, categoryId), 'category.json'), 'utf8')), process.argv.includes('--force'));
  const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
  const today = new Date().toISOString().slice(0, 10);
  // Bản ghi không chạy trong app (RUNTIME_EXCLUDED) không có trong baseline; lấy bản gốc đã lưu riêng.
  const excludedFile = path.join(path.dirname(BASELINE_PATH), 'runtime-excluded.json');
  const excluded = fs.existsSync(excludedFile) ? JSON.parse(fs.readFileSync(excludedFile, 'utf8')) : {};
  const inputOf = (line) => {
    const value = baseline[line.global];
    const extra = excluded[line.global] || [];
    if (!extra.length) return value;
    const products = value.products.slice();
    for (const { index, product } of extra.slice().sort((a, b) => a.index - b.index)) products.splice(index, 0, product);
    return { ...value, products };
  };
  const results = lines.map((line) => migrateLine(line, inputOf(line), { today }));
  const brandLabels = {};
  for (const line of lines) {
    const map = {};
    for (const product of baseline[line.global].products) {
      const label = [product.brand, product.manufacturer, baseline[line.global].brand].map(brandLabelOf).find(Boolean) || `(mặc định) ${line.defaultBrand}`;
      map[label] = resolveBrand(product, baseline[line.global], line);
    }
    brandLabels[line.global] = map;
  }
  const counts = writeCategory(categoryId, results);
  updateReport(results, brandLabels);
  console.log(`${categoryId}: ${counts.records} records, ${counts.held} held in _incoming`);
}

if (require.main === module) main();

module.exports = { resolveBrand, makeId, collectSources, migrateLine, writeCategory, assertCanMigrate, slug };
