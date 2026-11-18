(function (root) {
  'use strict';

  /*
   * Khuôn bảng so sánh dùng chung cho mọi dòng sản phẩm (cùng markup với bảng so sánh bìa gasket):
   *   tiêu đề "So sánh <dòng>" + nút đóng · ghi chú chuẩn · bảng .comparison-table:
   *   cột đầu "Thông số", tên cột = hãng (.cmp-brand) + tên sản phẩm, hàng "Ảnh sản phẩm",
   *   các nhóm đánh số (hàng .compare-section-header), nhóm 1 luôn là "Nhận dạng".
   *
   *   CompareTable.render({
   *     titleId, title, closeAttr,            // closeAttr: thuộc tính của nút đóng, ví dụ 'data-nozzle-close="nozzleCompareDialog"'
   *     products, brand: p => '', name: p => '', sub: p => '' (tùy chọn),
   *     image: p => '<img…>' | '' (HTML, tùy chọn),
   *     sections: [{ title, rows: [[label, p => value, { html: true }?], …] }, …],
   *     note: 'ghi chú riêng của dòng' (tùy chọn, đặt sau ghi chú chuẩn),
   *     extra: p => [[label, giá trị, { html: true }?], …] (tùy chọn) — mục cuối "Thông tin bổ sung": thông tin riêng
   *       của từng sản phẩm; gộp nhãn của mọi sản phẩm, hàng chỉ hiện khi ít nhất một sản phẩm có dữ liệu, ô thiếu ghi "—"
   *   }) → HTML đặt vào trong <dialog class="comparison-dialog">
   */
  const NOTE = 'Bảng tổng hợp từ tài liệu kỹ thuật của hãng. Thông số gần nhau chưa có nghĩa là thay thế trực tiếp được; cần đối chiếu tài liệu gốc và điều kiện vận hành thực tế.';
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const text = (value) => (value === null || value === undefined || value === '' ? '—' : esc(value));

  function headCell(product, { brand, name, sub }) {
    const extra = sub ? sub(product) : '';
    return `<th><span class="cmp-brand">${esc(brand(product))}</span>${esc(name(product))}${extra ? `<small class="cmp-sub">${esc(extra)}</small>` : ''}</th>`;
  }

  const empty = (value) => value === null || value === undefined || value === '' || (Array.isArray(value) && !value.length);

  // Hàng của mục "Thông tin bổ sung": [{ label, cells: [HTML ô của từng sản phẩm] }] — dùng chung cho app.js (bìa gasket).
  function extraRows(products, extra) {
    if (!extra) return [];
    // options.html: giá trị đã là HTML; options.lines: mảng hiện mỗi ý một dòng (mặc định nối bằng " · ")
    const cell = (value, options) => options.html ? value
      : Array.isArray(value) ? value.filter((item) => !empty(item)).map(esc).join(options.lines ? '<br>' : ' · ') : esc(value);
    const perProduct = products.map((product) => new Map((extra(product) || []).filter(([, value]) => !empty(value)).map(([label, value, options = {}]) => [label, cell(value, options)])));
    // Gộp nhãn theo thứ tự xuất hiện; tài liệu, ghi chú và lưu ý luôn xuống cuối mục.
    const TRAILING = ['Tài liệu hãng', 'Ghi chú kỹ thuật', 'Ghi chú của hãng', 'Lưu ý / dữ liệu còn thiếu'];
    const all = [...new Set(perProduct.flatMap((map) => [...map.keys()]))];
    const labels = [...all.filter((label) => !TRAILING.includes(label)), ...TRAILING.filter((label) => all.includes(label))];
    return labels.map((label) => ({ label, cells: perProduct.map((map) => map.get(label) ?? '—') }));
  }

  // Danh sách tài liệu dạng liên kết (dùng cho hàng "Tài liệu hãng"): items = [{ title, url, page? }]
  function links(items) {
    const seen = new Set();
    return (items || []).filter((item) => item && /^https?:\/\//i.test(item.url || '') && !seen.has(item.url) && seen.add(item.url))
      .map((item) => `<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.title || item.url)}${item.page ? ` — trang ${esc(item.page)}` : ''} ↗</a>`).join('<br>');
  }

  function extraSection(products, extra, number) {
    const rows = extraRows(products, extra);
    if (!rows.length) return '';
    return `<tr class="compare-section-header compare-extra-header"><td colspan="${products.length + 1}">${number} · Thông tin bổ sung</td></tr>` +
      rows.map((row) => `<tr class="compare-extra-row"><th>${esc(row.label)}</th>${row.cells.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('');
  }

  function table({ products, brand, name, sub, image, sections, extra }) {
    const columns = products.length + 1;
    const imageRow = `<tr class="compare-image-row"><th>Ảnh sản phẩm</th>${products.map((product) => `<td>${(image && image(product)) || '<span class="compare-no-image">Chưa có ảnh</span>'}</td>`).join('')}</tr>`;
    const body = sections.map((section, index) =>
      `<tr class="compare-section-header"><td colspan="${columns}">${index + 1} · ${esc(section.title)}</td></tr>` +
      section.rows.map(([label, value, options = {}]) =>
        `<tr><th>${esc(label)}</th>${products.map((product) => `<td>${options.html ? (value(product) || '—') : text(value(product))}</td>`).join('')}</tr>`).join('')
    ).join('') + extraSection(products, extra, sections.length + 1);
    return `<div class="comparison-scroll"><table class="comparison-table"><thead><tr><th>Thông số</th>${products.map((product) => headCell(product, { brand, name, sub })).join('')}</tr></thead><tbody>${imageRow}${body}</tbody></table></div>`;
  }

  function render(options) {
    const { titleId, title, closeAttr = '', note } = options;
    return `<div class="modal-heading"><h2 id="${esc(titleId)}">${esc(title)}</h2><button type="button" class="icon-button" ${closeAttr} aria-label="Đóng so sánh">×</button></div>` +
      `<p class="detail-note">${esc(NOTE)}${note ? ` ${esc(note)}` : ''}</p>` + table(options);
  }

  root.CompareTable = { render, table, extraRows, extraSection, links, NOTE };
})(window);
