(function(root){'use strict';
/*
 * Khung finder dùng chung có cấu hình (dọn code đợt 3). Một dòng sản phẩm chỉ cần dữ liệu do builder dựng sẵn:
 *   data.config = { key, title, compareTitle, unit, searchPlaceholder, safetyNote, filters:[{group}|{id,type,label,field,options,placeholder}] }
 *   data.products[] = { id, name, brand, model, kind, image, stock_status, f:{…giá trị lọc}, tags[], card:[[nhãn, chữ]],
 *                       sections:[{title, open, kv:[[nhãn, chữ, cite?]], tables:[{title,columns,rows,cite}], list:[], note, empty}],
 *                       compare:[[nhãn, chữ]], notes[], sources[] }
 * Kiểu bộ lọc: select (bằng), set (thuộc danh sách), range (giá trị nhập nằm trong {min,max}), atLeast (giá trị tối đa ≥ nhập),
 *   within (nhập nằm trong ít nhất một dải [{label,min,max}]), pickPower + pickRatio (chọn cỡ theo bảng chọn, id bắt buộc 'power' / 'ratio').
 *   Thiếu giá trị → không qua bộ lọc đó (không suy đoán).
 * Thiết kế: docs/superpowers/specs/2026-11-27-valve-pump-app-design.md, 2026-11-30-gear-motor-design.md.
 * Dùng cho: Van công nghiệp, Bơm hóa chất, Động cơ & hộp số giảm tốc.
 */
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const norm=value=>String(value??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const ROW_LIMIT=12;

/* Chọn cỡ theo điểm làm việc (Động cơ & hộp số, thiết kế 2026-11-30-gear-motor-design.md):
 * p.f.points = [[công suất kW, tỉ số i, mã cỡ, chú thích]] lấy từ bảng chọn của hãng; p.f.power / p.f.ratio = dải {min,max}.
 * Điểm khớp: công suất ≥ P (bảng ghi cỡ động cơ hoặc công suất cho phép tối đa) và tỉ số trong ±10 % của i. Không nội suy. */
const RATIO_TOL=0.1;
const num=v=>{const n=Number(v);return v===''||v==null||!Number.isFinite(n)?null:n;};
function pickPoints(p,state){
  const P=num(state.power),I=num(state.ratio);
  if(P==null&&I==null)return null;
  return (p.f.points||[]).filter(([kw,i])=>(P==null||kw>=P)&&(I==null||Math.abs(i-I)<=I*RATIO_TOL));
}
function bestPick(p,state){
  const pts=pickPoints(p,state);if(!pts||!pts.length)return null;
  const I=num(state.ratio);
  return pts.slice().sort((a,b)=>a[0]-b[0]||(I==null?0:Math.abs(a[1]-I)-Math.abs(b[1]-I)))[0];
}
/* Bạc lót (thiết kế 2026-11-30-bushing-design.md §3):
 * - Tìm theo kích thước: p.f.sizes = [[d, D, L, mã, cờ]] (mm; cờ: inch / made-to-order / older-edition); ô id sd / sD / sL (mm), sOld ('yes' = gồm ấn bản cũ + đặt riêng).
 *   Khớp khi mọi ô đã nhập lệch ≤ 0,05 mm. Mặc định bỏ hàng ấn bản cũ / đặt riêng.
 * - Điều kiện làm việc: p.f.limits = [{lub:'dry'|'lubricated', label, p, v, pv, tmin, tmax}]; ô id lp (MPa) / lv (m/s) / lt (°C) / llub.
 *   Khớp khi CÓ một điều kiện (đúng chế độ bôi trơn nếu chọn) thỏa: P ≤ p, V ≤ v, P×V ≤ pv (nếu hãng công bố pv), nhiệt độ trong dải.
 *   Ô đã nhập mà điều kiện không công bố giá trị đó → không coi là thỏa (không suy đoán). */
const SIZE_TOL=0.05;
function sizeRows(p,state){
  const d=num(state.sd),D=num(state.sD),L=num(state.sL);
  if(d==null&&D==null&&L==null)return null;
  const all=state.sOld==='yes';
  return (p.f.sizes||[]).filter(r=>(all||!/older-edition|made-to-order/.test(r[4]||''))&&(d==null||(r[0]!=null&&Math.abs(r[0]-d)<=SIZE_TOL))&&(D==null||(r[1]!=null&&Math.abs(r[1]-D)<=SIZE_TOL))&&(L==null||(r[2]!=null&&Math.abs(r[2]-L)<=SIZE_TOL)));
}
function limitConds(p,state){
  const P=num(state.lp),V=num(state.lv),T=num(state.lt),lub=state.llub||'';
  if(P==null&&V==null&&T==null&&!lub)return null;
  return (p.f.limits||[]).filter(c=>(!lub||c.lub===lub)&&(P==null||(c.p!=null&&P<=c.p))&&(V==null||(c.v!=null&&V<=c.v))&&(P==null||V==null||c.pv==null||P*V<=c.pv+1e-9)&&(T==null||((c.tmin!=null||c.tmax!=null)&&(c.tmin==null||T>=c.tmin)&&(c.tmax==null||T<=c.tmax))));
}
function passes(p,filter,value,state={}){
  if(filter.type==='sizePick'){const rows=sizeRows(p,state);return rows===null||rows.length>0;}
  if(filter.type==='sizeOld')return true;
  if(filter.type==='limitsPick'){const cs=limitConds(p,state);return cs===null||cs.length>0;}
  if(filter.type==='pickPower'||filter.type==='pickRatio'){
    if(value===''||value===undefined||value===null)return true;
    const n=num(value);if(n==null)return true;
    const pts=p.f.points||[];
    if(pts.length)return pickPoints(p,state).length>0;
    if(num(state.power)!=null&&num(state.ratio)!=null)return false; // nhập cả hai: chỉ dòng có bảng chọn mới khẳng định được
    const r=filter.type==='pickPower'?p.f.power:p.f.ratio;
    if(!r||r.max==null)return false;
    return filter.type==='pickPower'?n<=r.max:(n>=r.min*(1-RATIO_TOL)&&n<=r.max*(1+RATIO_TOL));
  }
  if(value===''||value===undefined||value===null)return true;
  const v=p.f[filter.field||filter.id];
  if(filter.type==='select')return String(v)===String(value);
  if(filter.type==='set')return Array.isArray(v)&&v.includes(value);
  const n=Number(value);if(!Number.isFinite(n))return true;
  if(filter.type==='range')return !!v&&(v.min==null||n>=v.min)&&(v.max==null||n<=v.max)&&(v.min!=null||v.max!=null);
  if(filter.type==='atLeast')return Number.isFinite(v)&&v>=n;
  if(filter.type==='within')return Array.isArray(v)&&v.some(r=>(r.min==null||n>=r.min)&&(r.max==null||n<=r.max)&&(r.min!=null||r.max!=null));
  return true;
}
function matchesProduct(p,state,config){
  const corpus=[p.name,p.brand,p.model,p.kind,...(p.tags||[]),...(p.sections||[]).flatMap(s=>[...(s.kv||[]).map(r=>r[1]),...(s.list||[]),...(s.tables||[]).flatMap(t=>t.rows.map(r=>r[0]))])].join(' ');
  if(state.query&&!norm(corpus).includes(norm(state.query)))return false;
  return config.filters.filter(f=>f.id).every(f=>passes(p,f,state[f.id],state));
}

function create({data,filters,results,announce}){
  if(!data||!data.config||!Array.isArray(data.products))throw new Error('Dữ liệu dòng sản phẩm không hợp lệ.');
  const C=data.config,K=C.key;
  const state={query:''};C.filters.filter(f=>f.id).forEach(f=>{state[f.id]='';});
  let initialized=false,active=false,compareApi=null;
  const id=s=>`${K}${s}`;

  function renderFilters(){
    const mobile=typeof root.matchMedia==='function'&&root.matchMedia('(max-width: 700px)').matches;
    const field=f=>{
      if(f.group)return `<p class="criteria-group-title">${esc(f.group)}</p>`;
      if(f.choices){ // ô chọn có nhãn riêng, không đếm (sOld, llub)
        return `<label class="gland-field" for="${id('F-'+f.id)}"><span>${esc(f.label)}</span><select id="${id('F-'+f.id)}" data-filter="${esc(f.id)}">${f.choices.map(([v,l])=>`<option value="${esc(v)}"${String(state[f.id])===String(v)?' selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
      }
      if(f.type==='select'||f.type==='set'){
        const count=o=>data.products.filter(p=>passes(p,f,o)).length;
        return `<label class="gland-field" for="${id('F-'+f.id)}"><span>${esc(f.label)}</span><select id="${id('F-'+f.id)}" data-filter="${esc(f.id)}"><option value="">Tất cả</option>${(f.options||[]).map(o=>`<option value="${esc(o)}"${String(state[f.id])===String(o)?' selected':''}>${esc(o)} (${count(o)})</option>`).join('')}</select></label>`;
      }
      return `<label class="gland-field" for="${id('F-'+f.id)}"><span>${esc(f.label)}</span><input id="${id('F-'+f.id)}" data-filter="${esc(f.id)}" type="number" min="0" step="any" inputmode="decimal" placeholder="${esc(f.placeholder||'')}" value="${esc(state[f.id])}"></label>`;
    };
    filters.innerHTML=`<details class="gland-filter-disclosure"${mobile?'':' open'}>
      <summary><span><strong>Bộ lọc kỹ thuật</strong><small>${esc(C.filters.filter(f=>f.id).map(f=>f.label.replace(/\s*\(.*\)/,'')).join(', '))}</small></span><span class="gland-filter-chevron" aria-hidden="true"></span></summary>
      <div class="gland-filter-body"><form class="gland-filter-grid spec-filter-form" autocomplete="off">${C.filters.map(field).join('')}</form><button type="button" class="gland-reset" data-spec-reset>Đặt lại bộ lọc</button></div>
    </details>`;
  }
  const photo=p=>p.image?`<img class="seal-photo" src="${esc(p.image)}" alt="Ảnh ${esc(p.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`:'<span class="gland-photo-empty" aria-hidden="true"></span>';
  const limitRow=(l,v)=>`<span class="limit-row"><span class="limit-lbl">${esc(l)}:</span><strong>${esc(v)}</strong></span>`;
  function pickLine(p){
    const b=bestPick(p,state);if(!b)return '';
    const fmt=v=>Number(v).toLocaleString('vi-VN',{maximumFractionDigits:2});
    return `<div class="spec-pick" data-spec-pick><strong>Gợi ý cỡ: ${esc(b[2])}</strong> · ${esc(fmt(b[0]))} kW · 1/${esc(fmt(b[1]))}${b[3]?` · ${esc(b[3])}`:''}<small>Theo bảng chọn của hãng ở S.F = 1,0 (điều kiện trong chi tiết); kiểm tra hệ số làm việc trước khi chốt.</small></div>`;
  }
  function sizeLine(p){
    const rows=sizeRows(p,state);if(!rows||!rows.length)return '';
    const codes=[...new Set(rows.map(r=>r[3]))];
    return `<div class="spec-pick" data-spec-size><strong>Mã khớp (${codes.length}):</strong> ${esc(codes.slice(0,5).join(' · '))}${codes.length>5?' …':''}${rows.some(r=>/inch/.test(r[4]||''))?'<small>Có mã hệ inch (kích thước đã quy đổi sang mm).</small>':''}<small>Chỉ trùng kích thước — kiểm tra vật liệu và điều kiện làm việc trước khi thay thế.</small></div>`;
  }
  function limitLine(p){
    const cs=limitConds(p,state);if(!cs||!cs.length)return '';
    const fmt=v=>Number(v).toLocaleString('vi-VN',{maximumFractionDigits:3});
    const c=cs[0];
    return `<div class="spec-pick" data-spec-limit><strong>Đạt: ${esc(c.label)}</strong> · P ≤ ${c.p!=null?fmt(c.p):'—'} MPa · V ≤ ${c.v!=null?fmt(c.v):'—'} m/s${c.pv!=null?` · PV ≤ ${fmt(c.pv)}`:''}${cs.length>1?`<small>+${cs.length-1} điều kiện khác cũng đạt.</small>`:''}<small>Theo giới hạn hãng công bố cho điều kiện này; kiểm tra tải phối hợp trước khi chốt.</small></div>`;
  }
  function renderCard(p){
    return `<article class="material-card nozzle-card spec-card" data-product-id="${esc(p.id)}">
      <button type="button" class="material-image" data-spec-detail="${esc(p.id)}" aria-label="Xem chi tiết ${esc(p.name)}">${photo(p)}</button>
      <div class="card-content">
        <div class="product-brand-row"><div class="product-brand">${esc(p.brand)} · ${esc(p.kind)}</div><span class="stock-badge stock-unknown">${esc(p.stock_status)}</span>${p.review?`<span class="spec-reviewed" title="${esc(p.review.by)} · ${esc(String(p.review.at).slice(0,10))}">Đã kiểm tra</span>`:''}</div>
        <h3><button type="button" data-spec-detail="${esc(p.id)}">${esc(p.name)}</button></h3>
        <div class="structure-tags">${(p.tags||[]).slice(1).map(t=>`<span class="structure-tag">${esc(t)}</span>`).join('')}</div>
        <div class="garlock-limits nozzle-limits">${(p.card||[]).map(([l,v])=>limitRow(l,v)).join('')}</div>
        ${pickLine(p)}${sizeLine(p)}${limitLine(p)}
      </div>
      <div class="card-actions"></div>
    </article>`;
  }
  function renderShell(){
    results.innerHTML=`<div class="results-header-container nozzle-tools"><div class="catalog-tools"><label for="${id('Search')}">Tìm ${esc(C.title)}</label><div class="search-input-wrap"><svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg><input id="${id('Search')}" data-spec-search type="search" placeholder="${esc(C.searchPlaceholder)}" value="${esc(state.query)}"></div><div class="matched-criteria-badge"><span class="matched-badge-text">Phù hợp:</span><strong class="matched-badge-count" data-spec-count>0</strong></div></div></div>
      <div class="materials-scroll-pane">
        <div class="gland-safety-note"><strong>Lưu ý:</strong> ${esc(C.safetyNote)}</div>
        <div id="${id('Cards')}" class="material-grid nozzle-grid" data-spec-cards></div>
        <div class="empty-state" data-spec-empty hidden><h3>Không có sản phẩm phù hợp</h3><p>Hãy bỏ bớt điều kiện lọc.</p><button type="button" class="primary-button" data-spec-reset>Đặt lại bộ lọc</button></div>
      </div>
      <dialog id="${id('DetailDialog')}" class="detail-dialog spec-detail-dialog" aria-labelledby="${id('DetailTitle')}"><div data-spec-detail-content></div></dialog>`;
  }
  function render(){
    if(!results.querySelector?.('[data-spec-cards]'))renderShell();
    const matched=data.products.filter(p=>matchesProduct(p,state,C));
    results.querySelector('[data-spec-cards]').innerHTML=matched.map(renderCard).join('');
    results.querySelector('[data-spec-count]').textContent=matched.length;
    results.querySelector('[data-spec-empty]').hidden=!!matched.length;
    compareApi?.enhance();
    announce?.(`${matched.length} / ${data.products.length} ${C.unit} phù hợp.`);
  }

  function renderDetail(p){
    const refs=[];const refKey=s=>`${s.title}|${s.pdf_page??''}`;
    const ref=s=>{if(!s||!s.title)return 0;let i=refs.findIndex(r=>refKey(r)===refKey(s));if(i<0){refs.push({...s});i=refs.length-1;}return i+1;};
    const sup=s=>{const n=ref(s);return n?`<sup class="cite">[${n}]</sup>`:'';};
    const kv=rows=>`<table><tbody>${rows.map(([l,v,c])=>{const [main,...rest]=String(v).split('\n');return `<tr><th>${esc(l)}</th><td>${esc(main)}${c?sup(c):''}${rest.length?`<br><small class="rotary-literal">${esc(rest.join(' · '))}</small>`:''}</td></tr>`;}).join('')}</tbody></table>`;
    const grid=t=>{const long=t.rows.length>ROW_LIMIT;return `<h4>${esc(t.title||'Bảng catalogue')}${sup(t.cite)}</h4><div class="wide-table-wrap"><table class="cable-config-table rotary-catalogue-table${long?' is-collapsed':''}" data-rows="${t.rows.length}">${t.columns&&t.columns.length?`<thead><tr>${t.columns.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead>`:''}<tbody>${t.rows.map((r,i)=>`<tr${i>=ROW_LIMIT?' class="rotary-extra-row"':''}>${r.map(v=>`<td>${v===''||v==null?'<span class="detail-note">—</span>':esc(v).replace(/\n/g,'<br>')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${long?`<button type="button" class="sidebar-link rotary-expand" data-spec-expand aria-expanded="false">Hiện đủ ${t.rows.length} hàng</button>`:''}`;};
    const body=s=>`${s.note?`<p class="detail-note">${esc(s.note)}</p>`:''}${s.kv&&s.kv.length?kv(s.kv):s.kv?`<p class="detail-note">${esc(s.empty||'Chưa công bố.')}</p>`:''}${(s.tables||[]).map(grid).join('')}${s.list?`<ul class="gland-source-list">${s.list.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}`;
    const sec=(n,s)=>`<details class="profile-section-card"${s.open?' open':''}><summary><span class="ps-number">${n}</span>${esc(s.title)}</summary><div class="ps-body">${body(s)}</div></details>`;
    const sections=(p.sections||[]).map((s,i)=>sec(i+1,s)).join('');
    p.sources.forEach(s=>{const i=ref({title:s.title,url:s.url,pdf_page:s.page??null,printed_page:null})-1;if(i>=0&&s.notes&&!refs[i].note)refs[i].note=s.notes;});
    const refLine=(s,i)=>`<p class="cite-item"><span class="cite-no">[${i+1}]</span> ${s.url?`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>`:esc(s.title)}${s.pdf_page?`, trang PDF ${esc(s.pdf_page)}`:''}${s.printed_page&&String(s.printed_page)!==String(s.pdf_page)?` (trang in ${esc(s.printed_page)})`:''}${s.note?`. ${esc(s.note)}`:''}.</p>`;
    const links=p.sources.filter((s,i,a)=>/^https?:/.test(s.url||'')&&a.findIndex(x=>(x.url||'').split('#')[0]===(s.url||'').split('#')[0])===i).slice(0,3)
      .map((s,i)=>`<a class="${i===0?'primary-button':'secondary-button'}" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.title)}">${/kiduco\.com\.vn/.test(s.url)?'Trang KIDUCO':/\.pdf/i.test(s.url)?'Tài liệu hãng (PDF)':'Trang của hãng'} ↗</a>`).join('');
    return `<div class="detail-top">
        <div class="modal-heading"><div><div class="eyebrow">${esc(`${p.kind} / ${p.brand}`.toUpperCase())}</div><h2 id="${id('DetailTitle')}">${esc(p.name)}</h2></div><button type="button" class="icon-button" data-spec-close aria-label="Đóng">×</button></div>
        <div class="detail-subtitle">${esc(p.model)} <span class="footer-divider">/</span> ${esc(p.kind)} <span class="footer-divider">/</span> ${esc(p.stock_status)}</div>
      </div>
      <div class="detail-layout">
        <aside class="detail-sidebar"><div class="detail-sidebar-image">${photo(p)}</div>${links}<button type="button" class="sidebar-link" data-spec-copy="${esc(p.name)}">Sao chép tên sản phẩm</button><small>Tài liệu mở từ website. Cần kết nối mạng.</small></aside>
        <section class="detail-main-content">
          ${p.notes&&p.notes.length?`<div class="gland-safety-note"><strong>Lưu ý dữ liệu:</strong><ul>${p.notes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
          ${sections}
          ${sec((p.sections||[]).length+1,{title:'Nguồn dữ liệu',kv:null,list:null,tables:null,open:false}).replace('<div class="ps-body"></div>',`<div class="ps-body"><div class="cite-list">${refs.map(refLine).join('')}</div></div>`)}
        </section>
      </div>`;
  }
  function openDetail(pid){
    const p=data.products.find(x=>x.id===pid);const d=results.querySelector?.('.spec-detail-dialog');const c=results.querySelector?.('[data-spec-detail-content]');
    if(!p||!d||!c)return;c.innerHTML=renderDetail(p);if(!d.open)d.showModal();
  }
  function reset(){Object.keys(state).forEach(k=>state[k]='');const s=results.querySelector?.('[data-spec-search]');if(s)s.value='';renderFilters();render();}
  function initialize(){
    if(initialized)return;initialized=true;
    results.addEventListener?.('error',event=>{const img=event.target;if(img?.matches?.('img.seal-photo'))img.outerHTML='<span class="gland-photo-empty" aria-hidden="true" data-photo-failed="true"></span>';},true);
    results.addEventListener?.('input',event=>{if(event.target.matches?.('[data-spec-search]')&&state.query!==event.target.value){state.query=event.target.value;render();}});
    const onFilter=event=>{const f=event.target.dataset?.filter;if(!f||state[f]===event.target.value)return;state[f]=event.target.value;render();};
    filters.addEventListener?.('input',event=>{if(event.target.tagName!=='SELECT')onFilter(event);});
    filters.addEventListener?.('change',onFilter);
    filters.addEventListener?.('click',event=>{if(event.target.closest?.('[data-spec-reset]'))reset();});
    results.addEventListener?.('click',async event=>{
      const detail=event.target.closest?.('[data-spec-detail]');if(detail){openDetail(detail.dataset.specDetail);return;}
      const expand=event.target.closest?.('[data-spec-expand]');if(expand){const table=expand.previousElementSibling?.querySelector('table');const open=table?.classList.toggle('is-collapsed')===false;expand.setAttribute('aria-expanded',String(open));expand.textContent=open?'Thu gọn bảng':`Hiện đủ ${table?.dataset.rows} hàng`;return;}
      const copy=event.target.closest?.('[data-spec-copy]');if(copy){try{await navigator.clipboard.writeText(copy.dataset.specCopy);announce?.('Đã sao chép tên sản phẩm.');}catch{announce?.('Không thể sao chép tự động.');}return;}
      if(event.target.closest?.('[data-spec-reset]')){reset();return;}
      if(event.target.closest?.('[data-spec-close]'))results.querySelector?.('.spec-detail-dialog')?.close();
    });
  }
  function attachCompare(){
    const labels=[...new Set(data.products.flatMap(p=>(p.compare||[]).map(r=>r[0])))];
    compareApi=root.UniversalProductCompare?.attach({key:`spec-${K}`,root:results,cards:'[data-spec-cards]',products:data.products,title:C.compareTitle,name:p=>p.name,brand:p=>p.brand,
      image:p=>p.image?`<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">`:'',
      sections:[
        {title:'Nhận dạng',rows:[['Hãng sản xuất',p=>p.brand],['Model / dòng',p=>p.model],['Tình trạng tồn kho',p=>p.stock_status],['Trạng thái dữ liệu',p=>p.review?`Đã kiểm tra · ${p.review.by} · ${String(p.review.at).slice(0,10)}`:'Cần xác minh thêm']]},
        {title:'Thông số chính',rows:labels.map(l=>[l,p=>((p.compare||[]).find(r=>r[0]===l)||[])[1]||'—'])}],
      extra:p=>[['Lưu ý dữ liệu',p.notes||[],{lines:true}],['Tài liệu',root.CompareTable.links(p.sources),{html:true}]],
      announce})||null;
  }
  return {catalog:data,activate(){initialize();active=true;renderFilters();render();if(!compareApi)attachCompare();},deactivate(){active=false;compareApi?.close();const d=results.querySelector?.('.spec-detail-dialog');if(d?.open)d.close();},reset,get active(){return active;}};
}

root.SpecLineFinder={create,matchesProduct,passes,bestPick,sizeRows,limitConds};
})(typeof window!=='undefined'?window:globalThis);
