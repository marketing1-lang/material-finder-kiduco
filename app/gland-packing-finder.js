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
        <label class="gland-search" for="glandSearchInput"><span class="sr-only">Tìm dây tết chèn</span><input type="search" id="glandSearchInput" placeholder="Tìm K10, 1724, PTFE, graphite..." value="${esc(state.query)}"></label>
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

  function tag(value){return `<span class="gland-tag">${esc(value)}</span>`;}
  function renderCard(product){
    const review=product.status==='needs-review';
    return `<article class="gland-card${review?' is-review':''}" data-product-id="${esc(product.id)}">
      <header class="gland-card-header">
        <div class="gland-badges"><span class="gland-brand">${esc(product.brand)}</span><span>${esc(product.country)}</span><span class="gland-stock">${esc(product.stock_status)}</span>${review?'<span class="gland-review">Cần xác minh</span>':''}</div>
        <h3>${esc(product.name)}</h3><p>${esc(product.style)}</p>
      </header>
      <div class="gland-card-body">
        <dl class="gland-spec-grid">
          <div><dt>Nhiệt độ</dt><dd>${esc(tempLabel(product))}</dd></div>
          <div><dt>Áp suất theo thiết bị</dt><dd>${esc(pressureLabel(product))}</dd></div>
          <div><dt>Tốc độ</dt><dd>${esc(speedLabel(product))}</dd></div>
          <div><dt>Kháng hóa chất</dt><dd>${esc(phLabel(product))}</dd></div>
        </dl>
        <div class="gland-material"><strong>Vật liệu & cấu trúc</strong><p>${esc(product.material_structure)}</p></div>
        <div class="gland-tags">${product.features.slice(0,4).map(tag).join('')||tag('Chưa có mô tả đã xác minh')}</div>
      </div>
      <footer class="gland-card-footer"><button type="button" class="primary-button" data-gland-detail="${esc(product.id)}">Xem thông số & nguồn</button><button type="button" class="secondary-button" data-gland-copy="${esc(product.name)}">Sao chép tên</button></footer>
    </article>`;
  }

  function render(){
    const matched=data.products.filter(product=>matchesProduct(product,state));
    const activeCount=Object.values(state).filter(Boolean).length;
    results.innerHTML=`<section class="gland-results" aria-labelledby="glandResultsTitle">
      <div class="gland-results-heading"><div><h2 id="glandResultsTitle">Kết quả tra cứu dây tết chèn</h2><p>Tìm thấy <strong>${matched.length}</strong> / ${data.products.length} sản phẩm theo dữ liệu đã đối chiếu.</p></div>${activeCount?`<button type="button" class="secondary-button" data-gland-reset>Xóa bộ lọc (${activeCount})</button>`:''}</div>
      <div class="gland-safety-note"><strong>Lưu ý:</strong> giới hạn cực đại không mặc nhiên được dùng đồng thời. Luôn kiểm tra tài liệu hãng và điều kiện vận hành thực tế trước khi chọn.</div>
      <div class="gland-card-grid" id="glandCards">${matched.map(renderCard).join('')}</div>
      ${matched.length?'':`<div class="gland-empty"><h3>Không có sản phẩm phù hợp</h3><p>Hãy giảm yêu cầu hoặc kiểm tra lại loại thiết bị. Giá trị chưa xác minh không được dùng để vượt qua bộ lọc.</p><button type="button" class="primary-button" data-gland-reset>Đặt lại bộ lọc</button></div>`}
      <dialog id="glandDetailDialog" class="gland-dialog"><div id="glandDetailContent"></div></dialog>
    </section>`;
    announce?.(`${matched.length} / ${data.products.length} dòng dây tết chèn phù hợp.`);
  }

  function renderDetail(product){
    const sourceLinks=product.source_ids.map(id=>sourceById.get(id)).filter(Boolean).map(source=>`<li><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)}${source.page?` — trang ${source.page}`:''} ↗</a></li>`).join('');
    const rows=[['Hãng',product.brand],['Dòng / loại',product.family],['Vật liệu',product.material_structure],['Nhiệt độ',tempLabel(product)],['Áp suất',pressureLabel(product)],['Tốc độ',speedLabel(product)],['pH',phLabel(product)],['Tiết diện',product.cross_sections_mm.length?product.cross_sections_mm.join(' · ')+' mm':'Chưa xác minh'],['Tồn kho',product.stock_status],['Trạng thái dữ liệu',product.status==='reviewed'?'Đã đối chiếu nguồn hãng':'Cần xác minh thêm']];
    return `<div class="gland-dialog-top"><div><span>${esc(product.brand)}</span><h2 id="glandDetailTitle">${esc(product.name)}</h2><p>${esc(product.style)}</p></div><button type="button" class="icon-button" data-gland-close aria-label="Đóng">×</button></div>
      <div class="gland-dialog-body"><table><tbody>${rows.map(([label,value])=>`<tr><th>${esc(label)}</th><td>${esc(value)}</td></tr>`).join('')}</tbody></table>
      ${product.notes.length?`<section><h3>Lưu ý kỹ thuật</h3><ul>${product.notes.map(note=>`<li>${esc(note)}</li>`).join('')}</ul></section>`:''}
      <section><h3>Nguồn đối chiếu</h3><ul>${sourceLinks}</ul></section></div>`;
  }

  function openDetail(id){
    const product=data.products.find(item=>item.id===id);
    const dialog=results.querySelector?.('#glandDetailDialog');
    const content=results.querySelector?.('#glandDetailContent');
    if(!product||!dialog||!content)return;
    content.innerHTML=renderDetail(product);
    dialog.showModal();
  }

  function reset(){Object.keys(state).forEach(key=>state[key]='');renderFilters();render();}
  function updateFromControl(target){
    const map={glandSearchInput:'query',glandBrand:'brand',glandEquipment:'equipment',glandMedium:'medium',glandApplication:'application',glandTemperature:'temperature',glandPressure:'pressure',glandSpeed:'speed',glandPh:'ph',glandCrossSection:'cross_section',glandStock:'stock'};
    const key=map[target.id];if(!key)return;
    state[key]=target.value;
    if(key==='equipment'){state.pressure='';state.speed='';renderFilters();}
    render();
  }

  function initialize(){
    if(initialized)return;initialized=true;
    filters.addEventListener?.('input',event=>{if(event.target.id==='glandSearchInput')updateFromControl(event.target);});
    filters.addEventListener?.('change',event=>updateFromControl(event.target));
    filters.addEventListener?.('click',event=>{if(event.target.closest?.('[data-gland-reset]'))reset();});
    results.addEventListener?.('click',async event=>{
      const detail=event.target.closest?.('[data-gland-detail]');if(detail){openDetail(detail.dataset.glandDetail);return;}
      const copy=event.target.closest?.('[data-gland-copy]');if(copy){try{await navigator.clipboard.writeText(copy.dataset.glandCopy);announce?.('Đã sao chép tên sản phẩm.');}catch{announce?.('Không thể sao chép tự động.');}return;}
      if(event.target.closest?.('[data-gland-reset]')){reset();return;}
      if(event.target.closest?.('[data-gland-close]'))results.querySelector?.('#glandDetailDialog')?.close();
    });
  }

  return {catalog:data,activate(){initialize();active=true;renderFilters();render();},deactivate(){active=false;},reset,get active(){return active;}};
}

root.GlandPackingFinder={create,matchesProduct,pressureLimit,speedLimit};
})(typeof window!=='undefined'?window:globalThis);