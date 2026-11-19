(function(root){'use strict';
/*
 * Dòng "Thiết bị thủy lực & Bôi trơn luyện kim" (Evertz Hydrotechnik: tẩy gỉ cao áp, làm mát trục cán, phụ tùng).
 * Dữ liệu: window.STEEL_HYDRAULICS_DATA (sinh bởi tools/build-steel-hydraulics-data.js). Khuôn giống dòng thiết bị oxy:
 * cột tiêu chí, thẻ material-card, hộp chi tiết detail-dialog (nút xuất PDF tự gắn), so sánh dùng chung.
 * Hai mức dữ liệu được tách rõ: dòng/hệ thống chính hãng và mã phụ tùng do KIDUCO công bố (cần Evertz xác nhận).
 */
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const norm=value=>String(value??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const contains=(value,query)=>!query||norm(value).includes(norm(query));
const finite=value=>Number.isFinite(value);
const format=value=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(value);

const FAMILY_LABELS={'descaling':'Tẩy gỉ cao áp (descaling)','roll-cooling':'Làm mát trục cán (roll cooling)','rolling-line-cooling':'Làm mát dây chuyền cán','hydraulic-transmission':'Truyền động thủy lực'};
const LEVEL_LABELS={'product-family':'Dòng / hệ thống chính hãng','part-number':'Mã phụ tùng (KIDUCO công bố)'};
const TYPE_LABELS={
  'valve-technology':'Công nghệ van tẩy gỉ','compact-valve-system':'Cụm van tẩy gỉ gọn','energy-saving-system-concept':'Giải pháp tiết kiệm năng lượng',
  'minimum-flow-valve':'Van lưu lượng tối thiểu','selective-descaling-system':'Hệ thống tẩy gỉ chọn vùng','accumulator-descaling-system':'Hệ thống tẩy gỉ có bình tích áp',
  'direct-descaling-system':'Hệ thống tẩy gỉ bơm trực tiếp','electro-hydraulic-direct-system':'Hệ thống điện – thủy lực điều khiển trực tiếp',
  'electro-pneumatic-direct-system':'Hệ thống điện – khí nén điều khiển trực tiếp','electro-pneumatic-remote-system':'Hệ thống điện – khí nén điều khiển từ xa',
  'electrical-spray-valve-system':'Van phun điều khiển điện','pneumatic-diaphragm-spray-valve-system':'Van phun màng khí nén','pneumatic-piston-spray-valve-system':'Van phun piston khí nén',
  'flat-spray-nozzle':'Béc phun dẹt','hydraulic-valve-piston':'Piston van thủy lực','pressure-nozzle':'Béc áp lực','nozzle-head':'Đầu béc','seal-and-ring-kit':'Bộ gioăng và vòng làm kín'
};
const familyLabel=value=>FAMILY_LABELS[value]||value||'Chưa phân loại';
const levelLabel=value=>LEVEL_LABELS[value]||value||'';
const typeLabel=value=>TYPE_LABELS[value]||value||'Chưa phân loại';
const FAMILY_ORDER=Object.keys(FAMILY_LABELS),TYPE_ORDER=Object.keys(TYPE_LABELS);

// Dịch các giá trị chữ hãng công bố; giá trị không có trong bảng giữ nguyên tiếng Anh (không đoán nghĩa).
const VALUE_TEXT={
  'Compressed air':'Khí nén','Electrical only':'Chỉ dùng điện','Directly controlled':'Điều khiển trực tiếp','Remotely controlled':'Điều khiển từ xa',
  'Rolling oil':'Dầu cán','Emulsion':'Nhũ tương','Cold steel rolling':'Cán nguội thép','Hot aluminium rolling':'Cán nóng nhôm','Cold aluminium rolling':'Cán nguội nhôm',
  'Non-ferrous metal rolling':'Cán kim loại màu','Contaminated media':'Môi chất nhiễm bẩn','Heavily contaminated':'Nhiễm bẩn nặng','Metal':'Kim loại','Rubber':'Cao su',
  'High-pressure centrifugal pumps':'Bơm ly tâm cao áp','High-pressure plunger pumps':'Bơm piston cao áp','Multizonal on/off':'Bật/tắt theo nhiều vùng','Stepless':'Điều chỉnh vô cấp',
  'Tight-sealing seat valve':'Van ghế kín khít','Soft-switching spool valve':'Van con trượt chuyển mạch êm','Soft-seat technology':'Công nghệ đế mềm',
  'Anti-water-hammer design':'Thiết kế chống búa nước','Forged stainless steel':'Thép không gỉ rèn','Manual shut-off valve':'Van khóa tay','Prefilling device':'Thiết bị nạp trước',
  'High-pressure centrifugal pump':'Bơm ly tâm cao áp','Multistage orifice':'Tiết lưu nhiều cấp','Length- and pressure-variable custom design':'Thiết kế riêng theo chiều dài và áp suất',
  'Fully integrated electro-hydraulic valve technology':'Công nghệ van điện – thủy lực tích hợp hoàn toàn','Filter station':'Trạm lọc','Pump station':'Trạm bơm',
  'Min-flow valve with pressure-reducing orifice':'Van lưu lượng tối thiểu kèm tiết lưu giảm áp','Descaling valve':'Van tẩy gỉ','Descaling ramp or selective descaling':'Giàn phun tẩy gỉ hoặc tẩy gỉ chọn vùng',
  'Pump unloading valve':'Van xả tải bơm','Descaler with variable adjustment':'Bộ tẩy gỉ điều chỉnh được','Clean rolling oil':'Dầu cán sạch',
  'Extremely contaminated media':'Môi chất nhiễm bẩn rất nặng','Multistage stainless steel':'Thép không gỉ nhiều tầng (multistage)','Stable and reproducible':'Ổn định, lặp lại được',
  'Machined nozzle cover for tolerance-free positioning':'Nắp béc gia công cơ khí, định vị không dung sai',
  'Cartridge design in stainless steel; simple exchange':'Kiểu cartridge thép không gỉ, thay nhanh','0–20 %: prefilling zone':'0–20 %: vùng nạp trước',
  '21–99 %: acceleration / prefilling zone':'21–99 %: vùng tăng tốc / nạp trước','100 %: full opening':'100 %: mở hoàn toàn',
  '3-fold safety: back-up ring, gasket and installation protection in one':'An toàn 3 lớp: vòng chặn, gioăng và bảo vệ lắp đặt trong một chi tiết',
  'Valve piston arranged in flow direction, led over guide rings':'Piston van đặt theo chiều dòng chảy, dẫn hướng bằng vòng dẫn','Wear-resistant valve seat':'Đế van chịu mài mòn',
  'None (all interconnecting holes inside the forged housing)':'Không có (mọi lỗ nối nằm trong thân rèn)','More than 300 % space savings':'Tiết kiệm diện tích hơn 300 %',
  'Conventional design':'Thiết kế thông thường','Fully encapsulated nozzles':'Béc được bọc kín hoàn toàn','No welds in the impacted spray area':'Không có mối hàn trong vùng chịu tia phun',
  'Constant impact due to height adjustment':'Lực đập ổn định nhờ điều chỉnh chiều cao','Accumulator shut-off valve':'Van khóa bình tích áp',
  'High-pressure accumulator / accumulator unit':'Bình tích áp cao áp / cụm tích áp',
  'Implemented in spray bar body (fully enclosed system with separate E-chamber)':'Đặt trong thân giàn phun (hệ kín hoàn toàn, có khoang điện riêng)',
  'Placed externally in control cabinet':'Đặt bên ngoài, trong tủ điều khiển','Electric cable harness i-Con® / E-plug IP68':'Bó cáp điện i-Con® / đầu cắm E-plug IP68',
  'i-Con® electrical plug IP68':'Đầu cắm điện i-Con® IP68','Hose bundles MK7 / MK31':'Bó ống khí MK7 / MK31','Compact control cabinet':'Tủ điều khiển gọn',
  'Compact pneumatic control cabinet':'Tủ điều khiển khí nén gọn','Customer-specific':'Theo yêu cầu khách hàng','Extremely short response time':'Thời gian đáp ứng cực ngắn',
  'Filter for internal medium, e.g. 25 µm':'Lọc môi chất nội bộ, ví dụ 25 µm','Compressed air filter':'Lọc khí nén','Reliable even with large amounts of dirt':'Tin cậy ngay cả khi nhiều cặn bẩn',
  'Reliable even with largest amounts of dirt':'Tin cậy ngay cả khi rất nhiều cặn bẩn','Also available as ECO system':'Có phiên bản ECO',
  'Solid material':'Phôi đặc','Welded profile':'Thép hình hàn','Profile (semi-finished)':'Thép hình (bán thành phẩm)','Steel / stainless steel / aluminium':'Thép / thép không gỉ / nhôm',
  'Standard flange (SAE, FA, DIN-ISO, ANSI, etc.)':'Mặt bích tiêu chuẩn (SAE, FA, DIN-ISO, ANSI…)','Threads':'Ren','Hole pattern':'Mẫu lỗ bắt','Welded special solutions':'Giải pháp hàn đặc biệt',
  '1-rowed':'1 hàng','2-rowed':'2 hàng','3-rowed':'3 hàng','Liquid sensor':'Cảm biến chất lỏng','Magnetic separator':'Bộ tách từ','Cable break monitoring':'Giám sát đứt cáp',
  'Pressure measurement':'Đo áp suất','Temperature measurement':'Đo nhiệt độ','Automatic drainage':'Xả tự động','Worst case pipe filter':'Lọc đường ống dự phòng (worst case)',
  'Different spray pressures and temperatures in one multi-chamber spray bar':'Nhiều áp suất và nhiệt độ phun trên cùng một giàn nhiều khoang',
  'Kerosene':'Dầu hỏa (kerosene)','Without gaskets in dynamic areas':'Không có gioăng ở vùng chuyển động','Heavily polluted emulsion':'Nhũ tương nhiễm bẩn nặng',
  'Multi-stage stainless steel membrane as hermetic gasket':'Màng thép không gỉ nhiều tầng làm gioăng kín tuyệt đối','Compressed air / internal medium':'Khí nén / môi chất nội bộ',
  'Systems with low working pressure (spray medium)':'Hệ có áp suất làm việc thấp (môi chất phun)','Systems with low control pressure (compressed air)':'Hệ có áp suất điều khiển thấp (khí nén)',
  '≥ 25 mm at 1:1 control; variable number of rows':'≥ 25 mm khi điều khiển 1:1; số hàng thay đổi được',
  'Power':'Điện năng','Water':'Nước','Material':'Vật liệu','Current product page':'Trang sản phẩm hiện hành','Directly controlled systems':'Hệ điều khiển trực tiếp'
};
const SPEC_LABELS={
  service_life_claim_multiplier:'Tuổi thọ theo hãng (lần so với van thường)',media_condition:'Điều kiện môi chất',valve_principles:'Nguyên lý van',features:'Đặc điểm',
  body_material:'Vật liệu thân',space_requirement_claim:'Diện tích lắp đặt theo hãng',integrated_functions:'Chức năng tích hợp',design_standard:'Tiêu chuẩn thiết kế',
  published_savings_percent:'Mức tiết kiệm hãng công bố (%)',published_savings_scope:'Phạm vi tiết kiệm',referenced_rolling_lines:'Dây chuyền tham chiếu',
  protected_pump_type:'Loại bơm được bảo vệ',minimum_flow_deviation_max_percent:'Sai lệch lưu lượng tối thiểu tối đa (%)',valve_technology:'Công nghệ van',
  pressure_reduction_element:'Phần tử giảm áp',design:'Thiết kế',width_adaptive:'Thích ứng theo bề rộng phôi',control_modes:'Chế độ điều khiển',valve_integration:'Tích hợp van',
  replaceable_wear_components:'Chi tiết mòn thay được',pump_type:'Loại bơm',accumulator:'Bình tích áp',published_components:'Thành phần hệ thống',spray_medium_condition:'Điều kiện môi chất phun',
  pitch_min_exclusive_mm:'Bước van lớn hơn (mm)',switching_frequency_max_hz:'Tần số đóng cắt tối đa (Hz)',pilot_power_w:'Công suất van pilot (W)',pwm_suitable:'Dùng được điều khiển PWM',
  diaphragm_material:'Vật liệu màng',valve_ratio:'Tỷ lệ van',spray_pattern:'Kiểu tia phun',mounting_feature:'Đặc điểm lắp đặt',compatible_valve:'Dùng cho van',
  inclination_angle_deg:'Góc nghiêng (°)',connection:'Đầu nối',kit_quantity:'Số chi tiết trong bộ',materials:'Vật liệu',spray_angle_deg:'Góc phun (°)',
  flow_rate_l_min:'Lưu lượng (L/phút)',reference_pressure_bar:'Áp suất tham chiếu lưu lượng (bar)',
  // Bổ sung từ brochure Evertz 2020
  construction:'Kết cấu',opening_characteristic:'Đặc tính mở van',safety_features:'An toàn và dẫn hướng',flange_connection_points:'Số điểm nối mặt bích',
  interconnecting_piping:'Đường ống nối giữa các van',space_saving_claim:'Tiết kiệm diện tích (hãng)',illustrated_installation_length_m:'Chiều dài lắp đặt minh họa (m)',
  amortization_claim_months_max:'Thời gian hoàn vốn theo hãng (tháng, tối đa)',nozzle_protection:'Bảo vệ béc',spray_area_construction:'Kết cấu vùng phun',impact_control:'Duy trì lực đập tia',
  brochure_additional_components:'Thành phần bổ sung (brochure)',spray_valve:'Van phun dùng trong hệ',pilot_valve_location:'Vị trí van pilot',electrical_connection:'Kết nối điện',
  pneumatic_connection:'Kết nối khí nén',control_cabinet:'Tủ điều khiển',control_cabinet_protocols:'Giao thức tủ điều khiển',response:'Đáp ứng',pilot_circuit_filter:'Lọc mạch pilot',
  dirt_tolerance:'Chịu bẩn',eco_version:'Phiên bản ECO',spray_bar_body_options:'Thân giàn phun',medium_connection_options:'Kết nối môi chất',spray_bar_rows:'Số hàng béc',
  spray_valve_to_nozzle_ratios:'Tỷ lệ van phun : béc',optional_features:'Tùy chọn giàn phun',multi_chamber_design:'Thiết kế nhiều khoang',flow_rate_medium:'Môi chất ứng với lưu lượng',
  brochure_spray_media:'Môi chất phun (brochure)',dynamic_area_seals:'Gioăng vùng chuyển động',seal_principle:'Nguyên lý làm kín',brochure_control_medium:'Môi chất điều khiển (brochure)',
  suitable_for:'Phù hợp cho',pitch_min_mm:'Bước tối thiểu (mm)',pitch_condition:'Điều kiện bước'
};
function specValue(key,value){
  if(value==null||value==='')return '';
  if(typeof value==='boolean')return value?'Có':'Không';
  if(typeof value==='number')return format(value);
  if(Array.isArray(value))return value.map(item=>specValue(key,item)).join(' · ');
  if(typeof value==='object')return Object.entries(value).map(([k,v])=>`${SPEC_LABELS[k]||VALUE_TEXT[k]||k}: ${specValue(k,v)}`).join('; ');
  return VALUE_TEXT[value]||String(value);
}
const vi=values=>values.map(v=>VALUE_TEXT[v]||v);

function matchesProduct(product,state){
  const corpus=[product.name,product.brand,product.model,familyLabel(product.family),typeLabel(product.equipment_type),levelLabel(product.record_level),product.description,...product.applications,...product.nominal_sizes,...vi(product.processes),...vi(product.spray_media)].join(' ');
  if(!contains(corpus,state.query))return false;
  if(state.family&&product.family!==state.family)return false;
  if(state.level&&product.record_level!==state.level)return false;
  if(state.type&&product.equipment_type!==state.type)return false;
  if(state.size&&!product.nominal_sizes.includes(state.size))return false;
  if(state.control&&product.control_medium!==state.control)return false;
  if(state.brand&&product.brand!==state.brand)return false;
  if(state.stock&&product.stock_status!==state.stock)return false;
  return true;
}

function create({data,filters,results,announce}){
  if(!data||!Array.isArray(data.products))throw new Error('Dữ liệu thiết bị thủy lực luyện kim không hợp lệ.');
  const state={query:'',family:'',level:'',type:'',size:'',control:'',brand:'',stock:''};
  let initialized=false,active=false,compareApi=null;
  const NA='Chưa công bố';
  const listOr=(items,empty=NA)=>items&&items.length?items.join(' · '):empty;
  const statusLabel=p=>p.status==='reviewed'||p.status==='published'?'Đã đối chiếu nguồn hãng':'Cần xác minh thêm';
  const countBy=(key,value)=>data.products.filter(p=>p[key]===value).length;
  const isPart=p=>p.record_level==='part-number';
  // Thông số nổi bật trên thẻ: lấy 3 giá trị đầu tiên hãng/KIDUCO có công bố, theo thứ tự ưu tiên.
  function keyFacts(p){
    const s=p.spec,facts=[];
    const add=(label,value)=>{if(value!==''&&value!=null&&facts.length<3)facts.push([label,value]);};
    add('Cỡ van',p.nominal_sizes.join(' · '));
    add('Điều khiển',[specValue('',p.control_medium),...vi(p.activation)].filter(Boolean).join(' · '));
    add('Đầu nối',s.connection);
    add('Góc nghiêng',finite(s.inclination_angle_deg)?`${format(s.inclination_angle_deg)}°`:'');
    add('Góc phun',finite(s.spray_angle_deg)?`${format(s.spray_angle_deg)}°`:'');
    add('Lưu lượng',finite(s.flow_rate_l_min)?`${format(s.flow_rate_l_min)} L/phút${finite(s.reference_pressure_bar)?` @ ${format(s.reference_pressure_bar)} bar`:''}`:'');
    add('Dùng cho van',s.compatible_valve);
    add('Môi chất',vi(p.spray_media).join(' · '));
    add('Quá trình cán',vi(p.processes).join(' · '));
    add('Tuổi thọ (hãng)',finite(s.service_life_claim_multiplier)?`${format(s.service_life_claim_multiplier)} lần`:'');
    add('Tiết kiệm (hãng)',finite(s.published_savings_percent)?`đến ${format(s.published_savings_percent)}%`:'');
    add('Loại bơm',specValue('',s.pump_type));
    add('Chế độ',specValue('',s.control_modes));
    add('Công nghệ van',specValue('',s.valve_technology));
    add('Ứng dụng',p.applications[0]);
    return facts;
  }

  function select(id,label,options,value,empty='Tất cả'){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><select id="${id}"><option value="">${esc(empty)}</option>${options.map(option=>`<option value="${esc(option.value??option)}"${String(value)===String(option.value??option)?' selected':''}>${esc(option.label??option)}</option>`).join('')}</select></label>`;
  }
  function renderFilters(){
    const mobile=typeof root.matchMedia==='function'&&root.matchMedia('(max-width: 700px)').matches;
    const families=FAMILY_ORDER.filter(f=>countBy('family',f)).map(f=>({value:f,label:`${familyLabel(f)} (${countBy('family',f)})`}));
    const levels=Object.keys(LEVEL_LABELS).filter(l=>countBy('record_level',l)).map(l=>({value:l,label:`${levelLabel(l)} (${countBy('record_level',l)})`}));
    const pool=data.products.filter(p=>(!state.family||p.family===state.family)&&(!state.level||p.record_level===state.level));
    const types=TYPE_ORDER.filter(t=>pool.some(p=>p.equipment_type===t)).map(t=>({value:t,label:`${typeLabel(t)} (${pool.filter(p=>p.equipment_type===t).length})`}));
    const sizes=[...new Set(data.products.flatMap(p=>p.nominal_sizes))].sort((a,b)=>Number(a.replace(/\D+/g,''))-Number(b.replace(/\D+/g,'')));
    const controls=[...new Set(data.products.map(p=>p.control_medium).filter(Boolean))].map(c=>({value:c,label:VALUE_TEXT[c]||c}));
    filters.innerHTML=`<details class="gland-filter-disclosure"${mobile?'':' open'}>
      <summary><span><strong>Bộ lọc kỹ thuật</strong><small>Ứng dụng, chủng loại, cỡ van và cách điều khiển theo nguồn hãng</small></span><span class="gland-filter-chevron" aria-hidden="true"></span></summary>
      <div class="gland-filter-body">
        <form id="hydraulicsFilterForm" class="gland-filter-grid" autocomplete="off">
          <p class="criteria-group-title">Điều kiện lựa chọn</p>
          ${select('hydraulicsFamily','Ứng dụng',families,state.family,'Tất cả ứng dụng')}
          ${select('hydraulicsLevel','Mức dữ liệu',levels,state.level,'Hệ thống và phụ tùng')}
          ${select('hydraulicsType','Chủng loại',types,state.type,'Tất cả chủng loại')}
          ${select('hydraulicsSize','Cỡ van (DN)',sizes,state.size,'Tất cả cỡ')}
          ${select('hydraulicsControl','Cách điều khiển van',controls,state.control,'Tất cả')}
          <p class="criteria-group-title">Hãng và tồn kho</p>
          ${select('hydraulicsBrand','Hãng sản xuất',[...new Set(data.products.map(p=>p.brand))],state.brand,`Tất cả hãng (${data.products.length})`)}
          ${select('hydraulicsStock','Tình trạng tồn kho',[{value:'Chưa xác nhận tồn kho',label:'Chưa xác nhận tồn kho'}],state.stock,'Tất cả tình trạng')}
        </form>
        <button type="button" class="gland-reset" data-hydraulics-reset>Đặt lại bộ lọc</button>
      </div>
    </details>`;
  }

  // Ảnh thật (database: images). Chưa có ảnh thì để trống, không vẽ thay.
  const photo=p=>p.image?`<img class="seal-photo" src="${esc(p.image)}" alt="Ảnh ${esc(p.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`:'<span class="gland-photo-empty" aria-hidden="true"></span>';
  const limit=(label,value)=>`<span class="limit-row"><span class="limit-lbl">${esc(label)}:</span><strong>${esc(value)}</strong></span>`;
  function renderCard(p){
    const tags=[typeLabel(p.equipment_type),isPart(p)?'Mã phụ tùng':'Dòng chính hãng'];
    return `<article class="material-card nozzle-card hydraulics-card" data-product-id="${esc(p.id)}">
      <button type="button" class="material-image" data-hydraulics-detail="${esc(p.id)}" aria-label="Xem chi tiết ${esc(p.name)}">${photo(p)}</button>
      <div class="card-content">
        <div class="product-brand-row"><div class="product-brand">${esc(p.brand)} · ${esc(familyLabel(p.family))}</div><span class="stock-badge stock-unknown">${esc(p.stock_status)}</span></div>
        <h3><button type="button" data-hydraulics-detail="${esc(p.id)}">${esc(p.name)}</button></h3>
        <div class="structure-tags">${tags.map(value=>`<span class="structure-tag">${esc(value)}</span>`).join('')}</div>
        <div class="garlock-limits nozzle-limits">${keyFacts(p).map(([l,v])=>limit(l,v)).join('')}</div>
      </div>
      <div class="card-actions"></div>
    </article>`;
  }
  function renderShell(cardsHtml,n){
    results.innerHTML=`<div class="results-header-container nozzle-tools"><div class="catalog-tools"><label for="hydraulicsSearch">Tìm thiết bị Evertz</label><div class="search-input-wrap"><svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg><input id="hydraulicsSearch" type="search" placeholder="Tìm HP², Coolectro, Phragmspray, HE011628..." value="${esc(state.query)}"></div><div class="matched-criteria-badge"><span class="matched-badge-text">Dòng phù hợp:</span><strong class="matched-badge-count" id="hydraulicsResultCount">${n}</strong></div></div></div>
      <div class="materials-scroll-pane">
        <div class="gland-safety-note"><strong>Lưu ý:</strong> mã phụ tùng (HE…, HV…, SD…) lấy thông số từ danh sách KIDUCO công bố, chưa có datasheet riêng của Evertz — cần Evertz xác nhận trước khi chọn hàng. Các con số "tuổi thọ / tiết kiệm" là tuyên bố so sánh của hãng. Dữ liệu đang chờ kỹ thuật KIDUCO duyệt.</div>
        <div id="hydraulicsCards" class="material-grid nozzle-grid">${cardsHtml}</div>
        <div id="hydraulicsEmpty" class="empty-state"${n?' hidden':''}><h3>Không có thiết bị phù hợp</h3><p>Hãy bỏ bớt điều kiện lọc cỡ van hoặc cách điều khiển.</p><button type="button" class="primary-button" data-hydraulics-reset>Đặt lại bộ lọc</button></div>
      </div>
      <dialog id="hydraulicsDetailDialog" class="detail-dialog hydraulics-detail-dialog" aria-labelledby="hydraulicsDetailTitle"><div id="hydraulicsDetailContent"></div></dialog>`;
  }
  function render(){
    const matched=data.products.filter(p=>matchesProduct(p,state));
    const cardsHtml=matched.map(renderCard).join('');
    const cards=results.querySelector?.('#hydraulicsCards');
    if(!cards)renderShell(cardsHtml,matched.length);
    else{cards.innerHTML=cardsHtml;results.querySelector('#hydraulicsResultCount').textContent=matched.length;results.querySelector('#hydraulicsEmpty').hidden=!!matched.length;}
    compareApi?.enhance();
    announce?.(`${matched.length} / ${data.products.length} thiết bị Evertz phù hợp.`);
  }

  const table=rows=>`<table><tbody>${rows.map(([label,value])=>`<tr><th>${esc(label)}</th><td>${esc(value)}</td></tr>`).join('')}</tbody></table>`;
  const section=(number,title,body,open)=>`<details class="profile-section-card"${open?' open':''}><summary><span class="ps-number">${number}</span>${esc(title)}</summary><div class="ps-body">${body}</div></details>`;
  function specRows(p){
    const rows=[];
    if(p.nominal_sizes.length)rows.push(['Cỡ van (DN)',p.nominal_sizes.join(' · ')]);
    if(p.control_medium)rows.push(['Môi chất điều khiển',specValue('',p.control_medium)]);
    if(p.activation.length)rows.push(['Kiểu điều khiển',vi(p.activation).join(' · ')]);
    if(p.spray_media.length)rows.push(['Môi chất phun',vi(p.spray_media).join(' · ')]);
    if(p.processes.length)rows.push(['Quá trình cán',vi(p.processes).join(' · ')]);
    for(const [key,value] of Object.entries(p.spec)){const text=specValue(key,value);if(text!=='')rows.push([SPEC_LABELS[key]||key,text]);}
    return rows;
  }
  const limitsTable=p=>p.limits.length?`<div class="wide-table-wrap"><table class="oxygen-config-table"><thead><tr><th>Nguồn</th><th>Bước van lớn hơn (mm)</th><th>Tần số đóng cắt tối đa (Hz)</th><th>Áp dụng cho</th></tr></thead><tbody>${p.limits.map(r=>`<tr><td>${esc(sourceLabel(r.source))}</td><td>${esc(finite(r.pitch_min_exclusive_mm)?format(r.pitch_min_exclusive_mm):'—')}</td><td>${esc(finite(r.switching_frequency_max_hz)?format(r.switching_frequency_max_hz):'—')}</td><td>${esc(VALUE_TEXT[r.qualifier]||r.qualifier||'—')}</td></tr>`).join('')}</tbody></table></div>`:'';
  // Dự án tham chiếu hãng công bố: chỉ hiện cột có dữ liệu.
  const REF_COLUMNS=[['customer','Dự án / khách hàng'],['country','Quốc gia'],['application','Ứng dụng'],['design_pressure','Áp suất thiết kế'],['working_pressure_bar','Áp suất làm việc (bar)'],['accumulator_capacity_l','Bình tích áp (l)'],['spray_valve','Van phun'],['pitch_mm','Bước van (mm)'],['page','Trang brochure']];
  const COUNTRY={Germany:'Đức',USA:'Mỹ',Netherlands:'Hà Lan',Thailand:'Thái Lan',China:'Trung Quốc',Croatia:'Croatia',Vietnam:'Việt Nam'};
  const refCell=(key,value)=>value==null||value===''?'—':key==='country'?(COUNTRY[value]||value):Array.isArray(value)?value.map(v=>typeof v==='number'?format(v):v).join(' / '):typeof value==='number'?format(value):String(value);
  function referencesTable(p){
    if(!p.references.length)return '';
    const cols=REF_COLUMNS.filter(([key])=>p.references.some(r=>r[key]!=null&&r[key]!==''));
    return `<div class="wide-table-wrap"><table class="oxygen-config-table reference-table"><thead><tr>${cols.map(([,label])=>`<th>${esc(label)}</th>`).join('')}</tr></thead><tbody>${p.references.map(r=>`<tr>${cols.map(([key])=>`<td>${esc(refCell(key,r[key]))}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="detail-note">Ví dụ áp dụng do Evertz công bố trong brochure 2020; áp suất là của từng dự án, không phải giới hạn sản phẩm.</p>`;
  }
  const referenceLines=p=>p.references.map(r=>[r.customer,COUNTRY[r.country]||r.country,r.design_pressure,r.working_pressure_bar?`${r.working_pressure_bar.join(' / ')} bar`:'',r.spray_valve,r.pitch_mm?`bước ${r.pitch_mm.join(' / ')} mm`:''].filter(Boolean).join(' · '));
  const sourceLabel=s=>VALUE_TEXT[s]||String(s).replace(/^2020 product brochure, printed page (\d+)$/,'Brochure 2020, trang $1');
  const limitLines=p=>p.limits.map(r=>`${sourceLabel(r.source)}: ${[finite(r.pitch_min_exclusive_mm)?`bước > ${format(r.pitch_min_exclusive_mm)} mm`:'',finite(r.switching_frequency_max_hz)?`đến ${format(r.switching_frequency_max_hz)} Hz`:''].filter(Boolean).join(', ')}`);
  function renderDetail(p){
    const sources=p.sources.filter(s=>/^https?:\/\//.test(s.url||''));
    const maker=sources.find(s=>/evertz-hydro\.com/.test(s.url));
    const ordered=maker?[maker,...sources.filter(s=>s!==maker)]:sources;
    const docs=ordered.map((s,i)=>`<a class="${i===0?'primary-button':'secondary-button'}" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.title)}">${/evertz-hydro\.com/.test(s.url)?(i===0?'Trang sản phẩm của hãng':'Tài liệu hãng'):'Nguồn KIDUCO'} ↗</a>`).join('');
    let n=0;
    return `<div class="detail-top">
        <div class="modal-heading"><div><div class="eyebrow">${esc(`${familyLabel(p.family)} / ${p.brand}`.toUpperCase())}</div><h2 id="hydraulicsDetailTitle">${esc(p.name)}</h2></div><button type="button" class="icon-button" data-hydraulics-close aria-label="Đóng">×</button></div>
        <div class="detail-subtitle">${esc(p.model)} <span class="footer-divider">/</span> ${esc(typeLabel(p.equipment_type))} <span class="footer-divider">/</span> ${esc(p.stock_status)}</div>
      </div>
      <div class="detail-layout">
        <aside class="detail-sidebar">
          <div class="detail-sidebar-image">${photo(p)}</div>
          ${docs}
          <button type="button" class="sidebar-link" data-hydraulics-copy="${esc(p.name)}">Sao chép tên sản phẩm</button>
          <small>Tài liệu mở từ website. Cần kết nối mạng.</small>
        </aside>
        <section class="detail-main-content">
          ${section(++n,'Nhận dạng',table([['Hãng sản xuất',p.brand],['Ứng dụng',familyLabel(p.family)],['Chủng loại',typeLabel(p.equipment_type)],['Mức dữ liệu',levelLabel(p.record_level)],['Model / mã',p.model],['Mô tả',p.description||NA],['Tình trạng tồn kho',p.stock_status],['Trạng thái dữ liệu',statusLabel(p)]]),true)}
          ${section(++n,'Thông số kỹ thuật',specRows(p).length?table(specRows(p)):`<p class="detail-note">Nguồn chưa công bố thông số kỹ thuật cho mục này.</p>`,true)}
          ${p.limits.length?section(++n,'Giới hạn hãng công bố theo từng nguồn',limitsTable(p),true):''}
          ${p.references.length?section(++n,'Dự án tham chiếu của hãng',referencesTable(p),true):''}
          ${section(++n,'Ứng dụng và ghi chú',table([['Ứng dụng',listOr(p.applications)]])+p.notes.map(note=>`<p class="detail-note">${esc(note)}</p>`).join(''),true)}
          ${section(++n,'Nguồn dữ liệu',`<ul class="gland-source-list">${ordered.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}${s.page?` (trang ${esc(s.page)})`:''} ↗</a>${s.notes?`<br><small>${esc(s.notes)}</small>`:''}</li>`).join('')}</ul>`,false)}
        </section>
      </div>`;
  }
  function openDetail(id){
    const p=data.products.find(item=>item.id===id);const dialog=results.querySelector?.('#hydraulicsDetailDialog');const content=results.querySelector?.('#hydraulicsDetailContent');
    if(!p||!dialog||!content)return;content.innerHTML=renderDetail(p);dialog.showModal();
  }
  function reset(){Object.keys(state).forEach(key=>state[key]='');const search=results.querySelector?.('#hydraulicsSearch');if(search)search.value='';renderFilters();render();}
  function updateFromControl(target){
    const map={hydraulicsSearch:'query',hydraulicsFamily:'family',hydraulicsLevel:'level',hydraulicsType:'type',hydraulicsSize:'size',hydraulicsControl:'control',hydraulicsBrand:'brand',hydraulicsStock:'stock'};
    const key=map[target.id];if(!key||state[key]===target.value)return;state[key]=target.value;
    // Đổi ứng dụng/mức dữ liệu thì danh sách chủng loại phụ thuộc phải dựng lại.
    if(key==='family'||key==='level'){state.type='';renderFilters();}
    render();
  }
  function initialize(){
    if(initialized)return;initialized=true;
    results.addEventListener?.('error',event=>{const img=event.target;if(img?.matches?.('img.seal-photo'))img.outerHTML='<span class="gland-photo-empty" aria-hidden="true" data-photo-failed="true"></span>';},true);
    results.addEventListener?.('input',event=>{if(event.target.id==='hydraulicsSearch')updateFromControl(event.target);});
    filters.addEventListener?.('input',event=>updateFromControl(event.target));
    filters.addEventListener?.('change',event=>updateFromControl(event.target));
    filters.addEventListener?.('click',event=>{if(event.target.closest?.('[data-hydraulics-reset]'))reset();});
    results.addEventListener?.('click',async event=>{
      const detail=event.target.closest?.('[data-hydraulics-detail]');if(detail){openDetail(detail.dataset.hydraulicsDetail);return;}
      const copy=event.target.closest?.('[data-hydraulics-copy]');if(copy){try{await navigator.clipboard.writeText(copy.dataset.hydraulicsCopy);announce?.('Đã sao chép tên sản phẩm.');}catch{announce?.('Không thể sao chép tự động.');}return;}
      if(event.target.closest?.('[data-hydraulics-reset]')){reset();return;}
      if(event.target.closest?.('[data-hydraulics-close]'))results.querySelector?.('#hydraulicsDetailDialog')?.close();
    });
  }
  // So sánh theo khuôn chung (app/product-compare.js + app/compare-table.js)
  function attachCompare(){
    compareApi=root.UniversalProductCompare?.attach({key:'hydraulics',root:results,cards:'#hydraulicsCards',products:data.products,title:'So sánh thiết bị thủy lực luyện kim',name:p=>p.name,brand:p=>p.brand,
      image:p=>p.image?`<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">`:'',
      sections:[
        {title:'Nhận dạng',rows:[['Hãng sản xuất',p=>p.brand],['Ứng dụng',p=>familyLabel(p.family)],['Chủng loại',p=>typeLabel(p.equipment_type)],['Mức dữ liệu',p=>levelLabel(p.record_level)],['Model / mã',p=>p.model],['Tình trạng tồn kho',p=>p.stock_status],['Trạng thái dữ liệu',statusLabel]]},
        {title:'Thông số chính',rows:[['Cỡ van (DN)',p=>listOr(p.nominal_sizes,'—')],['Môi chất điều khiển',p=>specValue('',p.control_medium)||'—'],['Kiểu điều khiển',p=>listOr(vi(p.activation),'—')],['Môi chất phun',p=>listOr(vi(p.spray_media),'—')],['Quá trình cán',p=>listOr(vi(p.processes),'—')],['Giới hạn theo nguồn',p=>listOr(limitLines(p),'—')]]},
        {title:'Ứng dụng',rows:[['Ứng dụng',p=>listOr(p.applications)]]}],
      extra:p=>[['Mô tả',p.description],...Object.entries(p.spec).map(([k,v])=>[SPEC_LABELS[k]||k,specValue(k,v)]).filter(([,v])=>v!==''),['Dự án tham chiếu của hãng',referenceLines(p),{lines:true}],['Tài liệu',root.CompareTable.links(p.sources),{html:true}],['Ghi chú',p.notes,{lines:true}]],
      announce})||null;
  }
  return {catalog:data,activate(){initialize();active=true;renderFilters();render();if(!compareApi)attachCompare();/* gắn sau lần vẽ khung đầu tiên, để khay so sánh không bị xóa */},deactivate(){active=false;compareApi?.close();const d=results.querySelector?.('#hydraulicsDetailDialog');if(d?.open)d.close();},reset,get active(){return active;}};
}

root.SteelHydraulicsFinder={create,matchesProduct,familyLabel,typeLabel,specValue};
})(typeof window!=='undefined'?window:globalThis);
