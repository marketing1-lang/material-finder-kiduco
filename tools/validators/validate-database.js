'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { APP } = require('../lib/workspace-paths.js'); // ảnh trong images[].file luôn nằm ở app/ của workspace
const { checkLedger } = require('../lib/corrections.js');

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PRODUCT_STATUSES = new Set(['draft', 'needs-review', 'reviewed', 'published', 'deprecated']);

function readJson(filePath, errors) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    errors.push(`${filePath}: cannot read valid JSON (${error.message})`);
    return null;
  }
}

function requireArray(value, label, errors) {
  if (!Array.isArray(value)) {
    errors.push(`${label} must be a JSON array`);
    return [];
  }
  return value;
}

function validateId(value, label, errors) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) {
    errors.push(`${label} must use lowercase letters, numbers and hyphens only`);
    return false;
  }
  return true;
}

function validateUniqueIds(rows, label, errors) {
  const seen = new Set();
  for (const row of rows) {
    if (!row || typeof row !== 'object') {
      errors.push(`${label} contains a non-object entry`);
      continue;
    }
    if (!validateId(row.id, `${label} id`, errors)) continue;
    if (seen.has(row.id)) errors.push(`${label} contains duplicate id ${row.id}`);
    seen.add(row.id);
  }
  return seen;
}

function isInsideRoot(root, candidate) {
  const relative = path.relative(root, candidate);
  return relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative);
}

function validateSource(source, productLabel, sourceIndex, errors) {
  const label = `${productLabel} source ${sourceIndex + 1}`;
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    errors.push(`${label} must be an object`);
    return;
  }
  if (typeof source.title !== 'string' || !source.title.trim()) {
    errors.push(`${label} must have a title`);
  }
  if (!(typeof source.document === 'string' && source.document.trim()) &&
      !(typeof source.url === 'string' && source.url.trim())) {
    errors.push(`${label} must have a document or url`);
  }
  for (const key of ['url', 'document']) {
    if (typeof source[key] === 'string' && (/^[A-Za-z]:[\\/]/.test(source[key]) || /^file:/i.test(source[key]))) {
      errors.push(`${label} ${key} must not point to a local drive (${source[key]})`);
    }
  }
  if (source.page !== undefined && source.page !== null &&
      (!Number.isInteger(source.page) || source.page < 1)) {
    errors.push(`${label} page must be a positive integer or null`);
  }
}

function validateProduct(product, category, brands, productIds, productIndex, errors, appRoot) {
  const prefix = `${category.path}/products.json product ${productIndex + 1}`;
  if (!product || typeof product !== 'object' || Array.isArray(product)) {
    errors.push(`${prefix} must be an object`);
    return;
  }
  if (product.schemaVersion !== 1) errors.push(`${prefix} schemaVersion must be 1`);
  if (validateId(product.id, `${prefix} id`, errors)) {
    if (productIds.has(product.id)) errors.push(`${prefix} duplicates product id ${product.id}`);
    productIds.add(product.id);
  }
  if (product.categoryId !== category.id) {
    errors.push(`${prefix} categoryId must be ${category.id}`);
  }
  if (!validateId(product.brandId, `${prefix} brandId`, errors) || !brands.has(product.brandId)) {
    errors.push(`${prefix} brandId is not registered in _system/brands.json`);
  }
  if (typeof product.name !== 'string' || !product.name.trim()) {
    errors.push(`${prefix} name must be a non-empty string`);
  }
  if (!PRODUCT_STATUSES.has(product.status)) {
    errors.push(`${prefix} status must be one of ${[...PRODUCT_STATUSES].join(', ')}`);
  }
  if (!product.specifications || typeof product.specifications !== 'object' || Array.isArray(product.specifications)) {
    errors.push(`${prefix} specifications must be an object`);
  }
  if (!Array.isArray(product.applications)) {
    errors.push(`${prefix} applications must be an array`);
  }
  if (!Array.isArray(product.sources) || product.sources.length === 0) {
    errors.push(`${prefix} must have at least one source`);
  } else {
    product.sources.forEach((source, index) => validateSource(source, prefix, index, errors));
  }
  /* images: ảnh thực tế của hãng. Hoặc url (link ảnh trên web hãng), hoặc file (ảnh cắt từ PDF của hãng,
     lưu trong app/assets/ và nhúng vào HTML khi build). pageUrl luôn là trang/PDF gốc chứa ảnh.
     Ảnh cắt từ PDF mà trang hãng không có https (vd. KJC): thay pageUrl bằng document = bản PDF đã lưu trong database/sources/ + page. */
  if (product.images !== undefined) {
    if (!Array.isArray(product.images)) {
      errors.push(`${prefix} images must be an array`);
    } else {
      product.images.forEach((image, index) => {
        const archived = image?.file !== undefined && image?.pageUrl === undefined && typeof image?.document === 'string'
          && /^database\/sources\/[^:]+\.pdf$/i.test(image.document) && Number.isInteger(image.page) && image.page > 0;
        const keys = archived ? [] : image?.file !== undefined ? ['pageUrl'] : ['url', 'pageUrl'];
        for (const key of keys) {
          if (typeof image?.[key] !== 'string' || !/^https:\/\//i.test(image[key])) {
            errors.push(`${prefix} images[${index}].${key} must be an https URL`);
          }
        }
        if (image?.file !== undefined) {
          if (typeof image.file !== 'string' || !/^assets\/[A-Za-z0-9_-]+\/[A-Za-z0-9._-]+\.(webp|jpe?g|png)$/.test(image.file)) {
            errors.push(`${prefix} images[${index}].file must be an image under assets/ (${image.file})`);
          } else if (!fs.existsSync(path.join(appRoot, ...image.file.split('/')))) {
            errors.push(`${prefix} images[${index}].file not found in app/ (${image.file})`);
          }
        }
      });
    }
  }
}

/* legacy: liên kết bản ghi với biến dữ liệu runtime trong app/ (xem tools/migration/line-config.js). */
function validateLegacy(rows, errors) {
  const { LINES } = require('../migration/line-config.js');
  const globals = new Set(LINES.map((line) => line.global));
  const ids = new Map();
  const orders = new Map();
  for (const [row, label] of rows) {
    const { global, id, order } = row.legacy;
    const prefix = `${label} product ${row.id}`;
    if (!globals.has(global)) {
      errors.push(`${prefix} has unknown legacy.global ${global}`);
      continue;
    }
    if (typeof id !== 'string' || !id) errors.push(`${prefix} legacy.id must be a non-empty string`);
    if (!Number.isInteger(order) || order < 0) errors.push(`${prefix} legacy.order must be an integer >= 0`);
    const idKey = `${global}:${id}`;
    const orderKey = `${global}:${order}`;
    if (ids.has(idKey)) errors.push(`${prefix} duplicate legacy id ${idKey} (also ${ids.get(idKey)})`);
    if (orders.has(orderKey)) errors.push(`${prefix} duplicate legacy order ${orderKey} (also ${orders.get(orderKey)})`);
    ids.set(idKey, row.id);
    orders.set(orderKey, row.id);
  }
}

const STOCK_LABELS = new Set(['ton-kho', 'uu-tien']);

function validateStockPolicy(databaseRoot, productIds, errors) {
  const file = path.join(databaseRoot, 'kiduco', 'stock-policy.json');
  if (!fs.existsSync(file)) return;
  const policy = readJson(file, errors);
  if (!policy) return;
  if (policy.schemaVersion !== 1) errors.push('kiduco/stock-policy.json schemaVersion must be 1');
  const seen = new Set();
  requireArray(policy.entries, 'kiduco/stock-policy.json entries', errors).forEach((entry, index) => {
    const prefix = `kiduco/stock-policy.json entry ${index + 1}`;
    if (!entry || typeof entry !== 'object') {
      errors.push(`${prefix} must be an object`);
      return;
    }
    if (!productIds.has(entry.productId)) errors.push(`${prefix} references unknown product ${entry.productId}`);
    if (seen.has(entry.productId)) errors.push(`${prefix} duplicates product ${entry.productId}`);
    seen.add(entry.productId);
    if (!Array.isArray(entry.labels) || entry.labels.length === 0) {
      errors.push(`${prefix} labels must be a non-empty array`);
    } else {
      for (const label of entry.labels) if (!STOCK_LABELS.has(label)) errors.push(`${prefix} has unknown label ${label}`);
    }
    if (!Array.isArray(entry.thicknessesMm) || entry.thicknessesMm.some((value) => typeof value !== 'number' || !(value > 0))) {
      errors.push(`${prefix} thicknessesMm must be an array of positive numbers (mm thickness)`);
    }
    if (typeof entry.effectiveFrom !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(entry.effectiveFrom)) {
      errors.push(`${prefix} effectiveFrom must be YYYY-MM-DD`);
    }
  });
}

function validateDatabase(root) {
  const databaseRoot = path.resolve(root);
  const errors = [];
  const systemRoot = path.join(databaseRoot, '_system');
  const groups = requireArray(readJson(path.join(systemRoot, 'groups.json'), errors), 'groups.json', errors);
  const categories = requireArray(readJson(path.join(systemRoot, 'categories.json'), errors), 'categories.json', errors);
  const brands = requireArray(readJson(path.join(systemRoot, 'brands.json'), errors), 'brands.json', errors);
  const units = readJson(path.join(systemRoot, 'units.json'), errors);

  if (!units || typeof units !== 'object' || Array.isArray(units)) {
    errors.push('units.json must be a JSON object');
  }

  const groupIds = validateUniqueIds(groups, 'groups.json', errors);
  const categoryIds = validateUniqueIds(categories, 'categories.json', errors);
  const brandIds = validateUniqueIds(brands, 'brands.json', errors);
  const legacyIds = new Set();
  const productIds = new Set();
  let productCount = 0;

  for (const category of categories) {
    if (!category || typeof category !== 'object' || !categoryIds.has(category.id)) continue;
    const prefix = `category ${category.id}`;
    if (!groupIds.has(category.groupId)) errors.push(`${prefix} references unknown groupId ${category.groupId}`);
    if (typeof category.legacyId !== 'string' || !/^[a-z0-9_]+$/.test(category.legacyId)) {
      errors.push(`${prefix} legacyId must use lowercase letters, numbers and underscores only`);
    } else if (legacyIds.has(category.legacyId)) {
      errors.push(`${prefix} duplicates legacyId ${category.legacyId}`);
    } else {
      legacyIds.add(category.legacyId);
    }
    if (typeof category.label !== 'string' || !category.label.trim()) errors.push(`${prefix} label is required`);
    if (typeof category.path !== 'string' || !category.path.trim()) {
      errors.push(`${prefix} path is required`);
      continue;
    }

    const categoryDirectory = path.resolve(databaseRoot, ...category.path.split('/'));
    if (!isInsideRoot(databaseRoot, categoryDirectory)) {
      errors.push(`${prefix} path must stay inside the database root`);
      continue;
    }

    const metadataPath = path.join(categoryDirectory, 'category.json');
    const productsPath = path.join(categoryDirectory, 'products.json');
    const metadata = readJson(metadataPath, errors);
    const productsValue = readJson(productsPath, errors);
    const products = requireArray(productsValue, `${category.path}/products.json`, errors);

    if (metadata && typeof metadata === 'object') {
      if (metadata.schemaVersion !== 1) errors.push(`${category.path}/category.json schemaVersion must be 1`);
      if (metadata.id !== category.id) errors.push(`${category.path}/category.json id must be ${category.id}`);
      if (metadata.legacyId !== category.legacyId) errors.push(`${category.path}/category.json legacyId must be ${category.legacyId}`);
      if (metadata.groupId !== category.groupId) errors.push(`${category.path}/category.json groupId must be ${category.groupId}`);
      if (metadata.label !== category.label) errors.push(`${category.path}/category.json label must match the registry`);
      if (!['pending', 'partial', 'complete'].includes(metadata.migrationStatus)) {
        errors.push(`${category.path}/category.json migrationStatus is invalid`);
      }
    }

    productCount += products.length;
    products.forEach((product, index) => validateProduct(product, category, brandIds, productIds, index, errors, APP));
    // Sổ sửa tay (database/corrections/<id>.json): mỗi sửa phải còn trong products.json (không bị builder ghi đè)
    const ledgerPath = path.join(databaseRoot, 'corrections', `${category.id}.json`);
    if (fs.existsSync(ledgerPath)) {
      const ledger = requireArray(readJson(ledgerPath, errors), `corrections/${category.id}.json`, errors);
      errors.push(...checkLedger(category.id, products, ledger));
    }
  }
  const correctionsDir = path.join(databaseRoot, 'corrections');
  if (fs.existsSync(correctionsDir)) {
    for (const f of fs.readdirSync(correctionsDir)) {
      if (f.endsWith('.json') && !f.startsWith('_') && !categoryIds.has(f.replace(/\.json$/, ''))) errors.push(`corrections/${f} không ứng với danh mục nào trong registry`);
    }
  }

  const legacyRows = [];
  for (const category of categories) {
    if (!category || !category.path) continue;
    const files = [
      [path.join(databaseRoot, ...category.path.split('/'), 'products.json'), `${category.path}/products.json`],
      [path.join(databaseRoot, '_incoming', category.id, 'products.json'), `_incoming/${category.id}/products.json`]
    ];
    for (const [file, label] of files) {
      if (!fs.existsSync(file)) continue;
      const rows = readJson(file, errors);
      if (Array.isArray(rows)) rows.forEach((row) => row && row.legacy && legacyRows.push([row, label]));
    }
  }
  validateLegacy(legacyRows, errors);
  validateStockPolicy(databaseRoot, productIds, errors);

  return {
    ok: errors.length === 0,
    errors,
    summary: {
      groups: groups.length,
      categories: categories.length,
      brands: brands.length,
      products: productCount
    }
  };
}

function parseRootArgument(argv) {
  const rootIndex = argv.indexOf('--root');
  if (rootIndex === -1) return path.resolve(__dirname, '..', '..', 'database');
  if (!argv[rootIndex + 1]) throw new Error('--root requires a path');
  return path.resolve(argv[rootIndex + 1]);
}

function main() {
  let root;
  try {
    root = parseRootArgument(process.argv.slice(2));
  } catch (error) {
    console.error(`ERROR: ${error.message}`);
    process.exitCode = 2;
    return;
  }

  const result = validateDatabase(root);
  if (!result.ok) {
    console.error(`Database validation failed with ${result.errors.length} error(s):`);
    result.errors.forEach((error) => console.error(`- ${error}`));
    process.exitCode = 1;
    return;
  }

  const summary = result.summary;
  console.log(`OK: ${summary.groups} groups, ${summary.categories} categories, ${summary.brands} brands, ${summary.products} products validated.`);
}

if (require.main === module) main();

module.exports = { validateDatabase };

