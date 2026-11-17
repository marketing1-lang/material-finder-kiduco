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
   *     note: 'ghi chú riêng của dòng' (tùy chọn, đặt sau ghi chú chuẩn)
   *   }) → HTML đặt vào trong <dialog class="comparison-dialog">
   */
  const NOTE = 'Bảng tổng hợp từ tài liệu kỹ thuật của hãng. Thông số gần nhau chưa có nghĩa là thay thế trực tiếp được; cần đối chiếu tài liệu gốc và điều kiện vận hành thực tế.';
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const text = (value) => (value === null || value === undefined || value === '' ? '—' : esc(value));

  function headCell(product, { brand, name, sub }) {
    const extra = sub ? sub(product) : '';
    return `<th><span class="cmp-brand">${esc(brand(product))}</span>${esc(name(product))}${extra ? `<small class="cmp-sub">${esc(extra)}</small>` : ''}</th>`;
  }

  function table({ products, brand, name, sub, image, sections }) {
    const columns = products.length + 1;
    const imageRow = `<tr class="compare-image-row"><th>Ảnh sản phẩm</th>${products.map((product) => `<td>${(image && image(product)) || '<span class="compare-no-image">Chưa có ảnh</span>'}</td>`).join('')}</tr>`;
    const body = sections.map((section, index) =>
      `<tr class="compare-section-header"><td colspan="${columns}">${index + 1} · ${esc(section.title)}</td></tr>` +
      section.rows.map(([label, value, options = {}]) =>
        `<tr><th>${esc(label)}</th>${products.map((product) => `<td>${options.html ? (value(product) || '—') : text(value(product))}</td>`).join('')}</tr>`).join('')
    ).join('');
    return `<div class="comparison-scroll"><table class="comparison-table"><thead><tr><th>Thông số</th>${products.map((product) => headCell(product, { brand, name, sub })).join('')}</tr></thead><tbody>${imageRow}${body}</tbody></table></div>`;
  }

  function render(options) {
    const { titleId, title, closeAttr = '', note } = options;
    return `<div class="modal-heading"><h2 id="${esc(titleId)}">${esc(title)}</h2><button type="button" class="icon-button" ${closeAttr} aria-label="Đóng so sánh">×</button></div>` +
      `<p class="detail-note">${esc(NOTE)}${note ? ` ${esc(note)}` : ''}</p>` + table(options);
  }

  root.CompareTable = { render, table, NOTE };
})(window);
