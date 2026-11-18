(function(root){'use strict';
/*
 * Dòng "Phớt làm kín" (phớt dầu, phớt cơ khí, phớt thủy lực, phớt khí nén). Dữ liệu: window.SEAL_DATA (sinh bởi tools/build-seal-data.js).
 * Khuôn giống dây tết chèn: cột tiêu chí STAMP + tốc độ, thẻ material-card, hộp chi tiết detail-dialog, so sánh dùng chung.
 * Giới hạn hãng không công bố (null) không được dùng để vượt qua bộ lọc nhiệt độ / áp suất / tốc độ.
 * Đường kính trục: chỉ loại khi hãng công bố dải cỡ và trục nằm ngoài (dòng chưa công bố dải cỡ vẫn giữ).
 */
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const norm=value=>String(value??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const contains=(value,query)=>!query||norm(value).includes(norm(query));
const numberFrom=value=>value===''||value==null?null:Number(String(value).replace(',','.'));
const finite=value=>Number.isFinite(value);

function matchesProduct(product,state){
  const temperature=numberFrom(state.temperature),pressure=numberFrom(state.pressure),speed=numberFrom(state.speed),shaft=numberFrom(state.shaft);
  const corpus=[product.name,product.brand,product.model,product.seal_type,product.configuration,product.description,...product.materials,...product.applications,...product.features,...product.media].join(' ');
  if(!contains(corpus,state.query))return false;
  if(state.type&&product.seal_type!==state.type)return false;
  if(state.material&&!product.materials.some(value=>contains(value,state.material)))return false;
  if(state.brand&&product.brand!==state.brand)return false;
  if(state.stock&&product.stock_status!==state.stock)return false;
  if(temperature!==null){
    if(!finite(product.temp_max_c)||temperature>product.temp_max_c)return false;
    if(finite(product.temp_min_c)&&temperature<product.temp_min_c)return false;
  }
  if(pressure!==null&&(!finite(product.pressure_max_bar)||pressure>product.pressure_max_bar))return false;
  if(speed!==null&&(!finite(product.surface_speed_max_m_s)||speed>product.surface_speed_max_m_s))return false;
  if(shaft!==null){
    if(finite(product.shaft_min_mm)&&shaft<product.shaft_min_mm)return false;
    if(finite(product.shaft_max_mm)&&shaft>product.shaft_max_mm)return false;
  }
  return true;
}

function create({data,filters,results,announce}){
  if(!data||!Array.isArray(data.products))throw new Error('Dữ liệu phớt làm kín không hợp lệ.');
  const state={query:'',shaft:'',temperature:'',type:'',pressure:'',speed:'',material:'',brand:'',stock:''};
  let initialized=false,active=false,compareApi=null;

  const values=key=>[...new Set(data.products.flatMap(product=>Array.isArray(product[key])?product[key]:[product[key]]).filter(value=>value!==''&&value!=null))].sort((a,b)=>String(a).localeCompare(String(b),'vi'));
  const TYPE_ORDER=['Phớt dầu','Phớt cơ khí','Phớt thủy lực','Phớt khí nén'];
  const format=value=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(value);
  const NA='Chưa công bố';
  const tempLabel=p=>finite(p.temp_max_c)?`${finite(p.temp_min_c)?format(p.temp_min_c)+' đến ':'Đến '}${format(p.temp_max_c)} °C`:finite(p.temp_min_c)?`Từ ${format(p.temp_min_c)} °C`:NA;
  const speedLabel=p=>finite(p.surface_speed_max_m_s)?`${format(p.surface_speed_max_m_s)} m/s`:finite(p.speed_max_rpm)?`${format(p.speed_max_rpm)} rpm`:NA;
  const pressureLabel=p=>finite(p.pressure_max_bar)?`${format(p.pressure_max_bar)} bar`:NA;
  const shaftLabel=p=>finite(p.shaft_min_mm)&&finite(p.shaft_max_mm)?`${format(p.shaft_min_mm)}–${format(p.shaft_max_mm)} mm`:finite(p.shaft_min_mm)?`Từ ${format(p.shaft_min_mm)} mm`:finite(p.shaft_max_mm)?`Đến ${format(p.shaft_max_mm)} mm`:NA;
  const listOr=(items,empty=NA)=>items&&items.length?items.join(' · '):empty;
  const deprecated=p=>p.status==='deprecated';
  const statusLabel=p=>deprecated(p)?'Ngừng sản xuất — giữ để tra cứu và tìm phương án thay thế':p.status==='reviewed'||p.status==='published'?'Đã đối chiếu nguồn hãng':'Cần xác minh thêm';

  function select(id,label,options,value,empty='Tất cả'){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><select id="${id}"><option value="">${esc(empty)}</option>${options.map(option=>`<option value="${esc(option.value??option)}"${String(value)===String(option.value??option)?' selected':''}>${esc(option.label??option)}</option>`).join('')}</select></label>`;
  }
  function input(id,label,value,placeholder){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><input id="${id}" type="number" value="${esc(value)}" placeholder="${esc(placeholder)}"></label>`;
  }
  function renderFilters(){
    const mobile=typeof root.matchMedia==='function'&&root.matchMedia('(max-width: 700px)').matches;
    const types=TYPE_ORDER.filter(type=>data.products.some(p=>p.seal_type===type)).map(type=>({value:type,label:`${type} (${data.products.filter(p=>p.seal_type===type).length})`}));
    filters.innerHTML=`<details class="gland-filter-disclosure"${mobile?'':' open'}>
      <summary><span><strong>Bộ lọc kỹ thuật</strong><small>STAMP + tốc độ, theo giới hạn hãng công bố</small></span><span class="gland-filter-chevron" aria-hidden="true"></span></summary>
      <div class="gland-filter-body">
        <form id="sealFilterForm" class="gland-filter-grid" autocomplete="off">
          <p class="criteria-group-title">Điều kiện làm việc · STAMP + tốc độ</p>
          ${input('sealShaft','Đường kính trục (mm)',state.shaft,'Ví dụ: 80')}
          ${input('sealTemperature','Nhiệt độ làm việc (°C)',state.temperature,'Ví dụ: 120')}
          ${select('sealType','Loại phớt',types,state.type,'Tất cả loại phớt')}
          ${input('sealPressure','Áp suất làm việc (bar)',state.pressure,'Ví dụ: 0,5')}
          ${input('sealSpeed','Vận tốc bề mặt (m/s)',state.speed,'Ví dụ: 10')}
          <p class="criteria-group-title">Yêu cầu bổ sung</p>
          ${select('sealMaterial','Vật liệu',values('materials'),state.material,'Tất cả vật liệu')}
          <p class="criteria-group-title">Hãng và tồn kho</p>
          ${select('sealBrand','Hãng sản xuất',values('brand'),state.brand,`Tất cả hãng (${data.products.length})`)}
          ${select('sealStock','Tình trạng tồn kho',[{value:'Chưa xác nhận tồn kho',label:'Chưa xác nhận tồn kho'}],state.stock,'Tất cả tình trạng')}
        </form>
        <button type="button" class="gland-reset" data-seal-reset>Đặt lại bộ lọc</button>
      </div>
    </details>`;
  }

  // Ảnh thật của hãng (database: images). Không có ảnh thì để trống, không vẽ thay.
  const photo=p=>p.image?`<img class="seal-photo" src="${esc(p.image)}" alt="Ảnh ${esc(p.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`:'<span class="gland-photo-empty" aria-hidden="true"></span>';
  const limit=(label,value)=>`<span class="limit-row"><span class="limit-lbl">${esc(label)}:</span><strong>${esc(value)}</strong></span>`;
  function renderCard(p){
    const tags=[p.configuration,...p.materials.slice(0,2)].filter(Boolean);
    return `<article class="material-card nozzle-card seal-card" data-product-id="${esc(p.id)}">
      <button type="button" class="material-image" data-seal-detail="${esc(p.id)}" aria-label="Xem chi tiết ${esc(p.name)}">${photo(p)}</button>
      <div class="card-content">
        <div class="product-brand-row"><div class="product-brand">${esc(p.brand)} · ${esc(p.seal_type)}</div><span class="stock-badge stock-unknown">${esc(p.stock_status)}</span>${deprecated(p)?'<span class="seal-status-badge">Ngừng sản xuất</span>':''}</div>
        <h3><button type="button" data-seal-detail="${esc(p.id)}">${esc(p.name)}</button></h3>
        <div class="structure-tags">${tags.map(value=>`<span class="structure-tag">${esc(value)}</span>`).join('')}</div>
        <div class="garlock-limits nozzle-limits">${limit('Nhiệt độ',tempLabel(p))}${limit('Vận tốc bề mặt',speedLabel(p))}${limit('Áp suất',pressureLabel(p))}${limit('Đường kính trục',shaftLabel(p))}</div>
      </div>
      <div class="card-actions"></div>
    </article>`;
  }
  function renderShell(cardsHtml,count){
    results.innerHTML=`<div class="results-header-container nozzle-tools"><div class="catalog-tools"><label for="sealSearch">Tìm phớt làm kín</label><div class="search-input-wrap"><svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg><input id="sealSearch" type="search" placeholder="Tìm Model 64, cartridge, CHEVRON, FKM..." value="${esc(state.query)}"></div><div class="matched-criteria-badge"><span class="matched-badge-text">Dòng phù hợp:</span><strong class="matched-badge-count" id="sealResultCount">${count}</strong></div></div></div>
      <div class="materials-scroll-pane">
        <div class="gland-safety-note"><strong>Lưu ý:</strong> giới hạn cực đại không mặc nhiên dùng đồng thời. Thông số hãng chưa công bố không được dùng để vượt qua bộ lọc. Dữ liệu đang chờ kỹ thuật KIDUCO duyệt; mã đặt hàng cuối cùng phải đối chiếu tài liệu hãng.</div>
        <div id="sealCards" class="material-grid nozzle-grid">${cardsHtml}</div>
        <div id="sealEmpty" class="empty-state"${count?' hidden':''}><h3>Không có dòng phớt phù hợp</h3><p>Hãy giảm yêu cầu. Nhiều dòng phớt cơ khí, thủy lực chưa công bố đủ giới hạn nhiệt độ / áp suất / tốc độ.</p><button type="button" class="primary-button" data-seal-reset>Đặt lại bộ lọc</button></div>
      </div>
      <dialog id="sealDetailDialog" class="detail-dialog seal-detail-dialog" aria-labelledby="sealDetailTitle"><div id="sealDetailContent"></div></dialog>`;
  }
  function render(){
    const matched=data.products.filter(p=>matchesProduct(p,state));
    const cardsHtml=matched.map(renderCard).join('');
    const cards=results.querySelector?.('#sealCards');
    if(!cards)renderShell(cardsHtml,matched.length);
    else{cards.innerHTML=cardsHtml;results.querySelector('#sealResultCount').textContent=matched.length;results.querySelector('#sealEmpty').hidden=!!matched.length;}
    compareApi?.enhance();
    announce?.(`${matched.length} / ${data.products.length} dòng phớt làm kín phù hợp.`);
  }

  const table=rows=>`<table><tbody>${rows.map(([label,value])=>`<tr><th>${esc(label)}</th><td>${esc(value)}</td></tr>`).join('')}</tbody></table>`;
  const section=(number,title,body,open)=>`<details class="profile-section-card"${open?' open':''}><summary><span class="ps-number">${number}</span>${esc(title)}</summary><div class="ps-body">${body}</div></details>`;
  function renderDetail(p){
    const sources=p.sources.filter(s=>/^https?:\/\//.test(s.url||''));
    const docs=sources.map((s,i)=>`<a class="${i===0?'primary-button':'secondary-button'}" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.title)}">${i===0?'Tài liệu chính của hãng':'Tài liệu đối chiếu'} ↗</a>`).join('');
    const limits=[['Nhiệt độ làm việc',tempLabel(p)],['Vận tốc bề mặt tối đa',finite(p.surface_speed_max_m_s)?`${format(p.surface_speed_max_m_s)} m/s`:NA],['Tốc độ quay tối đa',finite(p.speed_max_rpm)?`${format(p.speed_max_rpm)} rpm`:NA],['Áp suất tối đa',pressureLabel(p)],['Chân không tối đa',finite(p.vacuum_max_mm_hg)?`${format(p.vacuum_max_mm_hg)} mmHg`:NA],['Đường kính trục',shaftLabel(p)],['Độ đảo trục cho phép',finite(p.runout_max_mm)?`${format(p.runout_max_mm)} mm`:NA],['Dịch chuyển dọc trục',finite(p.axial_motion_mm)?`±${format(p.axial_motion_mm)} mm`:NA]];
    const notes=['<p class="detail-note">Giới hạn cực đại về nhiệt độ, áp suất và tốc độ không áp dụng đồng thời.</p>',...p.notes.map(note=>`<p class="detail-note">${esc(note)}</p>`)].join('');
    return `<div class="detail-top">
        <div class="modal-heading"><div><div class="eyebrow">${esc(`${p.seal_type} / ${p.brand}`.toUpperCase())}</div><h2 id="sealDetailTitle">${esc(p.name)}</h2></div><button type="button" class="icon-button" data-seal-close aria-label="Đóng">×</button></div>
        <div class="detail-subtitle">${esc(p.configuration)} <span class="footer-divider">/</span> ${esc(p.stock_status)}${deprecated(p)?' <span class="footer-divider">/</span> <strong>Ngừng sản xuất</strong>':''}</div>
      </div>
      <div class="detail-layout">
        <aside class="detail-sidebar">
          <div class="detail-sidebar-image">${photo(p)}</div>
          ${docs}
          <button type="button" class="sidebar-link" data-seal-copy="${esc(p.name)}">Sao chép tên sản phẩm</button>
          <small>Tài liệu mở từ website hãng / KIDUCO. Cần kết nối mạng.</small>
        </aside>
        <section class="detail-main-content">
          ${section(1,'Nhận dạng',table([['Hãng sản xuất',p.brand],['Loại phớt',p.seal_type],['Model',p.model],['Kết cấu',p.configuration],['Mô tả',p.description||NA],['Tình trạng tồn kho',p.stock_status],['Trạng thái dữ liệu',statusLabel(p)]]),true)}
          ${section(2,'Giới hạn vận hành',table(limits)+notes,true)}
          ${section(3,'Vật liệu và ứng dụng',table([['Vật liệu',listOr(p.materials)],['Môi chất',listOr(p.media)],['Ứng dụng',listOr(p.applications)],['Đặc điểm',listOr(p.features)]]),true)}
          ${section(4,'Nguồn dữ liệu',`<ul class="gland-source-list">${sources.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a></li>`).join('')}</ul>`,false)}
        </section>
      </div>`;
  }
  function openDetail(id){
    const p=data.products.find(item=>item.id===id);const dialog=results.querySelector?.('#sealDetailDialog');const content=results.querySelector?.('#sealDetailContent');
    if(!p||!dialog||!content)return;content.innerHTML=renderDetail(p);dialog.showModal();
  }
  function reset(){Object.keys(state).forEach(key=>state[key]='');const search=results.querySelector?.('#sealSearch');if(search)search.value='';renderFilters();render();}
  function updateFromControl(target){
    const map={sealSearch:'query',sealShaft:'shaft',sealTemperature:'temperature',sealType:'type',sealPressure:'pressure',sealSpeed:'speed',sealMaterial:'material',sealBrand:'brand',sealStock:'stock'};
    const key=map[target.id];if(!key)return;state[key]=target.value;render();
  }
  function initialize(){
    if(initialized)return;initialized=true;
    results.addEventListener?.('error',event=>{const img=event.target;if(img?.matches?.('img.seal-photo'))img.outerHTML='<span class="gland-photo-empty" aria-hidden="true" data-photo-failed="true"></span>';},true);
    results.addEventListener?.('input',event=>{if(event.target.id==='sealSearch')updateFromControl(event.target);});
    filters.addEventListener?.('input',event=>updateFromControl(event.target));
    filters.addEventListener?.('change',event=>updateFromControl(event.target));
    filters.addEventListener?.('click',event=>{if(event.target.closest?.('[data-seal-reset]'))reset();});
    results.addEventListener?.('click',async event=>{
      const detail=event.target.closest?.('[data-seal-detail]');if(detail){openDetail(detail.dataset.sealDetail);return;}
      const copy=event.target.closest?.('[data-seal-copy]');if(copy){try{await navigator.clipboard.writeText(copy.dataset.sealCopy);announce?.('Đã sao chép tên sản phẩm.');}catch{announce?.('Không thể sao chép tự động.');}return;}
      if(event.target.closest?.('[data-seal-reset]')){reset();return;}
      if(event.target.closest?.('[data-seal-close]'))results.querySelector?.('#sealDetailDialog')?.close();
    });
  }
  // So sánh theo khuôn chung (app/product-compare.js + app/compare-table.js)
  function attachCompare(){
    compareApi=root.UniversalProductCompare?.attach({key:'seal',root:results,cards:'#sealCards',products:data.products,title:'So sánh phớt làm kín',name:p=>p.name,brand:p=>p.brand,
      image:p=>p.image?`<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">`:'',
      sections:[
        {title:'Nhận dạng',rows:[['Hãng sản xuất',p=>p.brand],['Loại phớt',p=>p.seal_type],['Model',p=>p.model],['Kết cấu',p=>p.configuration],['Tình trạng tồn kho',p=>p.stock_status],['Trạng thái dữ liệu',p=>deprecated(p)?'Ngừng sản xuất':statusLabel(p)]]},
        {title:'Giới hạn vận hành',rows:[['Nhiệt độ',tempLabel],['Vận tốc bề mặt',speedLabel],['Áp suất',pressureLabel],['Đường kính trục',shaftLabel]]},
        {title:'Vật liệu và ứng dụng',rows:[['Vật liệu',p=>listOr(p.materials)],['Ứng dụng',p=>listOr(p.applications)]]}],
      extra:p=>[['Mô tả',p.description],['Đặc điểm',p.features],['Môi chất',p.media],['Chân không tối đa',finite(p.vacuum_max_mm_hg)?`${format(p.vacuum_max_mm_hg)} mmHg`:''],['Độ đảo trục cho phép',finite(p.runout_max_mm)?`${format(p.runout_max_mm)} mm`:''],['Dịch chuyển dọc trục',finite(p.axial_motion_mm)?`±${format(p.axial_motion_mm)} mm`:''],['Tài liệu hãng',root.CompareTable.links(p.sources),{html:true}],['Ghi chú của hãng',p.notes,{lines:true}]],
      announce})||null;
  }
  return {catalog:data,activate(){initialize();active=true;renderFilters();render();if(!compareApi)attachCompare();/* gắn sau lần vẽ khung đầu tiên, để khay so sánh không bị xóa */},deactivate(){active=false;compareApi?.close();const d=results.querySelector?.('#sealDetailDialog');if(d?.open)d.close();},reset,get active(){return active;}};
}

root.SealFinder={create,matchesProduct};
})(typeof window!=='undefined'?window:globalThis);
