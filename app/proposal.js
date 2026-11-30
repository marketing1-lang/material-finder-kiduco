(function (root) {
  'use strict';
  /*
   * Phiếu đề xuất sửa dữ liệu (thiết kế docs/superpowers/specs/2026-11-30-data-review-editor-design.md §4.4).
   * - Mọi hộp chi tiết sản phẩm (mọi dòng) có nút "Đề xuất sửa": chọn mục đang hiện, nhập giá trị đúng + nguồn + người đề xuất.
   * - Nút bánh răng (#adminFab) mở "Phiếu đề xuất của tôi": xem / xóa / xuất file JSON để gửi (Zalo, email).
   * - Không mật khẩu, không sửa dữ liệu, không gửi mạng. Lưu tạm localStorage (bọc try/catch; bị chặn thì giữ trong bộ nhớ).
   * Người duyệt nhập file vào trình biên tập cục bộ (node tools/editor/serve.js) để chấp nhận / từ chối.
   */
  const KEY = 'kiduco-proposals', WHO = 'kiduco-proposal-reporter';
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let memory = [], memoryWho = '';
  const load = () => { try { const s = root.localStorage.getItem(KEY); return s ? JSON.parse(s) : memory; } catch { return memory; } };
  const store = (list) => { memory = list; try { root.localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* chế độ riêng tư: giữ trong bộ nhớ */ } };
  const reporter = () => { try { return root.localStorage.getItem(WHO) || memoryWho; } catch { return memoryWho; } };
  const setReporter = (v) => { memoryWho = v; try { root.localStorage.setItem(WHO, v); } catch { /* bỏ qua */ } };
  const newId = () => `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  /* sản phẩm vừa bấm mở chi tiết: thuộc tính data-*-detail / data-product-id / data-product của nút hoặc thẻ */
  let last = null;
  document.addEventListener('click', (e) => {
    for (let el = e.target; el && el !== document; el = el.parentElement) {
      const ds = el.dataset || {};
      const key = Object.keys(ds).find((k) => /Detail$/.test(k) && ds[k]) || (ds.productId ? 'productId' : ds.product ? 'product' : null);
      if (key) { last = { productId: ds[key], at: Date.now() }; return; }
    }
  }, true);

  function fieldsOf(dialog) {
    const out = [], seen = new Set();
    const add = (l, v) => { l = String(l || '').replace(/\s+/g, ' ').trim().replace(/:$/, ''); v = String(v || '').replace(/\s+/g, ' ').trim(); const k = `${l}|${v}`; if (l && v && !seen.has(k) && out.length < 250) { seen.add(k); out.push([l, v]); } };
    dialog.querySelectorAll('tr').forEach((tr) => { const th = tr.querySelector('th'), td = tr.querySelector('td'); if (th && td) add(th.textContent, td.textContent); });
    dialog.querySelectorAll('.limit-row').forEach((r) => add(r.querySelector('.limit-lbl,span')?.textContent, r.querySelector('strong')?.textContent));
    return out;
  }
  const isDetail = (d) => d.matches('dialog') && /detail/.test(d.className) && !d.classList.contains('proposal-dialog') && d.querySelector('h2');

  function attach(dialog) {
    if (!isDetail(dialog) || dialog.querySelector('[data-proposal-open]')) return;
    const host = dialog.querySelector('.detail-sidebar') || dialog.querySelector('.modal-heading') || dialog.firstElementChild || dialog;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'secondary-button proposal-open'; btn.dataset.proposalOpen = '';
    btn.textContent = 'Đề xuất sửa dữ liệu';
    btn.title = 'Báo thông số sai / thiếu kèm nguồn — người duyệt sẽ kiểm tra';
    host.appendChild(btn);
  }
  new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'attributes' && m.target.open) attach(m.target);
      if (m.type === 'childList') m.target.closest?.('dialog[open]') && attach(m.target.closest('dialog[open]'));
    }
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'], childList: true });

  /* ---------- hộp thoại ---------- */
  function dialog(id) {
    let d = document.getElementById(id);
    if (!d) { d = document.createElement('dialog'); d.id = id; d.className = 'proposal-dialog'; document.body.appendChild(d); d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); }
    return d;
  }
  function openForm(detail) {
    const name = detail.querySelector('h2')?.textContent.trim() || '';
    const fields = fieldsOf(detail);
    const ctx = { lineId: root.MaterialFinderState?.line || null, productId: last && Date.now() - last.at < 10 * 60 * 1000 ? last.productId : null, productName: name };
    const d = dialog('proposalFormDialog');
    d.innerHTML = `<form method="dialog" class="proposal-form">
      <div class="modal-heading"><div><div class="eyebrow">ĐỀ XUẤT SỬA DỮ LIỆU</div><h2>${esc(name)}</h2></div><button type="button" class="icon-button" data-proposal-close aria-label="Đóng">×</button></div>
      <p class="detail-note">Phiếu được lưu trên máy này. Bấm nút bánh răng ⚙ để xuất file gửi người duyệt. Dữ liệu trên app không thay đổi cho tới khi người duyệt chấp nhận.</p>
      <label>Mục cần sửa<select name="field"><option value="">— Chọn mục đang hiện —</option>${fields.map(([l, v], i) => `<option value="${i}">${esc(l)}: ${esc(v.slice(0, 80))}</option>`).join('')}<option value="other">Mục khác / thiếu thông tin</option></select></label>
      <label data-other hidden>Tên mục<input name="label" placeholder="vd. Áp suất làm việc"></label>
      <label>Giá trị đang hiện<input name="current" readonly></label>
      <label>Giá trị đúng *<input name="proposed" required placeholder="vd. 208-230/460 V"></label>
      <label>Nguồn *<input name="source" required placeholder="Tên catalogue + trang, hoặc link"></label>
      <label>Người đề xuất *<input name="reporter" required value="${esc(reporter())}"></label>
      <label>Ghi chú<textarea name="note" rows="2"></textarea></label>
      <div class="proposal-actions"><button type="button" class="secondary-button" data-proposal-close>Hủy</button><button type="submit" class="primary-button">Lưu phiếu</button></div>
    </form>`;
    const f = d.querySelector('form');
    f.field.addEventListener('change', () => { const v = f.field.value; d.querySelector('[data-other]').hidden = v !== 'other'; f.current.value = v && v !== 'other' ? fields[Number(v)][1] : ''; });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = f.field.value; if (!v) { f.field.focus(); return; }
      const label = v === 'other' ? f.label.value.trim() : fields[Number(v)][0];
      setReporter(f.reporter.value.trim());
      store([...load(), { id: newId(), ...ctx, fieldLabel: label, currentValue: f.current.value, proposedValue: f.proposed.value.trim(), source: f.source.value.trim(), reporter: f.reporter.value.trim(), note: f.note.value.trim(), createdAt: new Date().toISOString() }]);
      d.close(); toast(`Đã lưu phiếu (${load().length} phiếu chưa gửi). Bấm ⚙ để xuất file.`);
    });
    d.showModal();
  }
  function exportFile() {
    const list = load();
    const data = { schema: 'kiduco-proposals/1', app: 'Material Finder', exportedAt: new Date().toISOString(), proposals: list };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `phieu-de-xuat-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    return data;
  }
  function openList() {
    const list = load();
    const d = dialog('proposalListDialog');
    d.innerHTML = `<div class="modal-heading"><div><div class="eyebrow">PHIẾU ĐỀ XUẤT SỬA DỮ LIỆU</div><h2>Phiếu của tôi (${list.length})</h2></div><button type="button" class="icon-button" data-proposal-close aria-label="Đóng">×</button></div>
      <p class="detail-note">Mở một sản phẩm → "Đề xuất sửa dữ liệu" để thêm phiếu. Xuất file rồi gửi người duyệt; người duyệt nhập file vào trình biên tập dữ liệu trên máy dự án.</p>
      ${list.length ? `<div class="wide-table-wrap"><table class="cable-config-table"><thead><tr><th>Sản phẩm</th><th>Mục</th><th>Đang hiện → Đúng</th><th>Nguồn</th><th>Người · ngày</th><th></th></tr></thead><tbody>${list.map((p) => `<tr><td>${esc(p.productName)}</td><td>${esc(p.fieldLabel)}</td><td>${esc(p.currentValue)} → <strong>${esc(p.proposedValue)}</strong></td><td>${esc(p.source)}</td><td>${esc(p.reporter)} · ${esc(String(p.createdAt).slice(0, 10))}</td><td><button type="button" class="sidebar-link" data-proposal-delete="${esc(p.id)}">Xóa</button></td></tr>`).join('')}</tbody></table></div>` : '<p>Chưa có phiếu nào.</p>'}
      <div class="proposal-actions">${list.length ? '<button type="button" class="secondary-button" data-proposal-clear>Xóa hết (sau khi đã gửi)</button><button type="button" class="primary-button" data-proposal-export>Xuất file phiếu</button>' : ''}<button type="button" class="secondary-button" data-proposal-close>Đóng</button></div>`;
    if (!d.open) d.showModal();
  }
  function toast(msg) {
    let t = document.getElementById('proposalToast');
    if (!t) { t = document.createElement('div'); t.id = 'proposalToast'; t.className = 'proposal-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 3500);
  }
  document.addEventListener('click', (e) => {
    const open = e.target.closest('[data-proposal-open]'); if (open) { openForm(open.closest('dialog')); return; }
    if (e.target.closest('[data-proposal-close]')) { e.target.closest('dialog')?.close(); return; }
    if (e.target.closest('#adminFab')) { openList(); return; }
    if (e.target.closest('[data-proposal-export]')) { exportFile(); toast('Đã xuất file phiếu.'); return; }
    if (e.target.closest('[data-proposal-clear]')) { if (confirm('Xóa hết phiếu trên máy này? (đã xuất file chưa?)')) { store([]); openList(); } return; }
    const del = e.target.closest('[data-proposal-delete]'); if (del) { store(load().filter((p) => p.id !== del.dataset.proposalDelete)); openList(); }
  });

  root.ProposalBox = { list: load, exportFile, openList, _fieldsOf: fieldsOf };
})(typeof window !== 'undefined' ? window : globalThis);
