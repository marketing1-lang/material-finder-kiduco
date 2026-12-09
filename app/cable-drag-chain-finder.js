(function(root){'use strict';
/*
 * Dòng "Cáp xích công nghiệp" (CKS cáp xích dẫn cáp + Kasin xích tải). Dữ liệu: window.CABLE_DRAG_CHAIN_DATA
 * (sinh bởi tools/build-cable-drag-chain-data.js). Khuôn giống dòng thiết bị oxy: cột tiêu chí, thẻ material-card,
 * hộp chi tiết detail-dialog (nút xuất PDF tự gắn), so sánh dùng chung.
 * Giá trị hãng không công bố (null) không được dùng để vượt qua bộ lọc kích thước / tốc độ.
 */
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const norm=value=>String(value??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const contains=(value,query)=>!query||norm(value).includes(norm(query));
const numberFrom=value=>value===''||value==null?null:Number(String(value).replace(',','.'));
const finite=value=>Number.isFinite(value);
const format=value=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:3}).format(value);

const FAMILY_LABELS={'cable-drag-chain':'Cáp xích dẫn cáp','conveyor-chain':'Xích tải'};
const familyLabel=value=>FAMILY_LABELS[value]||value||'Chưa phân loại';
const SERIES_ORDER=['plastic-light','plastic-medium','plastic-heavy','plastic-ultra-heavy','steel','drop-forged-rivetless','drop-forged-scraper','bucket-elevator','caterpillar-drive'];

const SPEC_LABELS={
  outer_height_mm:'Chiều cao ngoài (mm)',outer_width_min_mm:'Chiều rộng ngoài nhỏ nhất (mm)',outer_width_max_mm:'Chiều rộng ngoài lớn nhất (mm)',
  part_number:'Mã hàng của hãng',drawing_dimensions_mm:'Kích thước theo ký hiệu bản vẽ (mm)',tensile_strength_avg_kn:'Lực kéo đứt trung bình (kN)',
  weight_kg_m_approx:'Khối lượng gần đúng (kg/m)',scraper_attachment_types:'Kiểu lưỡi cào',surface_treatment:'Xử lý bề mặt',
  ultimate_tensile_strength_min_kn:'Lực kéo đứt nhỏ nhất trong dòng (kN)',ultimate_tensile_strength_max_kn:'Lực kéo đứt lớn nhất trong dòng (kN)'
};
const CONFIG_LABELS={
  model:'Mã',chain_no:'Mã xích',inner_height_mm:'Cao trong (mm)',inner_width:'Rộng trong (mm)',outer_height_mm:'Cao ngoài (mm)',outer_width:'Rộng ngoài (mm)',
  bending_radii_mm:'Bán kính uốn (mm)',weight_kg_m:'Khối lượng (kg/m)',pitch_mm:'Bước P (mm)',inside_width_mm:'Rộng trong (mm)',roller_diameter_mm:'Đường kính con lăn (mm)',
  plate_height_mm:'Cao má xích (mm)',plate_thickness_mm:'Dày má xích (mm)',pin_diameter_mm:'Đường kính chốt (mm)',pin_length_mm:'Dài chốt (mm)',
  ultimate_tensile_strength_kn:'Lực kéo đứt (kN)',D_diameter:'D – đường kính (mm)'
};
function specValue(key,value){
  if(value==null||value==='')return '';
  if(typeof value==='boolean')return value?'Có':'Không';
  if(typeof value==='number')return format(value);
  if(Array.isArray(value)){
    if(/_range_/.test(key)&&value.length===2&&value.every(finite))return `${format(value[0])}–${format(value[1])}`;
    return value.map(item=>typeof item==='number'?format(item):String(item)).join(' · ');
  }
  if(typeof value==='object')return Object.entries(value).map(([k,v])=>`${k}: ${specValue(k,v)}`).join('; ');
  return String(value);
}
const span=(min,max,unit)=>!finite(min)&&!finite(max)?'':min===max||!finite(max)?`${format(min)} ${unit}`:`${format(min)}–${format(max)} ${unit}`;

// Bảng kích thước: gộp cặp "giá trị đơn / dải" thành một cột, tách đối tượng ký hiệu bản vẽ thành từng cột.
function configRows(p){
  return p.configurations.map(row=>{
    const out={};
    for(const [key,value] of Object.entries(row)){
      if(/^(inner|outer)_width(_range)?_mm$/.test(key)){
        const base=key.replace(/(_range)?_mm$/,'');
        if(value!=null)out[base]=specValue(key,value);else if(!(base in out))out[base]='';
      }else if(value&&typeof value==='object'&&!Array.isArray(value)){
        for(const [k,v] of Object.entries(value))out[k]=specValue(k,v);
      }else out[key]=specValue(key,value);
    }
    return out;
  });
}

function matchesProduct(product,state){
  const height=numberFrom(state.height),width=numberFrom(state.width),radius=numberFrom(state.radius),speed=numberFrom(state.speed);
  const corpus=[product.name,product.brand,product.model,familyLabel(product.family),product.series_label,product.variant_label,product.description,product.material,...product.applications,...product.configurations.map(r=>r.model||r.chain_no||'')].join(' ');
  if(!contains(corpus,state.query))return false;
  if(state.family&&product.family!==state.family)return false;
  if(state.series&&product.series!==state.series)return false;
  if(state.variant&&product.variant!==state.variant)return false;
  if(state.brand&&product.brand!==state.brand)return false;
  if(state.stock&&product.stock_status!==state.stock)return false;
  if(height!==null&&(!finite(product.inner_height_mm)||height>product.inner_height_mm))return false;
  if(width!==null&&(!finite(product.inner_width_max_mm)||width>product.inner_width_max_mm))return false;
  if(radius!==null&&!product.bending_radii_mm.some(r=>r>=radius))return false;
  if(speed!==null&&(!finite(product.speed_max_m_s)||speed>product.speed_max_m_s))return false;
  return true;
}

function create({data,filters,results,announce}){
  if(!data||!Array.isArray(data.products))throw new Error('Dữ liệu cáp xích không hợp lệ.');
  const state={query:'',family:'',series:'',variant:'',height:'',width:'',radius:'',speed:'',brand:'',stock:''};
  let initialized=false,active=false,compareApi=null;
  const NA='Chưa công bố';
  const listOr=(items,empty=NA)=>items&&items.length?items.join(' · '):empty;
  const statusLabel=p=>p.status==='reviewed'||p.status==='published'?'Đã đối chiếu nguồn hãng':'Cần xác minh thêm';
  const values=key=>[...new Set(data.products.map(p=>p[key]).filter(v=>v!==''&&v!=null))];
  const count=(key,value)=>data.products.filter(p=>p[key]===value).length;
  // Kiểu -B của CKS luồn cáp qua lỗ khoan: hãng ghi đường kính lỗ lớn nhất thay cho chiều cao trong.
  const holeMax=p=>p.spec.hole_diameter_max_mm;
  const innerLabel=p=>{const h=finite(p.inner_height_mm)?format(p.inner_height_mm):holeMax(p)?`lỗ ≤ ${format(holeMax(p))}`:'—';const w=span(p.inner_width_min_mm,p.inner_width_max_mm,'');return !finite(p.inner_height_mm)&&!w?NA:`${h} × ${w.trim()||'—'} mm`;};
  const radiusLabel=p=>p.bending_radii_mm.length?`${p.bending_radii_mm.map(format).join(' · ')} mm`:NA;
  const speedLabel=p=>finite(p.speed_max_m_s)?`${format(p.speed_max_m_s)} m/s`:NA;
  const tempLabel=p=>finite(p.temp_min_c)||finite(p.temp_max_c)?`${finite(p.temp_min_c)?format(p.temp_min_c):'—'} … +${finite(p.temp_max_c)?format(p.temp_max_c):'—'} °C`:NA;
  const pitchLabel=p=>span(p.pitch_min_mm,p.pitch_max_mm,'mm')||NA;
  const strengthLabel=p=>finite(p.tensile_strength_max_kn)?`${p.configurations.length>1?'đến ':''}${format(p.tensile_strength_max_kn)} kN`:NA;
  const isDrag=p=>p.family==='cable-drag-chain';

  function select(id,label,options,value,empty='Tất cả'){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><select id="${id}"><option value="">${esc(empty)}</option>${options.map(option=>`<option value="${esc(option.value??option)}"${String(value)===String(option.value??option)?' selected':''}>${esc(option.label??option)}</option>`).join('')}</select></label>`;
  }
  function input(id,label,value,placeholder){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><input id="${id}" type="number" min="0" step="any" value="${esc(value)}" placeholder="${esc(placeholder)}"></label>`;
  }
  function renderFilters(){
    const mobile=typeof root.matchMedia==='function'&&root.matchMedia('(max-width: 700px)').matches;
    const families=Object.keys(FAMILY_LABELS).filter(f=>count('family',f)).map(f=>({value:f,label:`${familyLabel(f)} (${count('family',f)})`}));
    const pool=data.products.filter(p=>!state.family||p.family===state.family);
    const series=SERIES_ORDER.filter(s=>pool.some(p=>p.series===s)).map(s=>({value:s,label:`${pool.find(p=>p.series===s).series_label} (${pool.filter(p=>p.series===s).length})`}));
    const variants=[...new Set(pool.filter(p=>p.variant).map(p=>p.variant))].map(v=>({value:v,label:`${pool.find(p=>p.variant===v).variant_label} (${pool.filter(p=>p.variant===v).length})`}));
    filters.innerHTML=`<details class="gland-filter-disclosure"${mobile?'':' open'}>
      <summary><span><strong>Bộ lọc kỹ thuật</strong><small>Kích thước lòng xích, bán kính uốn và tốc độ theo thông số hãng</small></span><span class="gland-filter-chevron" aria-hidden="true"></span></summary>
      <div class="gland-filter-body">
        <form id="cableFilterForm" class="gland-filter-grid" autocomplete="off">
          <p class="criteria-group-title">Loại xích</p>
          ${select('cableFamily','Nhóm sản phẩm',families,state.family,'Tất cả nhóm')}
          ${select('cableSeries','Dòng / loại xích',series,state.series,'Tất cả dòng')}
          ${select('cableVariant','Kiểu kết cấu',variants,state.variant,'Tất cả kiểu')}
          <p class="criteria-group-title">Điều kiện lắp đặt (cáp xích dẫn cáp)</p>
          ${input('cableHeight','Chiều cao trong cần có (mm)',state.height,'Ví dụ: 40')}
          ${input('cableWidth','Chiều rộng trong cần có (mm)',state.width,'Ví dụ: 150')}
          ${input('cableRadius','Bán kính uốn tối thiểu (mm)',state.radius,'Ví dụ: 150')}
          ${input('cableSpeed','Tốc độ di chuyển (m/s)',state.speed,'Ví dụ: 3')}
          <p class="criteria-group-title">Hãng và tồn kho</p>
          ${select('cableBrand','Hãng sản xuất',values('brand'),state.brand,`Tất cả hãng (${data.products.length})`)}
          ${select('cableStock','Tình trạng tồn kho',[{value:'Chưa xác nhận tồn kho',label:'Chưa xác nhận tồn kho'}],state.stock,'Tất cả tình trạng')}
        </form>
        <button type="button" class="gland-reset" data-cable-reset>Đặt lại bộ lọc</button>
      </div>
    </details>`;
  }

  // Ảnh thật của hãng (database: images). Chưa có ảnh thì để trống, không vẽ thay.
  const photo=p=>p.image?`<img class="seal-photo" src="${esc(p.image)}" alt="Ảnh ${esc(p.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`:'<span class="gland-photo-empty" aria-hidden="true"></span>';
  const limit=(label,value)=>`<span class="limit-row"><span class="limit-lbl">${esc(label)}:</span><strong>${esc(value)}</strong></span>`;
  function renderCard(p){
    const tags=[p.series_label,p.variant_label].filter(Boolean);
    const limits=isDrag(p)
      ?limit('Lòng xích H × B',innerLabel(p))+limit('Bán kính uốn',radiusLabel(p))+limit('Tốc độ tối đa',speedLabel(p))
      :limit('Bước xích',pitchLabel(p))+limit('Lực kéo đứt',strengthLabel(p))+limit('Vật liệu',p.material||NA);
    return `<article class="material-card nozzle-card cable-card" data-product-id="${esc(p.id)}">
      <button type="button" class="material-image" data-cable-detail="${esc(p.id)}" aria-label="Xem chi tiết ${esc(p.name)}">${photo(p)}</button>
      <div class="card-content">
        <div class="product-brand-row"><div class="product-brand">${esc(p.brand)} · ${esc(familyLabel(p.family))}</div><span class="stock-badge stock-unknown">${esc(p.stock_status)}</span></div>
        <h3><button type="button" data-cable-detail="${esc(p.id)}">${esc(p.name)}</button></h3>
        <div class="structure-tags">${tags.map(value=>`<span class="structure-tag">${esc(value)}</span>`).join('')}</div>
        <div class="garlock-limits nozzle-limits">${limits}</div>
      </div>
      <div class="card-actions"></div>
    </article>`;
  }
  function renderShell(cardsHtml,n){
    results.innerHTML=`<div class="results-header-container nozzle-tools"><div class="catalog-tools"><label for="cableSearch">Tìm cáp xích / xích tải</label><div class="search-input-wrap"><svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg><input id="cableSearch" type="search" placeholder="Tìm CK40, CS60, X348, xích cào..." value="${esc(state.query)}"></div><div class="matched-criteria-badge"><span class="matched-badge-text">Mã phù hợp:</span><strong class="matched-badge-count" id="cableResultCount">${n}</strong></div></div></div>
      <div class="materials-scroll-pane">
        <div class="gland-safety-note"><strong>Lưu ý chọn cáp xích:</strong> lòng xích cần lớn hơn bó cáp/ống và bán kính uốn của xích không nhỏ hơn bán kính uốn tối thiểu của cáp. Bộ lọc chỉ dùng thông số hãng công bố; mã chưa công bố kích thước hoặc tốc độ sẽ bị loại khi lọc theo giá trị đó. Dữ liệu đang chờ kỹ thuật KIDUCO duyệt.</div>
        <div id="cableCards" class="material-grid nozzle-grid">${cardsHtml}</div>
        <div id="cableEmpty" class="empty-state"${n?' hidden':''}><h3>Không có mã phù hợp</h3><p>Hãy giảm kích thước lòng xích, bán kính uốn hoặc tốc độ yêu cầu.</p><button type="button" class="primary-button" data-cable-reset>Đặt lại bộ lọc</button></div>
      </div>
      <dialog id="cableDetailDialog" class="detail-dialog cable-detail-dialog" aria-labelledby="cableDetailTitle"><div id="cableDetailContent"></div></dialog>`;
  }
  function render(){
    const matched=data.products.filter(p=>matchesProduct(p,state));
    const cardsHtml=matched.map(renderCard).join('');
    const cards=results.querySelector?.('#cableCards');
    if(!cards)renderShell(cardsHtml,matched.length);
    else{cards.innerHTML=cardsHtml;results.querySelector('#cableResultCount').textContent=matched.length;results.querySelector('#cableEmpty').hidden=!!matched.length;}
    compareApi?.enhance();
    announce?.(`${matched.length} / ${data.products.length} mã cáp xích phù hợp.`);
  }

  const table=rows=>`<table><tbody>${rows.map(([label,value])=>`<tr><th>${esc(label)}</th><td>${esc(value)}</td></tr>`).join('')}</tbody></table>`;
  const section=(number,title,body,open)=>`<details class="profile-section-card"${open?' open':''}><summary><span class="ps-number">${number}</span>${esc(title)}</summary><div class="ps-body">${body}</div></details>`;
  const otherSpecs=p=>Object.entries(p.spec).filter(([key])=>key!=='hole_diameter_max_mm').map(([key,value])=>[SPEC_LABELS[key]||key,specValue(key,value)]).filter(([,value])=>value!=='');
  function mainSpecs(p){
    const rows=isDrag(p)
      ?[holeMax(p)?['Đường kính lỗ luồn cáp lớn nhất (mm)',format(holeMax(p))]:['Chiều cao trong (mm)',finite(p.inner_height_mm)?format(p.inner_height_mm):NA],['Chiều rộng trong',span(p.inner_width_min_mm,p.inner_width_max_mm,'mm')||NA],['Bán kính uốn',radiusLabel(p)],['Tốc độ tối đa',speedLabel(p)],['Nhiệt độ làm việc',tempLabel(p)]]
      :[['Bước xích',pitchLabel(p)],['Lực kéo đứt',strengthLabel(p)]];
    rows.push(['Vật liệu',p.material||NA]);
    if(p.material_as_published)rows.push(['Vật liệu (hãng ghi)',p.material_as_published]);
    return rows.concat(otherSpecs(p));
  }
  function configTable(p){
    const rows=configRows(p);if(!rows.length)return '';
    const keys=[...new Set(rows.flatMap(row=>Object.keys(row)))];
    return `<div class="wide-table-wrap"><table class="cable-config-table"><thead><tr>${keys.map(key=>`<th>${esc(CONFIG_LABELS[key]||key)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${keys.map(key=>`<td>${esc(row[key]||'—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  const radiusTable=p=>p.radius_table.length?`<div class="wide-table-wrap"><table class="cable-config-table"><thead><tr><th>Bán kính uốn R (mm)</th>${p.radius_table.map(r=>`<td>${esc(format(r.bending_radius_mm))}</td>`).join('')}</tr></thead><tbody><tr><th>H (mm)</th>${p.radius_table.map(r=>`<td>${esc(finite(r.h_mm)?format(r.h_mm):'—')}</td>`).join('')}</tr></tbody></table></div>`:'';
  const configLines=p=>configRows(p).map(row=>Object.entries(row).filter(([,v])=>v).map(([k,v])=>`${CONFIG_LABELS[k]||k}: ${v}`).join('; '));
  function renderDetail(p){
    const sources=p.sources.filter(s=>/^https?:\/\//.test(s.url||''));
    const docs=sources.map((s,i)=>`<a class="${i===0?'primary-button':'secondary-button'}" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.title)}">${i===0?'Trang sản phẩm của hãng':'Tài liệu đối chiếu'} ↗</a>`).join('');
    let n=0;
    const config=configTable(p);
    return `<div class="detail-top">
        <div class="modal-heading"><div><div class="eyebrow">${esc(`${familyLabel(p.family)} / ${p.brand}`.toUpperCase())}</div><h2 id="cableDetailTitle">${esc(p.name)}</h2></div><button type="button" class="icon-button" data-cable-close aria-label="Đóng">×</button></div>
        <div class="detail-subtitle">${esc(p.model)} <span class="footer-divider">/</span> ${esc(p.series_label)} <span class="footer-divider">/</span> ${esc(p.stock_status)}</div>
      </div>
      <div class="detail-layout">
        <aside class="detail-sidebar">
          <div class="detail-sidebar-image">${photo(p)}</div>
          ${docs}
          <button type="button" class="sidebar-link" data-cable-copy="${esc(p.name)}">Sao chép tên sản phẩm</button>
          <small>Tài liệu mở từ website hãng. Cần kết nối mạng.</small>
        </aside>
        <section class="detail-main-content">
          ${section(++n,'Nhận dạng',table([['Hãng sản xuất',p.brand],['Nhóm sản phẩm',familyLabel(p.family)],['Dòng / loại xích',p.series_label||NA],...(p.variant_label?[['Kiểu kết cấu',p.variant_label]]:[]),['Model',p.model],['Mô tả',p.description||NA],['Tình trạng tồn kho',p.stock_status],['Trạng thái dữ liệu',statusLabel(p)]]),true)}
          ${section(++n,'Thông số kỹ thuật',table(mainSpecs(p)),true)}
          ${config?section(++n,'Bảng kích thước theo mã',config,true):''}
          ${p.radius_table.length?section(++n,'Bảng bán kính uốn',radiusTable(p),true):''}
          ${section(++n,'Ứng dụng và ghi chú',table([['Ứng dụng',listOr(p.applications)]])+p.notes.map(note=>`<p class="detail-note">${esc(note)}</p>`).join(''),true)}
          ${section(++n,'Nguồn dữ liệu',`<ul class="gland-source-list">${sources.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a></li>`).join('')}</ul>`,false)}
        </section>
      </div>`;
  }
  function openDetail(id){
    const p=data.products.find(item=>item.id===id);const dialog=results.querySelector?.('#cableDetailDialog');const content=results.querySelector?.('#cableDetailContent');
    if(!p||!dialog||!content)return;content.innerHTML=renderDetail(p);dialog.showModal();
  }
  function reset(){Object.keys(state).forEach(key=>state[key]='');const search=results.querySelector?.('#cableSearch');if(search)search.value='';renderFilters();render();}
  function updateFromControl(target){
    const map={cableSearch:'query',cableFamily:'family',cableSeries:'series',cableVariant:'variant',cableHeight:'height',cableWidth:'width',cableRadius:'radius',cableSpeed:'speed',cableBrand:'brand',cableStock:'stock'};
    const key=map[target.id];if(!key||state[key]===target.value)return;state[key]=target.value;
    // Đổi nhóm/dòng thì danh sách dòng và kiểu kết cấu phụ thuộc phải dựng lại.
    if(key==='family'){state.series='';state.variant='';renderFilters();}
    render();
  }
  function initialize(){
    if(initialized)return;initialized=true;
    results.addEventListener?.('error',event=>{const img=event.target;if(img?.matches?.('img.seal-photo'))img.outerHTML='<span class="gland-photo-empty" aria-hidden="true" data-photo-failed="true"></span>';},true);
    results.addEventListener?.('input',event=>{if(event.target.id==='cableSearch')updateFromControl(event.target);});
    filters.addEventListener?.('input',event=>updateFromControl(event.target));
    filters.addEventListener?.('change',event=>updateFromControl(event.target));
    filters.addEventListener?.('click',event=>{if(event.target.closest?.('[data-cable-reset]'))reset();});
    results.addEventListener?.('click',async event=>{
      const detail=event.target.closest?.('[data-cable-detail]');if(detail){openDetail(detail.dataset.cableDetail);return;}
      const copy=event.target.closest?.('[data-cable-copy]');if(copy){try{await navigator.clipboard.writeText(copy.dataset.cableCopy);announce?.('Đã sao chép tên sản phẩm.');}catch{announce?.('Không thể sao chép tự động.');}return;}
      if(event.target.closest?.('[data-cable-reset]')){reset();return;}
      if(event.target.closest?.('[data-cable-close]'))results.querySelector?.('#cableDetailDialog')?.close();
    });
  }
  // So sánh theo khuôn chung (app/product-compare.js + app/compare-table.js)
  function attachCompare(){
    compareApi=root.UniversalProductCompare?.attach({key:'cable',root:results,cards:'#cableCards',products:data.products,title:'So sánh cáp xích công nghiệp',name:p=>p.name,brand:p=>p.brand,
      image:p=>p.image?`<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">`:'',
      sections:[
        {title:'Nhận dạng',rows:[['Hãng sản xuất',p=>p.brand],['Nhóm sản phẩm',p=>familyLabel(p.family)],['Dòng / loại xích',p=>p.series_label||NA],['Kiểu kết cấu',p=>p.variant_label||'—'],['Model',p=>p.model],['Tình trạng tồn kho',p=>p.stock_status],['Trạng thái dữ liệu',statusLabel]]},
        {title:'Thông số chính',rows:[['Lòng xích H × B',p=>isDrag(p)?innerLabel(p):'—'],['Bán kính uốn',p=>isDrag(p)?radiusLabel(p):'—'],['Tốc độ tối đa',p=>isDrag(p)?speedLabel(p):'—'],['Nhiệt độ làm việc',p=>isDrag(p)?tempLabel(p):'—'],['Bước xích',p=>isDrag(p)?'—':pitchLabel(p)],['Lực kéo đứt',p=>isDrag(p)?'—':strengthLabel(p)],['Vật liệu',p=>p.material||NA]]},
        {title:'Ứng dụng',rows:[['Ứng dụng',p=>listOr(p.applications)]]}],
      extra:p=>[['Mô tả',p.description],...otherSpecs(p),['Bảng kích thước theo mã',configLines(p),{lines:true}],['Tài liệu hãng',root.CompareTable.links(p.sources),{html:true}],['Ghi chú của hãng',p.notes,{lines:true}]],
      announce})||null;
  }
  return {catalog:data,activate(){initialize();active=true;renderFilters();render();if(!compareApi)attachCompare();/* gắn sau lần vẽ khung đầu tiên, để khay so sánh không bị xóa */},deactivate(){active=false;compareApi?.close();const d=results.querySelector?.('#cableDetailDialog');if(d?.open)d.close();},reset,get active(){return active;}};
}

root.CableDragChainFinder={create,matchesProduct,familyLabel,specValue,configRows};
})(typeof window!=='undefined'?window:globalThis);
