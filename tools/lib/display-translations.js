'use strict';

/*
 * Bản dịch hiển thị tiếng Việt cho dữ liệu app (dùng chung cho các builder database → app).
 * database/catalogs/<group>/<category>/translations.vi.json: { schemaVersion, language, purpose, translatedBy, entries: { "<nguyên văn tiếng Anh>": "<tiếng Việt>" } }
 * products.json giữ nguyên văn làm gốc; builder chỉ thay chuỗi trùng KHỚP NGUYÊN VĂN khi xuất dữ liệu app.
 * Không đụng các khóa định danh / liên kết / mã (id, url, image, model, name, brand, …) để không làm hỏng bộ lọc và tra cứu.
 */
const fs = require('node:fs');
const path = require('node:path');

const SKIP_KEYS = new Set(['id', 'url', 'urls', 'image', 'images', 'file', 'href', 'name', 'model', 'brand', 'brandId', 'categoryId', 'status', 'version',
  'generated_from', 'updated_at', 'updatedAt', 'stock_status', 'page_url', 'pageUrl', 'title_en']);

function loadTranslations(categoryDirectory) {
  const file = path.join(categoryDirectory, 'translations.vi.json');
  if (!fs.existsSync(file)) return {};
  return JSON.parse(fs.readFileSync(file, 'utf8')).entries || {};
}

// Thay chuỗi theo bảng dịch trong toàn bộ cây dữ liệu (trừ SKIP_KEYS); trả về bản sao. Đếm số lần thay để test kiểm tra.
function translateDeep(value, entries, extraSkip = []) {
  const skip = new Set([...SKIP_KEYS, ...extraSkip]);
  let count = 0;
  const walk = (v, key) => {
    if (typeof v === 'string') { const t = v.trim(); if (key !== null && skip.has(key)) return v; if (Object.prototype.hasOwnProperty.call(entries, t)) { count += 1; return entries[t]; } return v; }
    if (Array.isArray(v)) return v.map((x) => walk(x, key));
    if (v && typeof v === 'object') {
      const out = {};
      for (const [k, x] of Object.entries(v)) {
        if (skip.has(k)) { out[k] = x; continue; }
        // Bảng theo cỡ: values{ <tên cột>: giá trị } — khóa là tên cột hiển thị, dịch cùng với columns[] để khớp nhau.
        const nk = key === 'values' && Object.prototype.hasOwnProperty.call(entries, k) ? entries[k] : k;
        out[nk] = walk(x, k);
      }
      return out;
    }
    return v;
  };
  const result = walk(value, null);
  return { result, count };
}

// Danh sách chuỗi tiếng Anh còn lại (để soát độ phủ khi thêm dữ liệu).
function untranslatedStrings(value, entries, extraSkip = []) {
  const skip = new Set([...SKIP_KEYS, ...extraSkip]);
  const out = new Set();
  const walk = (v, key) => {
    if (typeof v === 'string') { const t = v.trim(); if (skip.has(key)) return; if (/[A-Za-z]{3,}/.test(t) && !/[à-ỹÀ-ỸđĐ]/.test(t) && !/^(https?:|data:|assets\/)/.test(t) && !entries[t]) out.add(t); return; }
    if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!skip.has(k)) walk(x, k);
  };
  walk(value, null);
  return [...out];
}

module.exports = { loadTranslations, translateDeep, untranslatedStrings, SKIP_KEYS };
