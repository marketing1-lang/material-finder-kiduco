'use strict';

/*
 * Bảng ánh xạ biến dữ liệu runtime của app/ ↔ danh mục database.
 * Xem docs/superpowers/plans/2026-11-17-giai-doan-1-chuyen-du-lieu.md, mục "Ánh xạ".
 *
 * baselineFrom:
 *   'json'    — baseline đọc từ file JSON (bốn biến gioăng tấm: build-single-file dựng HTML từ JSON)
 *   'scripts' — baseline là trạng thái cuối của biến sau khi chạy các script theo thứ tự
 * migrated: false — biến đã được sinh từ database bằng công cụ riêng (gland packing), không chuyển lại.
 */
const LINES = Object.freeze([
  { global: 'KLINGER_DATA', categoryId: 'gasket-sheet', baselineFrom: 'json', jsonFile: 'klinger-data.json',
    scripts: ['data.js'], defaultBrand: 'klinger', outputs: { json: 'klinger-data.json', js: 'data.js' } },
  { global: 'GARLOCK_DATA', categoryId: 'gasket-sheet', baselineFrom: 'json', jsonFile: 'garlock-data.json',
    scripts: ['garlock-data.js'], outputs: { json: 'garlock-data.json', js: 'garlock-data.js' } },
  { global: 'ADDITIONAL_MATERIALS', categoryId: 'gasket-sheet', baselineFrom: 'json', jsonFile: 'materials-data.json',
    scripts: ['materials-data.js'], outputs: { json: 'materials-data.json', js: 'materials-data.js' } },
  { global: 'CHESTERTON_DATA', categoryId: 'gasket-sheet', baselineFrom: 'json', jsonFile: 'chesterton-data.json',
    scripts: ['chesterton-data.js'], outputs: { json: 'chesterton-data.json', js: 'chesterton-data.js' } },
  { global: 'NOZZLE_DATA', categoryId: 'nozzle', baselineFrom: 'scripts',
    scripts: ['nozzle-data.js'], outputs: { json: 'nozzle-data.json', js: 'nozzle-data.js' } },
  { global: 'KTR_SPIDER_DATA', categoryId: 'coupling-insert', baselineFrom: 'scripts',
    scripts: ['ktr-spider-data.js', 'jac-coupling-data.js'], outputs: { js: 'ktr-spider-data.js', jacJs: 'jac-coupling-data.js' } },
  { global: 'NARA_SAMYANG_DATA', categoryId: 'gear-motor', baselineFrom: 'scripts',
    scripts: ['nara-samyang-data.js'], outputs: { js: 'nara-samyang-data.js' } },
  { global: 'CINCHSEAL_DATA', categoryId: 'cinchseal', baselineFrom: 'scripts',
    scripts: ['cinchseal-data.js'], outputs: { js: 'cinchseal-data.js', keepCodeAfterFirstLine: true } },
  { global: 'BEARING_ISOLATOR_DATA', categoryId: 'bearing-isolator', baselineFrom: 'scripts',
    scripts: ['bearing-isolator-data.js'], outputs: { js: 'bearing-isolator-data.js' } },
  { global: 'SHAFT_COUPLING_DATA', categoryId: 'shaft-coupling', baselineFrom: 'scripts',
    scripts: ['shaft-coupling-data.js'], outputs: { js: 'shaft-coupling-data.js' } },
  { global: 'GLAND_PACKING_DATA', categoryId: 'gland-packing', baselineFrom: 'scripts',
    scripts: ['gland-packing-data.js'], migrated: false },
  { global: 'SPIRAL_WOUND_DATA', categoryId: 'spiral-wound-gasket', baselineFrom: 'scripts',
    scripts: ['spiral-wound-data.js'], outputs: { js: 'spiral-wound-data.js' } }
]);

/* Nhãn hãng (đã chuẩn hóa: chữ thường, gộp khoảng trắng) → brandId trong _system/brands.json. */
const BRAND_ALIASES = Object.freeze({
  'klinger': 'klinger',
  'garlock': 'garlock',
  'chesterton': 'chesterton',
  'flexitallic': 'flexitallic',
  'frenzelit': 'frenzelit',
  'frenzelit gmbh': 'frenzelit',
  'teadit': 'teadit',
  'donit tesnit': 'donit-tesnit',
  'jeil': 'jeil',
  'jeil e&s': 'jeil',
  'taehwa': 'taehwa',
  'taehwa kalpa seal co., ltd. (busan, hàn quốc)': 'taehwa',
  'tombo': 'tombo',
  'nichias corporation': 'tombo',
  'valqua': 'valqua',
  'nippon valqua industries, ltd.': 'valqua',
  'ktr': 'ktr',
  'jac': 'jac',
  'jac coupling co., ltd.': 'jac',
  'kyushu hasec': 'kyushu-hasec',
  'cinchseal': 'cinchseal',
  'nara samyang': 'nara-samyang',
  'lechler': 'lechler',
  'pnr italia': 'pnr-italia',
  'cyco': 'cyco',
  'champion': 'champion',
  'kukil innot': 'kukil-innot',
  'ningbo sunwell': 'ningbo-sunwell'
});

/*
 * Link web thay cho 4 catalogue PDF trên ổ đĩa (Task 7, tra ngày 2026-11-17). Khóa = đường dẫn document.
 * Thứ tự ưu tiên theo spec: trang hãng → trang hãng đăng trên sàn → bản nhà phân phối → không có link.
 * sameEdition: link có đúng bản đã dùng để trích dữ liệu hay không. Không sửa thông số theo bản khác.
 */
const LOCAL_CATALOGUE_LINKS = Object.freeze({
  'database/sources/tombo/catalogue/source/TOMBO-Gaskets-English.pdf': {
    url: 'https://www.nichias.co.jp/cms/nichias/pdf/catalog/en/E03.pdf',
    revision: 'E03 (NICHIAS, phát hành 3/2025)',
    sameEdition: false,
    notes: 'Link chính thức của NICHIAS, phiên bản khác bản đã trích (bản đã trích mang mã bìa sau E03-1803-005-LT-BU-改-1608).'
  },
  'database/sources/valqua/catalogue/source/Valwa.pdf': {
    url: 'https://justin.jp/home/wp-content/themes/justin_theme/pdf/product/valqua_item/en/pdf01.pdf',
    revision: 'ZY03 2016.1',
    sameEdition: true,
    notes: 'Bản của nhà phân phối (justin.jp); trùng byte với bản đã trích (SHA-256 66ca0914…).'
  },
  'database/sources/taehwa/catalogue/source/TAEHWA-Catalogue-Rev201805.pdf': {
    url: 'https://www.komachine.com/en/companies/taehwa-kalpa-seal/files',
    sameEdition: false,
    notes: 'Trang tải tài liệu TaeHwa Kalpa Seal trên Komachine; web chính thức taehwa1.com không truy cập được khi kiểm tra; chưa xác nhận phiên bản (bản đã trích: Rev. 201805).'
  },
  'database/sources/jeil/catalogue/source/JEIL-JES-SEAL.pdf': {
    sameEdition: true,
    notes: 'Catalogue do hãng cung cấp trực tiếp; chưa tìm thấy bản online của JES-SEAL (DirectIndustry chỉ có trích đoạn theo từng mã).'
  }
});

/*
 * Bản ghi có trong file nguồn nhưng KHÔNG chạy trong app hiện tại → giữ ở _incoming, không phát ra runtime.
 * k-c-4243, k-c-4433: có trong materials-data.json nhưng không có trong materials-data.js/HTML đang chạy;
 * app.js coi mọi sản phẩm hãng KLINGER là bản ghi KLINGER_DATA (cần `structures`, `chemicals`, p–T) nên sẽ lỗi khi hiển thị.
 */
const RUNTIME_EXCLUDED = Object.freeze({
  ADDITIONAL_MATERIALS: {
    'k-c-4243': 'Có trong materials-data.json nhưng chưa từng chạy trong app; app.js chưa hiển thị được sản phẩm KLINGER ngoài KLINGER_DATA.',
    'k-c-4433': 'Có trong materials-data.json nhưng chưa từng chạy trong app; app.js chưa hiển thị được sản phẩm KLINGER ngoài KLINGER_DATA.'
  }
});

module.exports = { LINES, BRAND_ALIASES, LOCAL_CATALOGUE_LINKS, RUNTIME_EXCLUDED };
