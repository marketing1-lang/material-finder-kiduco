(function (root) {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const fmt = value => Number.isFinite(value) ? value.toLocaleString('vi-VN', {maximumFractionDigits: 3}) : 'Chưa có dữ liệu';
  const labels = {pass: 'Qua điều kiện sàng lọc', review: 'Cần đối chiếu thêm', catalogue: 'Dữ liệu catalogue'};
  const icons = {
    search: '<svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" fill="none"/><path d="m21 21-4.35-4.35" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    grid: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></svg>',
    table: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>'
  };
  function create({data, filters, results, announce}) {
    const engine = root.NozzleCatalog, catalog = engine.create(data), byId = new Map(catalog.products.map(p => [p.id, p]));
    const defaults = {brand: '', stock_status: '', pattern: '', material: '', connection: '', pressure_bar: '3', flow_l_min: '', angle_deg: '', dimension_pair: '', query: '', include_unknown: true};
    let state = {...defaults}, selected = [], view = 'grid', initialized = false;
    const selectDefinitions = new Map();
    const assetSrc = path => root.EMBEDDED_ASSETS?.[path] || path;
    function sourceLink(p, local = false) {
      const source = catalog.sources.get(p.source_id);
      if (!source) return '';
      const url = (local && !root.STANDALONE_BUILD ? source.local_file : source.url) + (p.source_page ? '#page=' + p.source_page : '');
      return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(source.short_title || source.title)} · trang ${p.source_page} ↗</a>`;
    }
    const materials = p => p.materials?.map(x => x.label).join(' / ') || 'Chưa ghi rõ mác vật liệu';
    const connections = p => p.connections?.map(x => x.label).join(' / ') || 'Chưa có dữ liệu';
    const stockText = p => ({in_stock: 'Tồn kho', out_of_stock: 'Không tồn kho', unknown: 'Chưa xác nhận tồn kho'})[engine.inventoryStatus(p)];
    const stockBadge = p => {
      const status = engine.inventoryStatus(p);
      const badgeClass = status === 'in_stock' ? 'stock-instock' : status === 'out_of_stock' ? 'stock-order' : 'stock-unknown';
      return `<span class="stock-badge ${badgeClass}">${esc(stockText(p))}</span>`;
    };
    const fluidText = p => {
      const labels = {water: 'Nước', air: 'Khí nén'};
      return (p.fluids?.length ? p.fluids : [p.fluid]).filter(Boolean).map(value => labels[value] || value).join(' / ') || 'Chưa có dữ liệu';
    };
    function angleText(p) {
      if (p.angle_options_deg?.length) return p.angle_options_deg.map(fmt).join(' / ') + '° @ ' + fmt(p.angle_reference_pressure_bar) + ' bar';
      if (p.nominal_angle_deg != null) return fmt(p.nominal_angle_deg) + '°' + (p.angle_reference_pressure_bar ? ' @ ' + fmt(p.angle_reference_pressure_bar) + ' bar' : ' (danh định)');
      const angles = (p.angle_points || []).map(x => x.angle_deg);
      return angles.length ? fmt(Math.min(...angles)) + '–' + fmt(Math.max(...angles)) + '° (tùy áp suất)' : 'Chưa có dữ liệu';
    }
    function dimensionText(p) {
      const pairs = [...new Map((p.dimension_options || [])
        .filter(option => Number.isFinite(option.length_mm) && Number.isFinite(option.width_mm))
        .map(option => [`${option.length_mm}x${option.width_mm}`, `${fmt(option.length_mm)} × ${fmt(option.width_mm)} mm`])).values()];
      return pairs.length ? pairs.join(' / ') : 'Chưa có dữ liệu';
    }
    function dimensionTable(p) {
      if (!p.dimension_options?.length) return '<span class="ps-gap">⚠ Chưa có kích thước dài × rộng trong tài liệu đã nhập.</span>';
      return `<p class="detail-note">Dài × rộng là kích thước bao. Rộng dùng đường kính ngoài hoặc bề rộng qua hai mặt phẳng lớn nhất được hãng công bố.</p><table><thead><tr><th>Đầu nối / cấu hình</th><th>Dài (mm)</th><th>Rộng (mm)</th></tr></thead><tbody>${p.dimension_options.map(option => `<tr><td>${esc(option.connection_label)}${option.catalogue_variant ? ` · phương án ${option.catalogue_variant}` : ''}</td><td>${fmt(option.length_mm)}</td><td>${fmt(option.width_mm)}</td></tr>`).join('')}</tbody></table>`;
    }
    function flowText(row) {
      return row.flow ? `${fmt(row.flow.flow_l_min)} l/min @ ${fmt(row.flow.pressure_bar)} bar${row.flow.method === 'manufacturer_formula' ? ' · quy đổi theo hãng' : ''}` : 'Chưa có điểm tại áp suất đang chọn';
    }
    const numericItems = (values, unit) => [...new Set(values.filter(Number.isFinite).map(value => Number(value.toFixed(3))))]
      .sort((a, b) => a - b)
      .map(value => [String(value), `${fmt(value)} ${unit}`, 'Giá trị có trong dữ liệu catalogue']);
    function selectItems(name) {
      const definition = selectDefinitions.get(name);
      return definition ? (typeof definition.items === 'function' ? definition.items() : definition.items) : [];
    }
    function selectedItem(name) {
      return selectItems(name).find(item => String(item[0]) === String(state[name] ?? '')) || null;
    }
    function searchSelect(name, id, label) {
      const definition = selectDefinitions.get(name), selected = selectedItem(name);
      const disabled = definition.disabled?.() || false;
      return `<div class="field"><label for="${id}">${esc(label)}</label><div class="medium-autocomplete-wrap nozzle-search-select${selected ? ' has-value' : ''}" data-nozzle-select="${name}"><input type="text" id="${id}" class="medium-autocomplete-input nozzle-select-input" value="${esc(selected?.[1] || '')}" placeholder="${esc(disabled ? definition.disabledPlaceholder : definition.placeholder)}" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}Dropdown" ${disabled ? 'disabled' : ''}><button type="button" class="clear-medium-btn nozzle-select-clear" data-nozzle-select-clear="${name}" aria-label="Bỏ lựa chọn ${esc(label)}" style="display:${selected ? 'flex' : 'none'}">×</button><div id="${id}Dropdown" class="medium-dropdown nozzle-select-dropdown" data-nozzle-select-menu="${name}" role="listbox" style="display:none"></div></div></div>`;
    }
    function syncSearchSelect(name) {
      const wrap = filters.querySelector(`[data-nozzle-select="${name}"]`);
      if (!wrap) return;
      const definition = selectDefinitions.get(name), selected = selectedItem(name), disabled = definition.disabled?.() || false;
      const input = wrap.querySelector('.nozzle-select-input'), clear = wrap.querySelector('.nozzle-select-clear');
      input.value = selected?.[1] || '';
      input.placeholder = disabled ? definition.disabledPlaceholder : definition.placeholder;
      input.disabled = disabled;
      clear.style.display = selected ? 'flex' : 'none';
      wrap.classList.toggle('has-value', !!selected);
    }
    function closeSearchSelect(wrap, restore = true) {
      if (!wrap) return;
      const menu = wrap.querySelector('.nozzle-select-dropdown'), input = wrap.querySelector('.nozzle-select-input');
      menu.style.display = 'none';
      menu.innerHTML = '';
      input.setAttribute('aria-expanded', 'false');
      if (restore) syncSearchSelect(wrap.dataset.nozzleSelect);
    }
    function closeAllSearchSelects(except = null) {
      for (const wrap of filters.querySelectorAll('[data-nozzle-select]')) if (wrap !== except) closeSearchSelect(wrap);
    }
    function renderSearchSelect(wrap, query = '') {
      const name = wrap.dataset.nozzleSelect, definition = selectDefinitions.get(name);
      if (definition.disabled?.()) return;
      closeAllSearchSelects(wrap);
      const menu = wrap.querySelector('.nozzle-select-dropdown'), input = wrap.querySelector('.nozzle-select-input');
      const normalizedQuery = engine.normalize(query), allItems = selectItems(name);
      const matches = allItems.filter(item => !normalizedQuery || engine.normalize(`${item[1]} ${item[2] || ''}`).includes(normalizedQuery));
      const emptyChoice = !normalizedQuery ? `<div class="medium-dropdown-item nozzle-select-option${state[name] ? '' : ' is-selected'}" data-nozzle-select-value="" role="option" aria-selected="${!state[name]}"><div class="medium-item-row-top"><span class="medium-item-title">${esc(definition.emptyLabel)}</span></div></div>` : '';
      const itemHtml = matches.map(item => `<div class="medium-dropdown-item nozzle-select-option${String(state[name] ?? '') === String(item[0]) ? ' is-selected' : ''}" data-nozzle-select-value="${esc(item[0])}" role="option" aria-selected="${String(state[name] ?? '') === String(item[0])}"><div class="medium-item-row-top"><span class="medium-item-title">${esc(item[1])}</span></div>${item[2] ? `<div class="medium-item-row-bottom"><span class="medium-item-vn">${esc(item[2])}</span></div>` : ''}</div>`).join('');
      menu.innerHTML = `<div class="medium-dropdown-header">${matches.length} lựa chọn · gõ để tìm nhanh</div>${emptyChoice}${itemHtml || (!emptyChoice ? `<div class="medium-dropdown-empty">Không tìm thấy lựa chọn phù hợp</div>` : '')}`;
      menu.style.display = 'flex';
      input.setAttribute('aria-expanded', 'true');
    }
    function selectSearchValue(name, value) {
      state[name] = value;
      if (name === 'pressure_bar') state.flow_l_min = '';
      syncSearchSelect(name);
      if (name === 'pressure_bar') syncSearchSelect('flow_l_min');
      closeAllSearchSelects();
      render();
    }
    function initialize() {
      if (initialized) return;
      initialized = true;
      const unique = field => [...new Map(catalog.products.flatMap(p => p[field] || []).map(x => [x.id, x.label]))].sort((a, b) => a[1].localeCompare(b[1], 'vi'));
      const pressureValues = catalog.products.flatMap(product => (product.flow_points || []).map(point => point.pressure_bar));
      const angleValues = catalog.products.flatMap(product => [product.nominal_angle_deg, ...(product.angle_options_deg || []), ...(product.angle_points || []).map(point => point.angle_deg)]);
      const dimensionPairs = [...new Map(catalog.products.flatMap(product => (product.dimension_options || []).map(option => {
        if (!Number.isFinite(option.length_mm) || !Number.isFinite(option.width_mm)) return null;
        const value = `${option.length_mm}x${option.width_mm}`;
        return [value, [value, `${fmt(option.length_mm)} × ${fmt(option.width_mm)} mm`, 'Dài × rộng theo catalogue']];
      }).filter(Boolean))).values()].sort((a, b) => {
        const [aLength, aWidth] = a[0].split('x').map(Number), [bLength, bWidth] = b[0].split('x').map(Number);
        return aLength - bLength || aWidth - bWidth;
      });
      selectDefinitions.set('brand', {items: data.brands.map(brand => [brand.id, `${brand.label} (${catalog.products.filter(product => product.brand === brand.id).length} mã)`, 'Hãng sản xuất']), emptyLabel: 'Tất cả hãng', placeholder: 'Chọn hoặc tìm hãng'});
      selectDefinitions.set('stock_status', {items: [['in_stock', 'Tồn kho', 'Đã xác nhận có hàng'], ['out_of_stock', 'Không tồn kho', 'Đã xác nhận không có hàng'], ['unknown', 'Chưa xác nhận tồn kho', 'Chưa có dữ liệu kho thực tế']], emptyLabel: 'Tất cả tình trạng', placeholder: 'Chọn hoặc tìm tình trạng tồn kho'});
      selectDefinitions.set('pattern', {items: Object.entries(engine.PATTERNS).filter(([key]) => catalog.products.some(product => product.pattern === key)).map(([value, label]) => [value, label, 'Kiểu tia phun']), emptyLabel: 'Tất cả kiểu tia', placeholder: 'Chọn hoặc tìm kiểu tia'});
      selectDefinitions.set('pressure_bar', {items: numericItems(pressureValues, 'bar'), emptyLabel: 'Không chọn áp suất', placeholder: 'Chọn hoặc tìm áp suất'});
      selectDefinitions.set('flow_l_min', {items: () => state.pressure_bar ? numericItems(catalog.products.map(product => engine.flowAtPressure(product, state.pressure_bar)?.flow_l_min), 'l/min') : [], emptyLabel: 'Không giới hạn lưu lượng', placeholder: 'Chọn hoặc tìm lưu lượng', disabled: () => !state.pressure_bar, disabledPlaceholder: 'Chọn áp suất trước'});
      selectDefinitions.set('angle_deg', {items: numericItems(angleValues, '°'), emptyLabel: 'Tất cả góc phun', placeholder: 'Chọn hoặc tìm góc phun'});
      selectDefinitions.set('dimension_pair', {items: dimensionPairs, emptyLabel: 'Tất cả kích thước', placeholder: 'Chọn hoặc tìm dài × rộng'});
      selectDefinitions.set('connection', {items: unique('connections').map(item => [...item, 'Kích cỡ và kiểu đầu nối']), emptyLabel: 'Tất cả đầu nối', placeholder: 'Chọn hoặc tìm đầu nối'});
      selectDefinitions.set('material', {items: unique('materials').map(item => [...item, 'Vật liệu béc']), emptyLabel: 'Tất cả vật liệu', placeholder: 'Chọn hoặc tìm vật liệu'});
      filters.innerHTML = `<form id="nozzleFilterForm" class="nozzle-filter-form" autocomplete="off">
        ${searchSelect('brand', 'nozzleBrand', 'Hãng sản xuất')}
        ${searchSelect('stock_status', 'nozzleStockStatus', 'Tình trạng tồn kho')}
        ${searchSelect('pattern', 'nozzlePattern', 'Kiểu tia phun')}
        ${searchSelect('pressure_bar', 'nozzlePressure', 'Áp suất đối chiếu')}
        ${searchSelect('flow_l_min', 'nozzleFlow', 'Lưu lượng tối thiểu')}
        ${searchSelect('angle_deg', 'nozzleAngle', 'Góc phun cần')}
        ${searchSelect('dimension_pair', 'nozzleDimension', 'Kích thước (Dài × Rộng)')}
        ${searchSelect('connection', 'nozzleConnection', 'Kích cỡ / kiểu đầu nối')}
        ${searchSelect('material', 'nozzleMaterial', 'Vật liệu béc')}
      </form>`;
      for (const label of filters.querySelectorAll('.field > label')) label.innerHTML = `<span class="criterion-tag">${esc(label.textContent)}</span>`;
      results.innerHTML = `<div class="results-header-container nozzle-tools"><div class="catalog-tools"><label for="nozzleSearch">Tìm béc phun / mã sản phẩm</label><div class="search-input-wrap">${icons.search}<input id="nozzleSearch" type="search" placeholder="Tìm theo tên béc, mã sản phẩm (490.403, BB, AF, BAQ...)"></div><div class="matched-criteria-badge"><span class="matched-badge-text">Béc phun theo tiêu chí:</span><strong class="matched-badge-count" id="nozzleResultCount">0</strong></div><div class="results-actions"><label class="rejected-control"><input id="nozzleIncludeUnknown" type="checkbox" name="include_unknown" checked> Hiện mã cần đối chiếu thêm</label><div class="view-switch" role="group" aria-label="Cách hiển thị béc phun"><button type="button" data-nozzle-view="grid" aria-pressed="true" aria-label="Hiển thị dạng lưới" class="active">${icons.grid}</button><button type="button" data-nozzle-view="table" aria-pressed="false" aria-label="Hiển thị dạng bảng">${icons.table}</button></div></div></div><p id="nozzleSummary" class="sr-only" role="status" aria-live="polite"></p><div id="nozzleError" class="nozzle-error" role="alert" hidden></div></div>
        <div class="materials-scroll-pane"><div id="nozzleCards" class="material-grid nozzle-grid"></div><div id="nozzleEmpty" class="empty-state" hidden><div class="empty-icon">${icons.search}</div><h3>Không có béc phun theo tiêu chí này</h3><p>Thử thay đổi lưu lượng, kích thước, kiểu tia hoặc mở các mã còn thiếu thông số.</p><button type="button" data-nozzle-reset class="primary-button">Đặt lại tiêu chí béc phun</button></div></div>
        <div id="nozzleCompareTray" class="compare-tray nozzle-compare-tray" hidden><span id="nozzleCompareCount"></span><button type="button" data-nozzle-open-compare class="secondary-button">So sánh đã chọn</button><button type="button" data-nozzle-clear-compare class="text-button">Bỏ chọn</button></div>
        <dialog id="nozzleDetailDialog" class="detail-dialog nozzle-dialog" aria-labelledby="nozzleDetailTitle"><div id="nozzleDetailContent"></div></dialog><dialog id="nozzleCompareDialog" class="comparison-dialog nozzle-compare-dialog" aria-labelledby="nozzleCompareTitle"><div id="nozzleCompareContent"></div></dialog>`;
      filters.querySelector('form').addEventListener('submit', event => event.preventDefault());
      filters.addEventListener('focusin', event => {
        const input = event.target.closest('.nozzle-select-input');
        if (input) renderSearchSelect(input.closest('[data-nozzle-select]'), input.value);
      });
      filters.addEventListener('input', event => {
        const input = event.target.closest('.nozzle-select-input');
        if (!input) return;
        const wrap = input.closest('[data-nozzle-select]'), name = wrap.dataset.nozzleSelect, selected = selectedItem(name);
        if (selected && input.value !== selected[1]) {
          state[name] = '';
          wrap.classList.remove('has-value');
          wrap.querySelector('.nozzle-select-clear').style.display = 'none';
          if (name === 'pressure_bar') {
            state.flow_l_min = '';
            syncSearchSelect('flow_l_min');
          }
          render();
        }
        renderSearchSelect(wrap, input.value);
      });
      filters.addEventListener('mousedown', event => {
        const option = event.target.closest('[data-nozzle-select-value]');
        if (!option) return;
        event.preventDefault();
        const name = option.closest('[data-nozzle-select]').dataset.nozzleSelect;
        selectSearchValue(name, option.dataset.nozzleSelectValue);
      });
      filters.addEventListener('click', event => {
        const clear = event.target.closest('[data-nozzle-select-clear]');
        if (clear) {
          const name = clear.dataset.nozzleSelectClear;
          selectSearchValue(name, '');
          const input = filters.querySelector(`[data-nozzle-select="${name}"] .nozzle-select-input`);
          input.focus();
          renderSearchSelect(input.closest('[data-nozzle-select]'), '');
          return;
        }
        const input = event.target.closest('.nozzle-select-input');
        if (input) renderSearchSelect(input.closest('[data-nozzle-select]'), input.value);
      });
      filters.addEventListener('keydown', event => {
        const input = event.target.closest('.nozzle-select-input');
        if (!input) return;
        const wrap = input.closest('[data-nozzle-select]'), menu = wrap.querySelector('.nozzle-select-dropdown');
        if (event.key === 'Escape') {
          event.preventDefault();
          closeSearchSelect(wrap);
          return;
        }
        if (menu.style.display === 'none') renderSearchSelect(wrap, input.value);
        const options = [...menu.querySelectorAll('[data-nozzle-select-value]')];
        if (!options.length) return;
        let focused = options.findIndex(option => option.classList.contains('is-focused'));
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          focused = event.key === 'ArrowDown' ? Math.min(focused + 1, options.length - 1) : Math.max(focused - 1, 0);
          options.forEach((option, index) => option.classList.toggle('is-focused', index === focused));
          options[focused].scrollIntoView({block: 'nearest'});
        } else if (event.key === 'Enter') {
          event.preventDefault();
          const option = focused >= 0 ? options[focused] : options[0];
          selectSearchValue(wrap.dataset.nozzleSelect, option.dataset.nozzleSelectValue);
        }
      });
      document.addEventListener('mousedown', event => {if (!filters.contains(event.target)) closeAllSearchSelects();});
      results.querySelector('#nozzleSearch').addEventListener('input', event => {state.query = event.target.value; render();});
      results.querySelector('#nozzleIncludeUnknown').addEventListener('change', event => {state.include_unknown = event.target.checked; render();});
      results.addEventListener('click', event => {
        const detail = event.target.closest('[data-nozzle-detail]');
        if (detail) {showDetail(detail.dataset.nozzleDetail); return;}
        const compare = event.target.closest('[data-nozzle-compare]');
        if (compare) {
          const id = compare.dataset.nozzleCompare;
          if (selected.includes(id)) selected = selected.filter(x => x !== id);
          else if (selected.length < 4) selected.push(id);
          else {announce('Chỉ so sánh tối đa 4 béc phun. Hãy bỏ một lựa chọn trước.'); return;}
          render();return;
        }
        const close = event.target.closest('[data-nozzle-close]');
        if (close) results.querySelector('#' + close.dataset.nozzleClose).close();
        if (event.target.closest('[data-nozzle-reset]')) reset();
        if (event.target.closest('[data-nozzle-clear-compare]')) {selected = []; render();}
        if (event.target.closest('[data-nozzle-open-compare]')) showComparison();
        const switcher = event.target.closest('[data-nozzle-view]');
        if (switcher) {view = switcher.dataset.nozzleView; render();}
      });
      for (const dialog of results.querySelectorAll('dialog')) dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
      });
    }
    function compareButton(p) {return `<button type="button" class="compare-button${selected.includes(p.id) ? ' selected' : ''}" data-nozzle-compare="${esc(p.id)}" aria-pressed="${selected.includes(p.id)}">${selected.includes(p.id) ? '✓ Đã chọn so sánh' : '+ So sánh'}</button>`;}
    function statusBadge(row) {return row.status === 'catalogue' ? '' : `<span class="assessment-badge status-${row.status}">${labels[row.status]}</span>`;}
    function renderCard(row) {
      const p = row.product;
      const choices = [...(p.connections || []).map(x => x.label), ...(p.materials || []).map(x => x.label)];
      const tags = choices.slice(0, 2).map(text => `<span class="structure-tag">${esc(text)}</span>`).join('') + (choices.length > 2 ? `<span class="structure-tag">+${choices.length - 2} tùy chọn</span>` : '');
      const image = p.image ? `<img src="${esc(assetSrc(p.image))}" alt="Ảnh đại diện dòng ${esc(p.series)}" loading="lazy"><small class="nozzle-image-caption">Ảnh đại diện dòng ${esc(p.series)}</small>` : `<span class="nozzle-image-placeholder"><strong>${esc(p.brand)}</strong><small>Chưa có ảnh trong dữ liệu</small></span>`;
      return `<article class="material-card nozzle-card${engine.inventoryStatus(p) === 'in_stock' ? ' is-in-stock' : ''}"><button type="button" class="material-image nozzle-card-image" data-nozzle-detail="${esc(p.id)}" aria-label="Xem chi tiết ${esc(p.code)}"><span class="material-category">${engine.PATTERNS[p.pattern]}</span>${image}</button><div class="card-content">${statusBadge(row)}<div class="product-brand-row"><div class="product-brand">${esc(p.brand)} · ${esc(p.series)}</div>${stockBadge(p)}</div><h3><button type="button" data-nozzle-detail="${esc(p.id)}">${esc(p.code)}</button></h3><div class="structure-tags">${tags}</div><div class="garlock-limits nozzle-limits"><span class="limit-row"><span class="limit-lbl">Lưu lượng:</span><strong>${row.flow ? fmt(row.flow.flow_l_min) + ' l/min' : 'Chưa có điểm tra'}</strong></span><span class="limit-row"><span class="limit-lbl">Áp suất đối chiếu:</span><strong>${state.pressure_bar ? fmt(Number(state.pressure_bar)) + ' bar' : 'Chưa chọn'}</strong></span><span class="limit-row"><span class="limit-lbl">Góc phun:</span><strong>${esc(angleText(p))}</strong></span><span class="limit-row"><span class="limit-lbl">Dài × rộng:</span><strong>${esc(dimensionText(p))}</strong></span><small>${row.flow?.method === 'manufacturer_formula' ? 'Lưu lượng quy đổi theo công thức hãng.' : 'Lưu lượng theo điểm gốc trong bảng hãng.'}<br><span class="nozzle-source">${sourceLink(p)}</span></small></div></div><div class="card-actions">${compareButton(p)}</div></article>`;
    }
    function renderTable(rows) {
      return `<table class="material-table nozzle-table"><thead><tr><th>Hãng / Mã béc</th><th>Tồn kho</th><th>Nhóm</th><th>Trạng thái</th><th>Thông số phun</th><th>Đầu nối / Vật liệu / Kích thước</th><th>So sánh</th><th>Chi tiết</th></tr></thead><tbody>${rows.map(row => {const p = row.product;return `<tr class="${engine.inventoryStatus(p) === 'in_stock' ? 'row-in-stock' : ''}"><td><div class="product-brand">${esc(p.brand)}</div><button type="button" data-nozzle-detail="${esc(p.id)}" class="nozzle-table-code">${esc(p.code)}</button></td><td>${stockBadge(p)}</td><td>${engine.PATTERNS[p.pattern]}</td><td>${statusBadge(row) || '—'}</td><td>${esc(flowText(row))}<br><small>${esc(angleText(p))}</small></td><td>${esc(connections(p))}<br><small>${esc(materials(p))}<br>Dài × rộng: ${esc(dimensionText(p))}</small></td><td>${compareButton(p)}</td><td><button type="button" data-nozzle-detail="${esc(p.id)}" class="table-detail">Chi tiết ↗</button></td></tr>`;}).join('')}</tbody></table>`;
    }
    function render() {
      const output = catalog.filter(state), rows = output.matches;
      results.querySelector('#nozzleResultCount').textContent = rows.length;
      const error = results.querySelector('#nozzleError');error.hidden = !output.error;error.textContent = output.error;
      const review = rows.filter(row => row.status === 'review').length;
      results.querySelector('#nozzleSummary').textContent = `${rows.length} / ${catalog.products.length} mã béc · ${review} cần đối chiếu thêm${state.pressure_bar ? ' · Lưu lượng nước tại ' + fmt(Number(state.pressure_bar)) + ' bar' : ''}`;
      const cards = results.querySelector('#nozzleCards');
      cards.className = view === 'grid' ? 'material-grid nozzle-grid' : 'material-table-wrap nozzle-table-container';
      cards.innerHTML = view === 'grid' ? rows.map(renderCard).join('') : renderTable(rows);
      results.querySelector('#nozzleEmpty').hidden = !!rows.length || !!output.error;
      results.querySelector('#nozzleCompareTray').hidden = !selected.length;
      results.querySelector('#nozzleCompareCount').textContent = `Đã chọn ${selected.length} / 4 béc phun`;
      for (const button of results.querySelectorAll('[data-nozzle-view]')) {button.classList.toggle('active', button.dataset.nozzleView === view);button.setAttribute('aria-pressed', String(button.dataset.nozzleView === view));}
    }
    function dialogHead(id, title, dialogId) {const heading=`<div class="modal-heading"><h2 id="${id}">${esc(title)}</h2><button type="button" data-nozzle-close="${dialogId}" class="icon-button" aria-label="Đóng">×</button></div>`;return dialogId==='nozzleDetailDialog'?`<div class="detail-top">${heading}</div>`:heading;}
    function showDetail(id) {
      const p = byId.get(id);if (!p) return;
      const facts = [['Hãng', p.brand], ['Dòng', p.series], ['Tình trạng tồn kho', stockText(p)], ['Kiểu tia', engine.PATTERNS[p.pattern]], ['Góc danh định', angleText(p)], ['Vật liệu', materials(p)], ['Đầu nối', connections(p)], ['Kích thước bao (dài × rộng)', dimensionText(p)], ['Đường kính lỗ', p.bore_diameter_mm == null ? 'Chưa có dữ liệu' : fmt(p.bore_diameter_mm) + ' mm'], ['Tiết diện tự do nhỏ nhất', p.free_passage_mm == null ? 'Chưa có dữ liệu' : fmt(p.free_passage_mm) + ' mm'], ['Môi chất trong bảng', fluidText(p)], ['Áp suất thiết kế cực đại', 'Chưa có dữ liệu; dải áp suất trong bảng là điều kiện tra lưu lượng']];
      const source = catalog.sources.get(p.source_id);
      const sourceUrl = source ? source.url + (p.source_page ? '#page=' + p.source_page : '') : '';
      const localUrl = source ? source.local_file + (p.source_page ? '#page=' + p.source_page : '') : '';
      const imageHtml = p.image
        ? `<img src="${esc(assetSrc(p.image))}" alt="Ảnh đại diện dòng ${esc(p.series)}">`
        : `<span class="nozzle-image-placeholder"><strong>${esc(p.brand)}</strong><small>Chưa có ảnh trong dữ liệu</small></span>`;
      const sidebarLinks = `${sourceUrl ? `<a class="primary-button" href="${esc(sourceUrl)}" target="_blank" rel="noopener noreferrer">Tài liệu hãng ↗</a>` : ''}${!root.STANDALONE_BUILD && localUrl ? `<a class="secondary-button" href="${esc(localUrl)}" target="_blank" rel="noopener noreferrer">Bản lưu ngoại tuyến ↗</a>` : ''}<small>Ảnh đại diện cho dòng ${esc(p.series)}. Thông số áp dụng cho đúng mã và cấu hình được ghi trong catalogue.</small>`;
      const row = ([key, value]) => `<tr><th>${esc(key)}</th><td>${esc(value)}</td></tr>`;
      const section = (number, title, body, open = false) => `<details class="profile-section-card"${open ? ' open' : ''}><summary><span class="ps-number">${number}</span>${esc(title)}</summary><div class="ps-body">${body}</div></details>`;
      const identitySection = section(1, 'Nhận dạng & thông số chính', `<table>${facts.map(row).join('')}</table>`, true);
      const dimensionSection = section(2, 'Kích thước theo cấu hình', dimensionTable(p), true);
      const flowSection = section(3, 'Bảng lưu lượng gốc', `<table><thead><tr><th>Áp suất (bar)</th><th>Lưu lượng nước (l/min)</th></tr></thead><tbody>${p.flow_points.map(point => `<tr><td>${fmt(point.pressure_bar)}</td><td>${fmt(point.flow_l_min)}</td></tr>`).join('')}</tbody></table>`);
      const angleBody = p.angle_points?.length
        ? `<table><thead><tr><th>Áp suất (bar)</th><th>Góc phun (°)</th></tr></thead><tbody>${p.angle_points.map(point => `<tr><td>${fmt(point.pressure_bar)}</td><td>${fmt(point.angle_deg)}</td></tr>`).join('')}</tbody></table>`
        : `<p>${esc(angleText(p))}</p><span class="ps-gap">⚠ Chưa có bảng góc phun theo từng áp suất cho mã này.</span>`;
      const angleSection = section(4, 'Góc phun theo áp suất', angleBody);
      const configurationBody = p.configurations?.length
        ? `<table><thead><tr><th>Vật liệu</th><th>Đầu nối</th><th>Hậu tố đặt hàng</th></tr></thead><tbody>${p.configurations.map(c => `<tr><td>${esc(p.materials.find(x => x.id === c.material_id)?.label || c.material_id)}</td><td>${esc(p.connections.find(x => x.id === c.connection_id)?.label || c.connection_id)}</td><td>${esc(c.ordering_suffix || '—')}</td></tr>`).join('')}</tbody></table>`
        : '<span class="ps-gap">⚠ Chưa có bảng tổ hợp vật liệu và đầu nối.</span>';
      const configurationSection = section(5, 'Cấu hình catalogue', configurationBody);
      const notes = [...(p.notes || []), ...(p.quality_flags || [])];
      const sourceBody = `${notes.length ? `<ul>${notes.map(note => `<li>${esc(note)}</li>`).join('')}</ul>` : '<p>Không có ghi chú bổ sung.</p>'}${source ? `<p><strong>Nguồn:</strong> ${sourceLink(p)}</p>` : ''}`;
      const sourceSection = section(6, 'Ghi chú & tài liệu nguồn', sourceBody);
      const title = p.title || `${p.brand} ${p.code}`;
      results.querySelector('#nozzleDetailContent').innerHTML = `<div class="detail-top"><div class="modal-heading"><div><div class="eyebrow">${esc(p.brand.toUpperCase())} / ${esc(engine.PATTERNS[p.pattern].toUpperCase())}</div><h2 id="nozzleDetailTitle">${esc(title)}</h2></div><button type="button" data-nozzle-close="nozzleDetailDialog" class="icon-button" aria-label="Đóng chi tiết sản phẩm">×</button></div><div class="detail-subtitle">Mã ${esc(p.code)} <span class="footer-divider">/</span> Dòng ${esc(p.series)} <span class="footer-divider">/</span> ${esc(fluidText(p))}</div></div><div class="detail-layout"><aside class="detail-sidebar"><div class="detail-sidebar-image nozzle-detail-sidebar-image${p.image ? '' : ' nozzle-no-image'}" data-zoom-title="${esc(title)} — Ảnh nhận dạng sản phẩm" data-zoom-subtitle="Béc phun dòng ${esc(p.series)}">${imageHtml}</div>${sidebarLinks}</aside><section class="detail-main-content nozzle-detail-main">${identitySection}${dimensionSection}${flowSection}${angleSection}${configurationSection}${sourceSection}</section></div>`;
      results.querySelector('#nozzleDetailDialog').showModal();
    }
    function showComparison() {
      const products = selected.map(id => byId.get(id)).filter(Boolean);if (!products.length) return;
      // Khuôn chung của mọi bảng so sánh: app/compare-table.js
      results.querySelector('#nozzleCompareContent').innerHTML = root.CompareTable.render({
        titleId: 'nozzleCompareTitle', title: 'So sánh béc phun', closeAttr: 'data-nozzle-close="nozzleCompareDialog"',
        note: 'Lưu lượng so sánh với nước tại cùng áp suất; cần đối chiếu mã đặt hàng và điều kiện lắp đặt.',
        products, brand: p => p.brand, name: p => p.code,
        image: p => p.image ? `<img src="${esc(assetSrc(p.image))}" alt="Ảnh đại diện dòng ${esc(p.series)}" loading="lazy">` : '',
        sections: [
          { title: 'Nhận dạng', rows: [['Hãng sản xuất', p => p.brand], ['Mã sản phẩm', p => p.code], ['Dòng', p => p.series], ['Tình trạng tồn kho', stockText]] },
          { title: 'Đặc tính phun', rows: [['Kiểu tia', p => engine.PATTERNS[p.pattern]], ['Góc phun', angleText], ['Lưu lượng tại áp suất đối chiếu', p => flowText(engine.assess(p, state))], ['Dải áp suất tra lưu lượng (bar)', p => fmt(Math.min(...p.flow_points.map(x => x.pressure_bar))) + '–' + fmt(Math.max(...p.flow_points.map(x => x.pressure_bar)))]] },
          { title: 'Kích thước và vật liệu', rows: [['Kích thước bao dài × rộng', dimensionText], ['Đầu nối', connections], ['Vật liệu', materials], ['Đường kính lỗ (mm)', p => fmt(p.bore_diameter_mm)], ['Tiết diện tự do nhỏ nhất (mm)', p => fmt(p.free_passage_mm)]] },
          { title: 'Nguồn tài liệu', rows: [['Nguồn', p => sourceLink(p), { html: true }]] }
        ]
      });
      results.querySelector('#nozzleCompareDialog').showModal();
    }
    function reset() {
      state = {...defaults};
      if (!initialized) return;
      filters.querySelector('form').reset();
      for (const name of selectDefinitions.keys()) syncSearchSelect(name);
      closeAllSearchSelects();
      results.querySelector('#nozzleSearch').value = '';results.querySelector('#nozzleIncludeUnknown').checked = defaults.include_unknown;render();
    }
    return {activate() {initialize();render();}, deactivate() {if (initialized) {closeAllSearchSelects();for (const dialog of results.querySelectorAll('dialog[open]')) dialog.close();}}, reset, catalog};
  }
  root.NozzleFinder = {create};
})(window);
