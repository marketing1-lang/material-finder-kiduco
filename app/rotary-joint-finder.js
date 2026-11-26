(function(root){'use strict';
/*
 * Dòng "Khớp nối xoay" (KJC, Tengzhou Daxuan, Deublin). Dữ liệu: window.ROTARY_JOINT_DATA (sinh bởi tools/build-rotary-joint-data.js).
 * Thiết kế: docs/superpowers/specs/2026-11-26-rotary-joint-app-design.md.
 * Quy tắc lọc: chọn môi chất trước; áp suất / tốc độ / nhiệt độ chỉ so với giới hạn công bố của ĐÚNG môi chất đó.
 * Không mượn giới hạn giữa môi chất; họ thiếu giá trị thì không qua bộ lọc số tương ứng (vẫn hiện khi không nhập điều kiện).
 * Một họ qua bộ lọc khi ít nhất một nhóm model đạt (giá trị lọc là số lớn nhất của hàng nguồn; literal hiện đủ nhóm model).
 */
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const norm=value=>String(value??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const contains=(value,query)=>!query||norm(value).includes(norm(query));
const fmt=v=>Number(v).toLocaleString('vi-VN',{maximumFractionDigits:2});
const PASSAGE_LABELS={1:'Một đường',2:'Hai đường',many:'Nhiều đường (≥ 3)'};
const CONNECTION_LABELS={thread:'Ren',flange:'Mặt bích'};
const ROW_LIMIT=12;
// ORIGINAL=true khi người dùng bấm "Xem nguyên văn" trong hộp chi tiết; data.original: bản dịch → nguyên văn.
let ORIGINAL=false,ORIG={};
const tx=s=>typeof s==='string'&&ORIGINAL&&ORIG[s]?ORIG[s]:s;

function limitOf(p,medium){return p.limits.find(l=>l.medium===medium)||null;}
/* Một họ đạt điều kiện số khi có giới hạn (của môi chất đã chọn, hoặc bất kỳ môi chất nếu chưa chọn) thỏa mọi số đã nhập. */
function meetsNumbers(p,state){
  const p0=Number(state.pressure)||0,s0=Number(state.speed)||0,t0=Number(state.temp)||0;
  if(!p0&&!s0&&!t0)return true;
  const candidates=state.medium?[limitOf(p,state.medium)].filter(Boolean):p.limits;
  return candidates.some(l=>(!p0||(l.pressure&&l.pressure.value>=p0))&&(!s0||(l.speed&&l.speed.value>=s0))&&(!t0||(l.temp&&l.temp.value>=t0)));
}
function matchesProduct(p,state){
  const corpus=[p.name,p.brand,p.model,p.description,...p.media_literal,...p.applications,...p.features,...p.configurations,...(p.tables||[]).flatMap(t=>t.rows.map(r=>r[0]))].join(' ');
  if(!contains(corpus,state.query))return false;
  if(state.medium&&!limitOf(p,state.medium)&&!p.media.includes(state.medium))return false;
  if(state.medium&&(state.pressure||state.speed||state.temp)&&!limitOf(p,state.medium))return false;
  if(!meetsNumbers(p,state))return false;
  if(state.dn){const n=Number(state.dn),ns=p.nominal_size;if(!ns||ns.dn_min==null||n<ns.dn_min||n>ns.dn_max)return false;}
  if(state.passages&&!p.passages.map(String).includes(state.passages))return false;
  if(state.connection&&!p.connections.includes(state.connection))return false;
  if(state.brand&&p.brand!==state.brand)return false;
  if(state.kiduco&&!p.kiduco_listed)return false;
  return true;
}

function create({data,filters,results,announce}){
  if(!data||!Array.isArray(data.products))throw new Error('Dữ liệu khớp nối xoay không hợp lệ.');
  ORIG=data.original||{};
  const ML=data.medium_labels||{},KL=data.kind_labels||{};
  const mediumLabel=m=>ML[m]||m,kindLabel=k=>KL[k]||k||'Khác';
  const state={query:'',medium:'',pressure:'',speed:'',temp:'',dn:'',passages:'',connection:'',brand:'',kiduco:''};
  let initialized=false,active=false,compareApi=null,currentId=null;
  const NA='Chưa công bố';
  const statusLabel=p=>p.status==='reviewed'||p.status==='published'?'Đã đối chiếu nguồn hãng':'Cần xác minh thêm';
  const isStorefront=p=>p.brand_id==='tengzhou-daxuan';

  function select(id,label,options,value,empty,disabled){
    return `<label class="gland-field" for="${id}"><span>${esc(label)}</span><select id="${id}"${disabled?' disabled':''}><option value="">${esc(empty)}</option>${options.map(o=>`<option value="${esc(o.value)}"${String(value)===String(o.value)?' selected':''}>${esc(o.label)}</option>`).join('')}</select></label>`;
  }
  const number=(id,label,unit,value,placeholder,disabled,hint)=>`<label class="gland-field" for="${id}"><span>${esc(label)} (${esc(unit)})</span><input id="${id}" type="number" min="0" step="any" inputmode="decimal" placeholder="${esc(placeholder)}" value="${esc(value)}"${disabled?' disabled':''}>${hint?`<small class="rotary-hint">${esc(hint)}</small>`:''}</label>`;
  function renderFilters(){
    const mobile=typeof root.matchMedia==='function'&&root.matchMedia('(max-width: 700px)').matches;
    const count=fn=>data.products.filter(fn).length;
    const media=Object.keys(ML).map(m=>({value:m,label:`${mediumLabel(m)} (${count(p=>p.limits.some(l=>l.medium===m)||p.media.includes(m))})`})).filter(o=>!/\(0\)$/.test(o.label));
    const brands=[...new Set(data.products.map(p=>p.brand))].map(b=>({value:b,label:`${b} (${count(p=>p.brand===b)})`}));
    filters.innerHTML=`<details class="gland-filter-disclosure"${mobile?'':' open'}>
      <summary><span><strong>Bộ lọc kỹ thuật</strong><small>Môi chất, áp suất, tốc độ, nhiệt độ, cỡ</small></span><span class="gland-filter-chevron" aria-hidden="true"></span></summary>
      <div class="gland-filter-body">
        <form id="rotaryFilterForm" class="gland-filter-grid" autocomplete="off">
          <p class="criteria-group-title">Điều kiện vận hành</p>
          ${select('rotaryMedium','Môi chất',media,state.medium,'Tất cả môi chất')}
          ${number('rotaryPressure','Áp suất làm việc','bar',state.pressure,'vd. 8',!state.medium,state.medium?'':'Chọn môi chất trước')}
          ${number('rotarySpeed','Tốc độ quay','vòng/phút',state.speed,'vd. 200')}
          ${number('rotaryTemp','Nhiệt độ','°C',state.temp,'vd. 180')}
          <p class="criteria-group-title">Kích thước và cấu hình</p>
          ${number('rotaryDn','Cỡ danh nghĩa','DN',state.dn,'vd. 25')}
          ${select('rotaryPassages','Số đường',Object.entries(PASSAGE_LABELS).map(([v,l])=>({value:v,label:`${l} (${count(p=>p.passages.map(String).includes(v))})`})),state.passages,'Tất cả')}
          ${select('rotaryConnection','Kiểu đầu nối',Object.entries(CONNECTION_LABELS).map(([v,l])=>({value:v,label:`${l} (${count(p=>p.connections.includes(v))})`})),state.connection,'Tất cả')}
          <p class="criteria-group-title">Hãng</p>
          ${select('rotaryBrand','Hãng sản xuất',brands,state.brand,`Tất cả hãng (${data.products.length})`)}
          ${select('rotaryKiduco','KIDUCO đang bán',[{value:'yes',label:`Có trang trên website KIDUCO (${count(p=>p.kiduco_listed)})`}],state.kiduco,'Không yêu cầu')}
        </form>
        <button type="button" class="gland-reset" data-rotary-reset>Đặt lại bộ lọc</button>
      </div>
    </details>`;
  }

  const photo=p=>p.image?`<img class="seal-photo" src="${esc(p.image)}" alt="Ảnh ${esc(p.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`:'<span class="gland-photo-empty" aria-hidden="true"></span>';
  const valueText=v=>v?`${fmt(v.value)}${v.converted_from?' (quy đổi)':''}`:'—';
  function limitLine(p){
    const l=state.medium?limitOf(p,state.medium):null;
    if(l)return `${mediumLabel(l.medium)}: ${l.pressure?`≤ ${fmt(l.pressure.value)} bar`:'áp suất chưa công bố'} · ${l.speed?`≤ ${fmt(l.speed.value)} vòng/phút`:'tốc độ —'} · ${l.temp?`≤ ${fmt(l.temp.value)} °C`:'nhiệt độ —'}`;
    if(!p.limits.length)return 'Chưa công bố giới hạn vận hành';
    const max=q=>Math.max(...p.limits.map(x=>x[q]?x[q].value:-Infinity));
    const part=(q,u)=>Number.isFinite(max(q))?`≤ ${fmt(max(q))} ${u}`:null;
    return `Tùy môi chất: ${[part('pressure','bar'),part('speed','vòng/phút'),part('temp','°C')].filter(Boolean).join(' · ')}`;
  }
  const limitRow=(label,value)=>`<span class="limit-row"><span class="limit-lbl">${esc(label)}:</span><strong>${esc(value)}</strong></span>`;
  function renderCard(p){
    const media=[...new Set([...p.limits.map(l=>l.medium),...p.media])];
    const tags=[...p.passages.map(v=>PASSAGE_LABELS[v]),...p.connections.map(c=>CONNECTION_LABELS[c])].filter(Boolean);
    return `<article class="material-card nozzle-card rotary-card" data-product-id="${esc(p.id)}">
      <button type="button" class="material-image" data-rotary-detail="${esc(p.id)}" aria-label="Xem chi tiết ${esc(p.name)}">${photo(p)}</button>
      <div class="card-content">
        <div class="product-brand-row"><div class="product-brand">${esc(p.brand)} · ${esc(kindLabel(p.kind))}</div><span class="stock-badge stock-unknown">${esc(p.stock_status)}</span></div>
        <h3><button type="button" data-rotary-detail="${esc(p.id)}">${esc(p.name)}</button></h3>
        <div class="structure-tags">${tags.map(t=>`<span class="structure-tag">${esc(t)}</span>`).join('')}${p.kiduco_listed?'<span class="structure-tag">KIDUCO đang bán</span>':''}${isStorefront(p)?'<span class="structure-tag">Nguồn gian hàng</span>':''}${p.limits.some(l=>l.conditional)?'<span class="structure-tag">Có môi chất có điều kiện</span>':''}</div>
        <div class="garlock-limits nozzle-limits">
          ${limitRow('Môi chất',media.length?media.slice(0,4).map(mediumLabel).join(' · ')+(media.length>4?` +${media.length-4}`:''):NA)}
          ${limitRow('Giới hạn',limitLine(p))}
          ${limitRow('Cỡ',p.nominal_size?p.nominal_size.literal:NA)}
        </div>
      </div>
      <div class="card-actions"></div>
    </article>`;
  }
  function renderShell(){
    results.innerHTML=`<div class="results-header-container nozzle-tools"><div class="catalog-tools"><label for="rotarySearch">Tìm khớp nối xoay</label><div class="search-input-wrap"><svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg><input id="rotarySearch" type="search" placeholder="Tìm series, model, ứng dụng: 57, KR3000, Duoflow, machining..." value="${esc(state.query)}"></div><div class="matched-criteria-badge"><span class="matched-badge-text">Họ phù hợp:</span><strong class="matched-badge-count" id="rotaryResultCount">0</strong></div></div></div>
      <div class="materials-scroll-pane">
        <div class="gland-safety-note"><strong>Lưu ý:</strong> Giới hạn áp suất, tốc độ, nhiệt độ là các mức tối đa công bố riêng cho từng đại lượng và từng môi chất, không phải một điểm vận hành đồng thời. Họ có nhiều model thì giới hạn tùy model; xem bảng trong chi tiết trước khi chọn mã. Áp suất ghi "quy đổi" là đổi từ kgf/cm², MPa hoặc PSI sang bar để so sánh. Dữ liệu đang chờ kỹ thuật KIDUCO duyệt.</div>
        <div id="rotaryCards" class="material-grid nozzle-grid"></div>
        <div id="rotaryEmpty" class="empty-state" hidden><h3>Không có khớp nối xoay phù hợp</h3><p>Hãy bỏ bớt điều kiện lọc hoặc kiểm tra lại môi chất.</p><button type="button" class="primary-button" data-rotary-reset>Đặt lại bộ lọc</button></div>
      </div>
      <dialog id="rotaryDetailDialog" class="detail-dialog rotary-detail-dialog" aria-labelledby="rotaryDetailTitle"><div id="rotaryDetailContent"></div></dialog>`;
  }
  function render(){
    if(!results.querySelector?.('#rotaryCards'))renderShell();
    const matched=data.products.filter(p=>matchesProduct(p,state));
    results.querySelector('#rotaryCards').innerHTML=matched.map(renderCard).join('');
    results.querySelector('#rotaryResultCount').textContent=matched.length;
    results.querySelector('#rotaryEmpty').hidden=!!matched.length;
    compareApi?.enhance();
    announce?.(`${matched.length} / ${data.products.length} họ khớp nối xoay phù hợp.`);
  }

  /* ---------- hộp chi tiết ---------- */
  const cell=v=>v==null||v===''?'<span class="detail-note">—</span>':esc(v).replace(/\n/g,'<br>');
  const kv=rows=>`<table><tbody>${rows.filter(([,v])=>v!==null&&v!==undefined&&v!=='').map(([l,v])=>`<tr><th>${esc(l)}</th><td>${esc(v).replace(/\n/g,'<br>')}</td></tr>`).join('')}</tbody></table>`;
  const section=(number,title,body,open)=>`<details class="profile-section-card"${open?' open':''}><summary><span class="ps-number">${number}</span>${esc(title)}</summary><div class="ps-body">${body}</div></details>`;
  function renderDetail(p){
    const refs=[];const refKey=s=>`${s.title}|${s.pdf_page??''}`;
    const ref=s=>{if(!s||!s.title)return 0;let i=refs.findIndex(r=>refKey(r)===refKey(s));if(i<0){refs.push({...s});i=refs.length-1;}return i+1;};
    const sup=list=>{const nums=[...new Set((Array.isArray(list)?list:[list]).map(ref).filter(Boolean))];return nums.length?`<sup class="cite">[${nums.join(', ')}]</sup>`:'';};
    const refLine=(s,i)=>`<p class="cite-item"><span class="cite-no">[${i+1}]</span> ${s.url?`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>`:esc(s.title)}${s.pdf_page?`, trang PDF ${esc(s.pdf_page)}`:''}${s.printed_page&&String(s.printed_page)!==String(s.pdf_page)?` (trang in ${esc(s.printed_page)})`:''}${s.note?`. ${esc(s.note)}`:''}.</p>`;
    // ô giới hạn: số dùng để lọc (in đậm) + nguyên văn nguồn (chữ nhỏ, giữ nhóm model) + trích dẫn
    const lim=(v,unit)=>v?`<strong>≤ ${esc(fmt(v.value))} ${unit}</strong>${v.converted_from?` <small>(quy đổi từ ${esc(v.converted_from)})</small>`:''}${sup(v.cite)}<br><small class="rotary-literal">${esc(tx(v.literal))}</small>${v.reviewed?'<br><small>Đã rà soát tay</small>':''}`:'<span class="detail-note">Chưa công bố</span>';
    const fails=l=>{const p0=Number(state.pressure)||0,s0=Number(state.speed)||0,t0=Number(state.temp)||0;return (p0&&!(l.pressure&&l.pressure.value>=p0))||(s0&&!(l.speed&&l.speed.value>=s0))||(t0&&!(l.temp&&l.temp.value>=t0));};
    const limitsTable=p.limits.length?`<div class="wide-table-wrap"><table class="cable-config-table rotary-limits-table"><thead><tr><th>Môi chất</th><th>Áp suất tối đa</th><th>Tốc độ tối đa</th><th>Nhiệt độ tối đa</th></tr></thead><tbody>${p.limits.map(l=>`<tr class="${l.medium===state.medium?'is-highlight':''}${fails(l)?' is-muted':''}"><td><strong>${esc(mediumLabel(l.medium))}</strong>${l.medium_literal?`<br><small>${esc(tx(l.medium_literal))}</small>`:''}${l.conditional?'<br><small>Có điều kiện (xem nguyên văn)</small>':''}</td><td>${lim(l.pressure,'bar')}</td><td>${lim(l.speed,'vòng/phút')}</td><td>${lim(l.temp,'°C')}</td></tr>`).join('')}</tbody></table></div>
      <p class="detail-note">Mỗi ô là mức tối đa công bố riêng; hãng không xác lập một điểm vận hành kết hợp các mức tối đa. Ô có nhiều nhóm model: giới hạn tùy model như nguyên văn.</p>
      ${p.limits.some(l=>['pressure','speed','temp'].some(q=>l[q]&&l[q].shared))?'<p class="detail-note">Giới hạn không ghi riêng môi chất trong nguồn được hiện cho từng môi chất của chính bảng / trang đó.</p>':''}
      ${p.charts.length?`<p class="detail-note">Biểu đồ áp suất – tốc độ trong catalogue: ${p.charts.map(c=>`trang PDF ${esc(c.page)}${sup(c.cite)}`).join(', ')}. Đọc biểu đồ khi vận hành gần mức tối đa.</p>`:''}`:'<p class="detail-note">Nguồn công khai chưa công bố giới hạn áp suất, tốc độ, nhiệt độ cho họ này.</p>';
    const gridTable=t=>{
      const long=t.rows.length>ROW_LIMIT;
      return `<h4>${esc(tx(t.title)||'Bảng catalogue')}${sup(t.cite)}</h4><div class="wide-table-wrap"><table class="cable-config-table rotary-catalogue-table${long?' is-collapsed':''}" data-rows="${t.rows.length}">${t.columns?`<thead><tr>${t.columns.map(c=>`<th>${esc(tx(c))}</th>`).join('')}</tr></thead>`:''}<tbody>${t.rows.map((r,i)=>`<tr${i>=ROW_LIMIT?' class="rotary-extra-row"':''}>${r.map(v=>`<td>${cell(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${long?`<button type="button" class="sidebar-link rotary-expand" data-rotary-expand aria-expanded="false">Hiện đủ ${t.rows.length} hàng</button>`:''}${(t.conditions||[]).map(c=>`<p class="detail-note">${esc(c)}</p>`).join('')}`;
    };
    const sources=p.sources.filter(s=>/^https?:\/\//.test(s.url||''));
    const maker=sources.filter(s=>!/kiduco\.com\.vn/.test(s.url));
    const docs=[...maker.filter((s,i)=>maker.findIndex(x=>x.url===s.url)===i).slice(0,2),...sources.filter(s=>/kiduco\.com\.vn/.test(s.url)).slice(0,1)]
      .map((s,i)=>{const short=String(s.title).replace(/\.pdf$/i,'').replace(/\s*[|–-]\s*(Made-in-china\.com|Deublin).*$/i,'').slice(0,42);
        return `<a class="${i===0?'primary-button':'secondary-button'}" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.title)}">${/kiduco\.com\.vn/.test(s.url)?'Trang KIDUCO':isStorefront(p)?'Trang gian hàng của hãng':/\.pdf/i.test(s.url)?`${esc(short)} (PDF)`:'Trang sản phẩm của hãng'} ↗</a>`;}).join('');
    let n=0;
    return `<div class="detail-top">
        <div class="modal-heading"><div><div class="eyebrow">${esc(`${kindLabel(p.kind)} / ${p.brand}`.toUpperCase())}</div><h2 id="rotaryDetailTitle">${esc(p.name)}</h2></div><button type="button" class="icon-button" data-rotary-close aria-label="Đóng">×</button></div>
        <div class="detail-subtitle">${esc(p.model)} <span class="footer-divider">/</span> ${esc(kindLabel(p.kind))} <span class="footer-divider">/</span> ${esc(p.stock_status)}</div>
      </div>
      <div class="detail-layout">
        <aside class="detail-sidebar">
          <div class="detail-sidebar-image">${photo(p)}</div>
          ${docs}
          <button type="button" class="sidebar-link" data-rotary-lang aria-pressed="${ORIGINAL}">${ORIGINAL?'Xem bản tiếng Việt':'Xem nguyên văn tiếng Anh'}</button>
          <small>${ORIGINAL?'Đang hiện nguyên văn catalogue.':'Bản dịch để tra nhanh, chưa qua biên tập kỹ thuật; đối chiếu nguyên văn khi chốt.'}</small>
          <button type="button" class="sidebar-link" data-rotary-copy="${esc(p.name)}">Sao chép tên sản phẩm</button>
          <small>Tài liệu mở từ website. Cần kết nối mạng.</small>
        </aside>
        <section class="detail-main-content">
          ${p.notes.length?`<div class="gland-safety-note"><strong>Lưu ý dữ liệu:</strong><ul>${p.notes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
          ${section(++n,'Nhận dạng',kv([['Hãng sản xuất',p.brand],['Loại khớp',kindLabel(p.kind)],['Series / model',p.model],['Mô tả',tx(p.description)||''],['Số đường',p.passages.map(v=>PASSAGE_LABELS[v]).join(' · ')||NA],['Kiểu đầu nối',p.connections.map(c=>CONNECTION_LABELS[c]).join(' · ')||NA],['Cấu hình nguyên văn',p.configurations.join('\n')],['Cỡ danh nghĩa',p.nominal_size?p.nominal_size.literal:NA],['Môi chất',p.media_literal.map(tx).join(' · ')||NA],['KIDUCO đang bán',p.kiduco_listed?'Có trang trên website KIDUCO':'Chưa thấy trên website KIDUCO'],['Tình trạng tồn kho',p.stock_status],['Trạng thái dữ liệu',statusLabel(p)]]),true)}
          ${section(++n,'Giới hạn vận hành theo môi chất',limitsTable,true)}
          ${p.tables.length?section(++n,`Bảng model / kích thước catalogue (${p.tables.length} bảng)`,p.tables.map(gridTable).join(''),true):''}
          ${p.features.length||p.applications.length?section(++n,'Đặc điểm và ứng dụng',`${p.features.length?`<ul class="gland-source-list">${p.features.map(f=>`<li>${esc(tx(f))}</li>`).join('')}</ul>`:''}${p.applications.length?`<h4>Ứng dụng</h4><ul class="gland-source-list">${p.applications.map(a=>`<li>${esc(tx(a))}</li>`).join('')}</ul>`:''}`,false):''}
          ${p.warnings.length?section(++n,'Cảnh báo của hãng',`<ul class="gland-source-list">${p.warnings.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`,false):''}
          ${p.omissions.length?section(++n,'Chưa công bố',`<ul class="gland-source-list">${p.omissions.map(o=>`<li>${esc(o)}</li>`).join('')}</ul>`,false):''}
          ${section(++n,'Nguồn dữ liệu',(p.sources.forEach(s=>{const i=ref({title:s.title,url:s.url,pdf_page:s.page??null,printed_page:null})-1;if(i>=0&&s.notes&&!/^trang in/i.test(s.notes)&&!refs[i].note)refs[i].note=s.notes;}),`<div class="cite-list">${refs.map(refLine).join('')}</div>`),false)}
        </section>
      </div>`;
  }
  function openDetail(id,keepLang){
    if(!keepLang)ORIGINAL=false;currentId=id;
    const p=data.products.find(item=>item.id===id);const dialog=results.querySelector?.('#rotaryDetailDialog');const content=results.querySelector?.('#rotaryDetailContent');
    if(!p||!dialog||!content)return;content.innerHTML=renderDetail(p);if(!dialog.open)dialog.showModal();
  }
  function reset(){Object.keys(state).forEach(key=>state[key]='');const search=results.querySelector?.('#rotarySearch');if(search)search.value='';renderFilters();render();}
  function updateFromControl(target){
    const map={rotarySearch:'query',rotaryMedium:'medium',rotaryPressure:'pressure',rotarySpeed:'speed',rotaryTemp:'temp',rotaryDn:'dn',rotaryPassages:'passages',rotaryConnection:'connection',rotaryBrand:'brand',rotaryKiduco:'kiduco'};
    const key=map[target.id];if(!key||state[key]===target.value)return;state[key]=target.value;
    if(key==='medium'){if(!state.medium)state.pressure='';const focusId=target.id;renderFilters();filters.querySelector?.(`#${focusId}`)?.focus();}
    render();
  }
  function initialize(){
    if(initialized)return;initialized=true;
    results.addEventListener?.('error',event=>{const img=event.target;if(img?.matches?.('img.seal-photo'))img.outerHTML='<span class="gland-photo-empty" aria-hidden="true" data-photo-failed="true"></span>';},true);
    results.addEventListener?.('input',event=>{if(event.target.id==='rotarySearch')updateFromControl(event.target);});
    filters.addEventListener?.('input',event=>{if(event.target.tagName!=='SELECT')updateFromControl(event.target);});
    filters.addEventListener?.('change',event=>updateFromControl(event.target));
    filters.addEventListener?.('click',event=>{if(event.target.closest?.('[data-rotary-reset]'))reset();});
    results.addEventListener?.('click',async event=>{
      const detail=event.target.closest?.('[data-rotary-detail]');if(detail){openDetail(detail.dataset.rotaryDetail);return;}
      const expand=event.target.closest?.('[data-rotary-expand]');if(expand){const table=expand.previousElementSibling?.querySelector('table');const open=table?.classList.toggle('is-collapsed')===false;expand.setAttribute('aria-expanded',String(open));expand.textContent=open?'Thu gọn bảng':`Hiện đủ ${table?.dataset.rows} hàng`;return;}
      const copy=event.target.closest?.('[data-rotary-copy]');if(copy){try{await navigator.clipboard.writeText(copy.dataset.rotaryCopy);announce?.('Đã sao chép tên sản phẩm.');}catch{announce?.('Không thể sao chép tự động.');}return;}
      if(event.target.closest?.('[data-rotary-lang]')){ORIGINAL=!ORIGINAL;openDetail(currentId,true);return;}
      if(event.target.closest?.('[data-rotary-reset]')){reset();return;}
      if(event.target.closest?.('[data-rotary-close]')){ORIGINAL=false;results.querySelector?.('#rotaryDetailDialog')?.close();}
    });
  }
  const limitsFor=(p,medium)=>{const l=limitOf(p,medium);return l?`${l.pressure?fmt(l.pressure.value)+' bar':'—'} · ${l.speed?fmt(l.speed.value)+' vòng/phút':'—'} · ${l.temp?fmt(l.temp.value)+' °C':'—'}`:'—';};
  function attachCompare(){
    compareApi=root.UniversalProductCompare?.attach({key:'rotary-joint',root:results,cards:'#rotaryCards',products:data.products,title:'So sánh khớp nối xoay',name:p=>p.name,brand:p=>p.brand,
      image:p=>p.image?`<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">`:'',
      sections:[
        {title:'Nhận dạng',rows:[['Hãng sản xuất',p=>p.brand],['Loại khớp',p=>kindLabel(p.kind)],['Series / model',p=>p.model],['Số đường',p=>p.passages.map(v=>PASSAGE_LABELS[v]).join(' · ')||NA],['Kiểu đầu nối',p=>p.connections.map(c=>CONNECTION_LABELS[c]).join(' · ')||NA],['Cỡ danh nghĩa',p=>p.nominal_size?p.nominal_size.literal:NA],['KIDUCO đang bán',p=>p.kiduco_listed?'Có':'Chưa thấy'],['Tình trạng tồn kho',p=>p.stock_status],['Trạng thái dữ liệu',statusLabel]]},
        // getter: tính lại theo môi chất đang lọc mỗi lần mở bảng so sánh
        {title:'Giới hạn vận hành (áp suất · tốc độ · nhiệt độ)',get rows(){return state.medium?[[mediumLabel(state.medium),p=>limitsFor(p,state.medium)]]:[['Theo từng môi chất',p=>p.limits.length?p.limits.map(l=>`<strong>${esc(mediumLabel(l.medium))}</strong>: ${esc(limitsFor(p,l.medium))}`).join('<br>'):NA,{html:true}]];}},
        {title:'Môi chất',rows:[['Môi chất công bố',p=>p.media_literal.join(' · ')||NA]]}],
      extra:p=>[['Mô tả',p.description],['Đặc điểm',p.features,{lines:true}],['Ứng dụng',p.applications,{lines:true}],['Cảnh báo',p.warnings,{lines:true}],['Chưa công bố',p.omissions,{lines:true}],['Tài liệu',root.CompareTable.links(p.sources),{html:true}]],
      announce})||null;
  }
  return {catalog:data,activate(){initialize();active=true;renderFilters();render();if(!compareApi)attachCompare();},deactivate(){active=false;compareApi?.close();const d=results.querySelector?.('#rotaryDetailDialog');if(d?.open)d.close();},reset,get active(){return active;}};
}

root.RotaryJointFinder={create,matchesProduct,meetsNumbers,limitOf};
})(typeof window!=='undefined'?window:globalThis);
