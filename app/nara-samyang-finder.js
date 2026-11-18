(function(root){'use strict';
function create({data,filters,results,announce}){
  let initialized=false;
  let state={query:'',family:'',gear_type:'',power:'',ratio:'',mounting:'',application:'',stock:''};
  const byId=new Map(data.products.map(product=>[product.id,product]));
  const sourceById=new Map(data.sources.map(source=>[source.id,source]));
  const definitions=new Map();
  const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const norm=value=>String(value??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  const contains=(haystack,needle)=>!needle||norm(haystack).includes(norm(needle));
  const unique=values=>[...new Set(values.filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'vi'));
  const numberFrom=value=>{const match=String(value??'').replace(',','.').match(/\d+(?:\.\d+)?/);return match?Number(match[0]):NaN;};
  const ratioFrom=value=>{const text=String(value??'');return numberFrom(text.includes('/')?text.split('/').pop():text);};
  const format=value=>Number(value).toLocaleString('vi-VN',{maximumFractionDigits:2});
  const powerRange=product=>`${format(product.power_min_kw)} – ${format(product.power_max_kw)} kW`;
  const ratioRange=product=>`1/${format(product.ratio_min)} – 1/${format(product.ratio_max)}`;
  const stock=()=>'<span class="stock-badge stock-unknown">Chưa xác nhận tồn kho</span>';
  const field=(name,label,options,placeholder)=>{definitions.set(name,{options});return root.CriteriaDropdown.field({id:`gear-${name}`,key:name,label,placeholder,value:state[name]||''});};
  function filtered(){
    const power=numberFrom(state.power),ratio=ratioFrom(state.ratio);
    return data.products.filter(product=>{
      const corpus=[product.family,product.name,product.model_range,product.gear_type,product.summary,...product.mounting,...product.motor_options,...product.applications,...product.features].join(' ');
      return contains(corpus,state.query)
        && contains(product.family,state.family)
        && contains(product.gear_type,state.gear_type)
        && (!Number.isFinite(power)||(power>=product.power_min_kw&&power<=product.power_max_kw))
        && (!Number.isFinite(ratio)||(ratio>=product.ratio_min&&ratio<=product.ratio_max))
        && (!state.mounting||product.mounting.some(value=>contains(value,state.mounting)||contains(state.mounting,value)))
        && (!state.application||product.applications.some(value=>contains(value,state.application)||contains(state.application,value)))
        && (!state.stock||contains('Chưa xác nhận tồn kho',state.stock));
    });
  }
  const limit=(label,value)=>`<div class="limit-row"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`;
  function card(product){
    return `<article class="material-card nozzle-card gear-motor-card"><button type="button" class="material-image gear-motor-card-image" data-gear-detail="${esc(product.id)}" aria-label="Xem chi tiết ${esc(product.name)}"><span class="material-category">Nara Samyang</span><img src="${product.image}" alt="${esc(product.name)}" loading="lazy"></button><div class="card-content"><div class="product-brand-row"><div class="product-brand">Nara Samyang · Korea</div>${stock()}</div><h3><button type="button" data-gear-detail="${esc(product.id)}">${esc(product.name)}</button></h3><div class="structure-tags"><span class="structure-tag">${esc(product.model_range)}</span><span class="structure-tag">${esc(product.gear_type)}</span></div><div class="garlock-limits nozzle-limits">${limit('Công suất',powerRange(product))}${limit('Tỉ số truyền',ratioRange(product))}${limit('Kiểu lắp',product.mounting.join(' · '))}${limit('Tồn kho','Chưa xác nhận')}</div></div><div class="card-actions"><button type="button" class="secondary-button" data-gear-detail="${esc(product.id)}">Xem chi tiết</button></div></article>`;
  }
  const section=(number,title,body,open)=>`<details class="profile-section-card"${open?' open':''}><summary><span class="ps-number">${number}</span>${esc(title)}</summary><div class="ps-body">${body}</div></details>`;
  function showDetail(id){
    const product=byId.get(id);if(!product)return;
    const facts=[['Hãng','Nara Samyang'],['Dòng sản phẩm',product.family],['Dải model',product.model_range],['Kiểu truyền động',product.gear_type],['Dải công suất',powerRange(product)],['Dải tỉ số truyền',ratioRange(product)],['Xuất xứ hãng','Hàn Quốc'],['Tình trạng tồn kho','Chưa xác nhận tồn kho']];
    const factsTable=`<table><tbody>${facts.map(row=>`<tr><th>${esc(row[0])}</th><td>${esc(row[1])}</td></tr>`).join('')}</tbody></table>`;
    const configuration=`<table><tbody><tr><th>Kiểu lắp / đầu ra</th><td>${product.mounting.map(esc).join(' · ')}</td></tr><tr><th>Cấu hình động cơ</th><td>${product.motor_options.map(esc).join(' · ')}</td></tr><tr><th>Đặc điểm</th><td>${product.features.map(esc).join(' · ')}</td></tr></tbody></table>`;
    const applications=`<p>${esc(product.summary)}</p><ul>${product.applications.map(value=>`<li>${esc(value)}</li>`).join('')}</ul>`;
    const selection='<table><tbody><tr><th>Đầu vào bắt buộc</th><td>Công suất tải, tốc độ đầu ra hoặc tỉ số truyền, mô-men yêu cầu và hệ số phục vụ.</td></tr><tr><th>Lắp đặt</th><td>Vị trí lắp, hướng trục, kiểu trục ra, kích thước kết nối và không gian lắp.</td></tr><tr><th>Động cơ</th><td>Điện áp, tần số, số cực, cấp bảo vệ, cách điện, thắng từ và điều khiển biến tần.</td></tr><tr><th>Lưu ý</th><td>Dải công suất và tỉ số truyền chỉ sàng lọc cấp dòng; model cuối cùng phải đối chiếu bảng tải và bản vẽ catalogue.</td></tr></tbody></table>';
    const sources=product.source_ids.map(sourceId=>sourceById.get(sourceId)).filter(Boolean).map(source=>`<p><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)} ↗</a>${source.type==='official_catalogue'?' · Catalogue hãng':''}</p>`).join('');
    results.querySelector('#gearDetailContent').innerHTML=`<div class="detail-top"><div class="modal-heading"><div><div class="eyebrow">NARA SAMYANG / GEARED MOTOR</div><h2 id="gearDetailTitle">${esc(product.name)}</h2></div><button type="button" data-gear-close class="icon-button" aria-label="Đóng chi tiết sản phẩm">×</button></div><div class="detail-subtitle">${esc(product.gear_type)} · ${esc(product.model_range)}</div></div><div class="detail-layout"><aside class="detail-sidebar"><div class="detail-sidebar-image gear-motor-detail-image"><img src="${product.image}" alt="${esc(product.name)}"></div></aside><section class="detail-main-content nozzle-detail-main">${section(1,'Thông số chính',factsTable,true)}${section(2,'Cấu hình & lắp đặt',configuration,true)}${section(3,'Ứng dụng',applications,false)}${section(4,'Đầu vào lựa chọn',selection,false)}${section(5,'Tài liệu nguồn',sources,false)}</section></div>`;
    results.querySelector('#gearDetailDialog').showModal();
  }
  function render(){
    const rows=filtered();
    results.querySelector('#gearResultCount').textContent=rows.length;
    results.querySelector('#gearCards').innerHTML=rows.map(card).join('');
    results.querySelector('#gearEmpty').hidden=!!rows.length;
    announce?.(`${rows.length} / ${data.products.length} dòng động cơ hộp số Nara Samyang theo tiêu chí.`);
    compareApi?.enhance();
  }
  function reset(){
    state={query:'',family:'',gear_type:'',power:'',ratio:'',mounting:'',application:'',stock:''};
    if(!initialized)return;
    filters.querySelectorAll('[data-criteria-select]').forEach(wrap=>{wrap.classList.remove('has-value');wrap.querySelector('.criteria-select-input').value='';wrap.querySelector('.criteria-select-clear').style.display='none';const menu=wrap.querySelector('.criteria-select-dropdown');menu.style.display='none';menu.innerHTML='';});
    results.querySelector('#gearSearch').value='';render();
  }
  function initialize(){
    if(initialized)return;initialized=true;
    const powers=['0,2 kW','0,4 kW','0,75 kW','1,5 kW','2,2 kW','3,7 kW','5,5 kW','7,5 kW','11 kW','15 kW','22 kW','30 kW','37 kW','45 kW','55 kW','75 kW'];
    const ratios=['1/5','1/10','1/15','1/20','1/25','1/30','1/40','1/50','1/60','1/75','1/90','1/120','1/150','1/175','1/180','1/200','1/300','1/600'];
    filters.innerHTML=`<form class="planned-filter-form gear-motor-filter-form" autocomplete="off">${field('family','Dòng sản phẩm',unique(data.products.map(product=>product.family)),'Chọn hoặc tìm dòng')}${field('gear_type','Kiểu truyền động',unique(data.products.map(product=>product.gear_type)),'Chọn kiểu bánh răng')}${field('power','Công suất yêu cầu',powers,'Chọn hoặc nhập kW')}${field('ratio','Tỉ số truyền yêu cầu',ratios,'Chọn hoặc nhập tỉ số truyền')}${field('mounting','Kiểu lắp / trục ra',unique(data.products.flatMap(product=>product.mounting)),'Chọn kiểu lắp')}${field('application','Ứng dụng',unique(data.products.flatMap(product=>product.applications)),'Chọn hoặc tìm ứng dụng')}${field('stock','Tình trạng tồn kho',['Chưa xác nhận tồn kho'],'Chọn tình trạng tồn kho')}</form>`;
    results.innerHTML='<div class="results-header-container nozzle-tools"><div class="catalog-tools"><label for="gearSearch">Tìm động cơ hộp số Nara Samyang</label><div class="search-input-wrap"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg><input id="gearSearch" type="search" placeholder="Tìm MAX, HM25, HB, trục vít, tải nặng..."></div><div class="matched-criteria-badge"><span class="matched-badge-text">Dòng phù hợp:</span><strong class="matched-badge-count" id="gearResultCount">0</strong></div></div></div><div class="materials-scroll-pane"><div id="gearCards" class="material-grid nozzle-grid"></div><div id="gearEmpty" class="empty-state" hidden><h3>Không có dòng sản phẩm đáp ứng đồng thời các tiêu chí</h3><p>Thử giảm yêu cầu công suất, tỉ số truyền hoặc thay đổi kiểu truyền động.</p><button type="button" data-gear-reset class="primary-button">Đặt lại tiêu chí</button></div></div><dialog id="gearDetailDialog" class="detail-dialog nozzle-dialog" aria-labelledby="gearDetailTitle"><div id="gearDetailContent"></div></dialog>';
    root.CriteriaDropdown.bind(filters,definitions,(name,value)=>{state[name]=value;render();});
    results.querySelector('#gearSearch').addEventListener('input',event=>{state.query=event.target.value;render();});
    results.addEventListener('click',event=>{const detail=event.target.closest('[data-gear-detail]');if(detail){showDetail(detail.dataset.gearDetail);return;}if(event.target.closest('[data-gear-reset]'))reset();if(event.target.closest('[data-gear-close]'))results.querySelector('#gearDetailDialog').close();});
    const dialog=results.querySelector('#gearDetailDialog');dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();});
  }
  // So sánh theo khuôn chung (app/product-compare.js + app/compare-table.js)
  let compareApi=null;
  const list=values=>(Array.isArray(values)&&values.length?values.join(' · '):'Chưa công bố');
  function attachCompare(){compareApi=root.UniversalProductCompare?.attach({key:'gearMotor',root:results,cards:'#gearCards',products:data.products,title:'So sánh động cơ hộp số',brand:()=> 'Nara Samyang',name:product=>product.name,image:product=>product.image?`<img src="${product.image}" alt="${esc(product.name)}" decoding="async">`:'',sections:[{title:'Nhận dạng',rows:[['Hãng sản xuất',()=>'Nara Samyang'],['Dòng sản phẩm',product=>product.family],['Dải model',product=>product.model_range],['Tình trạng tồn kho',product=>({in_stock:'Tồn kho',out_of_stock:'Không tồn kho'})[product.stock_status]||'Chưa xác nhận tồn kho']]},{title:'Truyền động',rows:[['Kiểu truyền động',product=>product.gear_type],['Dải công suất',powerRange],['Dải tỉ số truyền',ratioRange]]},{title:'Lắp đặt và cấu hình',rows:[['Kiểu lắp / đầu ra',product=>list(product.mounting)],['Cấu hình động cơ',product=>list(product.motor_options)]]},{title:'Ứng dụng và đặc điểm',rows:[['Ứng dụng',product=>list(product.applications)],['Đặc điểm',product=>list(product.features)]]}],extra:product=>[['Mô tả',product.summary],['Tài liệu hãng',root.CompareTable.links((product.source_ids||[]).map(id=>sourceById.get(id))),{html:true}]],announce})||null;}
  return {activate(){initialize();if(!compareApi)attachCompare();render();},deactivate(){compareApi?.close();const dialog=initialized&&results.querySelector('#gearDetailDialog');if(dialog?.open)dialog.close();},reset,catalog:{products:data.products}};
}
root.NaraSamyangFinder={create};
})(window);