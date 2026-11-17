(function (root) {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const norm = value => String(value ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

  function field({ id, key, label, placeholder, value = '' }) {
    const hasValue = String(value).trim() !== '';
    return `<div class="field"><label for="${esc(id)}"><span class="criterion-tag">${esc(label)}</span></label><div class="medium-autocomplete-wrap criteria-search-select${hasValue ? ' has-value' : ''}" data-criteria-select="${esc(key)}"><input id="${esc(id)}" class="medium-autocomplete-input criteria-select-input" data-criteria-input="${esc(key)}" value="${esc(value)}" placeholder="${esc(placeholder || 'Chọn hoặc tìm kiếm')}" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false"><button type="button" class="clear-medium-btn criteria-select-clear" data-criteria-clear="${esc(key)}" aria-label="Xóa lựa chọn" style="display:${hasValue ? 'flex' : 'none'}">×</button><div class="medium-dropdown criteria-select-dropdown" role="listbox" style="display:none"></div></div></div>`;
  }

  function bind(container, definitions, onValue) {
    const definitionMap = definitions instanceof Map ? definitions : new Map(Object.entries(definitions || {}));
    const listeners = [];
    const listen = (target, type, handler, options) => {
      target.addEventListener(type, handler, options);
      listeners.push(() => target.removeEventListener(type, handler, options));
    };
    const definition = name => definitionMap.get(name) || { options: [] };
    const close = wrap => {
      if (!wrap) return;
      const menu = wrap.querySelector('.criteria-select-dropdown');
      if (menu) { menu.style.display = 'none'; menu.innerHTML = ''; }
      wrap.querySelector('.criteria-select-input')?.setAttribute('aria-expanded', 'false');
    };
    const closeAll = except => container.querySelectorAll('[data-criteria-select]').forEach(wrap => { if (wrap !== except) close(wrap); });
    const sync = (wrap, value) => {
      const input = wrap.querySelector('.criteria-select-input');
      const clear = wrap.querySelector('.criteria-select-clear');
      input.value = value;
      const hasValue = String(value).trim() !== '';
      wrap.classList.toggle('has-value', hasValue);
      clear.style.display = hasValue ? 'flex' : 'none';
      onValue?.(wrap.dataset.criteriaSelect, value);
    };
    const open = (wrap, query = '') => {
      if (!wrap) return;
      const name = wrap.dataset.criteriaSelect;
      const options = [...new Set((definition(name).options || []).filter(Boolean).map(String))];
      const q = norm(query);
      const matches = options.filter(option => !q || norm(option).includes(q));
      const menu = wrap.querySelector('.criteria-select-dropdown');
      closeAll(wrap);
      menu.innerHTML = `<div class="medium-dropdown-header">${matches.length} lựa chọn · gõ để tìm nhanh</div>${matches.map(option => `<div class="medium-dropdown-item criteria-select-option" data-criteria-value="${esc(option)}" role="option"><div class="medium-item-row-top"><span class="medium-item-title">${esc(option)}</span></div></div>`).join('') || '<div class="medium-dropdown-empty">Không tìm thấy lựa chọn phù hợp</div>'}`;
      menu.style.display = 'flex';
      wrap.querySelector('.criteria-select-input').setAttribute('aria-expanded', 'true');
    };
    const selectValue = (wrap, value) => { sync(wrap, value); close(wrap); };

    listen(container, 'focusin', event => {
      const input = event.target.closest('.criteria-select-input');
      if (input) open(input.closest('[data-criteria-select]'), input.value);
    });
    listen(container, 'input', event => {
      const input = event.target.closest('.criteria-select-input');
      if (!input) return;
      const wrap = input.closest('[data-criteria-select]');
      sync(wrap, input.value);
      open(wrap, input.value);
    });
    listen(container, 'mousedown', event => {
      const option = event.target.closest('[data-criteria-value]');
      if (!option) return;
      event.preventDefault();
      selectValue(option.closest('[data-criteria-select]'), option.dataset.criteriaValue);
    });
    listen(container, 'click', event => {
      const clear = event.target.closest('[data-criteria-clear]');
      if (!clear) return;
      const wrap = clear.closest('[data-criteria-select]');
      selectValue(wrap, '');
      const input = wrap.querySelector('.criteria-select-input');
      input.focus();
      open(wrap, '');
    });
    listen(container, 'keydown', event => {
      const input = event.target.closest('.criteria-select-input');
      if (!input) return;
      const wrap = input.closest('[data-criteria-select]');
      if (event.key === 'Escape') { event.preventDefault(); close(wrap); return; }
      const menu = wrap.querySelector('.criteria-select-dropdown');
      if (menu.style.display === 'none') open(wrap, input.value);
      const options = [...menu.querySelectorAll('[data-criteria-value]')];
      let index = options.findIndex(option => option.classList.contains('is-focused'));
      if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && options.length) {
        event.preventDefault();
        index = event.key === 'ArrowDown' ? Math.min(index + 1, options.length - 1) : Math.max(index - 1, 0);
        options.forEach((option, optionIndex) => option.classList.toggle('is-focused', optionIndex === index));
        options[index].scrollIntoView({ block: 'nearest' });
      } else if (event.key === 'Enter' && options.length) {
        event.preventDefault();
        const option = index >= 0 ? options[index] : options[0];
        selectValue(wrap, option.dataset.criteriaValue);
      }
    });
    listen(document, 'mousedown', event => { if (!container.contains(event.target)) closeAll(); });
    return () => listeners.splice(0).forEach(remove => remove());
  }

  root.CriteriaDropdown = { field, bind };
})(window);