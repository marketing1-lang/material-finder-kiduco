(function (root) {
  'use strict';

  /*
   * Xuất PDF bảng so sánh — dùng chung cho mọi dòng sản phẩm.
   * Tự gắn nút "Xuất PDF" vào đầu mọi hộp so sánh (dialog.comparison-dialog) khi hộp mở.
   * Bấm nút: dựng một trang in gọn (logo, tiêu đề, ngày xuất, bảng, ghi chú) khổ A4 ngang và mở hộp thoại in
   * của trình duyệt; người dùng chọn "Lưu dưới dạng PDF". Không cần thư viện, chạy được khi không có mạng.
   *   ComparePdf.buildDocument({...}) → chuỗi HTML của trang in
   *   ComparePdf.exportDialog(dialog)  → xuất bảng trong hộp so sánh đang mở
   *   ComparePdf.print(html, filename) → in (test có thể thay hàm này để bắt nội dung)
   */
  const SKIP_DIALOGS = new Set(['requestedDialog']); // hộp đối chiếu danh mục trong ảnh, không phải so sánh sản phẩm
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const slug = (text) => String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'San-pham';

  function cleanTable(table) {
    const copy = table.cloneNode(true);
    copy.querySelectorAll('button, input, select, textarea, dialog, script, [hidden]').forEach((el) => el.remove());
    copy.querySelectorAll('[style]').forEach((el) => el.removeAttribute('style'));
    copy.removeAttribute('class');
    return copy.outerHTML;
  }

  function buildDocument({ heading, line, tableHtml, notes = [], date = new Date(), logoSrc = '', productCount = 0 }) {
    const day = `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
    return `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><title>${esc(`Bảng so sánh kỹ thuật — ${line}`)}</title>
<style>
  @page { size: A4 landscape; margin: 12mm 10mm 14mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Segoe UI", Arial, sans-serif; font-size: 9.5pt; color: #1f2937; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .pdf-header { display: flex; align-items: center; gap: 14px; padding-bottom: 8px; margin-bottom: 10px; border-bottom: 2px solid #1a56db; }
  .pdf-header img { height: 34px; width: auto; }
  .pdf-header h1 { margin: 0; font-size: 15pt; color: #0f2a5c; }
  .pdf-header .pdf-sub { margin: 2px 0 0; color: #4b5563; font-size: 9.5pt; }
  .pdf-meta { margin-left: auto; text-align: right; color: #4b5563; font-size: 8.5pt; line-height: 1.5; }
  .pdf-note { margin: 0 0 8px; padding: 6px 9px; background: #fff8e6; border-left: 3px solid #f59e0b; font-size: 8.5pt; }
  table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  thead { display: table-header-group; }
  tr { break-inside: avoid; page-break-inside: avoid; }
  th, td { border: 1px solid #d1d5db; padding: 4px 6px; text-align: left; vertical-align: top; word-wrap: break-word; overflow-wrap: anywhere; line-height: 1.35; }
  thead th { background: #0f2a5c; color: #fff; font-weight: 600; }
  thead th span, thead th small { display: block; font-size: 7.5pt; font-weight: 400; opacity: .85; letter-spacing: .03em; }
  tbody th { width: 22%; background: #f3f4f6; font-weight: 600; color: #374151; }
  .compare-section-header td, tr[class*="section"] td { background: #e8eefc; color: #0f2a5c; font-weight: 700; }
  .compare-section-header, tr[class*="section"] { break-after: avoid; page-break-after: avoid; }
  img { max-width: 100%; max-height: 32mm; object-fit: contain; }
  a { color: #1a56db; text-decoration: none; }
  .pdf-footer { margin-top: 10px; padding-top: 6px; border-top: 1px solid #d1d5db; color: #6b7280; font-size: 8pt; }
</style></head>
<body>
  <header class="pdf-header">
    ${logoSrc ? `<img src="${esc(logoSrc)}" alt="KIDUCO">` : ''}
    <div><h1>Bảng so sánh kỹ thuật</h1><p class="pdf-sub">${esc(line)}${heading ? ` — ${esc(heading)}` : ''}</p></div>
    <div class="pdf-meta">Ngày xuất: ${day}<br>${productCount} sản phẩm so sánh</div>
  </header>
  ${notes.map((note) => `<p class="pdf-note">${esc(note)}</p>`).join('')}
  ${tableHtml}
  <footer class="pdf-footer">Dữ liệu tham khảo, tổng hợp từ tài liệu kỹ thuật của các hãng. Thông số gần nhau chưa có nghĩa là thay thế trực tiếp được;
    cần đối chiếu tài liệu gốc của hãng và điều kiện vận hành thực tế trước khi chọn. Xuất từ Công cụ so sánh kỹ thuật KIDUCO.</footer>
</body></html>`;
  }

  function print(html, filename) {
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    const previousTitle = document.title;
    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      document.title = previousTitle;
      setTimeout(() => frame.remove(), 1000);
    };
    frame.addEventListener('load', () => {
      const win = frame.contentWindow;
      document.title = filename; // Chrome lấy tên file PDF đề xuất từ tiêu đề trang
      win.document.title = filename;
      win.addEventListener('afterprint', cleanup);
      setTimeout(cleanup, 60000);
      win.focus();
      win.print();
    }, { once: true });
    frame.srcdoc = html;
    document.body.append(frame);
  }

  function exportDialog(dialog) {
    const table = dialog?.querySelector('table');
    if (!table) return false;
    const line = document.getElementById('currentLineLabel')?.textContent.trim() || 'Sản phẩm';
    const date = new Date();
    const html = buildDocument({
      heading: dialog.querySelector('.modal-heading h2')?.textContent.trim() || '',
      line,
      tableHtml: cleanTable(table),
      notes: [...dialog.querySelectorAll('.detail-note')].map((note) => note.textContent.trim()).filter(Boolean),
      date,
      logoSrc: document.querySelector('.brand-logo')?.getAttribute('src') || '',
      productCount: Math.max(0, table.querySelectorAll('thead th').length - 1)
    });
    const filename = `KIDUCO-So-sanh-${slug(line)}-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    api.print(html, filename);
    return true;
  }

  function ensureButton(dialog) {
    if (!dialog.matches?.('dialog.comparison-dialog') || SKIP_DIALOGS.has(dialog.id)) return;
    const heading = dialog.querySelector('.modal-heading');
    if (!heading || heading.querySelector('[data-compare-pdf]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'secondary-button compare-pdf-button';
    button.dataset.comparePdf = '';
    button.title = 'Xuất bảng so sánh ra PDF (khổ A4 ngang)';
    button.textContent = 'Xuất PDF';
    const close = heading.querySelector('.icon-button, [data-close], [aria-label^="Đóng"]');
    close ? heading.insertBefore(button, close) : heading.append(button);
  }

  document.addEventListener('click', (event) => {
    const button = event.target.closest?.('[data-compare-pdf]');
    if (button) exportDialog(button.closest('dialog'));
  });

  // Hộp so sánh được tạo/vẽ lại ở nhiều nơi; gắn nút mỗi khi một hộp mở.
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'attributes' && record.target.open) ensureButton(record.target);
    }
  }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['open'] });

  const api = { buildDocument, exportDialog, print, ensureButton };
  root.ComparePdf = api;
})(window);
