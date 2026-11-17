'use strict';

/*
 * BẢN SAO NGUYÊN VĂN luật tồn kho cũ trong app/app.js (INVENTORY_DB + getStockInfo, trước 2026-11-17).
 * Chỉ dùng để kiểm chứng danh mục mới cho cùng kết quả. Không dùng trong app.
 */
function legacyStockMatch(p) {
  const INVENTORY_DB = {
    // Champion
    'c-af120': { brand: 'Champion', code: 'af120', name: 'AF120', thicknesses: [0.5, 1, 1.5, 2, 3, 3.2, 5] },
    'c-af154': { brand: 'Champion', code: 'af154', name: 'AF154', thicknesses: [0.5, 1, 1.5, 2] },
    // Garlock
    'g-3000': { brand: 'Garlock', code: '3000', name: 'Style 3000', thicknesses: [0.8, 1.2, 1.6, 3.2] },
    'g-9800': { brand: 'Garlock', code: '9800', name: 'Style 9800', thicknesses: [0.8, 1.2, 1.6, 3.2] },
    'g-5500': { brand: 'Garlock', code: '5500', name: 'IFG-5500', thicknesses: [0.8, 1.2, 1.6, 3.2] },
    'g-3500': { brand: 'Garlock', code: '3500', name: 'Gylon 3500', thicknesses: [0.8, 1.2, 1.6, 3.2] },
    'g-3500-epx': { brand: 'Garlock', code: '3500', name: 'Gylon 3500 EPX', thicknesses: [0.8, 1.2, 1.6, 3.2] },
    // KLINGER
    '36': { brand: 'KLINGER', code: 'c-4300', name: 'C-4300', thicknesses: [0.5, 1, 1.5, 2, 3, 5] },
    '33': { brand: 'KLINGER', code: 'c-4400', name: 'C-4400', thicknesses: [0.5, 1, 1.5, 2, 3, 5] },
    '8':  { brand: 'KLINGER', code: 'c-4430', name: 'C-4430', thicknesses: [0.5, 1, 1.5, 2, 3, 5] },
    '9':  { brand: 'KLINGER', code: 'c-4500', name: 'C-4500', thicknesses: [0.5, 0.8, 1, 1.5, 2, 3, 5] }
  };
    const pid = String(p.id);
    let inv = INVENTORY_DB[pid] || null;
    if (!inv) {
      const raw = (p.id + ' ' + (p.code || '') + ' ' + (p.style || '') + ' ' + (p.title || '')).toLowerCase().replace(/[^a-z0-9]/g, '');
      const brand = (p.brand || '').toLowerCase();
      if (brand.includes('champion')) {
        if (raw.includes('af120')) inv = INVENTORY_DB['c-af120'];
        else if (raw.includes('af154')) inv = INVENTORY_DB['c-af154'];
      } else if (brand.includes('garlock')) {
        if (raw.includes('3000')) inv = INVENTORY_DB['g-3000'];
        else if (raw.includes('9800')) inv = INVENTORY_DB['g-9800'];
        else if (raw.includes('5500')) inv = INVENTORY_DB['g-5500'];
        else if (raw.includes('3500')) inv = INVENTORY_DB['g-3500'];
      } else if (brand.includes('klinger')) {
        if (raw.includes('c4300')) inv = INVENTORY_DB['36'];
        else if (raw.includes('c4400')) inv = INVENTORY_DB['33'];
        else if (raw.includes('c4430') && !raw.includes('plus')) inv = INVENTORY_DB['8'];
        else if (raw.includes('c4500')) inv = INVENTORY_DB['9'];
      }
    }
    const isInStock = !!inv;
  return { inStock: !!inv, thicknesses: inv ? inv.thicknesses : [] };
}

/* Sản phẩm như catalog.js tạo ra: KLINGER/Garlock được gán brand khi ghép danh mục. */
const BRAND_OVERRIDE = { KLINGER_DATA: 'KLINGER', GARLOCK_DATA: 'Garlock' };
function catalogProduct(global, product) {
  return BRAND_OVERRIDE[global] ? { ...product, brand: BRAND_OVERRIDE[global] } : product;
}

module.exports = { legacyStockMatch, catalogProduct };
