(function (root) {
  'use strict';

  /*
   * So sánh sản phẩm dùng chung cho các dòng dùng khung thẻ `material-card`.
   *   const api = UniversalProductCompare.attach({ key, root, cards, products, title, name, facts, announce });
   *   api.enhance()  — thêm nút "+ So sánh" vào `.card-actions` của mỗi thẻ (gọi lại sau mỗi lần vẽ thẻ)
   *   api.close()    — đóng hộp so sánh và ẩn khay khi rời dòng sản phẩm
   * Giao diện dùng lại lớp CSS sẵn có của béc phun: compare-button, compare-tray, comparison-dialog, comparison-table.
   */
  const MAX = 4;
  const instances = new Map();
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function cardId(card) {
    if (card.dataset.productId) return card.dataset.productId;
    for (const el of [card, ...card.querySelectorAll('*')]) {
      const found = Object.entries(el.dataset || {}).find(([name]) => /Detail$/.test(name));
      if (found) return found[1];
    }
    return null;
  }

  function attach({ key, root: host, cards, products, title, name, facts, announce }) {
    instances.get(key)?.destroy();
    const byId = new Map(products.map((product) => [String(product.id), product]));
    const controller = new AbortController();
    let selected = [];

    const tray = document.createElement('div');
    tray.className = 'compare-tray universal-compare-tray';
    tray.hidden = true;
    tray.innerHTML = '<span data-compare-count></span><button type="button" class="secondary-button" data-compare-open>So sánh đã chọn</button><button type="button" class="text-button" data-compare-clear>Bỏ chọn</button>';
    const dialog = document.createElement('dialog');
    dialog.className = 'comparison-dialog universal-compare-dialog';
    dialog.setAttribute('aria-labelledby', `${key}CompareTitle`);
    host.append(tray, dialog);

    function paintButton(button) {
      const on = selected.includes(button.dataset.compareId);
      button.classList.toggle('selected', on);
      button.setAttribute('aria-pressed', String(on));
      button.textContent = on ? '✓ Đã chọn so sánh' : '+ So sánh';
    }

    function sync() {
      tray.hidden = selected.length === 0;
      tray.querySelector('[data-compare-count]').textContent = `${selected.length} sản phẩm đã chọn`;
      tray.querySelector('[data-compare-open]').disabled = selected.length < 2;
      host.querySelectorAll('[data-compare-id]').forEach(paintButton);
    }

    function enhance() {
      for (const card of host.querySelectorAll(`${cards} .material-card`)) {
        const id = cardId(card);
        if (!id || !byId.has(id) || card.querySelector('[data-compare-id]')) continue;
        let actions = card.querySelector('.card-actions');
        if (!actions) {
          actions = document.createElement('div');
          actions.className = 'card-actions';
          card.append(actions);
        }
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'compare-button';
        button.dataset.compareId = id;
        actions.append(button);
      }
      sync();
    }

    function toggle(id) {
      if (selected.includes(id)) selected = selected.filter((item) => item !== id);
      else if (selected.length >= MAX) announce?.(`Chỉ so sánh tối đa ${MAX} sản phẩm.`);
      else selected = [...selected, id];
      sync();
    }

    function open() {
      const chosen = selected.map((id) => byId.get(id)).filter(Boolean);
      if (chosen.length < 2) return;
      dialog.innerHTML = `<div class="modal-heading"><h2 id="${esc(key)}CompareTitle">${esc(title)}</h2><button type="button" class="icon-button" data-compare-close aria-label="Đóng">×</button></div>
        <p class="detail-note">Thông số gần nhau chưa có nghĩa là thay thế trực tiếp được; cần đối chiếu tài liệu hãng và điều kiện vận hành.</p>
        <div class="comparison-scroll"><table class="comparison-table"><thead><tr><th>Thông số</th>${chosen.map((product) => `<th>${esc(name(product))}</th>`).join('')}</tr></thead>
        <tbody>${facts.map(([label, value]) => `<tr><th>${esc(label)}</th>${chosen.map((product) => `<td>${esc(value(product))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      dialog.showModal();
    }

    host.addEventListener('click', (event) => {
      const button = event.target.closest('[data-compare-id]');
      if (button && host.contains(button)) { toggle(button.dataset.compareId); return; }
      if (event.target.closest('[data-compare-open]')) { open(); return; }
      if (event.target.closest('[data-compare-clear]')) { selected = []; sync(); return; }
      if (event.target.closest('[data-compare-close]')) dialog.close();
    }, { signal: controller.signal });

    const api = {
      enhance,
      close() { if (dialog.open) dialog.close(); tray.hidden = true; },
      destroy() { controller.abort(); tray.remove(); dialog.remove(); instances.delete(key); },
      get selected() { return selected.slice(); }
    };
    instances.set(key, api);
    enhance();
    return api;
  }

  root.UniversalProductCompare = { attach };
})(window);
