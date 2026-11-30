(function (root) {
  'use strict';
  /*
   * Phiếu đề xuất sửa dữ liệu (thiết kế 2026-11-30-data-review-editor-design.md §4.4 + 2026-11-30-feedback-store-design.md §5).
   * - Mọi hộp chi tiết sản phẩm có nút "Đề xuất sửa dữ liệu".
   * - App chạy cùng máy chủ phiếu (/api/feedback/ping trả lời) → GỬI thẳng lên máy chủ; "Phiếu của tôi" lấy trạng thái từ máy chủ.
   *   Gửi lỗi → giữ trong hàng đợi trên máy, tự gửi lại lần sau.
   * - Mở file Material-Finder.html (không máy chủ) → lưu tạm trên máy + xuất file JSON như trước.
   * - Admin (Cloudflare Access xác nhận, /api/admin/whoami = 200) → chuông 🔔 + bảng phiếu: lọc, đổi trạng thái, mở sản phẩm.
   * Không mật khẩu trong mã; mọi chữ người nhập hiển thị dạng chữ (escape). localStorage bọc try/catch.
   */
  const KEY = 'kiduco-proposals', SENT = 'kiduco-proposals-sent', WHO = 'kiduco-proposal-reporter', DEV = 'kiduco-device';
  const STATUS = { new: 'Mới', 'in-progress': 'Đang xử lý', done: 'Đã sửa', wontfix: 'Không sửa' };
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mem = {};
  const lsGet = (k, d) => { try { const s = root.localStorage.getItem(k); return s === null ? (k in mem ? mem[k] : d) : JSON.parse(s); } catch { return k in mem ? mem[k] : d; } };
  const lsSet = (k, v) => { mem[k] = v; try { root.localStorage.setItem(k, JSON.stringify(v)); } catch { /* chế độ riêng tư: giữ trong bộ nhớ */ } };
  const load = () => lsGet(KEY, []);
  const store = (list) => lsSet(KEY, list);
  const reporter = () => lsGet(WHO, '');
  const newId = () => `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  function device() {
    let d = lsGet(DEV, '');
    if (!d) { const a = new Uint8Array(16); (root.crypto || {}).getRandomValues ? root.crypto.getRandomValues(a) : a.forEach((_, i) => { a[i] = Math.floor(Math.random() * 256); }); d = `dev-${[...a].map((x) => x.toString(16).padStart(2, '0')).join('')}`; lsSet(DEV, d); }
    return d;
  }
  const api = (p, opts = {}) => fetch(p, { credentials: 'same-origin', ...opts, headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) } });

  /* ---------- chế độ: trực tuyến / tại chỗ ---------- */
  let online = false, admin = null;
  const ready = (async () => {
    if (!/^https?:$/.test(root.location?.protocol || '')) return;
    try {
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 4000);
      const r = await fetch('/api/feedback/ping', { signal: ctl.signal, cache: 'no-store' }); clearTimeout(t);
      online = r.ok && (await r.json()).service === 'feedback';
    } catch { online = false; }
    if (!online) return;
    flush();
    try { const r = await api('/api/admin/whoami', { cache: 'no-store' }); if (r.ok) { admin = (await r.json()).who; showBell(); } } catch { /* không phải admin */ }
  })();
  async function sendOne(p) {
    const r = await api('/api/feedback', { method: 'POST', headers: { 'X-Device': device() }, body: JSON.stringify({ ...p, appVersion: root.APP_VERSION_LABEL || '' }) });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || `Lỗi ${r.status}`);
    const res = await r.json();
    lsSet(SENT, [...lsGet(SENT, []), res.id]);
    return res;
  }
  async function flush() {
    const list = load(); if (!online || !list.length) return 0;
    const left = []; let sent = 0;
    for (const p of list) { try { await sendOne(p); sent += 1; } catch { left.push(p); } }
    store(left);
    return sent;
  }

  /* ---------- sản phẩm vừa bấm mở chi tiết ---------- */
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
    btn.textContent = 'Đề xuất sửa dữ liệu'; btn.title = 'Báo thông số sai / thiếu kèm nguồn — người duyệt sẽ kiểm tra';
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
      <p class="detail-note">${online ? 'Phiếu được gửi tới người duyệt. Xem trạng thái ở nút bánh răng ⚙ → "Phiếu của tôi".' : 'Phiếu được lưu trên máy này. Bấm nút bánh răng ⚙ để xuất file gửi người duyệt.'} Dữ liệu trên app không đổi cho tới khi người duyệt chấp nhận.</p>
      <label>Mục cần sửa<select name="field"><option value="">— Chọn mục đang hiện —</option>${fields.map(([l, v], i) => `<option value="${i}">${esc(l)}: ${esc(v.slice(0, 80))}</option>`).join('')}<option value="other">Mục khác / thiếu thông tin</option></select></label>
      <label data-other hidden>Tên mục<input name="label" maxlength="300" placeholder="vd. Áp suất làm việc"></label>
      <label>Giá trị đang hiện<input name="current" readonly></label>
      <label>Giá trị đúng *<input name="proposed" required maxlength="2000" placeholder="vd. 208-230/460 V"></label>
      <label>Nguồn *<input name="source" required maxlength="2000" placeholder="Tên catalogue + trang, hoặc link"></label>
      <label>Người đề xuất *<input name="reporter" required maxlength="200" value="${esc(reporter())}"></label>
      <label>Ghi chú<textarea name="note" rows="2" maxlength="2000"></textarea></label>
      <div class="proposal-actions"><button type="button" class="secondary-button" data-proposal-close>Hủy</button><button type="submit" class="primary-button">${online ? 'Gửi phiếu' : 'Lưu phiếu'}</button></div>
    </form>`;
    const f = d.querySelector('form');
    f.field.addEventListener('change', () => { const v = f.field.value; d.querySelector('[data-other]').hidden = v !== 'other'; f.current.value = v && v !== 'other' ? fields[Number(v)][1] : ''; });
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = f.field.value; if (!v) { f.field.focus(); return; }
      const p = { id: newId(), ...ctx, fieldLabel: v === 'other' ? f.label.value.trim() : fields[Number(v)][0], currentValue: f.current.value, proposedValue: f.proposed.value.trim(), source: f.source.value.trim(), reporter: f.reporter.value.trim(), note: f.note.value.trim(), createdAt: new Date().toISOString() };
      lsSet(WHO, p.reporter);
      d.close();
      await ready;
      if (online) {
        try { await sendOne(p); toast('Đã gửi phiếu tới người duyệt. Cảm ơn bạn!'); return; }
        catch (err) { store([...load(), p]); toast(`Chưa gửi được (${err.message}) — phiếu được giữ lại và sẽ gửi lại sau.`); return; }
      }
      store([...load(), p]);
      toast(`Đã lưu phiếu (${load().length} phiếu chưa gửi). Bấm ⚙ để xuất file.`);
    });
    d.showModal();
  }
  function exportFile() {
    const data = { schema: 'kiduco-proposals/1', app: 'Material Finder', appVersion: root.APP_VERSION_LABEL || '', exportedAt: new Date().toISOString(), proposals: load() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `phieu-de-xuat-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    return data;
  }
  const row = (p, extra = '') => `<tr><td>${esc(p.productName)}</td><td>${esc(p.fieldLabel)}</td><td>${esc(p.currentValue)} → <strong>${esc(p.proposedValue)}</strong></td><td>${esc(p.source)}</td><td>${esc(p.reporter)} · ${esc(String(p.createdAt).slice(0, 10))}</td>${extra}</tr>`;
  async function openList() {
    await ready;
    const local = load();
    const d = dialog('proposalListDialog');
    let sent = [];
    if (online) { try { sent = (await (await api('/api/feedback/mine', { headers: { 'X-Device': device() }, cache: 'no-store' })).json()).items || []; } catch { sent = []; } }
    d.innerHTML = `<div class="modal-heading"><div><div class="eyebrow">PHIẾU ĐỀ XUẤT SỬA DỮ LIỆU</div><h2>Phiếu của tôi</h2></div><button type="button" class="icon-button" data-proposal-close aria-label="Đóng">×</button></div>
      ${online ? `<h3>Đã gửi (${sent.length})</h3>${sent.length ? `<div class="wide-table-wrap"><table class="cable-config-table" data-proposal-sent><thead><tr><th>Sản phẩm</th><th>Mục</th><th>Đang hiện → Đúng</th><th>Nguồn</th><th>Người · ngày</th><th>Trạng thái</th></tr></thead><tbody>${sent.map((p) => row(p, `<td><span class="proposal-status s-${esc(p.status)}">${esc(STATUS[p.status] || p.status)}</span>${p.statusNote ? `<br><small>${esc(p.statusNote)}</small>` : ''}</td>`)).join('')}</tbody></table></div>` : '<p>Chưa gửi phiếu nào từ máy này.</p>'}` : '<p class="detail-note">Mở một sản phẩm → "Đề xuất sửa dữ liệu" để thêm phiếu. Xuất file rồi gửi người duyệt.</p>'}
      ${local.length || !online ? `<h3>${online ? `Chưa gửi được (${local.length})` : `Phiếu trên máy này (${local.length})`}</h3>${local.length ? `<div class="wide-table-wrap"><table class="cable-config-table" data-proposal-local><thead><tr><th>Sản phẩm</th><th>Mục</th><th>Đang hiện → Đúng</th><th>Nguồn</th><th>Người · ngày</th><th></th></tr></thead><tbody>${local.map((p) => row(p, `<td><button type="button" class="sidebar-link" data-proposal-delete="${esc(p.id)}">Xóa</button></td>`)).join('')}</tbody></table></div>` : '<p>Chưa có phiếu nào.</p>'}` : ''}
      <div class="proposal-actions">${local.length && online ? '<button type="button" class="primary-button" data-proposal-retry>Gửi lại</button>' : ''}${local.length && !online ? '<button type="button" class="secondary-button" data-proposal-clear>Xóa hết (sau khi đã gửi)</button><button type="button" class="primary-button" data-proposal-export>Xuất file phiếu</button>' : ''}<button type="button" class="secondary-button" data-proposal-close>Đóng</button></div>`;
    if (!d.open) d.showModal();
  }

  /* ---------- admin: chuông + bảng phiếu ---------- */
  async function refreshBell() {
    const b = document.getElementById('feedbackBell'); if (!b) return;
    try { const c = (await (await api('/api/admin/feedback/counts', { cache: 'no-store' })).json()).counts || {}; b.querySelector('span').textContent = c.new || ''; b.querySelector('span').hidden = !c.new; b.title = `${c.new || 0} phiếu mới · ${c['in-progress'] || 0} đang xử lý`; } catch { /* bỏ qua */ }
  }
  function showBell() {
    if (document.getElementById('feedbackBell')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.id = 'feedbackBell'; b.className = 'feedback-bell'; b.setAttribute('aria-label', 'Phiếu phản hồi cần xử lý');
    b.innerHTML = '🔔<span hidden></span>';
    document.body.appendChild(b);
    refreshBell(); setInterval(refreshBell, 120000);
  }
  let adminFilter = { status: 'new', line: '' };
  async function openAdmin() {
    const d = dialog('feedbackAdminDialog');
    const q = new URLSearchParams(adminFilter);
    let data = { items: [], total: 0 };
    try { data = await (await api(`/api/admin/feedback?${q}`, { cache: 'no-store' })).json(); } catch { /* lỗi mạng */ }
    d.innerHTML = `<div class="modal-heading"><div><div class="eyebrow">QUẢN TRỊ · ${esc(admin)}</div><h2>Phiếu phản hồi (${data.total})</h2></div><button type="button" class="icon-button" data-proposal-close aria-label="Đóng">×</button></div>
      <div class="proposal-filters"><label>Trạng thái <select data-fb-filter="status"><option value="">Tất cả</option>${Object.entries(STATUS).map(([k, v]) => `<option value="${k}"${adminFilter.status === k ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
      <p class="detail-note">Sửa dữ liệu thật bằng trình biên tập trên máy dự án ("Kéo phiếu từ Cloudflare"), hoặc đổi trạng thái tại đây sau khi đã sửa.</p></div>
      ${data.items.length ? data.items.map((p) => `<div class="fb-item" data-fb-id="${esc(p.id)}">
        <div><strong>${esc(p.productName || p.productId || '(không rõ sản phẩm)')}</strong> <small>${esc(p.lineId)} · ${esc(p.reporter)} · ${esc(String(p.createdAt).slice(0, 16).replace('T', ' '))} · ${esc(p.appVersion)}</small></div>
        <div>Mục <em>${esc(p.fieldLabel)}</em>: <code>${esc(p.currentValue)}</code> → <strong>${esc(p.proposedValue)}</strong></div>
        <div>Nguồn: ${esc(p.source)}${p.note ? ` · Ghi chú: ${esc(p.note)}` : ''}</div>
        <div class="proposal-actions"><select data-fb-status>${Object.entries(STATUS).map(([k, v]) => `<option value="${k}"${p.status === k ? ' selected' : ''}>${v}</option>`).join('')}</select><input data-fb-note maxlength="2000" placeholder="Ghi chú cho người gửi" value="${esc(p.statusNote)}"><button type="button" class="primary-button" data-fb-save>Lưu</button>${p.lineId ? '<button type="button" class="secondary-button" data-fb-open>Mở sản phẩm</button>' : ''}</div>
      </div>`).join('') : '<p>Không có phiếu.</p>'}
      <div class="proposal-actions"><button type="button" class="secondary-button" data-proposal-close>Đóng</button></div>`;
    d._items = data.items;
    if (!d.open) d.showModal();
  }
  async function openProduct(p) {
    const menu = document.querySelector(`[data-line-id="${CSS.escape(p.lineId)}"]`);
    if (menu) menu.click();
    await new Promise((r) => setTimeout(r, 500));
    const id = CSS.escape(p.productId || '');
    const target = id && (document.querySelector(`[data-product-id="${id}"] .material-image`) || [...document.querySelectorAll('button,[role="button"],a')].find((el) => Object.entries(el.dataset || {}).some(([k, v]) => /Detail$/.test(k) && v === p.productId)));
    if (target) target.click(); else toast(`Đã chuyển sang dòng sản phẩm. Tìm: ${p.productName || p.productId}`);
  }
  function toast(msg) {
    let t = document.getElementById('proposalToast');
    if (!t) { t = document.createElement('div'); t.id = 'proposalToast'; t.className = 'proposal-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 4000);
  }
  document.addEventListener('change', (e) => { const f = e.target.closest('[data-fb-filter]'); if (f) { adminFilter[f.dataset.fbFilter] = f.value; openAdmin(); } });
  document.addEventListener('click', async (e) => {
    const open = e.target.closest('[data-proposal-open]'); if (open) { openForm(open.closest('dialog')); return; }
    if (e.target.closest('[data-proposal-close]')) { e.target.closest('dialog')?.close(); return; }
    if (e.target.closest('#adminFab')) { openList(); return; }
    if (e.target.closest('#feedbackBell')) { openAdmin(); return; }
    if (e.target.closest('[data-proposal-export]')) { exportFile(); toast('Đã xuất file phiếu.'); return; }
    if (e.target.closest('[data-proposal-retry]')) { const n = await flush(); toast(n ? `Đã gửi ${n} phiếu.` : 'Chưa gửi được, thử lại sau.'); openList(); return; }
    if (e.target.closest('[data-proposal-clear]')) { if (confirm('Xóa hết phiếu trên máy này? (đã xuất file chưa?)')) { store([]); openList(); } return; }
    const del = e.target.closest('[data-proposal-delete]'); if (del) { store(load().filter((p) => p.id !== del.dataset.proposalDelete)); openList(); return; }
    const item = e.target.closest('[data-fb-id]');
    if (item) {
      const d = document.getElementById('feedbackAdminDialog');
      const p = (d._items || []).find((x) => x.id === item.dataset.fbId);
      if (e.target.closest('[data-fb-open]') && p) { d.close(); openProduct(p); return; }
      if (e.target.closest('[data-fb-save]')) {
        const r = await api(`/api/admin/feedback/${encodeURIComponent(item.dataset.fbId)}`, { method: 'PATCH', headers: { 'X-Requested-With': 'kiduco' }, body: JSON.stringify({ status: item.querySelector('[data-fb-status]').value, statusNote: item.querySelector('[data-fb-note]').value }) });
        toast(r.ok ? 'Đã lưu trạng thái phiếu.' : 'Không lưu được.'); refreshBell(); openAdmin();
      }
    }
  });

  root.ProposalBox = { list: load, exportFile, openList, ready, isOnline: () => online, isAdmin: () => !!admin, _fieldsOf: fieldsOf };
})(typeof window !== 'undefined' ? window : globalThis);
