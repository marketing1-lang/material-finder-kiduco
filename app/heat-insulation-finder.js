(function(root){'use strict';
/*
 * Nhóm "Vật liệu cách nhiệt" (6 dòng: vải, băng, dây, ống bảo ôn, kính quan sát, áo cách nhiệt — hàng KIDUCO).
 * Dữ liệu: window.HEAT_INSULATION_DATA (sinh bởi tools/build-heat-insulation-data.js). Một finder dùng chung, đổi dòng bằng activate(lineId).
 * Thiết kế: docs/superpowers/specs/2026-11-26-heat-insulation-app-design.md.
 * Lọc nhiệt độ chỉ dùng nhiệt độ làm việc liên tục do trang ghi; nhiệt độ ngắn hạn / môi trường / phân loại chỉ hiển thị.
 */
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const norm=value=>String(value??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const contains=(value,query)=>!query||norm(value).includes(norm(query));
const fmt=v=>Number(v).toLocaleString('vi-VN',{maximumFractionDigits:1});
const ROW_LIMIT=12;

function matchesProduct(p,state){
  if(state.line&&p.line!==state.line)return false;
  const corpus=[p.name,p.page_title,p.description,...p.features,...p.applications,...p.tables.flatMap(t=>t.rows.map(r=>r.map(c=>typeof c==='object'?c.text:c).join(' ')))].join(' ');
  if(!contains(corpus,state.query))return false;
  if(state.temp){const need=Number(state.temp);if(!p.temperature_limits.some(v=>v.continuous&&v.continuous.value>=need))return false;}
  if(state.material&&p.material!==state.material)return false;
  if(state.coating&&p.coating!==state.coating)return false;
  return true;
}

function create({data,filters,results,announce}){
  if(!data||!Array.isArray(data.products))throw new Error('Dữ liệu vật liệu chịu nhiệt không hợp lệ.');
  const ML=data.material_labels||{},CL=data.coating_labels||{};
  const state={line:'',query:'',temp:'',material:'',coating:''};
  let initialized=false,active=false,compareApi=null;
  const NA='Chưa công bố';
  const lineProducts=()=>data.products.filter(p=>p.line===state.line);
  const tempLine=p=>Number.isFinite(p.temp_continuous_max_c)?`Liên tục đến ${fmt(p.temp_continuous_max_c)} °C`:(()=>{const r=p.temperature_limits.map(v=>v.rating||v.peak).filter(Boolean);return r.length?`Chịu đến ${fmt(Math.max(...r.map(x=>x.value)))} °C (không ghi rõ liên tục)`:NA;})();

  function select(id,label,options,value,empty){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><select id="${id}"><option value="">${esc(empty)}</option>${options.map(o=>`<option value="${esc(o.value)}"${String(value)===String(o.value)?' selected':''}>${esc(o.label)}</option>`).join('')}</select></label>`;
  }
  function renderFilters(){
    const mobile=typeof root.matchMedia==='function'&&root.matchMedia('(max-width: 700px)').matches;
    const list=lineProducts();
    const opts=(key,labels)=>[...new Set(list.map(p=>p[key]))].map(v=>({value:v,label:`${labels[v]||v} (${list.filter(p=>p[key]===v).length})`}));
    filters.innerHTML=`<details class="gland-filter-disclosure"${mobile?'':' open'}>
      <summary><span><strong>Bộ lọc kỹ thuật</strong><small>Nhiệt độ làm việc, vật liệu, lớp phủ</small></span><span class="gland-filter-chevron" aria-hidden="true"></span></summary>
      <div class="gland-filter-body">
        <form id="insulationFilterForm" class="gland-filter-grid" autocomplete="off">
          <p class="criteria-group-title">Điều kiện làm việc</p>
          <label class="gland-field" for="insulationTemp"><span>Nhiệt độ làm việc liên tục (°C)</span><input id="insulationTemp" type="number" min="0" step="any" inputmode="decimal" placeholder="vd. 600" value="${esc(state.temp)}"></label>
          <p class="criteria-group-title">Vật liệu</p>
          ${select('insulationMaterial','Vật liệu nền',opts('material',ML),state.material,'Tất cả vật liệu')}
          ${select('insulationCoating','Lớp phủ',opts('coating',CL),state.coating,'Tất cả')}
        </form>
        <button type="button" class="gland-reset" data-insulation-reset>Đặt lại bộ lọc</button>
      </div>
    </details>`;
  }
  const photo=p=>p.image?`<img class="seal-photo" src="${esc(p.image)}" alt="Ảnh ${esc(p.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`:'<span class="gland-photo-empty" aria-hidden="true"></span>';
  const limitRow=(label,value)=>`<span class="limit-row"><span class="limit-lbl">${esc(label)}:</span><strong>${esc(value)}</strong></span>`;
  function renderCard(p){
    return `<article class="material-card nozzle-card insulation-card" data-product-id="${esc(p.id)}">
      <button type="button" class="material-image" data-insulation-detail="${esc(p.id)}" aria-label="Xem chi tiết ${esc(p.name)}">${photo(p)}</button>
      <div class="card-content">
        <div class="product-brand-row"><div class="product-brand">KIDUCO · ${esc(p.category_label)}</div><span class="stock-badge stock-unknown">${esc(p.stock_status)}</span></div>
        <h3><button type="button" data-insulation-detail="${esc(p.id)}">${esc(p.name)}</button></h3>
        <div class="structure-tags"><span class="structure-tag">${esc(ML[p.material]||p.material)}</span>${p.coating!=='none'?`<span class="structure-tag">${esc(CL[p.coating]||p.coating)}</span>`:''}<span class="structure-tag">Nguồn KIDUCO</span></div>
        <div class="garlock-limits nozzle-limits">${limitRow('Nhiệt độ',tempLine(p))}${p.temperature_limits.length>1?limitRow('Số kiểu',`${p.temperature_limits.length} kiểu, giới hạn riêng`):''}</div>
      </div>
      <div class="card-actions"></div>
    </article>`;
  }
  function renderShell(){
    results.innerHTML=`<div class="results-header-container nozzle-tools"><div class="catalog-tools"><label for="insulationSearch">Tìm vật liệu chịu nhiệt</label><div class="search-input-wrap"><svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg><input id="insulationSearch" type="search" placeholder="Tìm tên, mã style, ứng dụng: 3700, silica, hàn, lò hơi..." value="${esc(state.query)}"></div><div class="matched-criteria-badge"><span class="matched-badge-text">Mã phù hợp:</span><strong class="matched-badge-count" id="insulationResultCount">0</strong></div></div></div>
      <div class="materials-scroll-pane">
        <div class="gland-safety-note"><strong>Lưu ý:</strong> Hàng nhãn riêng KIDUCO; thông số lấy từ trang sản phẩm kiduco.com.vn, chưa có catalogue nhà sản xuất gốc — cần nhà cung cấp xác nhận trước khi cam kết với khách. Bộ lọc dùng nhiệt độ làm việc liên tục; nhiệt độ môi trường / ngắn hạn chỉ để tham khảo.</div>
        <div id="insulationCards" class="material-grid nozzle-grid"></div>
        <div id="insulationEmpty" class="empty-state" hidden><h3>Không có vật liệu phù hợp</h3><p>Hãy bỏ bớt điều kiện lọc.</p><button type="button" class="primary-button" data-insulation-reset>Đặt lại bộ lọc</button></div>
      </div>
      <dialog id="insulationDetailDialog" class="detail-dialog insulation-detail-dialog" aria-labelledby="insulationDetailTitle"><div id="insulationDetailContent"></div></dialog>`;
  }
  function render(){
    if(!results.querySelector?.('#insulationCards'))renderShell();
    const matched=data.products.filter(p=>matchesProduct(p,state));
    results.querySelector('#insulationCards').innerHTML=matched.map(renderCard).join('');
    results.querySelector('#insulationResultCount').textContent=matched.length;
    results.querySelector('#insulationEmpty').hidden=!!matched.length;
    compareApi?.enhance();
    announce?.(`${matched.length} / ${lineProducts().length} mã phù hợp.`);
  }

  const cellHtml=c=>typeof c==='object'&&c?`<td colspan="${esc(c.colspan)}">${esc(c.text).replace(/\n/g,'<br>')||'—'}</td>`:`<td>${esc(c).replace(/\n/g,'<br>')||'<span class="detail-note">—</span>'}</td>`;
  const kv=rows=>`<table><tbody>${rows.filter(([,v])=>v!==null&&v!==undefined&&v!=='').map(([l,v])=>`<tr><th>${esc(l)}</th><td>${esc(v).replace(/\n/g,'<br>')}</td></tr>`).join('')}</tbody></table>`;
  const section=(number,title,body,open)=>`<details class="profile-section-card"${open?' open':''}><summary><span class="ps-number">${number}</span>${esc(title)}</summary><div class="ps-body">${body}</div></details>`;
  function renderDetail(p){
    const sup=`<sup class="cite">[1]</sup>`;
    const t=v=>v?`<strong>${esc(fmt(v.value))} °C</strong>${sup}<br><small class="rotary-literal">${esc(v.literal)}</small>`:'<span class="detail-note">Không ghi</span>';
    const tempTable=p.temperature_limits.length?`<div class="wide-table-wrap"><table class="cable-config-table insulation-temp-table"><thead><tr><th>Kiểu / thành phần</th><th>Làm việc liên tục</th><th>Ngắn hạn / môi trường</th><th>Phân loại / "chịu đến"</th></tr></thead><tbody>${p.temperature_limits.map(v=>`<tr${state.temp&&!(v.continuous&&v.continuous.value>=Number(state.temp))?' class="is-muted"':''}><td><strong>${esc(v.label)}</strong></td><td>${t(v.continuous)}</td><td>${t(v.peak)}</td><td>${t(v.rating)}</td></tr>`).join('')}</tbody></table></div><p class="detail-note">Mỗi cột là một loại nhiệt độ riêng như trang ghi; không quy đổi giữa các loại.</p>`:'<p class="detail-note">Trang không ghi giới hạn nhiệt độ.</p>';
    const grid=tb=>{const long=tb.rows.length>ROW_LIMIT;return `<div class="wide-table-wrap"><table class="cable-config-table rotary-catalogue-table insulation-spec-table${long?' is-collapsed':''}" data-rows="${tb.rows.length}"><tbody>${tb.rows.map((r,i)=>`<tr${i>=ROW_LIMIT?' class="rotary-extra-row"':''}>${r.map(cellHtml).join('')}</tr>`).join('')}</tbody></table></div>${long?`<button type="button" class="sidebar-link rotary-expand" data-insulation-expand aria-expanded="false">Hiện đủ ${tb.rows.length} hàng</button>`:''}`;};
    let n=0;
    return `<div class="detail-top">
        <div class="modal-heading"><div><div class="eyebrow">${esc(`${p.category_label} / KIDUCO`.toUpperCase())}</div><h2 id="insulationDetailTitle">${esc(p.name)}</h2></div><button type="button" class="icon-button" data-insulation-close aria-label="Đóng">×</button></div>
        <div class="detail-subtitle">${esc(p.page_title)} <span class="footer-divider">/</span> ${esc(ML[p.material]||p.material)} <span class="footer-divider">/</span> ${esc(p.stock_status)}</div>
      </div>
      <div class="detail-layout">
        <aside class="detail-sidebar">
          <div class="detail-sidebar-image">${photo(p)}</div>
          <a class="primary-button" href="${esc(p.cite.url)}" target="_blank" rel="noopener noreferrer">Trang sản phẩm KIDUCO ↗</a>
          <button type="button" class="sidebar-link" data-insulation-copy="${esc(p.name)}">Sao chép tên sản phẩm</button>
          <small>Trang mở từ website. Cần kết nối mạng.</small>
        </aside>
        <section class="detail-main-content">
          <div class="gland-safety-note"><strong>Lưu ý dữ liệu:</strong><ul>${p.notes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
          ${section(++n,'Nhận dạng',kv([['Nhóm',p.category_label],['Tên trên trang KIDUCO',p.page_title],['Vật liệu nền',ML[p.material]||p.material],['Lớp phủ',CL[p.coating]||p.coating],['Mô tả',p.description],['Áp suất làm việc (bar)',p.published&&p.published.pressure_bar?p.published.pressure_bar.literal:''],['Kích thước',p.published&&p.published.sizes?p.published.sizes.literal:''],['Tình trạng',p.stock_status],['Trạng thái dữ liệu','Cần xác minh thêm (nguồn KIDUCO)']]),true)}
          ${section(++n,'Giới hạn nhiệt độ',tempTable,true)}
          ${p.tables.length?section(++n,`Bảng thông số trên trang (${p.tables.length} bảng)`,p.tables.map(grid).join(''),true):''}
          ${p.features.length?section(++n,'Đặc điểm',`<ul class="gland-source-list">${p.features.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`,false):''}
          ${p.applications.length?section(++n,'Ứng dụng',`<ul class="gland-source-list">${p.applications.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`,false):''}
          ${p.omissions.length?section(++n,'Chưa công bố',`<ul class="gland-source-list">${p.omissions.map(o=>`<li>${esc(o)}</li>`).join('')}</ul>`,false):''}
          ${section(++n,'Nguồn dữ liệu',`<div class="cite-list"><p class="cite-item"><span class="cite-no">[1]</span> <a href="${esc(p.cite.url)}" target="_blank" rel="noopener noreferrer">${esc(p.cite.title)}</a>. Trang sản phẩm KIDUCO, đọc ngày 26/11/2026; thông số cần nhà cung cấp xác nhận.</p></div>`,false)}
        </section>
      </div>`;
  }
  function openDetail(id){
    const p=data.products.find(item=>item.id===id);const dialog=results.querySelector?.('#insulationDetailDialog');const content=results.querySelector?.('#insulationDetailContent');
    if(!p||!dialog||!content)return;content.innerHTML=renderDetail(p);if(!dialog.open)dialog.showModal();
  }
  function reset(){for(const k of ['query','temp','material','coating'])state[k]='';const search=results.querySelector?.('#insulationSearch');if(search)search.value='';renderFilters();render();}
  function updateFromControl(target){
    const map={insulationSearch:'query',insulationTemp:'temp',insulationMaterial:'material',insulationCoating:'coating'};
    const key=map[target.id];if(!key||state[key]===target.value)return;state[key]=target.value;render();
  }
  function initialize(){
    if(initialized)return;initialized=true;
    results.addEventListener?.('error',event=>{const img=event.target;if(img?.matches?.('img.seal-photo'))img.outerHTML='<span class="gland-photo-empty" aria-hidden="true" data-photo-failed="true"></span>';},true);
    results.addEventListener?.('input',event=>{if(event.target.id==='insulationSearch')updateFromControl(event.target);});
    filters.addEventListener?.('input',event=>{if(event.target.tagName!=='SELECT')updateFromControl(event.target);});
    filters.addEventListener?.('change',event=>updateFromControl(event.target));
    filters.addEventListener?.('click',event=>{if(event.target.closest?.('[data-insulation-reset]'))reset();});
    results.addEventListener?.('click',async event=>{
      const detail=event.target.closest?.('[data-insulation-detail]');if(detail){openDetail(detail.dataset.insulationDetail);return;}
      const expand=event.target.closest?.('[data-insulation-expand]');if(expand){const table=expand.previousElementSibling?.querySelector('table');const open=table?.classList.toggle('is-collapsed')===false;expand.setAttribute('aria-expanded',String(open));expand.textContent=open?'Thu gọn bảng':`Hiện đủ ${table?.dataset.rows} hàng`;return;}
      const copy=event.target.closest?.('[data-insulation-copy]');if(copy){try{await navigator.clipboard.writeText(copy.dataset.insulationCopy);announce?.('Đã sao chép tên sản phẩm.');}catch{announce?.('Không thể sao chép tự động.');}return;}
      if(event.target.closest?.('[data-insulation-reset]')){reset();return;}
      if(event.target.closest?.('[data-insulation-close]'))results.querySelector?.('#insulationDetailDialog')?.close();
    });
  }
  const tempsText=p=>p.temperature_limits.map(v=>`${v.label}: ${v.continuous?`liên tục ${fmt(v.continuous.value)} °C`:''}${v.peak?`${v.continuous?' · ':''}ngắn hạn / môi trường ${fmt(v.peak.value)} °C`:''}${v.rating?`${v.continuous||v.peak?' · ':''}chịu đến ${fmt(v.rating.value)} °C`:''}`).join('\n')||NA;
  function attachCompare(){
    compareApi=root.UniversalProductCompare?.attach({key:'heat-insulation',root:results,cards:'#insulationCards',products:data.products,title:'So sánh vật liệu chịu nhiệt',name:p=>p.name,brand:()=>'KIDUCO',
      image:p=>p.image?`<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">`:'',
      sections:[
        {title:'Nhận dạng',rows:[['Hãng sản xuất',()=>'KIDUCO (nhãn riêng)'],['Nhóm',p=>p.category_label],['Tên trên trang KIDUCO',p=>p.page_title],['Tình trạng tồn kho',p=>p.stock_status],['Trạng thái dữ liệu',()=>'Cần xác minh thêm (nguồn KIDUCO)']]},
        {title:'Vật liệu và nhiệt độ',rows:[['Vật liệu nền',p=>ML[p.material]||p.material],['Lớp phủ',p=>CL[p.coating]||p.coating],['Nhiệt độ liên tục cao nhất',p=>Number.isFinite(p.temp_continuous_max_c)?`${fmt(p.temp_continuous_max_c)} °C`:NA],['Giới hạn theo kiểu',p=>esc(tempsText(p)).replace(/\n/g,'<br>'),{html:true}]]}],
      extra:p=>[['Mô tả',p.description],['Đặc điểm',p.features,{lines:true}],['Ứng dụng',p.applications,{lines:true}],['Tài liệu',root.CompareTable.links(p.sources),{html:true}]],
      announce})||null;
  }
  return {catalog:data,activate(line){initialize();if(line&&line!==state.line){state.line=line;reset();}else{renderFilters();render();}active=true;if(!compareApi)attachCompare();},deactivate(){active=false;compareApi?.close();const d=results.querySelector?.('#insulationDetailDialog');if(d?.open)d.close();},reset,get active(){return active;},get line(){return state.line;}};
}

root.HeatInsulationFinder={create,matchesProduct};
})(typeof window!=='undefined'?window:globalThis);
