(function(root){'use strict';
/*
 * Dòng "Màng cao su kỹ thuật / màng bơm" (INEM + Garlock). Dữ liệu: window.RUBBER_DIAPHRAGM_DATA (sinh bởi tools/build-rubber-diaphragm-data.js).
 * Khuôn giống các dòng khác: cột tiêu chí, thẻ material-card, hộp chi tiết detail-dialog (nút PDF tự gắn), so sánh dùng chung.
 * Điểm riêng: tra mã màng bơm Garlock ONE-UP / GYLON ONE-UP theo hãng + model bơm (catalogue DIA 6-3, 2020), giữ nguyên chuỗi catalogue
 * (PA…/GY…, "Call Garlock", "N/A", "TBD"). Hãng bơm chỉ là thông tin tương thích, không phải hãng sản phẩm.
 */
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const norm=value=>String(value??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const contains=(value,query)=>!query||norm(value).includes(norm(query));

const KIND_LABELS={'formed-diaphragm':'Màng định hình theo bản vẽ (INEM)','pump-diaphragm':'Màng bơm màng AODD (tra theo bơm)','sheet-material':'Tấm vật liệu làm màng','ptfe-material':'Vật liệu màng PTFE'};
const kindLabel=v=>KIND_LABELS[v]||v||'Khác';
const BACKINGS=[['neoprene','Neoprene'],['epdm','EPDM'],['viton','Viton'],['extraAbrasiveNeoprene','Neoprene chịu mài mòn'],['ptfe100PercentNoRubber','PTFE 100%']];
const backingLabel=k=>(BACKINGS.find(b=>b[0]===k)||[k,k])[1];
const hasCode=v=>/\b(PA|GY)\d{3,}/.test(String(v||''));
// Bản dịch hiển thị (database/catalogs/industrial/rubber-diaphragm/translations.vi.json). ORIGINAL=true khi người dùng bấm "Xem nguyên văn" trong hộp chi tiết.
let DICT={},ORIGINAL=false;
const tr=s=>typeof s==='string'&&!ORIGINAL&&DICT[s.trim()]?DICT[s.trim()]:s;

// Nhãn tiếng Việt cho khóa thông số; khóa không có trong bảng → tên khóa dễ đọc (không đoán nghĩa). Giá trị giữ nguyên chữ của nguồn.
const LABELS={
  publishedCharacteristics:'Đặc điểm hãng công bố',publishedCharacteristic:'Đặc điểm hãng công bố',mounting:'Cách lắp',construction:'Kết cấu',hardness:'Độ cứng',
  temperatureRange:'Dải nhiệt độ',publishedThicknessRange:'Dải chiều dày công bố',forms:'Dạng cung cấp',mediaUse:'Môi chất sử dụng',compliances:'Tuân thủ',
  composition:'Thành phần',color:'Màu',fluidServices:'Môi chất phù hợp',publishedMaterialMaximums:'Giới hạn vật liệu công bố',temperature:'Nhiệt độ',pressure:'Áp suất',
  flammability:'Tính cháy',bacterialGrowth:'Phát triển vi khuẩn',certifications:'Chứng nhận',diaphragmWarning:'Cảnh báo khi dùng làm màng',chemicalResistance:'Kháng hóa chất',
  fieldServiceLife:'Tuổi thọ thực tế',physiologicalSafety:'An toàn sinh lý',installation:'Lắp đặt',temperatureEvidence:'Nhiệt độ theo từng tài liệu',
  '2015AndEuBrochureRangesC':'Brochure 2015 / EU (°C)','2020NorthAmericaCatalogueRangesC':'Catalogue Bắc Mỹ 2020 (°C)',operatingWarning:'Cảnh báo vận hành',atexScope:'Phạm vi ATEX',
  euBrochure:'Brochure EU',legacyPageAndKiduco:'Trang cũ Garlock & KIDUCO',northAmericaBackingGraph:'Đồ thị lớp lót Bắc Mỹ',cipSipMaximum:'Tối đa khi CIP/SIP',
  temperatureMinimum:'Nhiệt độ tối thiểu',temperatureMaximum:'Nhiệt độ tối đa',serviceRestriction:'Hạn chế sử dụng',value:'Giá trị',unit:'Đơn vị',dataScope:'Phạm vi dữ liệu'
};
const humanize=key=>LABELS[key]||String(key).replace(/_/g,' ');
// Đối tượng {value, unit, dataScope}: một ô "giá trị đơn vị — phạm vi dữ liệu".
const isValueObj=v=>v&&typeof v==='object'&&!Array.isArray(v)&&'value' in v&&Object.keys(v).every(k=>['value','unit','dataScope'].includes(k));
function text(value){
  if(value==null||value==='')return '';
  if(typeof value==='boolean')return value?'Có':'Không';
  if(isValueObj(value))return `${text(value.value)}${value.unit?` ${tr(value.unit)}`:''}${value.dataScope?` (${tr(value.dataScope)})`:''}`;
  if(Array.isArray(value))return value.map(item=>item&&typeof item==='object'?inline(item):text(item)).join(' · ');
  if(typeof value==='object')return inline(value);
  return tr(String(value));
}
const inline=obj=>Object.entries(obj).map(([k,v])=>`${humanize(k)}: ${text(v)}`).join('; ');
function flatten(obj,prefix=''){
  const rows=[];
  for(const [key,value] of Object.entries(obj||{})){
    const label=prefix?`${prefix} › ${humanize(key)}`:humanize(key);
    if(value&&typeof value==='object'&&!Array.isArray(value)&&!isValueObj(value))rows.push(...flatten(value,label));
    else if(Array.isArray(value)&&value.every(v=>typeof v!=='object')){const t=value.map(text).filter(Boolean).join('\n');if(t)rows.push([label,t]);}
    else{const t=text(value);if(t!=='')rows.push([label,t]);}
  }
  return rows;
}
const plain=v=>isValueObj(v)?`${text(v.value)}${v.unit?` ${tr(v.unit)}`:''}`:text(v);
const CARD_KEYS=['temperatureRange','temperatureMinimum','temperatureMaximum','hardness','publishedThicknessRange','composition','mounting'];

function matchesProduct(product,state,pumpMatchIds){
  const corpus=[product.name,product.brand,product.model,product.description,kindLabel(product.kind),...product.applications,...product.applications.map(tr),...product.tables.flatMap(t=>t.rows.map(r=>r[0]))].join(' ');
  if(!contains(corpus,state.query))return false;
  if(state.kind&&product.kind!==state.kind)return false;
  if(state.brand&&product.brand!==state.brand)return false;
  if(state.stock&&product.stock_status!==state.stock)return false;
  if(pumpMatchIds&&!product.pump_row_ids.some(id=>pumpMatchIds.has(id)))return false;
  return true;
}
// Lọc dòng tra mã: hãng bơm, model bơm (chứa chuỗi), lớp lót có mã đặt hàng công bố, chỉ mã GY (GYLON ONE-UP).
function matchPumpRows(rows,state){
  return rows.filter(r=>{
    if(state.pump&&r.pump!==state.pump)return false;
    if(state.pumpModel&&!contains([r.model,r.model_code,r.section,r.group].join(' '),state.pumpModel))return false;
    if(state.backing&&!hasCode(r.backings[state.backing]))return false;
    if(state.fda&&!r.gylon)return false;
    return true;
  });
}

function create({data,filters,results,announce}){
  if(!data||!Array.isArray(data.products))throw new Error('Dữ liệu màng cao su không hợp lệ.');
  DICT=data.translations||{};
  const state={query:'',kind:'',brand:'',stock:'',pump:'',pumpModel:'',backing:'',fda:''};
  let initialized=false,active=false,compareApi=null;
  const NA='Chưa công bố';
  const listOr=(items,empty=NA)=>items&&items.length?items.join(' · '):empty;
  const statusLabel=p=>p.status==='reviewed'||p.status==='published'?'Đã đối chiếu nguồn hãng':'Cần xác minh thêm';
  const pumpActive=()=>!!(state.pump||state.pumpModel||state.backing||state.fda);
  const pumps=[...new Set(data.pump_rows.map(r=>r.pump))].sort();
  function keyFacts(p){
    const facts=[];
    if(p.pump_row_ids.length)facts.push(['Tra mã theo bơm',`${p.pump_row_ids.length} dòng · ${p.compatible_pumps.length} hãng bơm`]);
    for(const key of CARD_KEYS){if(facts.length>=3)break;const v=p.spec[key];if(v==null||v==='')continue;const t=plain(v);if(t&&t.length<=90)facts.push([humanize(key),t]);}
    if(facts.length<3&&p.tables.length)facts.push(['Bảng catalogue',p.tables.map(t=>`${t.rows.length} dòng`).join(' + ')]);
    const ch=p.spec.publishedCharacteristics||p.spec.publishedCharacteristic;
    if(facts.length<3&&ch)facts.push(['Đặc điểm',(Array.isArray(ch)?ch.slice(0,2):[ch]).map(tr).join(' · ')]);
    return facts.slice(0,3);
  }

  function select(id,label,options,value,empty){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><select id="${id}"><option value="">${esc(empty)}</option>${options.map(option=>`<option value="${esc(option.value??option)}"${String(value)===String(option.value??option)?' selected':''}>${esc(option.label??option)}</option>`).join('')}</select></label>`;
  }
  function renderFilters(){
    const mobile=typeof root.matchMedia==='function'&&root.matchMedia('(max-width: 700px)').matches;
    const count=(k,v)=>data.products.filter(p=>p[k]===v).length;
    const kinds=Object.keys(KIND_LABELS).filter(k=>count('kind',k)).map(k=>({value:k,label:`${kindLabel(k)} (${count('kind',k)})`}));
    const pumpOpts=pumps.map(m=>({value:m,label:`${m} (${data.pump_rows.filter(r=>r.pump===m).length})`}));
    filters.innerHTML=`<details class="gland-filter-disclosure"${mobile?'':' open'}>
      <summary><span><strong>Bộ lọc kỹ thuật</strong><small>Tra màng bơm theo bơm, loại màng, hãng</small></span><span class="gland-filter-chevron" aria-hidden="true"></span></summary>
      <div class="gland-filter-body">
        <form id="diaphragmFilterForm" class="gland-filter-grid" autocomplete="off">
          <p class="criteria-group-title">Tra màng bơm theo bơm (Garlock ONE-UP)</p>
          ${select('diaphragmPump','Hãng bơm',pumpOpts,state.pump,'Tất cả hãng bơm')}
          <label class="gland-field" for="diaphragmPumpModel"><span>Model / nhóm bơm</span><input id="diaphragmPumpModel" type="search" placeholder="vd. P400, 1&quot;, NDP-25" value="${esc(state.pumpModel)}"></label>
          ${select('diaphragmBacking','Lớp lót có mã đặt hàng',BACKINGS.map(([v,l])=>({value:v,label:l})),state.backing,'Không yêu cầu')}
          ${select('diaphragmFda','Yêu cầu thực phẩm / dược',[{value:'gy',label:'Chỉ mã GY (GYLON ONE-UP, FDA)'}],state.fda,'Không yêu cầu')}
          <p class="criteria-group-title">Loại màng và hãng</p>
          ${select('diaphragmKind','Loại sản phẩm',kinds,state.kind,'Tất cả loại')}
          ${select('diaphragmBrand','Hãng sản xuất',[...new Set(data.products.map(p=>p.brand))],state.brand,`Tất cả hãng (${data.products.length})`)}
          ${select('diaphragmStock','Tình trạng tồn kho',[{value:'Chưa xác nhận tồn kho',label:'Chưa xác nhận tồn kho'}],state.stock,'Tất cả tình trạng')}
        </form>
        <button type="button" class="gland-reset" data-diaphragm-reset>Đặt lại bộ lọc</button>
      </div>
    </details>`;
  }

  const photo=p=>p.image?`<img class="seal-photo" src="${esc(p.image)}" alt="Ảnh ${esc(p.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`:'<span class="gland-photo-empty" aria-hidden="true"></span>';
  const limit=(label,value)=>`<span class="limit-row"><span class="limit-lbl">${esc(label)}:</span><strong>${esc(value)}</strong></span>`;
  function renderCard(p){
    return `<article class="material-card nozzle-card diaphragm-card" data-product-id="${esc(p.id)}">
      <button type="button" class="material-image" data-diaphragm-detail="${esc(p.id)}" aria-label="Xem chi tiết ${esc(p.name)}">${photo(p)}</button>
      <div class="card-content">
        <div class="product-brand-row"><div class="product-brand">${esc(p.brand)} · ${esc(kindLabel(p.kind))}</div><span class="stock-badge stock-unknown">${esc(p.stock_status)}</span></div>
        <h3><button type="button" data-diaphragm-detail="${esc(p.id)}">${esc(p.name)}</button></h3>
        <div class="structure-tags"><span class="structure-tag">${esc(kindLabel(p.kind))}</span>${p.conflicts.length?'<span class="structure-tag">Có chênh lệch nguồn</span>':''}</div>
        <div class="garlock-limits nozzle-limits">${keyFacts(p).map(([l,v])=>limit(l,v)).join('')}</div>
      </div>
      <div class="card-actions"></div>
    </article>`;
  }
  const cell=v=>v==null||v===''?'<span class="detail-note">—</span>':esc(v);
  function pumpTable(rows,highlight){
    return `<div class="wide-table-wrap"><table class="cable-config-table diaphragm-pump-table"><thead><tr><th>Hãng bơm</th><th>Nhóm / dòng</th><th>Model bơm</th><th>Cửa xả</th>${BACKINGS.map(([k,l])=>`<th${k===highlight?' class="is-highlight"':''}>${esc(l)}</th>`).join('')}<th>Trang</th></tr></thead><tbody>${rows.map(r=>`<tr data-pump-row="${esc(r.id)}"><td>${esc(r.pump)}</td><td>${cell([r.section,r.group&&r.group!=='*'?`nhóm ${r.group}`:r.group].filter(Boolean).join(' · '))}</td><td>${cell([r.model_code,r.model].filter(Boolean).join(' — '))}</td><td>${cell(r.outlet)}</td>${BACKINGS.map(([k])=>`<td${k===highlight?' class="is-highlight"':''}>${hasCode(r.backings[k])?`<strong>${esc(r.backings[k])}</strong>`:cell(tr(r.backings[k]))}</td>`).join('')}<td>${esc(r.page)}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function dimensionBlock(rows){
    const keys=[...new Set(rows.map(r=>`${r.pump}|${r.group}`))];
    const dims=data.dimension_rows.filter(d=>keys.includes(`${d.pump}|${d.group}`));
    if(!dims.length)return '';
    return `<h4>Kích thước màng theo nhóm (catalogue)</h4>${dims.map(d=>`<div class="wide-table-wrap"><table class="cable-config-table"><thead><tr><th>Hãng bơm</th>${d.columns.map(c=>`<th>${esc(tr(c))}</th>`).join('')}<th>Trang</th></tr></thead><tbody><tr><td>${esc(d.pump)}</td>${d.values.map(v=>`<td>${cell(tr(v))}</td>`).join('')}<td>${esc(d.page)}</td></tr></tbody></table></div>`).join('')}`;
  }
  function pumpPanel(rows){
    if(!pumpActive())return '';
    const shown=rows.slice(0,80);
    const notes=state.pump?data.page_notes.filter(n=>n.pump===state.pump).flatMap(n=>n.facts):[];
    return `<section class="diaphragm-pump-lookup" aria-labelledby="diaphragmPumpTitle"><h3 id="diaphragmPumpTitle">Mã màng bơm Garlock ONE-UP theo bơm: ${rows.length} dòng</h3>
      <p class="detail-note">Theo ${esc(data.ordering_source?.title||'catalogue Garlock')} (trang ${esc(data.ordering_source?.pages||'')}). Mã <strong>PA…</strong> = ONE-UP công nghiệp, <strong>GY…</strong> = GYLON ONE-UP (catalogue ghi phù hợp FDA). "Call Garlock", "N/A", "TBD" giữ nguyên như catalogue — không có nghĩa là có sẵn hàng. Cần đối chiếu model, nhóm và kích thước màng thực tế trước khi đặt.</p>
      ${notes.length?`<ul class="detail-note">${notes.map(f=>`<li>${esc(tr(f))}</li>`).join('')}</ul>`:''}
      ${rows.length?pumpTable(shown,state.backing):'<p class="detail-note">Không có dòng nào khớp điều kiện tra.</p>'}
      ${rows.length>shown.length?`<p class="detail-note">Đang hiện ${shown.length} / ${rows.length} dòng — chọn hãng bơm hoặc nhập model để thu hẹp.</p>`:''}
      ${state.pump&&rows.length?dimensionBlock(shown):''}
    </section>`;
  }
  function renderShell(){
    results.innerHTML=`<div class="results-header-container nozzle-tools"><div class="catalog-tools"><label for="diaphragmSearch">Tìm màng / vật liệu màng</label><div class="search-input-wrap"><svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg><input id="diaphragmSearch" type="search" placeholder="Tìm ONE-UP, GYLON, 8798, rolling, threaded pin..." value="${esc(state.query)}"></div><div class="matched-criteria-badge"><span class="matched-badge-text">Dòng phù hợp:</span><strong class="matched-badge-count" id="diaphragmResultCount">0</strong></div></div></div>
      <div class="materials-scroll-pane">
        <div class="gland-safety-note"><strong>Lưu ý:</strong> INEM chế tạo màng theo bản vẽ / mẫu (bảng catalogue chỉ là ví dụ model). Màng bơm Garlock tra mã theo hãng + model bơm; giới hạn nhiệt độ thực tế của màng phụ thuộc hình dạng, hành trình và tốc độ (theo Garlock). Dữ liệu đang chờ kỹ thuật KIDUCO duyệt.</div>
        <div id="diaphragmPumpPanel"></div>
        <div id="diaphragmCards" class="material-grid nozzle-grid"></div>
        <div id="diaphragmEmpty" class="empty-state" hidden><h3>Không có sản phẩm phù hợp</h3><p>Hãy bỏ bớt điều kiện lọc.</p><button type="button" class="primary-button" data-diaphragm-reset>Đặt lại bộ lọc</button></div>
      </div>
      <dialog id="diaphragmDetailDialog" class="detail-dialog diaphragm-detail-dialog" aria-labelledby="diaphragmDetailTitle"><div id="diaphragmDetailContent"></div></dialog>`;
  }
  function render(){
    if(!results.querySelector?.('#diaphragmCards'))renderShell();
    const rows=pumpActive()?matchPumpRows(data.pump_rows,state):null;
    const matched=data.products.filter(p=>matchesProduct(p,state,rows?new Set(rows.map(r=>r.id)):null));
    results.querySelector('#diaphragmCards').innerHTML=matched.map(renderCard).join('');
    results.querySelector('#diaphragmPumpPanel').innerHTML=rows?pumpPanel(rows):'';
    results.querySelector('#diaphragmResultCount').textContent=matched.length;
    results.querySelector('#diaphragmEmpty').hidden=!!matched.length;
    compareApi?.enhance();
    announce?.(rows?`${rows.length} dòng mã màng bơm, ${matched.length} dòng sản phẩm phù hợp.`:`${matched.length} / ${data.products.length} dòng màng phù hợp.`);
  }

  const table=rows=>`<table><tbody>${rows.filter(([,value])=>value!==null&&value!==undefined&&value!=='').map(([label,value])=>`<tr><th>${esc(label)}</th><td>${esc(value).replace(/\n/g,'<br>')}</td></tr>`).join('')}</tbody></table>`;
  const section=(number,title,body,open)=>`<details class="profile-section-card"${open?' open':''}><summary><span class="ps-number">${number}</span>${esc(title)}</summary><div class="ps-body">${body}</div></details>`;
  const gridTable=(t,sup=()=>'')=>`<h4>${esc(tr(t.title))}${sup(t.source)}</h4><div class="wide-table-wrap"><table class="cable-config-table diaphragm-catalogue-table"><thead><tr>${t.columns.map(c=>`<th>${esc(tr(c))}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r=>`<tr>${r.map(v=>`<td>${cell(tr(v))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${(t.note||[]).map(x=>`<p class="detail-note">${esc(tr(x))}</p>`).join('')}${(t.notes||[]).map(n=>`<p class="detail-note">${esc(tr(n))}</p>`).join('')}`;
  const evidenceCite=e=>e.source?{title:e.source.source,url:e.source.url||null,pdf_page:e.source.pdf_page??null,printed_page:e.source.printed_page??null}:null;
  function evidenceList(items,sup=()=>''){
    return `<ul class="gland-source-list">${items.map(e=>`<li>${e.application?`<strong>${esc(tr(e.application))}</strong>${sup(evidenceCite(e))}`:''}${e.conditions?`<br><small>${esc(inline(e.conditions))}</small>`:''}${e.result?`<br>${esc(tr(e.result))}`:''}${e.facts?`<br>${esc(e.facts.map(tr).join(' '))}`:''}${e.applicationLabels?`${e.application?'<br>':''}${esc(e.applicationLabels.map(tr).join(' · '))}${e.application?'':sup(evidenceCite(e))}`:''}</li>`).join('')}</ul>`;
  }
  function renderDetail(p){
    const sources=p.sources.filter(s=>/^https?:\/\//.test(s.url||''));
    const maker=sources.filter(s=>!/kiduco\.com\.vn/.test(s.url)),other=sources.filter(s=>/kiduco\.com\.vn/.test(s.url));
    const ordered=[...maker,...other];
    const uniqueDocs=ordered.filter((s,i)=>ordered.findIndex(x=>x.url===s.url)===i);
    const docs=uniqueDocs.slice(0,3).map((s,i)=>`<a class="${i===0?'primary-button':'secondary-button'}" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.title)}">${/\.pdf/i.test(s.url)?'Catalogue / datasheet hãng (PDF)':/kiduco\.com\.vn/.test(s.url)?'Trang KIDUCO':'Trang sản phẩm của hãng'} ↗</a>`).join('');
    const rows=p.pump_row_ids.length?data.pump_rows.filter(r=>p.pump_row_ids.includes(r.id)):[];
    // Trích dẫn: [n] theo thứ tự xuất hiện; cùng tài liệu + cùng trang PDF dùng chung một số.
    const refs=[];const refKey=s=>`${s.title}|${s.pdf_page??''}`;
    const ref=s=>{if(!s||!s.title)return 0;let i=refs.findIndex(r=>refKey(r)===refKey(s));if(i<0){refs.push({...s});i=refs.length-1;}else if(!refs[i].printed_page&&s.printed_page)refs[i].printed_page=s.printed_page;return i+1;};
    const sup=list=>{const nums=[...new Set((Array.isArray(list)?list:[list]).map(ref).filter(Boolean))];return nums.length?`<sup class="cite">[${nums.join(', ')}]</sup>`:'';};
    const refLine=(s,i)=>`<p class="cite-item"><span class="cite-no">[${i+1}]</span> ${s.url?`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>`:esc(s.title)}${s.pdf_page?`, trang PDF ${esc(s.pdf_page)}`:''}${s.printed_page&&String(s.printed_page)!==String(s.pdf_page)?` (trang in ${esc(s.printed_page)})`:''}${s.note?`. ${esc(s.note)}`:''}.</p>`;
    let n=0;
    return `<div class="detail-top">
        <div class="modal-heading"><div><div class="eyebrow">${esc(`${kindLabel(p.kind)} / ${p.brand}`.toUpperCase())}</div><h2 id="diaphragmDetailTitle">${esc(p.name)}</h2></div><button type="button" class="icon-button" data-diaphragm-close aria-label="Đóng">×</button></div>
        <div class="detail-subtitle">${esc(p.model)} <span class="footer-divider">/</span> ${esc(kindLabel(p.kind))} <span class="footer-divider">/</span> ${esc(p.stock_status)}</div>
      </div>
      <div class="detail-layout">
        <aside class="detail-sidebar">
          <div class="detail-sidebar-image">${photo(p)}</div>
          ${docs}
          <button type="button" class="sidebar-link" data-diaphragm-lang aria-pressed="${ORIGINAL}">${ORIGINAL?'Xem bản tiếng Việt':'Xem nguyên văn tiếng Anh'}</button>
          <small>${ORIGINAL?'Đang hiện nguyên văn catalogue / ghi chú nghiên cứu.':'Bản dịch tiếng Việt để tra nhanh, chưa qua biên tập kỹ thuật; đối chiếu nguyên văn khi chốt kỹ thuật.'}</small>
          <button type="button" class="sidebar-link" data-diaphragm-copy="${esc(p.name)}">Sao chép tên sản phẩm</button>
          <small>Tài liệu mở từ website. Cần kết nối mạng.</small>
        </aside>
        <section class="detail-main-content">
          ${p.conflicts.length?`<div class="gland-safety-note diaphragm-conflicts"><strong>Chênh lệch giữa các nguồn hãng (giữ cả hai, cần Garlock xác nhận):</strong><ul>${p.conflicts.map(c=>`<li><strong>${esc(tr(c.subject))}</strong><br>Nguồn A: ${esc(tr(c.a.claim))}${sup(c.a.src)}<br>Nguồn B: ${esc(tr(c.b.claim))}${sup(c.b.src)}<br><small>Lưu ý: ${esc(tr(c.treatment))}</small></li>`).join('')}</ul></div>`:''}
          ${section(++n,'Nhận dạng',table([['Hãng sản xuất',p.brand],['Loại sản phẩm',kindLabel(p.kind)],['Model / dòng',p.model],['Mô tả',p.description||NA],['Ứng dụng',p.applications.length?p.applications.map(tr).join(' · '):''],['Hãng bơm tương thích (theo catalogue)',p.compatible_pumps.join(', ')],['Tình trạng tồn kho',p.stock_status],['Trạng thái dữ liệu',statusLabel(p)]]),true)}
          ${section(++n,'Thông số kỹ thuật',flatten(p.spec).length?table(flatten(p.spec)):`<p class="detail-note">Hãng chưa công bố thông số kỹ thuật cho họ sản phẩm này.</p>`,true)}
          ${p.tables.length?section(++n,'Bảng thông số catalogue hãng',p.tables.map(t=>gridTable(t,sup)).join(''),true):''}
          ${rows.length?section(++n,`Bảng tra mã theo bơm (${rows.length} dòng)`,`<p class="detail-note">Dùng bộ lọc "Tra màng bơm theo bơm" ở cột trái để lọc theo hãng / model bơm.</p>${pumpTable(rows,'')}`,false):''}
          ${p.selection_inputs.length?section(++n,'Thông tin cần có khi chọn màng bơm (theo Garlock)',`<ul class="gland-source-list">${p.selection_inputs.map(f=>`<li>${esc(tr(f))}</li>`).join('')}</ul>`,false):''}
          ${p.evidence.length?section(++n,'Ứng dụng thực tế hãng công bố',evidenceList(p.evidence,sup),false):''}
          ${p.capabilities.length?section(++n,'Năng lực chung của hãng INEM',`<p class="detail-note">Thông tin chung của INEM về thiết kế, sản xuất và vật liệu; <strong>không dùng làm giới hạn vận hành</strong> của họ màng này.</p>${p.capabilities.map(c=>`<h4>${esc(tr(c.scope))}${sup(c.sources)}</h4><ul class="gland-source-list">${c.facts.map(f=>`<li>${esc(tr(f))}</li>`).join('')}</ul>${c.tables.map(t=>gridTable(t,sup)).join('')}`).join('')}${p.manufacturer_evidence.length?`<h4>Dự án / ứng dụng INEM công bố</h4>${evidenceList(p.manufacturer_evidence,sup)}`:''}`,false):''}
          ${p.omissions.length?section(++n,'Thông số chưa có trong tài liệu hãng',`<ul class="gland-source-list">${p.omissions.map(o=>`<li>${esc(tr(o))}</li>`).join('')}</ul>`,false):''}
          ${section(++n,'Nguồn dữ liệu',(ordered.forEach(s=>{const i=ref({title:s.title,url:s.url,pdf_page:s.page??null,printed_page:null})-1;if(i>=0&&s.notes&&!/^trang/i.test(s.notes)&&!refs[i].note)refs[i].note=tr(s.notes);}),`<div class="cite-list">${refs.map(refLine).join('')}</div>`),false)}
        </section>
      </div>`;
  }
  let currentId=null;
  function openDetail(id,keepLang){
    if(!keepLang)ORIGINAL=false;currentId=id;
    const p=data.products.find(item=>item.id===id);const dialog=results.querySelector?.('#diaphragmDetailDialog');const content=results.querySelector?.('#diaphragmDetailContent');
    if(!p||!dialog||!content)return;content.innerHTML=renderDetail(p);if(!dialog.open)dialog.showModal();
  }
  function reset(){Object.keys(state).forEach(key=>state[key]='');const search=results.querySelector?.('#diaphragmSearch');if(search)search.value='';renderFilters();render();}
  function updateFromControl(target){
    const map={diaphragmSearch:'query',diaphragmKind:'kind',diaphragmBrand:'brand',diaphragmStock:'stock',diaphragmPump:'pump',diaphragmPumpModel:'pumpModel',diaphragmBacking:'backing',diaphragmFda:'fda'};
    const key=map[target.id];if(!key||state[key]===target.value)return;state[key]=target.value;render();
  }
  function initialize(){
    if(initialized)return;initialized=true;
    results.addEventListener?.('error',event=>{const img=event.target;if(img?.matches?.('img.seal-photo'))img.outerHTML='<span class="gland-photo-empty" aria-hidden="true" data-photo-failed="true"></span>';},true);
    results.addEventListener?.('input',event=>{if(event.target.id==='diaphragmSearch')updateFromControl(event.target);});
    filters.addEventListener?.('input',event=>updateFromControl(event.target));
    filters.addEventListener?.('change',event=>updateFromControl(event.target));
    filters.addEventListener?.('click',event=>{if(event.target.closest?.('[data-diaphragm-reset]'))reset();});
    results.addEventListener?.('click',async event=>{
      const detail=event.target.closest?.('[data-diaphragm-detail]');if(detail){openDetail(detail.dataset.diaphragmDetail);return;}
      const copy=event.target.closest?.('[data-diaphragm-copy]');if(copy){try{await navigator.clipboard.writeText(copy.dataset.diaphragmCopy);announce?.('Đã sao chép tên sản phẩm.');}catch{announce?.('Không thể sao chép tự động.');}return;}
      if(event.target.closest?.('[data-diaphragm-lang]')){ORIGINAL=!ORIGINAL;openDetail(currentId,true);return;}
      if(event.target.closest?.('[data-diaphragm-reset]')){reset();return;}
      if(event.target.closest?.('[data-diaphragm-close]')){ORIGINAL=false;results.querySelector?.('#diaphragmDetailDialog')?.close();}
    });
  }
  function attachCompare(){
    compareApi=root.UniversalProductCompare?.attach({key:'rubber-diaphragm',root:results,cards:'#diaphragmCards',products:data.products,title:'So sánh màng cao su kỹ thuật',name:p=>p.name,brand:p=>p.brand,
      image:p=>p.image?`<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">`:'',
      sections:[
        {title:'Nhận dạng',rows:[['Hãng sản xuất',p=>p.brand],['Loại sản phẩm',p=>kindLabel(p.kind)],['Model / dòng',p=>p.model],['Tình trạng tồn kho',p=>p.stock_status],['Trạng thái dữ liệu',statusLabel]]},
        {title:'Thông số chính',rows:[['Thông số nổi bật',p=>listOr(keyFacts(p).map(([l,v])=>`${l}: ${v}`),'—')],['Hãng bơm tương thích',p=>p.compatible_pumps.length?`${p.compatible_pumps.length} hãng`:'—'],['Chênh lệch nguồn',p=>p.conflicts.length?`${p.conflicts.length} điểm`:'Không']]},
        {title:'Ứng dụng',rows:[['Ứng dụng',p=>listOr(p.applications.map(tr))]]}],
      extra:p=>[['Mô tả',p.description],...flatten(p.spec),['Chênh lệch giữa các nguồn',p.conflicts.map(c=>`${tr(c.subject)}: A — ${tr(c.a.claim)}; B — ${tr(c.b.claim)}`),{lines:true}],['Hãng chưa công bố',p.omissions.map(tr),{lines:true}],['Tài liệu',root.CompareTable.links(p.sources),{html:true}]],
      announce})||null;
  }
  return {catalog:data,activate(){initialize();active=true;renderFilters();render();if(!compareApi)attachCompare();},deactivate(){active=false;compareApi?.close();const d=results.querySelector?.('#diaphragmDetailDialog');if(d?.open)d.close();},reset,get active(){return active;}};
}

root.RubberDiaphragmFinder={create,matchesProduct,matchPumpRows,flatten,kindLabel};
})(typeof window!=='undefined'?window:globalThis);
