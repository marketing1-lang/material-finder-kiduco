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
    const applications=values('applications').map(value=>({value,label:value}));
    const crossSections=values('cross_sections_mm').map(value=>({value,label:`${value} mm`}));
    const canUseSpeed=state.equipment&&state.equipment!=='valve';
    filters.innerHTML=`<details class="gland-filter-disclosure"${mobile?'':' open'}>
      <summary><span><strong>Bộ lọc kỹ thuật</strong><small>Lọc theo đúng chế độ thiết bị và giới hạn đã xác minh</small></span><span class="gland-filter-chevron" aria-hidden="true"></span></summary>
      <div class="gland-filter-body">
        <form id="glandFilterForm" class="gland-filter-grid" autocomplete="off">
          ${select('glandBrand','Hãng sản xuất',brands,state.brand,`Tất cả hãng (${data.products.length})`)}
          ${select('glandEquipment','Loại thiết bị',[{value:'valve',label:'Van / ứng dụng tĩnh'},{value:'pump',label:'Bơm quay'},{value:'reciprocating',label:'Thiết bị tịnh tiến'},{value:'rotating',label:'Máy quay khác'}],state.equipment,'Chọn để lọc áp suất')}
          ${select('glandMedium','Môi chất',media,state.medium,'Tất cả môi chất')}
          ${select('glandApplication','Ứng dụng',applications,state.application,'Tất cả ứng dụng')}
          ${input('glandTemperature','Nhiệt độ làm việc (°C)','number',state.temperature,'Ví dụ: 150')}
          ${input('glandPressure','Áp suất yêu cầu (bar)','number',state.pressure,state.equipment?'Ví dụ: 25':'Chọn loại thiết bị trước',state.equipment?'':'disabled')}
          ${input('glandSpeed','Tốc độ trục (m/s)','number',state.speed,canUseSpeed?'Ví dụ: 10':'Không áp dụng khi chưa chọn thiết bị',canUseSpeed?'':'disabled')}
          ${input('glandPh','Độ pH môi chất','number',state.ph,'0–14','min="0" max="14" step="0.5"')}
          ${select('glandCrossSection','Tiết diện dây',crossSections,state.cross_section,'Tất cả cỡ đã công bố')}
          ${select('glandStock','Tình trạng tồn kho',[{value:'Chưa xác nhận tồn kho',label:'Chưa xác nhận tồn kho'}],state.stock,'Tất cả tình trạng')}
        </form>
        <button type="button" class="gland-reset" data-gland-reset>Đặt lại bộ lọc</button>
      </div>
    </details>`;
  }

  const ACCENT={KLINGER:'#1261d6',Chesterton:'#c2410c',TEADIT:'#0f766e',VALQUA:'#0e7490'};
  const modelOf=product=>String(product.style||product.name).split(' — ')[0];
  // Mã chưa có ảnh trên web hãng (hoặc ảnh không tải được): vẽ vòng dây tết bện theo màu hãng kèm mã.
  function visual(product,fallback){
    const accent=ACCENT[product.brand]||'#475569';const id=`gp-${esc(product.id)}`;
    return `<div class="shaft-coupling-visual spiral-wound-visual" aria-hidden="true"${fallback?' data-photo-fallback="true"':''}><svg viewBox="0 0 320 220"><defs><pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="${accent}"/><rect width="5" height="12" fill="#ffffff" fill-opacity=".35"/></pattern></defs><ellipse cx="160" cy="110" rx="112" ry="72" fill="none" stroke="url(#${id})" stroke-width="34"/><ellipse cx="160" cy="110" rx="129" ry="89" fill="none" stroke="#1f2937" stroke-width="3"/><ellipse cx="160" cy="110" rx="95" ry="55" fill="none" stroke="#1f2937" stroke-width="3"/><text x="160" y="118" text-anchor="middle" font-size="24" font-weight="700" fill="#1f2937">${esc(modelOf(product))}</text></svg></div>`;
  }
  // Ảnh thực tế: link thẳng tới ảnh trên web hãng (database: images[0]); lỗi tải thì quay về hình minh họa.
  const photo=product=>product.image_url?`<img class="gland-photo" src="${esc(product.image_url)}" alt="Ảnh ${esc(product.name)} từ web hãng" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-gland-photo="${esc(product.id)}">`:visual(product);
  const limit=(label,value)=>`<span class="limit-row"><span class="limit-lbl">${esc(label)}:</span><strong>${esc(value)}</strong></span>`;
  function renderCard(product){
    const reviewed=product.status==='reviewed'||product.status==='published';
    const tags=[product.family,...product.features.slice(0,2)].filter(Boolean);
    return `<article class="material-card nozzle-card gland-packing-card" data-product-id="${esc(product.id)}">
      <button type="button" class="material-image" data-gland-detail="${esc(product.id)}" aria-label="Xem chi tiết ${esc(product.name)}"><span class="material-category">${esc(product.brand)}</span>${photo(product)}</button>
      <div class="card-content">
        <div class="product-brand-row"><div class="product-brand">${esc(product.brand)} · ${esc(product.country)}</div><span class="stock-badge stock-unknown">${esc(product.stock_status)}</span>${reviewed?'<span class="stock-badge stock-instock">Đã duyệt</span>':''}</div>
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
      <dialog id="glandDetailDialog" class="gland-dialog"><div id="glandDetailContent"></div></dialog>`;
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

  function renderDetail(product){
    const sourceLinks=product.source_ids.map(id=>sourceById.get(id)).filter(Boolean).map(source=>`<li><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)}${source.page?` — trang ${source.page}`:''} ↗</a></li>`).join('');
    const rows=[['Hãng',product.brand],['Dòng / loại',product.family],['Vật liệu',product.material_structure],['Nhiệt độ',tempLabel(product)],['Áp suất',pressureLabel(product)],['Tốc độ',speedLabel(product)],['pH',phLabel(product)],['Tiết diện',product.cross_sections_mm.length?product.cross_sections_mm.join(' · ')+' mm':'Chưa xác minh'],['Tồn kho',product.stock_status],['Trạng thái dữ liệu',product.status==='reviewed'?'Đã đối chiếu nguồn hãng':'Cần xác minh thêm']];
    return `<div class="gland-dialog-top"><div><span>${esc(product.brand)}</span><h2 id="glandDetailTitle">${esc(product.name)}</h2><p>${esc(product.style)}</p></div><div><button type="button" class="secondary-button" data-gland-copy="${esc(product.name)}">Sao chép tên</button> <button type="button" class="icon-button" data-gland-close aria-label="Đóng">×</button></div></div>
      <div class="gland-dialog-body"><table><tbody>${rows.map(([label,value])=>`<tr><th>${esc(label)}</th><td>${esc(value)}</td></tr>`).join('')}</tbody></table>
      ${product.notes.length?`<section><h3>Lưu ý kỹ thuật</h3><ul>${product.notes.map(note=>`<li>${esc(note)}</li>`).join('')}</ul></section>`:''}
      <section><h3>Nguồn đối chiếu</h3><ul>${sourceLinks}${product.image_page_url?`<li><a href="${esc(product.image_page_url)}" target="_blank" rel="noopener noreferrer" data-gland-photo-page>${product.image_page?`Tài liệu hãng có ảnh sản phẩm — trang ${esc(product.image_page)}`:'Trang hãng có ảnh sản phẩm'} ↗</a></li>`:''}</ul></section></div>`;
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
    if(key==='equipment'){state.pressure='';state.speed='';renderFilters();}
    render();
  }

  function initialize(){
    if(initialized)return;initialized=true;
    results.addEventListener?.('error',event=>{const img=event.target;if(!img?.matches?.('img.gland-photo'))return;const product=data.products.find(item=>item.id===img.dataset.glandPhoto);if(product)img.outerHTML=visual(product,true);},true);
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

  return {catalog:data,activate(){initialize();active=true;renderFilters();render();compareApi=root.UniversalProductCompare?.attach({key:'glandPacking',root:results,cards:'#glandCards',products:data.products,title:'So sánh dây tết chèn',name:product=>product.name,facts:[['Hãng',product=>product.brand],['Xuất xứ',product=>product.country],['Dòng / loại',product=>product.family],['Vật liệu & cấu trúc',product=>product.material_structure],['Nhiệt độ',tempLabel],['Áp suất theo thiết bị',pressureLabel],['Tốc độ',speedLabel],['Hóa chất',phLabel],['Tiết diện',product=>product.cross_sections_mm.length?product.cross_sections_mm.join(' · ')+' mm':'Chưa xác minh'],['Môi chất',product=>product.mediums.join(' · ')||'Chưa xác minh'],['Tình trạng tồn kho',product=>product.stock_status]],announce})||null;},deactivate(){active=false;compareApi?.close();},reset,get active(){return active;}};
}

root.GlandPackingFinder={create,matchesProduct,pressureLimit,speedLimit};
})(typeof window!=='undefined'?window:globalThis);