(function(root){'use strict';
/*
 * Finder cho khóa trục côn / locking assembly.
 * Dữ liệu: window.LOCKING_ASSEMBLY_DATA, sinh bởi tools/build-locking-assembly-data.js.
 */
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const norm=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase().trim();
const contains=(value,query)=>!query||norm(value).includes(norm(query));
const numberFrom=value=>value===''||value==null?null:Number(String(value).replace(',','.'));
const finite=value=>Number.isFinite(value);

/* values của bảng kích thước: [trục từ, trục đến, mô-men]; trục và mô-men phải đạt trên cùng một cỡ. */
const sizeMeets=(value,shaft,torque)=>(shaft===null||shaft>=value[0]&&shaft<=value[1])&&(torque===null||torque<=value[2]);

function matchesProduct(product,state){
  const shaft=numberFrom(state.shaft),torque=numberFrom(state.torque),temperature=numberFrom(state.temperature);
  const corpus=[product.name,product.brand,product.model,product.series,product.assembly_type,product.configuration,product.centering,product.connection_type,product.description,...(product.features||[]),...(product.materials||[]),...(product.standards||[]),...(product.applications||[])].join(' ');
  if(!contains(corpus,state.query))return false;
  if(state.type&&product.assembly_type!==state.type)return false;
  if(state.axial&&String(product.axial_hub_shift)!==state.axial)return false;
  if(state.brand&&product.brand!==state.brand)return false;
  if(state.stock&&product.stock_status!==state.stock)return false;
  if((shaft!==null||torque!==null)&&product.size_tables?.length&&!product.size_tables.some(table=>table.values.some(value=>sizeMeets(value,shaft,torque))))return false;
  if(torque!==null&&(!finite(product.torque_max_nm)||torque>product.torque_max_nm))return false;
  if(shaft!==null&&(!finite(product.shaft_min_mm)||!finite(product.shaft_max_mm)||shaft<product.shaft_min_mm||shaft>product.shaft_max_mm))return false;
  if(temperature!==null&&(!finite(product.temp_min_c)||!finite(product.temp_max_c)||temperature<product.temp_min_c||temperature>product.temp_max_c))return false;
  return true;
}

function create({data,filters,results,announce}){
  if(!data||!Array.isArray(data.products))throw new Error('Dữ liệu khóa trục côn không hợp lệ.');
  const state={query:'',shaft:'',torque:'',temperature:'',type:'',axial:'',brand:'',stock:''};
  let initialized=false,active=false,compareApi=null;
  const values=key=>[...new Set(data.products.map(product=>product[key]).filter(value=>value!==''&&value!=null))].sort((a,b)=>String(a).localeCompare(String(b),'vi'));
  const format=value=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(value);
  const NA='Chưa công bố';
  const TYPE_LABELS={
    'internal-self-centering':'Bộ khóa trong · tự định tâm',
    'internal-non-self-centering':'Bộ khóa trong · không tự định tâm',
    'external-shrink-disc':'Đĩa co ngoài',
    'internal-taper-ring':'Vòng côn lắp trong · không vít',
    'internal-hydraulic-sleeve':'Bạc khóa thủy lực'
  };
  const typeLabel=value=>TYPE_LABELS[value]||value||NA;
  const rangeLabel=(min,max,unit)=>finite(min)&&finite(max)?`${format(min)}–${format(max)} ${unit}`:finite(max)?`Đến ${format(max)} ${unit}`:finite(min)?`Từ ${format(min)} ${unit}`:NA;
  const torqueLabel=product=>rangeLabel(product.torque_min_nm,product.torque_max_nm,'Nm');
  const shaftLabel=product=>rangeLabel(product.shaft_min_mm,product.shaft_max_mm,'mm');
  const tempLabel=product=>rangeLabel(product.temp_min_c,product.temp_max_c,'°C');
  const axialLabel=product=>product.axial_hub_shift===true?'Có dịch chuyển dọc trục':product.axial_hub_shift===false?'Không dịch chuyển dọc trục':NA;
  const listOr=(items,empty=NA)=>Array.isArray(items)&&items.length?items.join(' · '):empty;
  const needs=()=>[numberFrom(state.shaft),numberFrom(state.torque)];
  const fits=value=>{const [shaft,torque]=needs();return (shaft!==null||torque!==null)&&sizeMeets(value,shaft,torque);};
  const fitSizes=product=>[...new Set((product.size_tables||[]).flatMap(table=>table.rows.filter((_,index)=>fits(table.values[index])).map(row=>row[0])))];
  const fitLabel=sizes=>sizes.slice(0,3).join(' · ')+(sizes.length>3?` và ${sizes.length-3} cỡ khác`:'');
  const sizeTables=product=>product.size_tables.map(table=>`<h4>${esc(table.title)}</h4><div class="wide-table-wrap"><table class="cable-config-table"><thead><tr>${table.columns.map(column=>`<th>${esc(column)}</th>`).join('')}</tr></thead><tbody>${table.rows.map((row,index)=>`<tr${fits(table.values[index])?' class="is-highlight"':''}>${row.map(cell=>`<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="detail-note">${table.note?esc(table.note)+' ':''}<a href="${esc(table.source_url)}" target="_blank" rel="noopener noreferrer">Nguồn: bảng của hãng ↗</a></p>`).join('');
  const statusLabel=product=>product.status==='reviewed'||product.status==='published'?'Đã đối chiếu nguồn hãng':'Cần xác minh thêm';
  const photo=product=>product.image?`<img class="seal-photo" src="${esc(product.image)}" alt="Ảnh ${esc(product.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`:'<span class="gland-photo-empty" aria-hidden="true"></span>';

  function select(id,label,options,value,empty='Tất cả'){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><select id="${id}"><option value="">${esc(empty)}</option>${options.map(option=>`<option value="${esc(option.value??option)}"${String(value)===String(option.value??option)?' selected':''}>${esc(option.label??option)}</option>`).join('')}</select></label>`;
  }
  function input(id,label,value,placeholder){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><input id="${id}" type="number" value="${esc(value)}" placeholder="${esc(placeholder)}"></label>`;
  }
  function renderFilters(){
    const mobile=typeof root.matchMedia==='function'&&root.matchMedia('(max-width: 700px)').matches;
    const types=values('assembly_type').map(type=>({value:type,label:`${typeLabel(type)} (${data.products.filter(product=>product.assembly_type===type).length})`}));
    filters.innerHTML=`<details class="gland-filter-disclosure"${mobile?'':' open'}>
      <summary><span><strong>Bộ lọc kỹ thuật</strong><small>Đường kính trục, mô-men, nhiệt độ và kiểu khóa</small></span><span class="gland-filter-chevron" aria-hidden="true"></span></summary>
      <div class="gland-filter-body">
        <form id="lockingAssemblyFilterForm" class="gland-filter-grid" autocomplete="off">
          <p class="criteria-group-title">Điều kiện lựa chọn</p>
          ${input('lockingAssemblyShaft','Đường kính trục (mm)',state.shaft,'Ví dụ: 80')}
          ${input('lockingAssemblyTorque','Mô-men yêu cầu (Nm)',state.torque,'2000')}
          ${input('lockingAssemblyTemperature','Nhiệt độ làm việc (°C)',state.temperature,'Ví dụ: 80')}
          ${select('lockingAssemblyType','Kiểu khóa',types,state.type,'Tất cả kiểu khóa')}
          ${select('lockingAssemblyAxial','Dịch chuyển dọc trục khi lắp',[{value:'true',label:'Có dịch chuyển dọc trục'},{value:'false',label:'Không dịch chuyển dọc trục'}],state.axial,'Tất cả / chưa công bố')}
          <p class="criteria-group-title">Hãng và tồn kho</p>
          ${select('lockingAssemblyBrand','Hãng sản xuất',values('brand'),state.brand,`Tất cả hãng (${data.products.length})`)}
          ${select('lockingAssemblyStock','Tình trạng tồn kho',[{value:'Chưa xác nhận tồn kho',label:'Chưa xác nhận tồn kho'}],state.stock,'Tất cả tình trạng')}
        </form>
        <button type="button" class="gland-reset" data-locking-assembly-reset>Đặt lại bộ lọc</button>
      </div>
    </details>`;
  }

  const limit=(label,value)=>`<span class="limit-row"><span class="limit-lbl">${esc(label)}:</span><strong>${esc(value)}</strong></span>`;
  function renderCard(product){
    const sizes=fitSizes(product);
    const tags=[product.series,product.configuration].filter(Boolean).slice(0,2);
    return `<article class="material-card nozzle-card locking-assembly-card" data-product-id="${esc(product.id)}">
      <button type="button" class="material-image" data-locking-assembly-detail="${esc(product.id)}" aria-label="Xem chi tiết ${esc(product.name)}">${photo(product)}</button>
      <div class="card-content">
        <div class="product-brand-row"><div class="product-brand">${esc(product.brand)} · ${esc(typeLabel(product.assembly_type))}</div><span class="stock-badge stock-unknown">${esc(product.stock_status)}</span></div>
        <h3><button type="button" data-locking-assembly-detail="${esc(product.id)}">${esc(product.name)}</button></h3>
        <div class="structure-tags">${tags.map(value=>`<span class="structure-tag">${esc(value)}</span>`).join('')}</div>
        <div class="garlock-limits nozzle-limits">${limit('Mô-men',torqueLabel(product))}${limit('Đường kính trục',shaftLabel(product))}${limit('Nhiệt độ',tempLabel(product))}${limit('Dịch chuyển khi lắp',axialLabel(product))}${sizes.length?limit('Cỡ phù hợp (d x D)',fitLabel(sizes)):''}</div>
      </div>
      <div class="card-actions"></div>
    </article>`;
  }
  function renderShell(cardsHtml,count){
    results.innerHTML=`<div class="results-header-container nozzle-tools"><div class="catalog-tools"><label for="lockingAssemblySearch">Tìm khóa trục côn</label><div class="search-input-wrap"><svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg><input id="lockingAssemblySearch" type="search" placeholder="Tìm KTR 400, shrink disc, tự định tâm..." value="${esc(state.query)}"></div><div class="matched-criteria-badge"><span class="matched-badge-text">Dòng phù hợp:</span><strong class="matched-badge-count" id="lockingAssemblyResultCount">${count}</strong></div></div></div>
      <div class="materials-scroll-pane">
        <div class="gland-safety-note"><strong>Lưu ý:</strong> dòng có bảng kích thước được lọc theo đúng cỡ: trục và mô-men phải đạt trên cùng một cỡ. Dòng chưa có bảng chỉ lọc theo dải chung, cần hỏi hãng để chốt cỡ. Bản ghi thiếu giới hạn không được dùng để vượt qua bộ lọc kỹ thuật.</div>
        <div id="lockingAssemblyCards" class="material-grid nozzle-grid">${cardsHtml}</div>
        <div id="lockingAssemblyEmpty" class="empty-state"${count?' hidden':''}><h3>Không có dòng khóa phù hợp</h3><p>Hãy giảm yêu cầu hoặc bỏ bớt điều kiện chưa có đủ dữ liệu công bố.</p><button type="button" class="primary-button" data-locking-assembly-reset>Đặt lại bộ lọc</button></div>
      </div>
      <dialog id="lockingAssemblyDetailDialog" class="detail-dialog locking-assembly-detail-dialog" aria-labelledby="lockingAssemblyDetailTitle"><div id="lockingAssemblyDetailContent"></div></dialog>`;
  }
  function render(){
    const matched=data.products.filter(product=>matchesProduct(product,state));
    const cardsHtml=matched.map(renderCard).join('');
    const cards=results.querySelector?.('#lockingAssemblyCards');
    if(!cards)renderShell(cardsHtml,matched.length);
    else{cards.innerHTML=cardsHtml;results.querySelector('#lockingAssemblyResultCount').textContent=matched.length;results.querySelector('#lockingAssemblyEmpty').hidden=!!matched.length;}
    compareApi?.enhance();
    announce?.(`${matched.length} / ${data.products.length} dòng khóa trục côn phù hợp.`);
  }

  const table=rows=>`<table><tbody>${rows.map(([label,value])=>`<tr><th>${esc(label)}</th><td>${esc(value)}</td></tr>`).join('')}</tbody></table>`;
  const section=(number,title,body,open)=>`<details class="profile-section-card"${open?' open':''}><summary><span class="ps-number">${number}</span>${esc(title)}</summary><div class="ps-body">${body}</div></details>`;
  function renderDetail(product){
    const sources=product.sources.filter(source=>/^https?:\/\//.test(source.url||''));
    const docs=sources.map((source,index)=>`<a class="${index===0?'primary-button':'secondary-button'}" href="${esc(source.url)}" target="_blank" rel="noopener noreferrer" title="${esc(source.title)}">${index===0?'Tài liệu chính của hãng':'Tài liệu đối chiếu'} ↗</a>`).join('');
    return `<div class="detail-top"><div class="modal-heading"><div><div class="eyebrow">${esc(`${typeLabel(product.assembly_type)} / ${product.brand}`.toUpperCase())}</div><h2 id="lockingAssemblyDetailTitle">${esc(product.name)}</h2></div><button type="button" class="icon-button" data-locking-assembly-close aria-label="Đóng">×</button></div><div class="detail-subtitle">${esc(product.configuration||product.series||'Khóa trục côn')} <span class="footer-divider">/</span> ${esc(product.stock_status)}</div></div>
      <div class="detail-layout"><aside class="detail-sidebar"><div class="detail-sidebar-image">${photo(product)}</div>${docs}<button type="button" class="sidebar-link" data-locking-assembly-copy="${esc(product.name)}">Sao chép tên sản phẩm</button><small>Tài liệu mở từ website hãng / KIDUCO; cần kết nối mạng.</small></aside>
      <section class="detail-main-content">
        ${section(1,'Nhận dạng',table([['Hãng sản xuất',product.brand],['Model',product.model||NA],['Series',product.series||NA],['Kiểu khóa',typeLabel(product.assembly_type)],['Kết cấu',product.configuration||NA],['Kết nối',product.connection_type||NA],['Định tâm',product.centering||NA],['Tình trạng tồn kho',product.stock_status],['Trạng thái dữ liệu',statusLabel(product)]]),true)}
        ${section(2,'Thông số lựa chọn',table([['Mô-men truyền',torqueLabel(product)],['Đường kính trục',shaftLabel(product)],['Nhiệt độ làm việc',tempLabel(product)],['Dịch chuyển dọc trục khi lắp',axialLabel(product)]]),true)}
        ${product.size_tables?.length?section(3,'Bảng kích thước và mô-men',sizeTables(product),fitSizes(product).length>0):''}
        ${section(product.size_tables?.length?4:3,'Đặc điểm và ứng dụng',table([['Mô tả',product.description||NA],['Đặc điểm',listOr(product.features)],['Vật liệu',listOr(product.materials)],['Tiêu chuẩn',listOr(product.standards)],['Ứng dụng',listOr(product.applications)]])+product.notes.map(note=>`<p class="detail-note">${esc(note)}</p>`).join(''),true)}
        ${section(product.size_tables?.length?5:4,'Nguồn dữ liệu',`<ul class="gland-source-list">${sources.map(source=>`<li><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)} ↗</a></li>`).join('')}</ul>`,false)}
      </section></div>`;
  }
  function openDetail(id){
    const product=data.products.find(item=>item.id===id),dialog=results.querySelector?.('#lockingAssemblyDetailDialog'),content=results.querySelector?.('#lockingAssemblyDetailContent');
    if(!product||!dialog||!content)return;content.innerHTML=renderDetail(product);dialog.showModal();
  }
  function reset(){Object.keys(state).forEach(key=>state[key]='');const search=results.querySelector?.('#lockingAssemblySearch');if(search)search.value='';renderFilters();render();}
  function updateFromControl(target){
    const map={lockingAssemblySearch:'query',lockingAssemblyShaft:'shaft',lockingAssemblyTorque:'torque',lockingAssemblyTemperature:'temperature',lockingAssemblyType:'type',lockingAssemblyAxial:'axial',lockingAssemblyBrand:'brand',lockingAssemblyStock:'stock'};
    const key=map[target.id];if(!key)return;state[key]=target.value;render();
  }
  function initialize(){
    if(initialized)return;initialized=true;
    results.addEventListener?.('error',event=>{const image=event.target;if(image?.matches?.('img.seal-photo'))image.outerHTML='<span class="gland-photo-empty" aria-hidden="true" data-photo-failed="true"></span>';},true);
    results.addEventListener?.('input',event=>{if(event.target.id==='lockingAssemblySearch')updateFromControl(event.target);});
    filters.addEventListener?.('input',event=>updateFromControl(event.target));
    filters.addEventListener?.('change',event=>updateFromControl(event.target));
    filters.addEventListener?.('click',event=>{if(event.target.closest?.('[data-locking-assembly-reset]'))reset();});
    results.addEventListener?.('click',async event=>{
      const detail=event.target.closest?.('[data-locking-assembly-detail]');if(detail){openDetail(detail.dataset.lockingAssemblyDetail);return;}
      const copy=event.target.closest?.('[data-locking-assembly-copy]');if(copy){try{await navigator.clipboard.writeText(copy.dataset.lockingAssemblyCopy);announce?.('Đã sao chép tên sản phẩm.');}catch{announce?.('Không thể sao chép tự động.');}return;}
      if(event.target.closest?.('[data-locking-assembly-reset]')){reset();return;}
      if(event.target.closest?.('[data-locking-assembly-close]'))results.querySelector?.('#lockingAssemblyDetailDialog')?.close();
    });
  }
  function attachCompare(){
    compareApi=root.UniversalProductCompare?.attach({key:'locking-assembly',root:results,cards:'#lockingAssemblyCards',products:data.products,title:'So sánh khóa trục côn',name:product=>product.name,brand:product=>product.brand,
      image:product=>product.image?`<img src="${esc(product.image)}" alt="${esc(product.name)}" loading="lazy" referrerpolicy="no-referrer">`:'',
      sections:[
        {title:'Nhận dạng',rows:[['Hãng sản xuất',product=>product.brand],['Model',product=>product.model||NA],['Series',product=>product.series||NA],['Kiểu khóa',product=>typeLabel(product.assembly_type)],['Kết cấu',product=>product.configuration||NA],['Tình trạng tồn kho',product=>product.stock_status],['Trạng thái dữ liệu',statusLabel]]},
        {title:'Thông số lựa chọn',rows:[['Mô-men truyền',torqueLabel],['Đường kính trục',shaftLabel],['Nhiệt độ làm việc',tempLabel],['Dịch chuyển dọc trục khi lắp',axialLabel]]},
        {title:'Kết cấu và ứng dụng',rows:[['Kết nối',product=>product.connection_type||NA],['Định tâm',product=>product.centering||NA],['Ứng dụng',product=>listOr(product.applications)]]}],
      extra:product=>[['Mô tả',product.description],['Đặc điểm',product.features,{lines:true}],['Vật liệu',product.materials,{lines:true}],['Tiêu chuẩn',product.standards,{lines:true}],['Tài liệu hãng',root.CompareTable.links(product.sources),{html:true}],['Ghi chú của hãng',product.notes,{lines:true}]],announce})||null;
  }
  return {catalog:data,activate(){initialize();active=true;renderFilters();render();if(!compareApi)attachCompare();},deactivate(){active=false;compareApi?.close();const dialog=results.querySelector?.('#lockingAssemblyDetailDialog');if(dialog?.open)dialog.close();},reset,get active(){return active;}};
}

root.LockingAssemblyFinder={create,matchesProduct};
})(typeof window!=='undefined'?window:globalThis);
