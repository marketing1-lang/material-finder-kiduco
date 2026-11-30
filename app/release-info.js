(function (root) {
  'use strict';
  /*
   * Ngày cập nhật dữ liệu + phiên bản + "Đã cập nhật gì" (window.APP_BUILD do bộ dựng gắn — tools/build/build-info.js).
   * Hiện ở chân trang; bấm mở danh sách ghi chú phát hành. Chạy app từ app/ (chưa dựng) thì không có APP_BUILD → ẩn.
   */
  const b = root.APP_BUILD;
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const vnDate = (d) => (d ? d.split('-').reverse().join('/') : '');
  root.APP_VERSION_LABEL = b ? `${b.date || ''} · ${b.version}` : 'chưa dựng';
  function init() {
    if (!b) return;
    const footer = document.querySelector('.page-footer');
    if (!footer || footer.querySelector('#footerBuild')) return;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'footerBuild'; btn.className = 'footer-build';
    btn.textContent = `${b.date ? `Dữ liệu cập nhật ${vnDate(b.date)}` : 'Phiên bản'} · ${b.version}`;
    btn.title = 'Xem "Đã cập nhật gì"';
    footer.insertBefore(btn, footer.lastElementChild);
    btn.addEventListener('click', () => {
      let d = document.getElementById('releaseNotesDialog');
      if (!d) { d = document.createElement('dialog'); d.id = 'releaseNotesDialog'; d.className = 'proposal-dialog'; document.body.appendChild(d); d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-release-close]')) d.close(); }); }
      d.innerHTML = `<div class="modal-heading"><div><div class="eyebrow">PHIÊN BẢN ${esc(b.version)}</div><h2>Đã cập nhật gì</h2></div><button type="button" class="icon-button" data-release-close aria-label="Đóng">×</button></div>
        ${(b.notes || []).map((n) => `<h3>${esc(vnDate(n.date))}</h3><ul>${n.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`).join('') || '<p>Chưa có ghi chú phát hành.</p>'}
        <p class="detail-note">Thấy thông số sai? Mở sản phẩm → "Đề xuất sửa dữ liệu".</p>`;
      d.showModal();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(typeof window !== 'undefined' ? window : globalThis);
