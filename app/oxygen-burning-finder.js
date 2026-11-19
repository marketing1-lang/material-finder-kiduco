(function(root){'use strict';
/*
 * Dòng "Thiết bị đốt oxy & An toàn oxy" (BEDA). Dữ liệu: window.OXYGEN_BURNING_DATA (sinh bởi tools/build-oxygen-burning-data.js).
 * Khuôn giống dòng phớt: cột tiêu chí, thẻ material-card, hộp chi tiết detail-dialog (nút xuất PDF tự gắn), so sánh dùng chung.
 * Áp suất hãng không công bố (null) không được dùng để vượt qua bộ lọc áp suất.
 */
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const norm=value=>String(value??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const contains=(value,query)=>!query||norm(value).includes(norm(query));
const numberFrom=value=>value===''||value==null?null:Number(String(value).replace(',','.'));
const finite=value=>Number.isFinite(value);

const TYPE_LABELS={
  'lance-holder':'Đầu giữ ống thổi (lance holder)',
  'hose-reel':'Cuộn ống mềm (hose reel)',
  'backfire-safety-device':'Thiết bị chống cháy ngược',
  'slag-return-safety-device':'Thiết bị chống xỉ hồi',
  'safety-extension-tube':'Ống nối dài an toàn',
  'lance-valve':'Van tại ống thổi',
  'oxygen-lance-hose':'Ống mềm oxy cho ống thổi',
  'connecting-hose':'Ống nối cuộn ống – đường cấp',
  'pressure-regulator':'Bộ điều áp oxy',
  'supply-line-shut-off-valve':'Van khóa đường cấp oxy',
  'adapter':'Đầu chuyển (adapter)',
  'packed-lance':'Ống thổi đóng gói (packed lance)'
};
const TYPE_ORDER=Object.keys(TYPE_LABELS);
const typeLabel=value=>TYPE_LABELS[value]||value||'Chưa phân loại';

// Nhãn tiếng Việt cho thông số của hãng (khóa không có trong bảng sẽ hiện nguyên tên khóa, không đoán nghĩa).
const SPEC_LABELS={
  working_pressure_max_bar:'Áp suất làm việc tối đa (bar)',input_pressure_max_bar:'Áp suất đầu vào tối đa (bar)',
  output_pressure_range_bar:'Áp suất đầu ra (bar)',recommended_working_pressure_range_bar:'Áp suất làm việc khuyến nghị (bar)',
  burst_pressure_bar:'Áp suất nổ (bar)',lance_pipe_outer_diameter_mm:'Đường kính ngoài ống thổi (mm)',lance_pipe_range:'Cỡ ống thổi',
  lance_pipe_sizes_inch:'Cỡ ống thổi (inch)',connection_options:'Đầu nối (DIN EN 560)',connections:'Đầu nối',connection_type:'Kiểu nối',
  seal_material:'Vật liệu gioăng',body_material:'Vật liệu thân',materials:'Vật liệu',operation:'Cách vận hành',supported_media:'Môi chất',
  safety_functions:'Chức năng an toàn',published_length_options_mm:'Chiều dài (mm)',valve_action:'Kiểu tác động van',
  progressive_opening:'Mở tăng dần',large_bore_progressive_opening:'Mở tăng dần ở bản lỗ lớn',turns_to_open_close:'Số vòng mở / đóng',
  core_material:'Vật liệu lõi ống',cover:'Lớp bọc ngoài',cover_options:'Tùy chọn lớp bọc',hose_length_options_m:'Chiều dài ống (m)',
  inside_diameter_options_mm:'Đường kính trong (mm)',flange_dn_options_mm:'Mặt bích DN (mm)',pressure_discharge:'Xả áp khi đóng van',
  pressure_discharge_target:'Vị trí xả áp',outside_diameter_options_mm:'Đường kính ngoài (mm)',lance_length_options_m:'Chiều dài ống thổi (m)',
  packed_length_options_m:'Chiều dài bó (m)',temperature_peak_description_c:'Nhiệt độ đỉnh',materials_cut:'Vật liệu cắt được'
};
const CONFIG_LABELS={lance_pipe_range:'Cỡ ống thổi',inside_diameter_mm:'Đường kính trong (mm)',hose_length_options_m:'Chiều dài (m)',
  connection:'Đầu nối',connection_a1:'Đầu nối A1',connection_a2:'Đầu nối A2',capacity_nm3_h:'Lưu lượng (Nm³/h)',flange_dn_mm:'Mặt bích DN (mm)'};
const VALUE_TEXT={'standard-variants-only':'Có — chỉ ở bản tiêu chuẩn','lance-side-hose':'Ống mềm phía ống thổi'};
const format=value=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(value);
function specValue(key,value){
  if(value==null||value==='')return '';
  if(typeof value==='boolean')return value?'Có':'Không';
  if(typeof value==='number')return format(value);
  if(Array.isArray(value)){
    if(/_range_/.test(key)&&value.length===2&&value.every(finite))return `${format(value[0])}–${format(value[1])}`;
    return value.map(item=>typeof item==='number'?format(item):typeof item==='object'?specValue('',item):String(item)).join(' · ');
  }
  if(typeof value==='object')return Object.entries(value).map(([k,v])=>`${SPEC_LABELS[k]||k}: ${specValue(k,v)}`).join('; ');
  return VALUE_TEXT[value]||String(value);
}

function matchesProduct(product,state){
  const pressure=numberFrom(state.pressure);
  const corpus=[product.name,product.brand,product.model,typeLabel(product.equipment_type),product.description,...product.features,...product.applications,...product.connections,...product.pipe_ranges].join(' ');
  if(!contains(corpus,state.query))return false;
  if(state.type&&product.equipment_type!==state.type)return false;
  if(state.connection&&!product.connections.includes(state.connection))return false;
  if(state.brand&&product.brand!==state.brand)return false;
  if(state.stock&&product.stock_status!==state.stock)return false;
  if(pressure!==null&&(!finite(product.pressure_max_bar)||pressure>product.pressure_max_bar))return false;
  return true;
}

function create({data,filters,results,announce}){
  if(!data||!Array.isArray(data.products))throw new Error('Dữ liệu thiết bị oxy không hợp lệ.');
  const state={query:'',type:'',pressure:'',connection:'',brand:'',stock:''};
  let initialized=false,active=false,compareApi=null;
  const NA='Chưa công bố';
  const listOr=(items,empty=NA)=>items&&items.length?items.join(' · '):empty;
  const pressureLabel=p=>finite(p.pressure_max_bar)?`${format(p.pressure_max_bar)} bar`:NA;
  const statusLabel=p=>p.status==='reviewed'||p.status==='published'?'Đã đối chiếu nguồn hãng':'Cần xác minh thêm';
  const values=key=>[...new Set(data.products.flatMap(p=>Array.isArray(p[key])?p[key]:[p[key]]).filter(v=>v!==''&&v!=null))];
  const connectionOrder=value=>({'G 1/2':1,'G 3/4':2,'G 1':3,'G 1 1/4':4}[value]||9);

  function select(id,label,options,value,empty='Tất cả'){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><select id="${id}"><option value="">${esc(empty)}</option>${options.map(option=>`<option value="${esc(option.value??option)}"${String(value)===String(option.value??option)?' selected':''}>${esc(option.label??option)}</option>`).join('')}</select></label>`;
  }
  function input(id,label,value,placeholder){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><input id="${id}" type="number" value="${esc(value)}" placeholder="${esc(placeholder)}"></label>`;
  }
  function renderFilters(){
    const mobile=typeof root.matchMedia==='function'&&root.matchMedia('(max-width: 700px)').matches;
    const types=TYPE_ORDER.filter(type=>data.products.some(p=>p.equipment_type===type)).map(type=>({value:type,label:`${typeLabel(type)} (${data.products.filter(p=>p.equipment_type===type).length})`}));
    const connections=values('connections').sort((a,b)=>connectionOrder(a)-connectionOrder(b));
    filters.innerHTML=`<details class="gland-filter-disclosure"${mobile?'':' open'}>
      <summary><span><strong>Bộ lọc kỹ thuật</strong><small>Chủng loại, áp suất oxy và đầu nối theo thông số hãng</small></span><span class="gland-filter-chevron" aria-hidden="true"></span></summary>
      <div class="gland-filter-body">
        <form id="oxygenFilterForm" class="gland-filter-grid" autocomplete="off">
          <p class="criteria-group-title">Điều kiện lựa chọn</p>
          ${select('oxygenType','Chủng loại thiết bị',types,state.type,'Tất cả chủng loại')}
          ${input('oxygenPressure','Áp suất oxy làm việc (bar)',state.pressure,'Ví dụ: 16')}
          ${select('oxygenConnection','Đầu nối (DIN EN 560)',connections,state.connection,'Tất cả đầu nối')}
          <p class="criteria-group-title">Hãng và tồn kho</p>
          ${select('oxygenBrand','Hãng sản xuất',values('brand'),state.brand,`Tất cả hãng (${data.products.length})`)}
          ${select('oxygenStock','Tình trạng tồn kho',[{value:'Chưa xác nhận tồn kho',label:'Chưa xác nhận tồn kho'}],state.stock,'Tất cả tình trạng')}
        </form>
        <button type="button" class="gland-reset" data-oxygen-reset>Đặt lại bộ lọc</button>
      </div>
    </details>`;
  }

  // Ảnh thật của hãng (database: images). Không có ảnh thì để trống, không vẽ thay.
  const photo=p=>p.image?`<img class="seal-photo" src="${esc(p.image)}" alt="Ảnh ${esc(p.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`:'<span class="gland-photo-empty" aria-hidden="true"></span>';
  const limit=(label,value)=>`<span class="limit-row"><span class="limit-lbl">${esc(label)}:</span><strong>${esc(value)}</strong></span>`;
  function renderCard(p){
    const tags=p.features.slice(0,2);
    return `<article class="material-card nozzle-card oxygen-card" data-product-id="${esc(p.id)}">
      <button type="button" class="material-image" data-oxygen-detail="${esc(p.id)}" aria-label="Xem chi tiết ${esc(p.name)}">${photo(p)}</button>
      <div class="card-content">
        <div class="product-brand-row"><div class="product-brand">${esc(p.brand)} · ${esc(typeLabel(p.equipment_type))}</div><span class="stock-badge stock-unknown">${esc(p.stock_status)}</span></div>
        <h3><button type="button" data-oxygen-detail="${esc(p.id)}">${esc(p.name)}</button></h3>
        <div class="structure-tags">${tags.map(value=>`<span class="structure-tag">${esc(value)}</span>`).join('')}</div>
        <div class="garlock-limits nozzle-limits">${limit('Áp suất tối đa',pressureLabel(p))}${limit('Đầu nối',listOr(p.connections))}${limit('Cỡ ống thổi',listOr(p.pipe_ranges))}</div>
      </div>
      <div class="card-actions"></div>
    </article>`;
  }
  function renderShell(cardsHtml,count){
    results.innerHTML=`<div class="results-header-container nozzle-tools"><div class="catalog-tools"><label for="oxygenSearch">Tìm thiết bị oxy</label><div class="search-input-wrap"><svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg><input id="oxygenSearch" type="search" placeholder="Tìm SSD, van khóa, ống mềm, DMX..." value="${esc(state.query)}"></div><div class="matched-criteria-badge"><span class="matched-badge-text">Dòng phù hợp:</span><strong class="matched-badge-count" id="oxygenResultCount">${count}</strong></div></div></div>
      <div class="materials-scroll-pane">
        <div class="gland-safety-note"><strong>Lưu ý an toàn oxy:</strong> thiết bị phải sạch dầu mỡ; áp suất lọc theo giới hạn hãng công bố, thông số chưa công bố không được dùng để vượt qua bộ lọc. Dữ liệu đang chờ kỹ thuật KIDUCO duyệt; chọn cỡ ống, đầu nối và mặt bích theo bảng cấu hình của hãng.</div>
        <div id="oxygenCards" class="material-grid nozzle-grid">${cardsHtml}</div>
        <div id="oxygenEmpty" class="empty-state"${count?' hidden':''}><h3>Không có thiết bị phù hợp</h3><p>Hãy giảm yêu cầu áp suất hoặc bỏ lọc đầu nối. Một số thiết bị (adapter, ống thổi đóng gói) chưa công bố áp suất.</p><button type="button" class="primary-button" data-oxygen-reset>Đặt lại bộ lọc</button></div>
      </div>
      <dialog id="oxygenDetailDialog" class="detail-dialog oxygen-detail-dialog" aria-labelledby="oxygenDetailTitle"><div id="oxygenDetailContent"></div></dialog>`;
  }
  function render(){
    const matched=data.products.filter(p=>matchesProduct(p,state));
    const cardsHtml=matched.map(renderCard).join('');
    const cards=results.querySelector?.('#oxygenCards');
    if(!cards)renderShell(cardsHtml,matched.length);
    else{cards.innerHTML=cardsHtml;results.querySelector('#oxygenResultCount').textContent=matched.length;results.querySelector('#oxygenEmpty').hidden=!!matched.length;}
    compareApi?.enhance();
    announce?.(`${matched.length} / ${data.products.length} thiết bị oxy phù hợp.`);
  }

  const table=rows=>`<table><tbody>${rows.map(([label,value])=>`<tr><th>${esc(label)}</th><td>${esc(value)}</td></tr>`).join('')}</tbody></table>`;
  const section=(number,title,body,open)=>`<details class="profile-section-card"${open?' open':''}><summary><span class="ps-number">${number}</span>${esc(title)}</summary><div class="ps-body">${body}</div></details>`;
  const specRows=p=>Object.entries(p.spec).map(([key,value])=>[SPEC_LABELS[key]||key,specValue(key,value)]).filter(([,value])=>value!=='');
  function configTable(rows){
    if(!rows.length)return '';
    const keys=[...new Set(rows.flatMap(row=>Object.keys(row)))];
    return `<div class="wide-table-wrap"><table class="oxygen-config-table"><thead><tr>${keys.map(key=>`<th>${esc(CONFIG_LABELS[key]||key)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${keys.map(key=>`<td>${esc(specValue(key,row[key])||'—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  const configLines=p=>p.configurations.map(row=>Object.entries(row).map(([key,value])=>`${CONFIG_LABELS[key]||key}: ${specValue(key,value)}`).join('; '));
  function renderDetail(p){
    const sources=p.sources.filter(s=>/^https?:\/\//.test(s.url||''));
    const docs=sources.map((s,i)=>`<a class="${i===0?'primary-button':'secondary-button'}" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.title)}">${i===0?'Trang sản phẩm của hãng':'Tài liệu đối chiếu'} ↗</a>`).join('');
    const specs=specRows(p);
    let n=0;
    return `<div class="detail-top">
        <div class="modal-heading"><div><div class="eyebrow">${esc(`${typeLabel(p.equipment_type)} / ${p.brand}`.toUpperCase())}</div><h2 id="oxygenDetailTitle">${esc(p.name)}</h2></div><button type="button" class="icon-button" data-oxygen-close aria-label="Đóng">×</button></div>
        <div class="detail-subtitle">${esc(p.model)} <span class="footer-divider">/</span> ${esc(pressureLabel(p))} <span class="footer-divider">/</span> ${esc(p.stock_status)}</div>
      </div>
      <div class="detail-layout">
        <aside class="detail-sidebar">
          <div class="detail-sidebar-image">${photo(p)}</div>
          ${docs}
          <button type="button" class="sidebar-link" data-oxygen-copy="${esc(p.name)}">Sao chép tên sản phẩm</button>
          <small>Tài liệu mở từ website hãng. Cần kết nối mạng.</small>
        </aside>
        <section class="detail-main-content">
          ${section(++n,'Nhận dạng',table([['Hãng sản xuất',p.brand],['Chủng loại',typeLabel(p.equipment_type)],['Model',p.model],['Mô tả',p.description||NA],['Tình trạng tồn kho',p.stock_status],['Trạng thái dữ liệu',statusLabel(p)]]),true)}
          ${section(++n,'Thông số kỹ thuật',specs.length?table(specs):`<p class="detail-note">Hãng chưa công bố thông số kỹ thuật cho sản phẩm này trên website.</p>`,true)}
          ${p.configurations.length?section(++n,'Cấu hình theo cỡ ống thổi',configTable(p.configurations),true):''}
          ${section(++n,'Ứng dụng và đặc điểm',table([['Ứng dụng',listOr(p.applications)],['Đặc điểm',listOr(p.features)]])+p.notes.map(note=>`<p class="detail-note">${esc(note)}</p>`).join(''),true)}
          ${section(++n,'Nguồn dữ liệu',`<ul class="gland-source-list">${sources.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a></li>`).join('')}</ul>`,false)}
        </section>
      </div>`;
  }
  function openDetail(id){
    const p=data.products.find(item=>item.id===id);const dialog=results.querySelector?.('#oxygenDetailDialog');const content=results.querySelector?.('#oxygenDetailContent');
    if(!p||!dialog||!content)return;content.innerHTML=renderDetail(p);dialog.showModal();
  }
  function reset(){Object.keys(state).forEach(key=>state[key]='');const search=results.querySelector?.('#oxygenSearch');if(search)search.value='';renderFilters();render();}
  function updateFromControl(target){
    const map={oxygenSearch:'query',oxygenType:'type',oxygenPressure:'pressure',oxygenConnection:'connection',oxygenBrand:'brand',oxygenStock:'stock'};
    const key=map[target.id];if(!key)return;state[key]=target.value;render();
  }
  function initialize(){
    if(initialized)return;initialized=true;
    results.addEventListener?.('error',event=>{const img=event.target;if(img?.matches?.('img.seal-photo'))img.outerHTML='<span class="gland-photo-empty" aria-hidden="true" data-photo-failed="true"></span>';},true);
    results.addEventListener?.('input',event=>{if(event.target.id==='oxygenSearch')updateFromControl(event.target);});
    filters.addEventListener?.('input',event=>updateFromControl(event.target));
    filters.addEventListener?.('change',event=>updateFromControl(event.target));
    filters.addEventListener?.('click',event=>{if(event.target.closest?.('[data-oxygen-reset]'))reset();});
    results.addEventListener?.('click',async event=>{
      const detail=event.target.closest?.('[data-oxygen-detail]');if(detail){openDetail(detail.dataset.oxygenDetail);return;}
      const copy=event.target.closest?.('[data-oxygen-copy]');if(copy){try{await navigator.clipboard.writeText(copy.dataset.oxygenCopy);announce?.('Đã sao chép tên sản phẩm.');}catch{announce?.('Không thể sao chép tự động.');}return;}
      if(event.target.closest?.('[data-oxygen-reset]')){reset();return;}
      if(event.target.closest?.('[data-oxygen-close]'))results.querySelector?.('#oxygenDetailDialog')?.close();
    });
  }
  // So sánh theo khuôn chung (app/product-compare.js + app/compare-table.js)
  function attachCompare(){
    compareApi=root.UniversalProductCompare?.attach({key:'oxygen',root:results,cards:'#oxygenCards',products:data.products,title:'So sánh thiết bị đốt oxy',name:p=>p.name,brand:p=>p.brand,
      image:p=>p.image?`<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">`:'',
      sections:[
        {title:'Nhận dạng',rows:[['Hãng sản xuất',p=>p.brand],['Chủng loại',p=>typeLabel(p.equipment_type)],['Model',p=>p.model],['Tình trạng tồn kho',p=>p.stock_status],['Trạng thái dữ liệu',statusLabel]]},
        {title:'Thông số chính',rows:[['Áp suất tối đa',pressureLabel],['Đầu nối (DIN EN 560)',p=>listOr(p.connections)],['Cỡ ống thổi',p=>listOr(p.pipe_ranges)]]},
        {title:'Ứng dụng',rows:[['Ứng dụng',p=>listOr(p.applications)],['Đặc điểm',p=>listOr(p.features)]]}],
      extra:p=>[['Mô tả',p.description],...specRows(p),['Cấu hình theo cỡ ống thổi',configLines(p),{lines:true}],['Tài liệu hãng',root.CompareTable.links(p.sources),{html:true}],['Ghi chú của hãng',p.notes,{lines:true}]],
      announce})||null;
  }
  return {catalog:data,activate(){initialize();active=true;renderFilters();render();if(!compareApi)attachCompare();/* gắn sau lần vẽ khung đầu tiên, để khay so sánh không bị xóa */},deactivate(){active=false;compareApi?.close();const d=results.querySelector?.('#oxygenDetailDialog');if(d?.open)d.close();},reset,get active(){return active;}};
}

root.OxygenBurningFinder={create,matchesProduct,typeLabel,specValue};
})(typeof window!=='undefined'?window:globalThis);
