(function(root){'use strict';
/*
 * Dòng "Thiết bị đúc liên tục & lò thép" (VUHŽ). Dữ liệu: window.STEEL_EQUIPMENT_DATA (sinh bởi tools/build-steel-equipment-data.js).
 * Khuôn giống các dòng khác: cột tiêu chí, thẻ material-card, hộp chi tiết detail-dialog (nút PDF tự gắn), so sánh dùng chung.
 * Thông số mỗi thiết bị rất khác nhau và lồng nhiều tầng → trải phẳng thành bảng "tên — giá trị", không suy đoán, không đổi đơn vị.
 * Mâu thuẫn nguồn hiện thành khối riêng; năng lực đúc ly tâm chung của xưởng VUHŽ hiện riêng, không coi là giới hạn của trục cán.
 */
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const citeSup=(src,page)=>src&&src.url?`<sup class="cite" data-cite-url="${esc(src.url)}" data-cite-title="${esc(src.title||'')}"${page?` data-cite-page="${esc(page)}"`:''}></sup>`:'';
// Tài liệu gốc của bảng theo cỡ: nguồn PDF cùng trang, nếu không có thì PDF đầu tiên.
const tableSource=p=>{const pdfs=(p.sources||[]).filter(s=>/\.pdf/i.test(s.url||''));return pdfs.find(s=>p.size_table&&String(s.page)===String(p.size_table.page))||pdfs[0]||null;};
// Câu có dấu ⟦cite|url|trang⟧ → HTML có chỗ dẫn nguồn [n]; bản chữ thuần (so sánh) bỏ dấu.
const citeText=t=>String(t).split(/(⟦cite\|[^⟧]*⟧)/).map(part=>{const m=part.match(/^⟦cite\|([^|]*)\|([^⟧]*)⟧$/);return m?citeSup({url:m[1]},m[2]):esc(part);}).join('');
const plainCite=t=>String(t).replace(/⟦cite\|[^⟧]*⟧/g,'');
const norm=value=>String(value??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const contains=(value,query)=>!query||norm(value).includes(norm(query));
const finite=value=>Number.isFinite(value);
const format=value=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:3}).format(value);

const AREA_LABELS={'continuous-casting':'Đúc liên tục (CCM)','metal-treatment':'Luyện & xử lý kim loại lỏng','rolling':'Cán thép'};
const SUPPLY_LABELS={'catalogue-table':'Có bảng thông số theo model','published-ranges':'Có dải thông số công bố','project-specific':'Thiết kế theo dự án'};
const areaLabel=v=>AREA_LABELS[v]||v||'Chưa phân loại';
const supplyLabel=v=>SUPPLY_LABELS[v]||v||'';

// Nhãn tiếng Việt cho khóa thông số; khóa không có trong bảng → hiện tên khóa dễ đọc (không đoán nghĩa).
const LABELS={
  measurement_principle:'Nguyên lý đo',evaluation_units:'Bộ xử lý tín hiệu',evaluation_unit_signal_options:'Tín hiệu theo bộ xử lý',signal_count:'Số tín hiệu',signals:'Tín hiệu',
  response_time_s:'Thời gian đáp ứng (s)',signal_standard_deviation_mm:'Độ lệch chuẩn tín hiệu (mm)',measurement_ranges:'Dải đo',typical_mm:'Dải đo điển hình (mm)',
  typical_mm_by_source:'Dải đo điển hình theo nguồn (mm)',nominal_control_mm:'Dải điều khiển khuyến nghị (mm)',approximate_minimum_for_autostart_mm:'Mức tối thiểu cho tự khởi động (mm)',
  linearity_percent_of_measuring_range:'Độ tuyến tính (% dải đo)',long_term_stability:'Độ ổn định dài hạn',measurement_accuracy:'Độ chính xác đo',temperature_influence:'Ảnh hưởng nhiệt độ',
  electromagnetic_sensors:'Cảm biến điện từ',evaluation_unit_sh_d:'Bộ xử lý SH-D',measurement_characteristics:'Đặc tính đo',diagnostics:'Chẩn đoán',automatic_functions:'Chức năng tự động',
  interference_compensation:'Bù nhiễu',installation_conditions:'Điều kiện lắp đặt',caster_configurations:'Cấu hình máy đúc',configuration_schematic_interfaces:'Giao diện sơ đồ cấu hình',
  motor_type:'Loại động cơ',positioning_precision_mm:'Độ chính xác định vị (mm)',self_locking:'Tự hãm',manual_movement_force:'Lực di chuyển bằng tay',feedback_options:'Phản hồi vị trí',
  inverter_options:'Biến tần tương thích',features:'Đặc điểm',components:'Thành phần',drawing_dimensions_mm:'Kích thước bản vẽ (mm)',retracted_piston_length:'Chiều dài piston thu vào',
  stroke:'Hành trình',fixing_pin_diameter:'Đường kính chốt lắp',summary_ranges:'Tóm tắt dải theo các model',rated_torque_nm:'Mô-men định mức (Nm)',continuous_force_n:'Lực liên tục (N)',
  peak_force_n:'Lực đỉnh (N)',production_since:'Sản xuất từ năm',wire_diameter_mm:'Đường kính dây (mm)',strands_foundries_web:'Số strand — trang foundry',
  strands_steelworks_web:'Số strand — trang steelworks',strands_brochure_2023:'Số strand — brochure 11/2023',control_options:'Điều khiển',installation_locations:'Vị trí lắp đặt',
  accessories:'Phụ kiện',services:'Dịch vụ hãng',acronym:'Viết tắt',process:'Công nghệ',operation:'Vận hành',process_chamber:'Buồng xử lý',control:'Điều khiển',
  treated_material:'Vật liệu xử lý',fume_handling:'Xử lý khói',station_dimension_basis:'Cơ sở xác định kích thước trạm',benefits:'Lợi ích',design_basis:'Cơ sở thiết kế',
  test_object:'Đối tượng thử',measured_property:'Đại lượng đo',optional_superior_control_system_connection:'Kết nối hệ điều khiển cấp trên (tùy chọn)',
  standard_test_limits_published:'Có công bố giới hạn thử chuẩn',protection_gas:'Khí bảo vệ',control_architecture:'Hệ điều khiển',flow_meter:'Lưu lượng kế',type:'Kiểu',principle:'Nguyên lý',
  systems:'Hệ thống',functions:'Chức năng',machine_type:'Loại máy',design_documentation:'Tài liệu thiết kế',parameter_customization:'Tùy biến thông số',lifecycle_services:'Dịch vụ vòng đời',
  standard_dimensional_range_published:'Có công bố dải kích thước chuẩn',meter_mass_kg_per_m:'Khối lượng mét (kg/m)',meter_mass_by_agreement_kg_per_m:'Khối lượng mét theo thỏa thuận (kg/m)',
  max_piece_mass_current_web_kg:'Khối lượng thanh tối đa — web hiện hành (kg)',max_piece_mass_brochure_2023_kg:'Khối lượng thanh tối đa — brochure 11/2023 (kg)',
  max_section_width_mm:'Bề rộng tiết diện tối đa (mm)',min_section_thickness_mm:'Chiều dày tiết diện tối thiểu (mm)',straightened_rod_length_mm:'Chiều dài thanh nắn thẳng (mm)',
  max_straightness_deviation_percent:'Sai lệch độ thẳng tối đa (%)',straightness_example_mm_per_m:'Ví dụ độ thẳng (mm/m)',surface_standards:'Tiêu chuẩn bề mặt',
  optimal_production_batch_t:'Lô sản xuất tối ưu (t)',minimum_production_batch_t:'Lô sản xuất tối thiểu (t)',minimum_batch_by_agreement:'Lô tối thiểu theo thỏa thuận',
  circumscribed_rectangle_sides_sum_max_mm:'Tổng cạnh hình chữ nhật ngoại tiếp tối đa (mm)',asymmetrical:'Tiết diện không đối xứng',symmetrical:'Tiết diện đối xứng',
  suitability_evaluation:'Đánh giá khả năng sản xuất',production_possibility_diagram:'Biểu đồ khả năng sản xuất',rolled_materials:'Vật liệu cán',advantages:'Ưu điểm',
  construction:'Kết cấu',main_diameter_series_mm:'Dải đường kính chính (mm)',max_tube_diameter_mm:'Đường kính ống tối đa (mm)',working_layer:'Lớp làm việc',machining:'Gia công',
  suitable_rolling_mills:'Máy cán phù hợp',quality_checks:'Kiểm tra chất lượng',maximum_raw_casting_weight_kg:'Khối lượng phôi đúc tối đa (kg)',maximum_length_mm:'Chiều dài tối đa (mm)',
  page:'trang',revision:'bản',
  maximum_outer_diameter_mm:'Đường kính ngoài tối đa (mm)',minimum_inner_diameter_mm:'Đường kính trong tối thiểu (mm)',minimum_inner_diameter_condition:'Điều kiện đường kính trong',materials:'Vật liệu'
};
const humanize=key=>LABELS[key]||String(key).replace(/_/g,' ');
const isRange=v=>v&&typeof v==='object'&&!Array.isArray(v)&&('min' in v||'max' in v)&&Object.keys(v).every(k=>['min','max'].includes(k));
function text(value){
  if(value==null||value==='')return '';
  if(typeof value==='boolean')return value?'Có':'Không';
  if(typeof value==='number')return format(value);
  if(isRange(value))return finite(value.min)&&finite(value.max)&&value.min!==value.max?`${format(value.min)} – ${format(value.max)}`:format(finite(value.min)?value.min:value.max);
  if(Array.isArray(value))return value.map(item=>item&&typeof item==='object'?inline(item):text(item)).join(' · ');
  if(typeof value==='object')return inline(value);
  return String(value);
}
// Đối tượng nhỏ trong mảng (vd. dải đo theo từng nguồn): viết gọn trên một dòng.
function inline(obj){
  if(isRange(obj))return text(obj);
  if('min' in obj&&'max' in obj){const rest=Object.entries(obj).filter(([k])=>!['min','max'].includes(k)).map(([k,v])=>`${k==='source'?'':humanize(k)+': '}${text(v)}`).join(', ');return `${text({min:obj.min,max:obj.max})}${rest?` (${rest})`:''}`;}
  return Object.entries(obj).map(([k,v])=>`${humanize(k)}: ${text(v)}`).join('; ');
}
// Trải phẳng: đối tượng lồng → nhiều hàng có tiền tố; giá trị đơn / dải / mảng → một hàng.
function flatten(obj,prefix=''){
  const rows=[];
  for(const [key,value] of Object.entries(obj||{})){
    const label=prefix?`${prefix} › ${humanize(key)}`:humanize(key);
    if(value&&typeof value==='object'&&!Array.isArray(value)&&!isRange(value))rows.push(...flatten(value,label));
    else{const t=text(value);if(t!=='')rows.push([label,t]);}
  }
  return rows;
}
// Thông số nổi bật trên thẻ: lấy theo thứ tự ưu tiên, chỉ khóa có giá trị.
const CARD_KEYS=['measurement_principle','response_time_s','positioning_precision_mm','summary_ranges','wire_diameter_mm','strands_brochure_2023','treated_material','test_object','protection_gas','control_architecture','main_diameter_series_mm','max_tube_diameter_mm','max_section_width_mm','meter_mass_kg_per_m','machine_type','design_basis'];

function matchesProduct(product,state){
  const corpus=[product.name,product.brand,product.model,product.description,areaLabel(product.area),supplyLabel(product.supply_type),...product.applications,...(product.size_table?product.size_table.rows.map(r=>r.size):[])].join(' ');
  if(!contains(corpus,state.query))return false;
  if(state.area&&product.area!==state.area)return false;
  if(state.supply&&product.supply_type!==state.supply)return false;
  if(state.brand&&product.brand!==state.brand)return false;
  if(state.stock&&product.stock_status!==state.stock)return false;
  return true;
}

function create({data,filters,results,announce}){
  if(!data||!Array.isArray(data.products))throw new Error('Dữ liệu thiết bị ngành thép không hợp lệ.');
  const state={query:'',area:'',supply:'',brand:'',stock:''};
  let initialized=false,active=false,compareApi=null;
  const NA='Chưa công bố';
  const listOr=(items,empty=NA)=>items&&items.length?items.join(' · '):empty;
  const statusLabel=p=>p.status==='reviewed'||p.status==='published'?'Đã đối chiếu nguồn hãng':'Cần xác minh thêm';
  const countBy=(key,value)=>data.products.filter(p=>p[key]===value).length;
  function keyFacts(p){
    const facts=[];
    for(const key of CARD_KEYS){
      if(facts.length>=3)break;
      const v=p.spec[key];if(v==null||v==='')continue;
      if(key==='summary_ranges'){for(const [k,r] of Object.entries(v)){if(facts.length<3)facts.push([humanize(k),text(r)]);}continue;}
      const t=text(v);if(t&&t.length<=90)facts.push([humanize(key),t]);
    }
    if(!facts.length&&p.applications.length)facts.push(['Ứng dụng',p.applications.slice(0,2).join(' · ')]);
    return facts;
  }

  function select(id,label,options,value,empty){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><select id="${id}"><option value="">${esc(empty)}</option>${options.map(option=>`<option value="${esc(option.value??option)}"${String(value)===String(option.value??option)?' selected':''}>${esc(option.label??option)}</option>`).join('')}</select></label>`;
  }
  function renderFilters(){
    const mobile=typeof root.matchMedia==='function'&&root.matchMedia('(max-width: 700px)').matches;
    const areas=Object.keys(AREA_LABELS).filter(a=>countBy('area',a)).map(a=>({value:a,label:`${areaLabel(a)} (${countBy('area',a)})`}));
    const supplies=Object.keys(SUPPLY_LABELS).filter(s=>countBy('supply_type',s)).map(s=>({value:s,label:`${supplyLabel(s)} (${countBy('supply_type',s)})`}));
    filters.innerHTML=`<details class="gland-filter-disclosure"${mobile?'':' open'}>
      <summary><span><strong>Bộ lọc kỹ thuật</strong><small>Khu vực công đoạn và mức thông số hãng công bố</small></span><span class="gland-filter-chevron" aria-hidden="true"></span></summary>
      <div class="gland-filter-body">
        <form id="steelEquipmentFilterForm" class="gland-filter-grid" autocomplete="off">
          <p class="criteria-group-title">Điều kiện lựa chọn</p>
          ${select('steelEquipmentArea','Khu vực công đoạn',areas,state.area,'Tất cả khu vực')}
          ${select('steelEquipmentSupply','Mức thông số công bố',supplies,state.supply,'Tất cả')}
          <p class="criteria-group-title">Hãng và tồn kho</p>
          ${select('steelEquipmentBrand','Hãng sản xuất',[...new Set(data.products.map(p=>p.brand))],state.brand,`Tất cả hãng (${data.products.length})`)}
          ${select('steelEquipmentStock','Tình trạng tồn kho',[{value:'Chưa xác nhận tồn kho',label:'Chưa xác nhận tồn kho'}],state.stock,'Tất cả tình trạng')}
        </form>
        <button type="button" class="gland-reset" data-steel-equipment-reset>Đặt lại bộ lọc</button>
      </div>
    </details>`;
  }

  const photo=p=>p.image?`<img class="seal-photo" src="${esc(p.image)}" alt="Ảnh ${esc(p.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`:'<span class="gland-photo-empty" aria-hidden="true"></span>';
  const limit=(label,value)=>`<span class="limit-row"><span class="limit-lbl">${esc(label)}:</span><strong>${esc(value)}</strong></span>`;
  function renderCard(p){
    const tags=[areaLabel(p.area),supplyLabel(p.supply_type)];
    return `<article class="material-card nozzle-card steel-equipment-card" data-product-id="${esc(p.id)}">
      <button type="button" class="material-image" data-steel-equipment-detail="${esc(p.id)}" aria-label="Xem chi tiết ${esc(p.name)}">${photo(p)}</button>
      <div class="card-content">
        <div class="product-brand-row"><div class="product-brand">${esc(p.brand)} · ${esc(areaLabel(p.area))}</div><span class="stock-badge stock-unknown">${esc(p.stock_status)}</span></div>
        <h3><button type="button" data-steel-equipment-detail="${esc(p.id)}">${esc(p.name)}</button></h3>
        <div class="structure-tags">${tags.map(value=>`<span class="structure-tag">${esc(value)}</span>`).join('')}${p.conflicts.length?'<span class="structure-tag">Có chênh lệch nguồn</span>':''}</div>
        <div class="garlock-limits nozzle-limits">${keyFacts(p).map(([l,v])=>limit(l,v)).join('')}</div>
      </div>
      <div class="card-actions"></div>
    </article>`;
  }
  function renderShell(cardsHtml,n){
    results.innerHTML=`<div class="results-header-container nozzle-tools"><div class="catalog-tools"><label for="steelEquipmentSearch">Tìm thiết bị VUHŽ</label><div class="search-input-wrap"><svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg><input id="steelEquipmentSearch" type="search" placeholder="Tìm MLM, stopper, VUN4, MAWIS, trục cán..." value="${esc(state.query)}"></div><div class="matched-criteria-badge"><span class="matched-badge-text">Dòng phù hợp:</span><strong class="matched-badge-count" id="steelEquipmentResultCount">${n}</strong></div></div></div>
      <div class="materials-scroll-pane">
        <div class="gland-safety-note"><strong>Lưu ý:</strong> phần lớn thiết bị VUHŽ thiết kế theo dự án; chỉ MLM và stopper rod drive VUN4 có bảng thông số theo model. Các chỗ nguồn hãng ghi khác nhau (dải đo MLM, số strand máy cấp dây, khối lượng thanh thép hình) được hiện riêng — cần VUHŽ xác nhận. Dữ liệu đang chờ kỹ thuật KIDUCO duyệt.</div>
        <div id="steelEquipmentCards" class="material-grid nozzle-grid">${cardsHtml}</div>
        <div id="steelEquipmentEmpty" class="empty-state"${n?' hidden':''}><h3>Không có thiết bị phù hợp</h3><p>Hãy bỏ bớt điều kiện lọc.</p><button type="button" class="primary-button" data-steel-equipment-reset>Đặt lại bộ lọc</button></div>
      </div>
      <dialog id="steelEquipmentDetailDialog" class="detail-dialog steel-equipment-detail-dialog" aria-labelledby="steelEquipmentDetailTitle"><div id="steelEquipmentDetailContent"></div></dialog>`;
  }
  function render(){
    const matched=data.products.filter(p=>matchesProduct(p,state));
    const cardsHtml=matched.map(renderCard).join('');
    const cards=results.querySelector?.('#steelEquipmentCards');
    if(!cards)renderShell(cardsHtml,matched.length);
    else{cards.innerHTML=cardsHtml;results.querySelector('#steelEquipmentResultCount').textContent=matched.length;results.querySelector('#steelEquipmentEmpty').hidden=!!matched.length;}
    compareApi?.enhance();
    announce?.(`${matched.length} / ${data.products.length} thiết bị VUHŽ phù hợp.`);
  }

  const table=rows=>`<table><tbody>${rows.map(([label,value])=>`<tr><th>${esc(label)}</th><td>${esc(value)}</td></tr>`).join('')}</tbody></table>`;
  const section=(number,title,body,open)=>`<details class="profile-section-card"${open?' open':''}><summary><span class="ps-number">${number}</span>${esc(title)}</summary><div class="ps-body">${body}</div></details>`;
  // Bảng theo model như catalogue: thông số theo hàng, model theo cột.
  function sizeTable(p){
    if(!p.size_table)return '';
    const cols=p.size_table.columns,rows=p.size_table.rows;
    return `<div class="wide-table-wrap"><table class="cable-config-table cardan-size-table transposed"><thead><tr><th>Thông số / Model</th>${rows.map(r=>`<th>${esc(r.size)}</th>`).join('')}</tr></thead><tbody>${cols.map(c=>`<tr><th>${esc(c)}</th>${rows.map(r=>`<td>${esc(r.values[c]??'—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="detail-note">Ký hiệu và đơn vị theo catalogue VUHŽ${citeSup(tableSource(p),p.size_table.page)}${p.size_table.source_format?`; ${esc(/scan/i.test(p.size_table.source_format)?'bảng đọc từ ảnh scan':p.size_table.source_format)}`:''}.</p>`;
  }
  function renderDetail(p){
    const sources=p.sources.filter(s=>/^https?:\/\//.test(s.url||''));
    const maker=sources.filter(s=>/vuhz\.cz/.test(s.url)),other=sources.filter(s=>!/vuhz\.cz/.test(s.url));
    const ordered=[...maker,...other];
    // Nút tài liệu: mỗi đường dẫn một nút (cùng một PDF được trích ở nhiều trang chỉ hiện một lần).
    const uniqueDocs=ordered.filter((s,i)=>ordered.findIndex(x=>x.url===s.url)===i);
    const docs=uniqueDocs.slice(0,3).map((s,i)=>`<a class="${i===0?'primary-button':'secondary-button'}" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.title)}">${/\.pdf/i.test(s.url)?'Catalogue hãng (PDF)':/vuhz\.cz/.test(s.url)?'Trang sản phẩm của hãng':'Nguồn KIDUCO'} ↗</a>`).join('');
    const specRows=flatten(p.spec);
    let n=0;
    return `<div class="detail-top">
        <div class="modal-heading"><div><div class="eyebrow">${esc(`${areaLabel(p.area)} / ${p.brand}`.toUpperCase())}</div><h2 id="steelEquipmentDetailTitle">${esc(p.name)}</h2></div><button type="button" class="icon-button" data-steel-equipment-close aria-label="Đóng">×</button></div>
        <div class="detail-subtitle">${esc(p.model)} <span class="footer-divider">/</span> ${esc(supplyLabel(p.supply_type))} <span class="footer-divider">/</span> ${esc(p.stock_status)}</div>
      </div>
      <div class="detail-layout">
        <aside class="detail-sidebar">
          <div class="detail-sidebar-image">${photo(p)}</div>
          ${docs}
          <button type="button" class="sidebar-link" data-steel-equipment-copy="${esc(p.name)}">Sao chép tên sản phẩm</button>
          <small>Tài liệu mở từ website. Cần kết nối mạng.</small>
        </aside>
        <section class="detail-main-content">
          ${p.conflicts.length?`<div class="gland-safety-note steel-equipment-conflicts"><strong>Chênh lệch giữa các nguồn hãng:</strong><ul>${p.conflicts.map(c=>`<li>${citeText(c)}</li>`).join('')}</ul></div>`:''}
          ${section(++n,'Nhận dạng',table([['Hãng sản xuất',p.brand],['Khu vực công đoạn',areaLabel(p.area)],['Mức thông số công bố',supplyLabel(p.supply_type)],['Model / dòng',p.model],['Mô tả',p.description||NA],['Ứng dụng',listOr(p.applications)],['Tình trạng tồn kho',p.stock_status],['Trạng thái dữ liệu',statusLabel(p)]]),true)}
          ${section(++n,'Thông số kỹ thuật',specRows.length?table(specRows):`<p class="detail-note">Hãng chưa công bố thông số kỹ thuật chung cho thiết bị này.</p>`,true)}
          ${p.size_table?section(++n,'Bảng thông số theo model (catalogue hãng)',sizeTable(p),true):p.size_table_note?section(++n,'Bảng thông số theo model',`<p class="detail-note">${esc(p.size_table_note)}</p>`,false):''}
          ${p.workshop_capabilities?section(++n,'Năng lực chung của xưởng đúc ly tâm VUHŽ',`<p class="detail-note">Đây là năng lực chung của xưởng đúc ly tâm, <strong>không phải giới hạn đặt hàng riêng</strong> của trục cán giảm / định cỡ; cần VUHŽ xác nhận cho từng đơn hàng.</p>`+table(flatten(p.workshop_capabilities)),false):''}
          ${p.notes.length?section(++n,'Ghi chú',p.notes.map(note=>`<p class="detail-note">${esc(note)}</p>`).join(''),true):''}
          ${section(++n,'Nguồn dữ liệu',`<ul class="gland-source-list">${ordered.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}${s.page?` (trang ${esc(s.page)})`:''} ↗</a>${s.notes?`<br><small>${esc(s.notes)}</small>`:''}</li>`).join('')}</ul>`,false)}
        </section>
      </div>`;
  }
  function openDetail(id){
    const p=data.products.find(item=>item.id===id);const dialog=results.querySelector?.('#steelEquipmentDetailDialog');const content=results.querySelector?.('#steelEquipmentDetailContent');
    if(!p||!dialog||!content)return;content.innerHTML=renderDetail(p);dialog.showModal();
  }
  function reset(){Object.keys(state).forEach(key=>state[key]='');const search=results.querySelector?.('#steelEquipmentSearch');if(search)search.value='';renderFilters();render();}
  function updateFromControl(target){
    const map={steelEquipmentSearch:'query',steelEquipmentArea:'area',steelEquipmentSupply:'supply',steelEquipmentBrand:'brand',steelEquipmentStock:'stock'};
    const key=map[target.id];if(!key||state[key]===target.value)return;state[key]=target.value;render();
  }
  function initialize(){
    if(initialized)return;initialized=true;
    results.addEventListener?.('error',event=>{const img=event.target;if(img?.matches?.('img.seal-photo'))img.outerHTML='<span class="gland-photo-empty" aria-hidden="true" data-photo-failed="true"></span>';},true);
    results.addEventListener?.('input',event=>{if(event.target.id==='steelEquipmentSearch')updateFromControl(event.target);});
    filters.addEventListener?.('input',event=>updateFromControl(event.target));
    filters.addEventListener?.('change',event=>updateFromControl(event.target));
    filters.addEventListener?.('click',event=>{if(event.target.closest?.('[data-steel-equipment-reset]'))reset();});
    results.addEventListener?.('click',async event=>{
      const detail=event.target.closest?.('[data-steel-equipment-detail]');if(detail){openDetail(detail.dataset.steelEquipmentDetail);return;}
      const copy=event.target.closest?.('[data-steel-equipment-copy]');if(copy){try{await navigator.clipboard.writeText(copy.dataset.steelEquipmentCopy);announce?.('Đã sao chép tên sản phẩm.');}catch{announce?.('Không thể sao chép tự động.');}return;}
      if(event.target.closest?.('[data-steel-equipment-reset]')){reset();return;}
      if(event.target.closest?.('[data-steel-equipment-close]'))results.querySelector?.('#steelEquipmentDetailDialog')?.close();
    });
  }
  function attachCompare(){
    compareApi=root.UniversalProductCompare?.attach({key:'steel-equipment',root:results,cards:'#steelEquipmentCards',products:data.products,title:'So sánh thiết bị ngành thép VUHŽ',name:p=>p.name,brand:p=>p.brand,
      image:p=>p.image?`<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">`:'',
      sections:[
        {title:'Nhận dạng',rows:[['Hãng sản xuất',p=>p.brand],['Khu vực công đoạn',p=>areaLabel(p.area)],['Mức thông số công bố',p=>supplyLabel(p.supply_type)],['Model / dòng',p=>p.model],['Tình trạng tồn kho',p=>p.stock_status],['Trạng thái dữ liệu',statusLabel]]},
        {title:'Thông số chính',rows:[['Thông số nổi bật',p=>listOr(keyFacts(p).map(([l,v])=>`${l}: ${v}`),'—')],['Chênh lệch nguồn',p=>p.conflicts.length?`${p.conflicts.length} điểm`:'Không']]},
        {title:'Ứng dụng',rows:[['Ứng dụng',p=>listOr(p.applications)]]}],
      extra:p=>[['Mô tả',p.description],...flatten(p.spec),['Chênh lệch giữa các nguồn',p.conflicts.map(plainCite),{lines:true}],['Tài liệu',root.CompareTable.links(p.sources),{html:true}],['Ghi chú',p.notes,{lines:true}]],
      announce})||null;
  }
  return {catalog:data,activate(){initialize();active=true;renderFilters();render();if(!compareApi)attachCompare();},deactivate(){active=false;compareApi?.close();const d=results.querySelector?.('#steelEquipmentDetailDialog');if(d?.open)d.close();},reset,get active(){return active;}};
}

root.SteelEquipmentFinder={create,matchesProduct,flatten,areaLabel};
})(typeof window!=='undefined'?window:globalThis);
