/* Trình biên tập dữ liệu cục bộ (giao diện). Máy chủ: tools/editor/serve.js. Thiết kế: 2026-11-30-data-review-editor-design.md */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const api = async (url, opts) => { const r = await fetch(url, opts); const j = await r.json(); if (!r.ok) throw new Error(j.error || r.statusText); return j; };
  const post = (url, data) => api(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  const STATUS = { 'needs-review': 'Cần xác minh', reviewed: 'Đã kiểm tra', draft: 'Nháp', published: 'Đã xuất bản', deprecated: 'Ngừng' };
  const MAX_ARRAY_EDIT = 30; // mảng dài hơn / mảng đối tượng: chỉ xem (giai đoạn 1)
  let LABELS = {};
  let cats = [], current = null, changes = new Map(); // path → {old, new}

  const getPath = (o, p) => p.split('.').reduce((c, k) => (c == null ? undefined : Array.isArray(c) ? c[Number(k)] : c[k]), o);
  const label = (p) => { const ks = p.split('.'); const last = ks[ks.length - 1]; const pretty = /^\d+$/.test(last) ? `#${Number(last) + 1}` : (LABELS[last] || last); return pretty; };

  /* ---------- danh sách ---------- */
  async function loadCategories() {
    cats = await api('/api/categories');
    const keep = $('edCategory').value; // giữ dòng đang chọn khi nạp lại số đếm sau khi lưu
    $('edCategory').innerHTML = cats.map((c) => `<option value="${esc(c.id)}">${esc(c.label)} (${c.count}${c.reviewed ? ` · ${c.reviewed} đã KT` : ''}${c.edits ? ` · ${c.edits} sửa` : ''})</option>`).join('');
    const saved = keep || new URLSearchParams(location.search).get('category');
    if (saved && cats.some((c) => c.id === saved)) $('edCategory').value = saved;
  }
  async function loadList() {
    const q = new URLSearchParams({ category: $('edCategory').value, q: $('edSearch').value, status: $('edStatus').value });
    const list = await api(`/api/products?${q}`);
    $('edCount').textContent = `${list.length} sản phẩm`;
    $('edProducts').innerHTML = list.map((p) => `<li><button type="button" data-id="${esc(p.id)}"${current && current.record.id === p.id ? ' aria-current="true"' : ''}>${esc(p.name)}<span class="ed-badge${p.status === 'reviewed' ? ' ok' : ''}">${esc(STATUS[p.status] || p.status)}</span>${p.edited ? '<span class="ed-badge edit">đã sửa</span>' : ''}<small>${esc(p.brand)} · ${esc(p.model || p.id)}</small></button></li>`).join('');
  }

  /* ---------- chi tiết ---------- */
  function fieldInput(path, value) {
    const id = `f-${path.replace(/[^a-z0-9]/gi, '_')}`;
    if (typeof value === 'boolean') return `<select id="${id}" data-path="${esc(path)}" data-kind="bool"><option value="true"${value ? ' selected' : ''}>Có (true)</option><option value="false"${!value ? ' selected' : ''}>Không (false)</option></select>`;
    const kind = typeof value === 'number' ? 'number' : value === null ? 'null' : 'string';
    const v = value === null ? '' : String(value);
    if (kind === 'string' && v.length > 90) return `<textarea id="${id}" data-path="${esc(path)}" data-kind="string" rows="${Math.min(8, Math.ceil(v.length / 90))}">${esc(v)}</textarea>`;
    return `<input id="${id}" data-path="${esc(path)}" data-kind="${kind}" value="${esc(v)}"${kind === 'number' ? ' inputmode="decimal"' : ''}${kind === 'null' ? ' placeholder="(trống)"' : ''}>`;
  }
  function tree(obj, prefix, depth) {
    if (obj === null || typeof obj !== 'object') return `<div class="ed-field"><span>${esc(label(prefix))}<code>${esc(prefix)}</code></span>${fieldInput(prefix, obj)}</div>`;
    if (Array.isArray(obj)) {
      const primitive = obj.every((x) => x === null || typeof x !== 'object');
      if (!primitive || obj.length > MAX_ARRAY_EDIT) return `<div class="ed-field"><span>${esc(label(prefix))}<code>${esc(prefix)}</code></span><details class="ed-readonly"><summary>${obj.length} mục — chỉ xem (giai đoạn 1)</summary><pre>${esc(JSON.stringify(obj, null, 1).slice(0, 6000))}</pre></details></div>`;
      if (!obj.length) return `<div class="ed-field"><span>${esc(label(prefix))}<code>${esc(prefix)}</code></span><span class="ed-readonly">(trống)</span></div>`;
    }
    const entries = Array.isArray(obj) ? obj.map((v, i) => [String(i), v]) : Object.entries(obj);
    const inner = entries.map(([k, v]) => tree(v, prefix ? `${prefix}.${k}` : k, depth + 1)).join('');
    if (!prefix) return inner;
    const hasMinMax = !Array.isArray(obj) && typeof obj.min === 'number' && typeof obj.max === 'number';
    return `<details class="ed-group"${depth < 2 ? ' open' : ''} data-group="${esc(prefix)}"${hasMinMax ? ' data-minmax="1"' : ''}><summary>${esc(label(prefix))} <code>${esc(prefix)}</code></summary>${inner}</details>`;
  }
  function sourceLinks(r) {
    return (r.sources || []).map((s, i) => {
      const pdf = s.document ? `/api/source?doc=${encodeURIComponent(s.document)}${s.page ? `#page=${s.page}` : ''}` : null;
      return `<li>[${i + 1}] ${esc(s.title)}${s.page ? `, trang ${esc(s.page)}` : ''} ${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">link ↗</a>` : ''} ${pdf ? `<a href="${pdf}" target="_blank" rel="noopener" data-pdf>mở PDF đã lưu ↗</a>` : ''}</li>`;
    }).join('');
  }
  async function openProduct(id) {
    if (changes.size && !confirm('Bỏ các thay đổi chưa lưu?')) return;
    changes.clear();
    current = await api(`/api/product?${new URLSearchParams({ category: $('edCategory').value, id })}`);
    const r = current.record;
    const editable = { name: r.name, model: r.model, description: r.description, specifications: r.specifications, applications: r.applications, notes: r.notes };
    Object.keys(editable).forEach((k) => editable[k] === undefined && delete editable[k]);
    $('edDetail').innerHTML = `
      <div class="ed-head"><h2>${esc(r.name)}</h2><div class="ed-sub">${esc(r.id)} · ${esc(current.categoryId)} · <strong>${esc(STATUS[r.status] || r.status)}</strong>${r.review ? ` · ${esc(r.review.by)} · ${esc(String(r.review.at).slice(0, 10))}` : ''}</div></div>
      ${current.claims.length ? `<div class="ed-warn">⚠ Bảng phân việc: ${current.claims.map((c) => `${esc(c.who)} đang làm "${esc(c.task)}"`).join('; ')}. Sửa lúc này có thể đụng việc của AI đó.</div>` : ''}
      <div class="ed-section ed-sources"><h3>Nguồn đối chiếu</h3><ol>${sourceLinks(r)}</ol></div>
      <div class="ed-section"><h3>Trường dữ liệu</h3><div id="edTree">${tree(editable, '', 0)}</div></div>
      <div class="ed-section ed-diff" id="edDiff" hidden><h3>Thay đổi chưa lưu</h3><table><thead><tr><th>Trường</th><th>Hiện tại</th><th>Mới</th></tr></thead><tbody></tbody></table></div>
      <div class="ed-section"><h3>Lịch sử sửa (${current.history.length})</h3><ul class="ed-history">${current.history.slice().reverse().map((e) => `<li>${esc(String(e.at).slice(0, 16).replace('T', ' '))} · ${esc(e.by)} · ${e.type === 'set' ? `${esc(e.path)}: ${esc(JSON.stringify(e.old))} → ${esc(JSON.stringify(e.new))}` : e.type === 'review' ? 'đánh dấu đã kiểm tra' : `ghi chú: ${esc(e.text)}`} — ${esc(e.reason)}</li>`).join('') || '<li>Chưa có.</li>'}</ul></div>
      <div class="ed-savebar">
        <label>Lý do * <input id="edReason" placeholder="vd. Đối chiếu bảng chọn catalogue"></label>
        <label>Nguồn * <input id="edSource" placeholder="vd. [1] trang 2, hoặc link"></label>
        <button type="button" id="edReview">Đánh dấu Đã kiểm tra</button>
        <button type="button" id="edAddNote">Thêm ghi chú</button>
        <button type="button" class="primary" id="edSave" disabled>Lưu thay đổi</button>
      </div>`;
    document.querySelectorAll('#edProducts button').forEach((b) => b.setAttribute('aria-current', String(b.dataset.id === id)));
  }
  function parseInput(el) {
    const kind = el.dataset.kind, raw = el.value.trim();
    if (kind === 'bool') return { ok: true, value: raw === 'true' };
    if (kind === 'number' || (kind === 'null' && /^-?\d+(?:[.,]\d+)?$/.test(raw))) {
      if (raw === '' && kind === 'null') return { ok: true, value: null };
      const n = Number(raw.replace(',', '.'));
      return Number.isFinite(n) && raw !== '' ? { ok: true, value: n } : { ok: false, error: 'Phải là số' };
    }
    if (kind === 'null' && raw === '') return { ok: true, value: null };
    return { ok: true, value: el.tagName === 'TEXTAREA' ? el.value : raw };
  }
  function onEdit(el) {
    const p = el.dataset.path, old = getPath(current.record, p), parsed = parseInput(el);
    el.classList.toggle('invalid', !parsed.ok);
    if (parsed.ok && JSON.stringify(parsed.value) !== JSON.stringify(old)) { changes.set(p, { old, new: parsed.value }); el.classList.add('changed'); }
    else { changes.delete(p); el.classList.remove('changed'); }
    // cảnh báo min > max trong cùng nhóm
    const g = el.closest('[data-minmax]');
    if (g) {
      const val = (k) => { const c = changes.get(`${g.dataset.group}.${k}`); return c ? c.new : getPath(current.record, `${g.dataset.group}.${k}`); };
      const bad = Number(val('min')) > Number(val('max'));
      g.querySelectorAll(':scope > .ed-field input').forEach((i) => i.classList.toggle('invalid', bad || !parseInput(i).ok));
    }
    renderDiff();
  }
  function renderDiff() {
    const box = $('edDiff');
    box.hidden = !changes.size;
    box.querySelector('tbody').innerHTML = [...changes].map(([p, c]) => `<tr><td><code>${esc(p)}</code></td><td>${esc(JSON.stringify(c.old))}</td><td>${esc(JSON.stringify(c.new))}</td></tr>`).join('');
    $('edSave').disabled = !changes.size || !!document.querySelector('#edTree .invalid');
  }
  function sourceOf(text) {
    const t = text.trim();
    const m = t.match(/^\[(\d+)\]\s*(?:trang\s*(\d+))?/i);
    if (m) { const s = (current.record.sources || [])[Number(m[1]) - 1] || {}; return { title: s.title || null, url: s.url || null, document: s.document || null, page: m[2] ? Number(m[2]) : s.page ?? null, text: t }; }
    return /^https?:/.test(t) ? { url: t, text: t } : { text: t };
  }
  function need() {
    const reason = $('edReason').value.trim(), source = $('edSource').value.trim();
    if (!reason || !source) { alert('Nhập Lý do và Nguồn trước khi lưu.'); return null; }
    return { reason, source: sourceOf(source) };
  }
  async function save(categoryId, entries) {
    const dlg = $('edProgress'); $('edSteps').innerHTML = ''; $('edProgressResult').textContent = 'Đang chạy… (dựng lại có thể mất vài phút)'; $('edProgressClose').disabled = true; dlg.showModal();
    let result = null;
    try {
      const res = await fetch('/api/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ categoryId, entries }) });
      if (!res.ok) { const j = await res.json(); throw new Error(j.error); }
      const reader = res.body.getReader(); const dec = new TextDecoder(); let buf = '';
      for (;;) {
        const { value, done } = await reader.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        let i; while ((i = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, i); buf = buf.slice(i + 1); if (!line.trim()) continue;
          const msg = JSON.parse(line);
          if (msg.step) $('edSteps').insertAdjacentHTML('beforeend', `<li class="${msg.step.ok ? 'ok' : 'bad'}">${esc(msg.step.name)}${msg.step.output && !msg.step.ok ? `<pre>${esc(msg.step.output)}</pre>` : ''}</li>`);
          if (msg.result) result = msg.result;
        }
      }
    } catch (e) { result = { ok: false, error: e.message }; }
    $('edProgressResult').textContent = result && result.ok ? '✓ Đã lưu.' : `✗ ${result ? result.error : 'Lỗi không rõ'}`;
    $('edProgressClose').disabled = false;
    return result;
  }
  async function afterSave(ok) { if (ok && current) { const id = current.record.id; changes.clear(); await loadList(); await openProduct(id); await loadCategories(); } }

  /* ---------- phiếu đề xuất ---------- */
  async function importProposals(file) {
    let data; try { data = JSON.parse(await file.text()); } catch { alert('File không phải JSON hợp lệ.'); return; }
    await showProposals(Array.isArray(data) ? data : data.proposals || []);
  }
  async function pullCloud() {
    let data; try { data = await api('/api/cloud/feedback'); } catch (e) { alert(e.message); return; }
    if (!data.proposals.length) { alert('Không có phiếu mới / đang xử lý trên Cloudflare.'); return; }
    await showProposals(data.proposals);
  }
  /* phiếu kéo từ Cloudflare có cloudId → sau khi xử lý thì báo trạng thái về kho phiếu (người gửi thấy) */
  const cloudStatus = async (p, status, statusNote) => { if (!p.cloudId) return; try { await post('/api/cloud/feedback/status', { id: p.cloudId, status, statusNote }); } catch (e) { alert(`Đã xử lý trên máy nhưng chưa báo được về Cloudflare: ${e.message}`); } };
  async function showProposals(proposals) {
    const resolved = await post('/api/proposals/resolve', { proposals });
    const body = $('edProposalsBody');
    body.innerHTML = `<h2>Phiếu đề xuất (${resolved.length})</h2>` + resolved.map((r, i) => {
      const p = r.proposal;
      return `<div class="ed-proposal" data-i="${i}"><strong>${esc(r.found ? r.name : `Không tìm thấy sản phẩm ${p.productId}`)}</strong> <small>${esc(p.lineId || '')} · ${esc(p.reporter || '')} · ${esc(String(p.createdAt || '').slice(0, 10))}</small>
        <div>Mục: <em>${esc(p.fieldLabel || '')}</em> · đang hiện <code>${esc(p.currentValue ?? '')}</code> → đề xuất <code>${esc(p.proposedValue ?? '')}</code></div>
        <div>Nguồn: ${esc(p.source || '—')} ${p.note ? `· Ghi chú: ${esc(p.note)}` : ''}</div>
        ${r.found ? `<div class="ed-row"><label>Trường đích <input list="sug-${i}" data-target value="${esc(r.suggestions[0] || '')}" placeholder="vd. specifications.voltage"><datalist id="sug-${i}">${r.suggestions.map((s) => `<option value="${esc(s)}">`).join('')}</datalist></label>
          <label>Giá trị mới <input data-newval value="${esc(p.proposedValue ?? '')}"></label>
          <button type="button" class="primary" data-accept>Chấp nhận &amp; lưu</button>
          <label>Lý do từ chối <input data-rejreason></label><button type="button" data-reject>Từ chối</button></div>` : `<div class="ed-row"><label>Lý do từ chối <input data-rejreason></label><button type="button" data-reject>Từ chối</button></div>`}
        ${p.cloudId ? `<small>Phiếu Cloudflare ${esc(p.cloudId)} · ${esc(p.status === 'in-progress' ? 'Đang xử lý' : 'Mới')}</small> <button type="button" data-inprogress>Đánh dấu đang xử lý</button>` : ''}
      </div>`;
    }).join('') + '<menu><button type="button" data-close>Đóng</button></menu>';
    body.onclick = async (ev) => {
      if (ev.target.closest('[data-close]')) { $('edProposals').close(); return; }
      const box = ev.target.closest('.ed-proposal'); if (!box) return;
      const r = resolved[Number(box.dataset.i)];
      if (ev.target.closest('[data-reject]')) {
        const reason = box.querySelector('[data-rejreason]').value.trim(); if (!reason) { alert('Nhập lý do từ chối.'); return; }
        await post('/api/proposals/reject', { proposal: r.proposal, reason }); await cloudStatus(r.proposal, 'wontfix', reason); box.classList.add('done'); return;
      }
      if (ev.target.closest('[data-inprogress]')) { await cloudStatus(r.proposal, 'in-progress', ''); ev.target.closest('[data-inprogress]').textContent = 'Đã đánh dấu đang xử lý'; return; }
      if (ev.target.closest('[data-accept]')) {
        const target = box.querySelector('[data-target]').value.trim();
        const rec = (await api(`/api/product?${new URLSearchParams({ category: r.categoryId, id: r.productId })}`)).record;
        const old = getPath(rec, target);
        if (old === undefined) { alert(`Trường ${target} không có trong bản ghi.`); return; }
        const raw = box.querySelector('[data-newval]').value.trim();
        const val = typeof old === 'number' ? Number(raw.replace(',', '.')) : raw;
        if (typeof old === 'number' && !Number.isFinite(val)) { alert('Giá trị mới phải là số.'); return; }
        const p = r.proposal;
        const res = await save(r.categoryId, [{ type: 'set', productId: r.productId, path: target, old, new: val, reason: `Phiếu đề xuất của ${p.reporter || 'người dùng'}: ${p.note || p.fieldLabel || ''}`.trim(), source: { text: p.source || '' }, proposalId: p.id || null }]);
        if (res && res.ok) { await cloudStatus(p, 'done', `Đã sửa: ${target} = ${JSON.stringify(val)}`); box.classList.add('done'); }
      }
    };
    $('edProposals').showModal();
  }

  /* ---------- sự kiện ---------- */
  document.addEventListener('input', (e) => { if (e.target.closest('#edTree') && e.target.dataset.path) onEdit(e.target); });
  document.addEventListener('change', (e) => { if (e.target.closest('#edTree') && e.target.dataset.path) onEdit(e.target); });
  document.addEventListener('click', async (e) => {
    const item = e.target.closest('#edProducts button'); if (item) { openProduct(item.dataset.id); return; }
    if (e.target.id === 'edSave') {
      const n = need(); if (!n) return;
      const entries = [...changes].map(([p, c]) => ({ type: 'set', productId: current.record.id, path: p, old: c.old, new: c.new, ...n }));
      const r = await save(current.categoryId, entries); await afterSave(r && r.ok); return;
    }
    if (e.target.id === 'edReview') {
      const n = need(); if (!n) return;
      if (changes.size && !confirm('Còn thay đổi chưa lưu — lưu chung với đánh dấu đã kiểm tra?')) return;
      const entries = [...[...changes].map(([p, c]) => ({ type: 'set', productId: current.record.id, path: p, old: c.old, new: c.new, ...n })), { type: 'review', productId: current.record.id, note: n.reason, ...n }];
      const r = await save(current.categoryId, entries); await afterSave(r && r.ok); return;
    }
    if (e.target.id === 'edAddNote') {
      const text = prompt('Nội dung ghi chú (hiện trong "Lưu ý dữ liệu" của sản phẩm):'); if (!text) return;
      const n = need(); if (!n) return;
      const r = await save(current.categoryId, [{ type: 'note', productId: current.record.id, text, ...n }]); await afterSave(r && r.ok); return;
    }
    if (e.target.id === 'edProgressClose') $('edProgress').close();
    if (e.target.id === 'edImport') $('edImportFile').click();
    if (e.target.id === 'edPull') pullCloud();
    if (e.target.id === 'edRelease') {
      const text = prompt('Ghi chú phát hành (hiện trong mục "Đã cập nhật gì" của app), vd. "Sửa điện áp động cơ Hyundai HHI30 theo catalogue":');
      if (!text) return;
      try { await post('/api/release-notes', { text }); alert('Đã thêm ghi chú phát hành.'); } catch (err) { alert(err.message); }
    }
    if (e.target.id === 'edSettingsBtn') {
      const s = await api('/api/settings'); $('edBy').value = s.by || ''; $('edAutoBuild').checked = !!s.autoBuild; $('edAutoCommit').checked = !!s.autoCommit;
      $('edCloudUrl').value = s.cloudUrl || ''; $('edCfId').value = s.cfClientId || ''; $('edCfSecret').value = ''; $('edCfSecret').placeholder = s.cfClientSecretSet ? '(đã lưu — để trống nếu không đổi)' : 'Dán Client Secret';
      $('edSettings').showModal();
    }
  });
  $('edSettingsForm').addEventListener('submit', async (e) => {
    if (e.submitter && e.submitter.value === 'cancel') return;
    await post('/api/settings', { by: $('edBy').value.trim(), autoBuild: $('edAutoBuild').checked, autoCommit: $('edAutoCommit').checked, cloudUrl: $('edCloudUrl').value.trim(), cfClientId: $('edCfId').value.trim(), cfClientSecret: $('edCfSecret').value.trim() });
  });
  $('edImportFile').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) importProposals(f); });
  $('edCategory').addEventListener('change', () => { current = null; changes.clear(); $('edDetail').innerHTML = '<p class="ed-empty">Chọn một sản phẩm ở danh sách bên trái.</p>'; loadList(); });
  let t; $('edSearch').addEventListener('input', () => { clearTimeout(t); t = setTimeout(loadList, 200); });
  $('edStatus').addEventListener('change', loadList);
  window.addEventListener('beforeunload', (e) => { if (changes.size) { e.preventDefault(); e.returnValue = ''; } });

  (async () => {
    try { LABELS = await api('/labels.vi.json'); } catch { LABELS = {}; }
    await loadCategories(); await loadList();
    const s = await api('/api/settings'); if (!s.by) $('edSettingsBtn').click();
    window.__editorReady = true;
  })();
})();
