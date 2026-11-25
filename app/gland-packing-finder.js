(function(root){'use strict';
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const norm=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const contains=(value,query)=>!query||norm(value).includes(norm(query));
const numberFrom=value=>value===''||value==null?null:Number(value);
const finite=value=>Number.isFinite(value);

function pressureLimit(product,equipment){
  if(equipment==='valve')return product.pressure_valves_bar;
  if(equipment==='pump')return finite(product.pressure_pumps_bar)?product.pressure_pumps_bar:product.pressure_dynamic_bar;
  if(equipment==='reciprocating')return finite(product.pressure_reciprocating_bar)?product.pressure_reciprocating_bar:product.pressure_dynamic_bar;
  if(equipment==='rotating')return finite(product.pressure_rotating_equipment_bar)?product.pressure_rotating_equipment_bar:product.pressure_dynamic_bar;
  return null;
}

function speedLimit(product,equipment){
  if(equipment==='pump')return finite(product.speed_pumps_ms)?product.speed_pumps_ms:product.speed_max_ms;
  if(equipment==='reciprocating')return finite(product.speed_reciprocating_ms)?product.speed_reciprocating_ms:product.speed_max_ms;
  if(equipment==='rotating')return finite(product.speed_rotating_equipment_ms)?product.speed_rotating_equipment_ms:product.speed_max_ms;
  return null;
}

function matchesProduct(product,state){
  const temperature=numberFrom(state.temperature);
  const pressure=numberFrom(state.pressure);
  const speed=numberFrom(state.speed);
  const ph=numberFrom(state.ph);
  const corpus=[product.name,product.brand,product.style,product.family,product.material_structure,...product.mediums,...product.applications,...product.features].join(' ');
  if(!contains(corpus,state.query))return false;
  if(state.brand&&product.brand!==state.brand)return false;
  if(state.medium&&!product.mediums.some(value=>contains(value,state.medium)))return false;
  if(state.application&&!product.applications.some(value=>contains(value,state.application)))return false;
  if(state.cross_section&&!product.cross_sections_mm.includes(state.cross_section))return false;
  if(state.stock&&product.stock_status!==state.stock)return false;
  if(state.equipment&&state.equipment==='valve'&&!finite(product.pressure_valves_bar))return false;
  if(state.equipment&&state.equipment!=='valve'&&!finite(pressureLimit(product,state.equipment))&&!finite(speedLimit(product,state.equipment)))return false;
  if(temperature!==null){
    if(!finite(product.temp_max_c)||temperature>product.temp_max_c)return false;
    if(finite(product.temp_min_c)&&temperature<product.temp_min_c)return false;
  }
  if(pressure!==null){
    const limit=pressureLimit(product,state.equipment);
    if(!state.equipment||!finite(limit)||pressure>limit)return false;
  }
  if(speed!==null){
    const limit=speedLimit(product,state.equipment);
    if(!state.equipment||state.equipment==='valve'||!finite(limit)||speed>limit)return false;
  }
  if(ph!==null){
    if(!finite(product.ph_min)||!finite(product.ph_max)||ph<product.ph_min||ph>product.ph_max)return false;
  }
  return true;
}

function create({data,filters,results,announce}){
  if(!data||!Array.isArray(data.products))throw new Error('Dữ liệu dây tết chèn không hợp lệ.');
  const state={query:'',brand:'',equipment:'',medium:'',application:'',temperature:'',pressure:'',speed:'',ph:'',cross_section:'',stock:''};
  const sourceById=new Map(data.sources.map(source=>[source.id,source]));
  let initialized=false;
  let active=false;
  let compareApi=null;

  const values=key=>[...new Set(data.products.flatMap(product=>Array.isArray(product[key])?product[key]:[product[key]]).filter(value=>value!==''&&value!=null))].sort((a,b)=>String(a).localeCompare(String(b),'vi'));
  const format=value=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}).format(value);
  const tempLabel=product=>{
    if(!finite(product.temp_max_c))return 'Chưa xác minh';
    const normal=`${finite(product.temp_min_c)?format(product.temp_min_c)+' đến ':''}${format(product.temp_max_c)}°C`;
    return finite(product.temp_steam_c)?`${normal} · Hơi ${format(product.temp_steam_c)}°C`:normal;
  };
  const phLabel=product=>finite(product.ph_min)&&finite(product.ph_max)?`pH ${format(product.ph_min)}–${format(product.ph_max)}`:'Chưa xác minh';
  const pressureRows=product=>[
    ['Van / tĩnh',product.pressure_valves_bar],
    ['Bơm quay',finite(product.pressure_pumps_bar)?product.pressure_pumps_bar:product.pressure_dynamic_bar],
    ['Tịnh tiến',finite(product.pressure_reciprocating_bar)?product.pressure_reciprocating_bar:product.pressure_dynamic_bar],
    ['Máy quay',finite(product.pressure_rotating_equipment_bar)?product.pressure_rotating_equipment_bar:null]
  ].filter(([,value])=>finite(value));
  const pressureLabel=product=>pressureRows(product).length?pressureRows(product).map(([label,value])=>`${label} ${format(value)} bar`).join(' · '):'Chưa xác minh';
  const speedLabel=product=>{
    const rows=[['Bơm',finite(product.speed_pumps_ms)?product.speed_pumps_ms:product.speed_max_ms],['Tịnh tiến',product.speed_reciprocating_ms],['Máy quay',product.speed_rotating_equipment_ms]].filter(([,value],index,array)=>finite(value)&&array.findIndex(([,candidate])=>candidate===value)===index);
    return rows.length?rows.map(([label,value])=>`${label} ${format(value)} m/s`).join(' · '):'Chưa xác minh';
  };

  function select(id,label,options,value,empty='Tất cả'){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><select id="${id}"><option value="">${esc(empty)}</option>${options.map(option=>`<option value="${esc(option.value??option)}"${String(value)===String(option.value??option)?' selected':''}>${esc(option.label??option)}</option>`).join('')}</select></label>`;
  }
  function input(id,label,type,value,placeholder,extra=''){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><input id="${id}" type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}" ${extra}></label>`;
  }

  function renderFilters(){
    const mobile=typeof root.matchMedia==='function'&&root.matchMedia('(max-width: 700px)').matches;
    const brands=values('brand').map(value=>({value,label:value}));
    const media=values('mediums').map(value=>({value,label:value}));
    const crossSections=values('cross_sections_mm').map(value=>({value,label:`${value} mm`}));
    const canUseSpeed=state.equipment&&state.equipment!=='valve';
    filters.innerHTML=`<details class="gland-filter-disclosure"${mobile?'':' open'}>
      <summary><span><strong>Bộ lọc kỹ thuật</strong><small>STAMP + tốc độ trục, theo giới hạn hãng công bố cho từng loại thiết bị</small></span><span class="gland-filter-chevron" aria-hidden="true"></span></summary>
      <div class="gland-filter-body">
        <form id="glandFilterForm" class="gland-filter-grid" autocomplete="off">
          <p class="criteria-group-title">Điều kiện làm việc · STAMP + tốc độ trục</p>
          ${select('glandCrossSection','Tiết diện dây (mm)',crossSections,state.cross_section,'Tất cả cỡ đã công bố')}
          ${input('glandTemperature','Nhiệt độ làm việc (°C)','number',state.temperature,'Ví dụ: 150')}
          ${select('glandEquipment','Ứng dụng (loại thiết bị)',[{value:'valve',label:'Van / ứng dụng tĩnh'},{value:'pump',label:'Bơm quay'},{value:'reciprocating',label:'Thiết bị tịnh tiến'},{value:'rotating',label:'Máy quay khác'}],state.equipment,'Chọn để lọc áp suất, tốc độ')}
          ${select('glandMedium','Môi chất',media,state.medium,'Tất cả môi chất')}
          ${input('glandPh','Độ pH môi chất','number',state.ph,'0–14','min="0" max="14" step="0.5"')}
          ${input('glandPressure','Áp suất làm việc (bar)','number',state.pressure,state.equipment?'Ví dụ: 25':'Chọn ứng dụng thiết bị trước',state.equipment?'':'disabled')}
          ${input('glandSpeed','Tốc độ trục (m/s)','number',state.speed,canUseSpeed?'Ví dụ: 10':'Chỉ áp dụng cho bơm / máy quay',canUseSpeed?'':'disabled')}
          <p class="criteria-group-title">Hãng và tồn kho</p>
          ${select('glandBrand','Hãng sản xuất',brands,state.brand,`Tất cả hãng (${data.products.length})`)}
          ${select('glandStock','Tình trạng tồn kho',[{value:'Chưa xác nhận tồn kho',label:'Chưa xác nhận tồn kho'}],state.stock,'Tất cả tình trạng')}
        </form>
        <button type="button" class="gland-reset" data-gland-reset>Đặt lại bộ lọc</button>
      </div>
    </details>`;
  }

  // Ảnh thực tế của hãng (database: images[0]). Mã chưa có ảnh, hoặc ảnh không tải được: để trống, không vẽ thay.
  const emptyPhoto=failed=>`<span class="gland-photo-empty" aria-hidden="true"${failed?' data-photo-failed="true"':''}></span>`;
  const photo=product=>product.image_url?`<img class="gland-photo" src="${esc(product.image_url)}" alt="Ảnh ${esc(product.name)} từ tài liệu hãng" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-gland-photo="${esc(product.id)}">`:emptyPhoto(false);
  const limit=(label,value)=>`<span class="limit-row"><span class="limit-lbl">${esc(label)}:</span><strong>${esc(value)}</strong></span>`;
  function renderCard(product){
    const reviewed=product.status==='reviewed'||product.status==='published';
    const tags=[product.family,...product.features.slice(0,2)].filter(Boolean);
    return `<article class="material-card nozzle-card gland-packing-card" data-product-id="${esc(product.id)}">
      <button type="button" class="material-image" data-gland-detail="${esc(product.id)}" aria-label="Xem chi tiết ${esc(product.name)}"><span class="material-category">${esc(product.brand)}</span>${photo(product)}</button>
      <div class="card-content">
        <div class="product-brand-row"><div class="product-brand">${esc(product.brand)} · ${esc(product.country)}</div><span class="stock-badge stock-unknown">${esc(product.stock_status)}</span>${reviewed?'<span class="stock-badge stock-instock review-badge">Đã duyệt</span>':''}</div>
        <h3><button type="button" data-gland-detail="${esc(product.id)}">${esc(product.name)}</button></h3>
        <div class="structure-tags">${tags.map(value=>`<span class="structure-tag">${esc(value)}</span>`).join('')}</div>
        <div class="garlock-limits nozzle-limits">${limit('Nhiệt độ',tempLabel(product))}${limit('Áp suất',pressureLabel(product))}${limit('Tốc độ',speedLabel(product))}${limit('Hóa chất',phLabel(product))}</div>
      </div>
      <div class="card-actions"></div>
    </article>`;
  }

  function renderShell(cardsHtml,count){
    results.innerHTML=`<div class="results-header-container nozzle-tools"><div class="catalog-tools"><label for="glandSearch">Tìm dây tết chèn</label><div class="search-input-wrap"><svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg><input id="glandSearch" type="search" placeholder="Tìm K10, 1724, PTFE, graphite..." value="${esc(state.query)}"></div><div class="matched-criteria-badge"><span class="matched-badge-text">Dòng phù hợp:</span><strong class="matched-badge-count" id="glandResultCount">${count}</strong></div></div></div>
      <div class="materials-scroll-pane">
        <div class="gland-safety-note"><strong>Lưu ý:</strong> giới hạn cực đại không mặc nhiên được dùng đồng thời. Dữ liệu chưa được kiểm duyệt kỹ thuật, trừ sản phẩm có nhãn "Đã duyệt". Luôn kiểm tra tài liệu hãng trước khi chọn.</div>
        <div id="glandCards" class="material-grid nozzle-grid">${cardsHtml}</div>
        <div id="glandEmpty" class="empty-state"${count?' hidden':''}><h3>Không có sản phẩm phù hợp</h3><p>Hãy giảm yêu cầu hoặc kiểm tra lại loại thiết bị. Giá trị chưa xác minh không được dùng để vượt qua bộ lọc.</p><button type="button" class="primary-button" data-gland-reset>Đặt lại bộ lọc</button></div>
      </div>
      <dialog id="glandDetailDialog" class="detail-dialog gland-detail-dialog" aria-labelledby="glandDetailTitle"><div id="glandDetailContent"></div></dialog>`;
  }

  function render(){
    const matched=data.products.filter(product=>matchesProduct(product,state));
    const cardsHtml=matched.map(renderCard).join('');
    const cards=results.querySelector?.('#glandCards');
    if(!cards){renderShell(cardsHtml,matched.length);}
    else{
      // Chỉ thay lưới thẻ để ô tìm kiếm ở đầu trang giữ con trỏ khi gõ.
      cards.innerHTML=cardsHtml;
      results.querySelector('#glandResultCount').textContent=matched.length;
      results.querySelector('#glandEmpty').hidden=!!matched.length;
    }
    compareApi?.enhance();
    announce?.(`${matched.length} / ${data.products.length} dòng dây tết chèn phù hợp.`);
  }

  // Hộp chi tiết dùng chung khung với bìa gasket: detail-top, cột trái (ảnh + tài liệu hãng), các mục đánh số bên phải.
  const listOr=(items,empty)=>items.length?items.join(' · '):empty;
  const table=rows=>`<table><tbody>${rows.map(([label,value])=>`<tr><th>${esc(label)}</th><td>${esc(value)}</td></tr>`).join('')}</tbody></table>`;
  const section=(number,title,body,open)=>`<details class="profile-section-card"${open?' open':''}><summary><span class="ps-number">${number}</span>${esc(title)}</summary><div class="ps-body">${body}</div></details>`;
  function renderDetail(product){
    const sources=product.source_ids.map(id=>sourceById.get(id)).filter(Boolean);
    const docLabel=source=>`${esc(source.title)}${source.page?` — trang ${esc(source.page)}`:''} ↗`;
    // Nút gọn như bìa gasket; tên đầy đủ của tài liệu nằm ở tooltip và ở mục "Nguồn dữ liệu".
    const shortDoc=(source,index)=>index>0?'Tài liệu bổ sung':/datasheet|data sheet|\.pdf$/i.test(`${source.title} ${source.url}`)?'Datasheet kỹ thuật':'Trang sản phẩm của hãng';
    const docs=sources.map((source,index)=>`<a class="${index===0?'primary-button':'secondary-button'}" href="${esc(source.url)}" target="_blank" rel="noopener noreferrer" title="${esc(source.title)}${source.page?` — trang ${esc(source.page)}`:''}">${shortDoc(source,index)}${source.page?` · tr.${esc(source.page)}`:''} ↗</a>`).join('')+
      (product.image_page_url&&!/\.pdf$/i.test(product.image_page_url)&&!sources.some(source=>source.url===product.image_page_url)?`<a class="sidebar-link" href="${esc(product.image_page_url)}" target="_blank" rel="noopener noreferrer">Xem trên ${esc(product.brand)} ↗</a>`:'');
    const pressure=pressureRows(product);
    const limits=[
      ['Nhiệt độ làm việc',tempLabel(product)],
      ...(pressure.length?pressure.map(([label,value])=>[`Áp suất — ${label}`,`${format(value)} bar`]):[['Áp suất','Chưa xác minh']]),
      ['Tốc độ trục',speedLabel(product)],
      ['pH môi chất',phLabel(product)]
    ];
    const notes=[`<p class="detail-note">Giới hạn cực đại về nhiệt độ, áp suất và tốc độ không áp dụng đồng thời. Áp suất phụ thuộc loại thiết bị.</p>`,...product.notes.map(note=>`<p class="detail-note">${esc(note)}</p>`)].join('');
    const sourceItems=sources.map(source=>`<li><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${docLabel(source)}</a></li>`).join('')+
      (product.image_page_url?`<li><a href="${esc(product.image_page_url)}" target="_blank" rel="noopener noreferrer" data-gland-photo-page>${product.image_page?`Tài liệu hãng có ảnh sản phẩm — trang ${esc(product.image_page)}`:'Trang hãng có ảnh sản phẩm'} ↗</a></li>`:'');
    return `<div class="detail-top">
        <div class="modal-heading"><div><div class="eyebrow">${esc(`Dây tết chèn / ${product.brand}`.toUpperCase())}</div><h2 id="glandDetailTitle">${esc(product.name)}</h2></div><button type="button" class="icon-button" data-gland-close aria-label="Đóng">×</button></div>
        <div class="detail-subtitle">${esc(product.family)} <span class="footer-divider">/</span> ${esc(product.country)} <span class="footer-divider">/</span> ${esc(product.stock_status)}</div>
      </div>
      <div class="detail-layout">
        <aside class="detail-sidebar">
          <div class="detail-sidebar-image">${photo(product)}</div>
          ${docs}
          <button type="button" class="sidebar-link" data-gland-copy="${esc(product.name)}">Sao chép tên sản phẩm</button>
          <small>Tài liệu mở từ website ${esc(product.brand)}. Cần kết nối mạng để xem PDF.</small>
        </aside>
        <section class="detail-main-content">
          ${section(1,'Nhận dạng',table([['Hãng sản xuất',product.brand],['Khu vực xuất xứ',product.country],['Mã sản phẩm',product.style.split(' — ')[0]],['Dòng / nhóm',product.family],['Loại sản phẩm','Dây tết chèn (Gland packing)'],['Tình trạng tồn kho',product.stock_status],['Trạng thái xác minh',product.status==='reviewed'||product.status==='published'?'Đã đối chiếu nguồn hãng':'Cần xác minh thêm']]),true)}
          ${section(2,'Thành phần và cấu trúc',table([['Vật liệu',product.material_structure],['Chất bôi trơn',product.lubricant],['Đặc điểm',listOr(product.features,'Chưa công bố')],['Mô tả',product.style.split(' — ').slice(1).join(' — ')||'Chưa công bố']]),false)}
          ${section(3,'Giới hạn vận hành (STAMP + tốc độ trục)',table(limits)+notes,true)}
          ${section(4,'Môi chất và ứng dụng',table([['Môi chất',listOr(product.mediums,'Chưa công bố')],['Ứng dụng',listOr(product.applications,'Chưa công bố')]]),true)}
          ${section(5,'Quy cách sản phẩm',table([['Tiết diện dây',product.cross_sections_mm.length?product.cross_sections_mm.join(' · ')+' mm':'Chưa xác minh'],['Quy cách',product.spec_mode]]),false)}
          ${section(6,'Tiêu chuẩn và chứng nhận',table([['Tiêu chuẩn / chứng nhận',listOr(product.standards,'Chưa công bố trong nguồn đã đối chiếu')]]),false)}
          ${section(7,'Nguồn dữ liệu',`<ul class="gland-source-list">${sourceItems}</ul>`,false)}
        </section>
      </div>`;
  }

  function openDetail(id){
    const product=data.products.find(item=>item.id===id);
    const dialog=results.querySelector?.('#glandDetailDialog');
    const content=results.querySelector?.('#glandDetailContent');
    if(!product||!dialog||!content)return;
    content.innerHTML=renderDetail(product);
    dialog.showModal();
  }

  function reset(){Object.keys(state).forEach(key=>state[key]='');const search=results.querySelector?.('#glandSearch');if(search)search.value='';renderFilters();render();}
  function updateFromControl(target){
    const map={glandSearch:'query',glandBrand:'brand',glandEquipment:'equipment',glandMedium:'medium',glandApplication:'application',glandTemperature:'temperature',glandPressure:'pressure',glandSpeed:'speed',glandPh:'ph',glandCrossSection:'cross_section',glandStock:'stock'};
    const key=map[target.id];if(!key)return;
    state[key]=target.value;
    if(key==='equipment'){
      state.pressure='';
      state.speed='';
      const disclosure=filters.querySelector('.gland-filter-disclosure');
      const wasOpen=disclosure.open;
      const hadFocus=target.ownerDocument.activeElement===target;
      renderFilters();
      filters.querySelector('.gland-filter-disclosure').open=wasOpen;
      if(hadFocus)filters.querySelector('#glandEquipment').focus({preventScroll:true});
    }
    render();
  }

  function initialize(){
    if(initialized)return;initialized=true;
    results.addEventListener?.('error',event=>{const img=event.target;if(!img?.matches?.('img.gland-photo'))return;img.outerHTML=emptyPhoto(true);},true);
    results.addEventListener?.('input',event=>{if(event.target.id==='glandSearch')updateFromControl(event.target);});
    filters.addEventListener?.('change',event=>updateFromControl(event.target));
    filters.addEventListener?.('click',event=>{if(event.target.closest?.('[data-gland-reset]'))reset();});
    results.addEventListener?.('click',async event=>{
      const detail=event.target.closest?.('[data-gland-detail]');if(detail){openDetail(detail.dataset.glandDetail);return;}
      const copy=event.target.closest?.('[data-gland-copy]');if(copy){try{await navigator.clipboard.writeText(copy.dataset.glandCopy);announce?.('Đã sao chép tên sản phẩm.');}catch{announce?.('Không thể sao chép tự động.');}return;}
      if(event.target.closest?.('[data-gland-reset]')){reset();return;}
      if(event.target.closest?.('[data-gland-close]'))results.querySelector?.('#glandDetailDialog')?.close();
    });
  }

  return {catalog:data,activate(){initialize();active=true;renderFilters();render();compareApi=root.UniversalProductCompare?.attach({key:'glandPacking',root:results,cards:'#glandCards',products:data.products,title:'So sánh dây tết chèn',name:product=>product.name,brand:product=>product.brand,image:product=>product.image_url?`<img src="${esc(product.image_url)}" alt="${esc(product.name)}" loading="lazy" referrerpolicy="no-referrer">`:'',sections:[{title:'Nhận dạng',rows:[['Hãng sản xuất',product=>product.brand],['Xuất xứ',product=>product.country],['Dòng / loại',product=>product.family],['Tình trạng tồn kho',product=>product.stock_status]]},{title:'Thành phần và cấu trúc',rows:[['Vật liệu & cấu trúc',product=>product.material_structure]]},{title:'Giới hạn vận hành',rows:[['Nhiệt độ',tempLabel],['Áp suất theo thiết bị',pressureLabel],['Tốc độ trục',speedLabel],['pH môi chất',phLabel]]},{title:'Môi chất và quy cách',rows:[['Môi chất',product=>product.mediums.join(' · ')||'Chưa xác minh'],['Tiết diện dây',product=>product.cross_sections_mm.length?product.cross_sections_mm.join(' · ')+' mm':'Chưa xác minh']]}],extra:product=>[['Đặc điểm',product.features],['Ứng dụng',product.applications],['Tiêu chuẩn / chứng nhận',product.standards],['Chất bôi trơn',product.lubricant==='Không công bố'?'':product.lubricant],['Nhiệt độ với hơi nước',product.temp_steam_c==null?'':`${product.temp_steam_c} °C`],['Quy cách cung cấp',product.spec_mode],['Ghi chú kỹ thuật',product.notes,{lines:true}],['Tài liệu hãng',root.CompareTable.links(product.source_ids.map(id=>sourceById.get(id))),{html:true}]],announce})||null;},deactivate(){active=false;compareApi?.close();},reset,get active(){return active;}};
}

root.GlandPackingFinder={create,matchesProduct,pressureLimit,speedLimit};
})(typeof window!=='undefined'?window:globalThis);
