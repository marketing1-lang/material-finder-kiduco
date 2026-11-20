(function(root){'use strict';
/*
 * Dòng "Khớp nối Cardan" (UJ Tech, MAUD, MAINA, Green Gear). Dữ liệu: window.CARDAN_SHAFT_DATA (sinh bởi tools/build-cardan-shaft-data.js).
 * Khuôn giống dòng thiết bị oxy: cột tiêu chí, thẻ material-card, hộp chi tiết detail-dialog (nút xuất PDF tự gắn), so sánh dùng chung.
 * Mô-men mỗi hãng công bố theo định nghĩa khác nhau; luôn hiện kèm loại mô-men, không quy đổi. Giá trị chưa công bố không vượt qua bộ lọc.
 */
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const citeSup=(src,page)=>src&&src.url?`<sup class="cite" data-cite-url="${esc(src.url)}" data-cite-title="${esc(src.title||'')}"${page?` data-cite-page="${esc(page)}"`:''}></sup>`:'';
// Tài liệu gốc của bảng theo cỡ: nguồn PDF cùng trang, nếu không có thì PDF đầu tiên.
const tableSource=p=>{const pdfs=(p.sources||[]).filter(s=>/\.pdf/i.test(s.url||''));return pdfs.find(s=>p.size_table&&String(s.page)===String(p.size_table.page))||pdfs[0]||null;};
const norm=value=>String(value??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const contains=(value,query)=>!query||norm(value).includes(norm(query));
const numberFrom=value=>value===''||value==null?null:Number(String(value).replace(',','.'));
const finite=value=>Number.isFinite(value);
const format=value=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(value);

const JOINT_LABELS={'bearing':'Khớp ổ lăn (bearing type)','cross-pin':'Khớp chốt chữ thập (cross-pin)','CVJ':'Khớp đồng tốc (CVJ)','':'Trục Cardan / trục vạn năng'};
const jointLabel=value=>JOINT_LABELS[value||'']||value;
const TORQUE_KIND={'functional-limit':'Mô-men giới hạn chức năng Tcs','td1':'Mô-men TD1 (catalogue UB)','mk':'Mô-men định mức Mk (MAINA)','nominal':'Mô-men danh định'};
const FATIGUE_KIND={'fatigue':'Mô-men mỏi Tdw','td2':'Mô-men TD2 (catalogue UB)','mdw':'Mô-men tải đổi chiều MDW (MAINA)'};
const TORQUE_SHORT={'functional-limit':'Mô-men Tcs','td1':'Mô-men TD1','mk':'Mô-men Mk','nominal':'Mô-men danh định'};
const DIAMETER_KIND={'flange':'Đường kính mặt bích A','turning':'Đường kính quay','rotation':'Đường kính quay','outer':'Đường kính D (catalogue)'};
const SPEC_LABELS={product_family:'Dòng sản phẩm',type_codes:'Mã kiểu / kiểu trục',type_designations:'Giải nghĩa mã kiểu',turning_diameter_range_mm:'Cặp đường kính quay',stroke:'Hành trình',design_basis:'Cơ sở thiết kế',
  series_type:'Kiểu series',rotation_diameter_class:'Cấp đường kính quay',length_compensation:'Có bù chiều dài'};
const VALUE_TEXT={'strengthened':'Tăng cường','standard':'Tiêu chuẩn','Tailor-made':'Thiết kế theo yêu cầu'};
function specValue(value){
  if(value==null||value==='')return '';
  if(typeof value==='boolean')return value?'Có':'Không';
  if(typeof value==='number')return format(value);
  if(Array.isArray(value))return value.map(specValue).join(' · ');
  if(typeof value==='object')return finite(value.min)?`${format(value.min)}–${format(value.max)}`:Object.entries(value).map(([k,v])=>`${k}: ${specValue(v)}`).join('; ');
  return VALUE_TEXT[value]||String(value);
}
// Mô-men: dưới 10.000 Nm hiện theo Nm, từ 10.000 Nm hiện theo kNm.
const torqueText=v=>!finite(v)?'—':v>=10000?`${format(v/1000)} kNm`:`${format(v)} Nm`;
const rangeText=(r,fn)=>!r?'':!finite(r.min)?`đến ${fn(r.max)}`:r.min===r.max?fn(r.min):`${fn(r.min)} – ${fn(r.max)}`;

function matchesProduct(product,state){
  const torque=numberFrom(state.torque),angle=numberFrom(state.angle);
  const corpus=[product.name,product.brand,product.model,jointLabel(product.joint_type),product.description,...product.applications,...(product.size_table?product.size_table.rows.map(r=>r.size):[])].join(' ');
  if(!contains(corpus,state.query))return false;
  // 'all' = không lọc; '' = nhóm trục Cardan / trục vạn năng không ghi kiểu khớp.
  if(state.joint!=null&&state.joint!=='all'&&(product.joint_type||'')!==state.joint)return false;
  if(state.brand&&product.brand!==state.brand)return false;
  if(state.stock&&product.stock_status!==state.stock)return false;
  if(torque!==null&&(!product.torque.range||torque>product.torque.range.max))return false;
  if(angle!==null&&(!product.angle_max_deg||angle>product.angle_max_deg.max))return false;
  return true;
}

function create({data,filters,results,announce}){
  if(!data||!Array.isArray(data.products))throw new Error('Dữ liệu khớp nối Cardan không hợp lệ.');
  const state={query:'',joint:'all',torque:'',angle:'',brand:'',stock:''};
  let initialized=false,active=false,compareApi=null;
  const NA='Chưa công bố';
  const listOr=(items,empty=NA)=>items&&items.length?items.join(' · '):empty;
  const statusLabel=p=>p.status==='reviewed'||p.status==='published'?'Đã đối chiếu nguồn hãng':'Cần xác minh thêm';
  const torqueLabel=p=>p.torque.range?rangeText(p.torque.range,torqueText):NA;
  const fatigueLabel=p=>p.fatigue_torque_nm?rangeText(p.fatigue_torque_nm,torqueText):NA;
  const angleLabel=p=>p.angle_max_deg?rangeText(p.angle_max_deg,v=>`${format(v)}°`):NA;
  const diameterLabel=p=>p.diameter.range?rangeText(p.diameter.range,v=>`${format(v)} mm`):NA;
  const sizesLabel=p=>p.size_table?`${p.size_count} cỡ (${p.size_table.rows[0].size} – ${p.size_table.rows[p.size_table.rows.length-1].size})`:NA;

  function select(id,label,options,value,empty='Tất cả'){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><select id="${id}"><option value="${empty===null?'':'all'}">${esc(empty??'')}</option>${options.map(option=>`<option value="${esc(option.value??option)}"${String(value)===String(option.value??option)?' selected':''}>${esc(option.label??option)}</option>`).join('')}</select></label>`;
  }
  function plainSelect(id,label,options,value,empty){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><select id="${id}"><option value="">${esc(empty)}</option>${options.map(option=>`<option value="${esc(option.value??option)}"${String(value)===String(option.value??option)?' selected':''}>${esc(option.label??option)}</option>`).join('')}</select></label>`;
  }
  function input(id,label,value,placeholder){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><input id="${id}" type="number" min="0" step="any" value="${esc(value)}" placeholder="${esc(placeholder)}"></label>`;
  }
  function renderFilters(){
    const mobile=typeof root.matchMedia==='function'&&root.matchMedia('(max-width: 700px)').matches;
    const joints=Object.keys(JOINT_LABELS).filter(j=>data.products.some(p=>(p.joint_type||'')===j)).map(j=>({value:j,label:`${jointLabel(j)} (${data.products.filter(p=>(p.joint_type||'')===j).length})`}));
    filters.innerHTML=`<details class="gland-filter-disclosure"${mobile?'':' open'}>
      <summary><span><strong>Bộ lọc kỹ thuật</strong><small>Kiểu khớp, mô-men và góc lệch theo catalogue hãng</small></span><span class="gland-filter-chevron" aria-hidden="true"></span></summary>
      <div class="gland-filter-body">
        <form id="cardanFilterForm" class="gland-filter-grid" autocomplete="off">
          <p class="criteria-group-title">Điều kiện lựa chọn</p>
          ${select('cardanJoint','Kiểu khớp / dòng',joints,state.joint,'Tất cả kiểu')}
          ${input('cardanTorque','Mô-men cần truyền (Nm)',state.torque,'Ví dụ: 5000')}
          ${input('cardanAngle','Góc lệch làm việc (°)',state.angle,'Ví dụ: 15')}
          <p class="criteria-group-title">Hãng và tồn kho</p>
          ${plainSelect('cardanBrand','Hãng sản xuất',[...new Set(data.products.map(p=>p.brand))],state.brand,`Tất cả hãng (${data.products.length})`)}
          ${plainSelect('cardanStock','Tình trạng tồn kho',[{value:'Chưa xác nhận tồn kho',label:'Chưa xác nhận tồn kho'}],state.stock,'Tất cả tình trạng')}
        </form>
        <button type="button" class="gland-reset" data-cardan-reset>Đặt lại bộ lọc</button>
      </div>
    </details>`;
  }

  const photo=p=>p.image?`<img class="seal-photo" src="${esc(p.image)}" alt="Ảnh ${esc(p.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`:'<span class="gland-photo-empty" aria-hidden="true"></span>';
  const limit=(label,value)=>`<span class="limit-row"><span class="limit-lbl">${esc(label)}:</span><strong>${esc(value)}</strong></span>`;
  function renderCard(p){
    const facts=[];
    if(p.torque.range)facts.push([TORQUE_SHORT[p.torque.kind],torqueLabel(p)]);
    if(p.angle_max_deg)facts.push(['Góc lệch tối đa',angleLabel(p)]);
    if(p.diameter.range)facts.push([DIAMETER_KIND[p.diameter.kind],diameterLabel(p)]);
    if(p.size_table&&facts.length<3)facts.push(['Số cỡ',sizesLabel(p)]);
    if(!facts.length&&p.applications.length)facts.push(['Ứng dụng',p.applications.slice(0,3).join(' · ')]);
    if(!facts.length)facts.push(['Thông số','Thiết kế theo dự án']);
    return `<article class="material-card nozzle-card cardan-card" data-product-id="${esc(p.id)}">
      <button type="button" class="material-image" data-cardan-detail="${esc(p.id)}" aria-label="Xem chi tiết ${esc(p.name)}">${photo(p)}</button>
      <div class="card-content">
        <div class="product-brand-row"><div class="product-brand">${esc(p.brand)} · ${esc(jointLabel(p.joint_type))}</div><span class="stock-badge stock-unknown">${esc(p.stock_status)}</span></div>
        <h3><button type="button" data-cardan-detail="${esc(p.id)}">${esc(p.name)}</button></h3>
        <div class="structure-tags">${[p.model,p.size_table?`${p.size_count} cỡ`:''].filter(Boolean).map(value=>`<span class="structure-tag">${esc(value)}</span>`).join('')}</div>
        <div class="garlock-limits nozzle-limits">${facts.slice(0,3).map(([l,v])=>limit(l,v)).join('')}</div>
      </div>
      <div class="card-actions"></div>
    </article>`;
  }
  function renderShell(cardsHtml,n){
    results.innerHTML=`<div class="results-header-container nozzle-tools"><div class="catalog-tools"><label for="cardanSearch">Tìm khớp nối Cardan</label><div class="search-input-wrap"><svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg><input id="cardanSearch" type="search" placeholder="Tìm UL150, UT225, SWC, MAINA..." value="${esc(state.query)}"></div><div class="matched-criteria-badge"><span class="matched-badge-text">Dòng phù hợp:</span><strong class="matched-badge-count" id="cardanResultCount">${n}</strong></div></div></div>
      <div class="materials-scroll-pane">
        <div class="gland-safety-note"><strong>Lưu ý chọn Cardan:</strong> mỗi hãng công bố mô-men theo định nghĩa khác nhau (UJ Tech: Tcs giới hạn chức năng / Tdw mỏi; MAINA: Mk / MDSch / MDW; MAUD: danh định) — bộ lọc so với giá trị lớn nhất hãng công bố, phải kiểm tra lại hệ số làm việc và tuổi thọ ổ lăn theo catalogue. Dòng chưa công bố mô-men / góc lệch sẽ bị loại khi lọc theo giá trị đó. Dữ liệu đang chờ kỹ thuật KIDUCO duyệt.</div>
        <div id="cardanCards" class="material-grid nozzle-grid">${cardsHtml}</div>
        <div id="cardanEmpty" class="empty-state"${n?' hidden':''}><h3>Không có dòng phù hợp</h3><p>Hãy giảm mô-men hoặc góc lệch yêu cầu.</p><button type="button" class="primary-button" data-cardan-reset>Đặt lại bộ lọc</button></div>
      </div>
      <dialog id="cardanDetailDialog" class="detail-dialog cardan-detail-dialog" aria-labelledby="cardanDetailTitle"><div id="cardanDetailContent"></div></dialog>`;
  }
  function render(){
    const matched=data.products.filter(p=>matchesProduct(p,state));
    const cardsHtml=matched.map(renderCard).join('');
    const cards=results.querySelector?.('#cardanCards');
    if(!cards)renderShell(cardsHtml,matched.length);
    else{cards.innerHTML=cardsHtml;results.querySelector('#cardanResultCount').textContent=matched.length;results.querySelector('#cardanEmpty').hidden=!!matched.length;}
    compareApi?.enhance();
    announce?.(`${matched.length} / ${data.products.length} dòng Cardan phù hợp.`);
  }

  const table=rows=>`<table><tbody>${rows.map(([label,value])=>`<tr><th>${esc(label)}</th><td>${esc(value)}</td></tr>`).join('')}</tbody></table>`;
  const section=(number,title,body,open)=>`<details class="profile-section-card"${open?' open':''}><summary><span class="ps-number">${number}</span>${esc(title)}</summary><div class="ps-body">${body}</div></details>`;
  function specRows(p){
    const rows=[];
    if(p.torque.range)rows.push([TORQUE_KIND[p.torque.kind],torqueLabel(p)]);
    if(p.fatigue_torque_nm)rows.push([FATIGUE_KIND[p.fatigue_kind],fatigueLabel(p)]);
    if(p.pulsating_torque_nm)rows.push(['Mô-men tải xung MDSch (MAINA)',rangeText(p.pulsating_torque_nm,torqueText)]);
    if(p.catalogue_series)rows.push(['Series trong catalogue',p.catalogue_series]);
    if(p.length_compensation_mm)rows.push(['Hành trình bù La (theo cỡ / kiểu)',rangeText(p.length_compensation_mm,v=>`${format(v)} mm`)]);
    if(p.max_shaft_length_mm)rows.push(['Chiều dài trục lớn nhất (Lz/Lf lim)',rangeText(p.max_shaft_length_mm,v=>`${format(v)} mm`)]);
    if(p.angle_max_deg)rows.push(['Góc lệch tối đa mỗi khớp',angleLabel(p)]);
    if(p.diameter.range)rows.push([DIAMETER_KIND[p.diameter.kind],diameterLabel(p)]);
    if(p.bore_diameter_mm)rows.push(['Đường kính lỗ d',rangeText(p.bore_diameter_mm,v=>`${format(v)} mm`)]);
    if(p.max_speed_rpm)rows.push(['Tốc độ tối đa',rangeText(p.max_speed_rpm,v=>`${format(v)} vòng/phút`)]);
    if(p.size_table)rows.push(['Số cỡ trong catalogue',sizesLabel(p)]);
    for(const [key,value] of Object.entries(p.spec)){const text=specValue(value);if(text!=='')rows.push([SPEC_LABELS[key]||key,text]);}
    return rows;
  }
  function sizeTable(p){
    if(!p.size_table)return '';
    const cols=p.size_table.columns,rows=p.size_table.rows;
    const body=rows.length<=16
      ?`<table class="cable-config-table cardan-size-table transposed"><thead><tr><th>Thông số / Cỡ</th>${rows.map(r=>`<th>${esc(r.size)}</th>`).join('')}</tr></thead><tbody>${cols.map(c=>`<tr><th>${esc(c)}</th>${rows.map(r=>`<td>${esc(r.values[c]??'—')}</td>`).join('')}</tr>`).join('')}</tbody></table>`
      :`<table class="cable-config-table cardan-size-table"><thead><tr><th>Cỡ</th>${cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr><td><strong>${esc(r.size)}</strong></td>${cols.map(c=>`<td>${esc(r.values[c]??'—')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    return `<div class="wide-table-wrap">${body}</div><p class="detail-note">Ký hiệu và đơn vị theo catalogue ${p.brand==='MAINA'?'MAINA 250G':'UJ Tech 2015'}${citeSup(tableSource(p),p.size_table.page)}${p.brand==='MAINA'?'':'; "Customize" = theo thiết kế riêng'}.</p>`;
  }
  const sizeLines=p=>p.size_table?p.size_table.rows.map(r=>`${r.size}: ${p.size_table.columns.slice(0,4).map(c=>`${c} ${r.values[c]??'—'}`).join('; ')}`):[];
  function renderDetail(p){
    const sources=p.sources.filter(s=>/^https?:\/\//.test(s.url||''));
    const maker=sources.filter(s=>!/kiduco\.com\.vn/.test(s.url));
    const ordered=[...maker,...sources.filter(s=>/kiduco\.com\.vn/.test(s.url))];
    const docs=ordered.map((s,i)=>`<a class="${i===0?'primary-button':'secondary-button'}" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.title)}">${/kiduco\.com\.vn/.test(s.url)?'Trang KIDUCO':/\.pdf/i.test(s.url)?'Catalogue hãng (PDF)':'Trang sản phẩm của hãng'} ↗</a>`).join('');
    let n=0;
    return `<div class="detail-top">
        <div class="modal-heading"><div><div class="eyebrow">${esc(`${jointLabel(p.joint_type)} / ${p.brand}`.toUpperCase())}</div><h2 id="cardanDetailTitle">${esc(p.name)}</h2></div><button type="button" class="icon-button" data-cardan-close aria-label="Đóng">×</button></div>
        <div class="detail-subtitle">${esc(p.model)} <span class="footer-divider">/</span> ${esc(p.brand)} <span class="footer-divider">/</span> ${esc(p.stock_status)}</div>
      </div>
      <div class="detail-layout">
        <aside class="detail-sidebar">
          <div class="detail-sidebar-image">${photo(p)}</div>
          ${docs}
          <button type="button" class="sidebar-link" data-cardan-copy="${esc(p.name)}">Sao chép tên sản phẩm</button>
          <small>Tài liệu mở từ website. Cần kết nối mạng.</small>
        </aside>
        <section class="detail-main-content">
          ${section(++n,'Nhận dạng',table([['Hãng sản xuất',p.brand],['Kiểu khớp / dòng',jointLabel(p.joint_type)],['Model / series',p.model],['Mô tả',p.description||NA],['Tình trạng tồn kho',p.stock_status],['Trạng thái dữ liệu',statusLabel(p)]]),true)}
          ${section(++n,'Thông số kỹ thuật',specRows(p).length?table(specRows(p)):`<p class="detail-note">Hãng chưa công bố thông số chung cho dòng này; cần cấu hình theo dự án.</p>`,true)}
          ${p.size_table?section(++n,'Bảng thông số theo cỡ (catalogue hãng)',sizeTable(p),true):''}
          ${section(++n,'Ứng dụng và ghi chú',table([['Ứng dụng',listOr(p.applications)]])+p.notes.map(note=>`<p class="detail-note">${esc(note)}</p>`).join(''),true)}
          ${section(++n,'Nguồn dữ liệu',`<ul class="gland-source-list">${ordered.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}${s.page?` (trang ${esc(s.page)})`:''} ↗</a>${s.notes?`<br><small>${esc(s.notes)}</small>`:''}</li>`).join('')}</ul>`,false)}
        </section>
      </div>`;
  }
  function openDetail(id){
    const p=data.products.find(item=>item.id===id);const dialog=results.querySelector?.('#cardanDetailDialog');const content=results.querySelector?.('#cardanDetailContent');
    if(!p||!dialog||!content)return;content.innerHTML=renderDetail(p);dialog.showModal();
  }
  function reset(){Object.assign(state,{query:'',joint:'all',torque:'',angle:'',brand:'',stock:''});const search=results.querySelector?.('#cardanSearch');if(search)search.value='';renderFilters();render();}
  function updateFromControl(target){
    const map={cardanSearch:'query',cardanJoint:'joint',cardanTorque:'torque',cardanAngle:'angle',cardanBrand:'brand',cardanStock:'stock'};
    const key=map[target.id];if(!key||state[key]===target.value)return;state[key]=target.value;render();
  }
  function initialize(){
    if(initialized)return;initialized=true;
    results.addEventListener?.('error',event=>{const img=event.target;if(img?.matches?.('img.seal-photo'))img.outerHTML='<span class="gland-photo-empty" aria-hidden="true" data-photo-failed="true"></span>';},true);
    results.addEventListener?.('input',event=>{if(event.target.id==='cardanSearch')updateFromControl(event.target);});
    filters.addEventListener?.('input',event=>updateFromControl(event.target));
    filters.addEventListener?.('change',event=>updateFromControl(event.target));
    filters.addEventListener?.('click',event=>{if(event.target.closest?.('[data-cardan-reset]'))reset();});
    results.addEventListener?.('click',async event=>{
      const detail=event.target.closest?.('[data-cardan-detail]');if(detail){openDetail(detail.dataset.cardanDetail);return;}
      const copy=event.target.closest?.('[data-cardan-copy]');if(copy){try{await navigator.clipboard.writeText(copy.dataset.cardanCopy);announce?.('Đã sao chép tên sản phẩm.');}catch{announce?.('Không thể sao chép tự động.');}return;}
      if(event.target.closest?.('[data-cardan-reset]')){reset();return;}
      if(event.target.closest?.('[data-cardan-close]'))results.querySelector?.('#cardanDetailDialog')?.close();
    });
  }
  function attachCompare(){
    compareApi=root.UniversalProductCompare?.attach({key:'cardan',root:results,cards:'#cardanCards',products:data.products,title:'So sánh khớp nối Cardan',name:p=>p.name,brand:p=>p.brand,
      image:p=>p.image?`<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">`:'',
      sections:[
        {title:'Nhận dạng',rows:[['Hãng sản xuất',p=>p.brand],['Kiểu khớp / dòng',p=>jointLabel(p.joint_type)],['Model / series',p=>p.model],['Tình trạng tồn kho',p=>p.stock_status],['Trạng thái dữ liệu',statusLabel]]},
        {title:'Thông số chính',rows:[['Mô-men (loại hãng công bố)',p=>p.torque.range?`${TORQUE_KIND[p.torque.kind]}: ${torqueLabel(p)}`:NA],['Mô-men mỏi',p=>p.fatigue_torque_nm?`${FATIGUE_KIND[p.fatigue_kind]}: ${fatigueLabel(p)}`:'—'],['Góc lệch tối đa',angleLabel],['Đường kính',p=>p.diameter.range?`${DIAMETER_KIND[p.diameter.kind]}: ${diameterLabel(p)}`:NA],['Số cỡ',sizesLabel]]},
        {title:'Ứng dụng',rows:[['Ứng dụng',p=>listOr(p.applications)]]}],
      extra:p=>[['Mô tả',p.description],...Object.entries(p.spec).map(([k,v])=>[SPEC_LABELS[k]||k,specValue(v)]).filter(([,v])=>v!==''),['Bảng theo cỡ (rút gọn)',sizeLines(p),{lines:true}],['Tài liệu',root.CompareTable.links(p.sources),{html:true}],['Ghi chú',p.notes,{lines:true}]],
      announce})||null;
  }
  return {catalog:data,activate(){initialize();active=true;renderFilters();render();if(!compareApi)attachCompare();},deactivate(){active=false;compareApi?.close();const d=results.querySelector?.('#cardanDetailDialog');if(d?.open)d.close();},reset,get active(){return active;}};
}

root.CardanShaftFinder={create,matchesProduct,jointLabel};
})(typeof window!=='undefined'?window:globalThis);
