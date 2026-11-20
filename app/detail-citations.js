(function(root){'use strict';
/*
 * Trích dẫn nguồn kiểu tài liệu nghiên cứu cho MỌI hộp chi tiết (dùng chung; PDF tài liệu kỹ thuật dựng từ hộp chi tiết nên theo luôn).
 *  • Mục nguồn ("Nguồn dữ liệu", "Nguồn đối chiếu", "Tài liệu nguồn"…): danh sách liên kết + chữ nhỏ → danh sách đánh số
 *    "[n] Tên tài liệu (liên kết), trang …. Ghi chú." (div.cite-list > p.cite-item).
 *  • Trong nội dung, finder đặt <sup class="cite" data-cite-url="…" data-cite-page="…" data-cite-title="…"></sup> ở chỗ cần dẫn nguồn
 *    (tiêu đề bảng theo cỡ, khối chênh lệch nguồn…); bộ này điền số [n] khớp với danh sách (cùng tài liệu + cùng trang dùng chung số).
 * Hộp chi tiết đã tự dựng danh sách đánh số (vd. dòng màng) và không còn chỗ cần điền thì bỏ qua.
 */
if(typeof document==='undefined')return;
const SOURCE_TITLE=/^\s*\d*\s*(Nguồn|Tài liệu|Ghi chú (&|và) tài liệu nguồn)/i;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tidy=t=>String(t||'').replace(/\s*↗\s*/g,' ').replace(/\s+/g,' ').trim();
const baseUrl=u=>String(u||'').split('#')[0];
// "Tên (trang 15)", "Tên — trang 2", "Tên · trang 1" → tên + trang tách riêng.
function splitPage(title){
  const m=title.match(/^(.*?)(?:\s*\((?:trang|tr\.)\s*([\w–-]+)\)|\s*[—·,-]\s*(?:trang|tr\.)\s*([\w–-]+))\s*$/i);
  return m?{title:m[1].trim(),page:m[2]||m[3]}:{title,page:null};
}
const pageOfUrl=u=>{const m=String(u||'').match(/#page=(\d+)/);return m?m[1]:null;};

function sourceBody(dialog){
  const summary=[...dialog.querySelectorAll('summary, .section-title, h3')].find(s=>SOURCE_TITLE.test(s.textContent));
  if(!summary)return null;
  const card=summary.closest('details, .profile-section-card, section')||summary.parentElement;
  return card.querySelector('.ps-body')||card;
}

// Đọc các mục nguồn hiện có (phần tử li / p có liên kết http).
function readEntries(body){
  const items=[...body.querySelectorAll('li, p')].filter(el=>el.querySelector('a[href^="http"]')&&!el.closest('.cite-list')&&!(el.matches('p')&&el.closest('li')));
  return items.map(el=>{
    const a=el.querySelector('a[href^="http"]');
    const full=tidy(el.textContent),linkText=tidy(a.textContent);
    const at=full.indexOf(linkText);
    let prefix=at>0?full.slice(0,at).trim():'';
    let extra=at>=0?full.slice(at+linkText.length).trim():'';
    prefix=prefix.replace(/^Nguồn\s*:?\s*/i,'').replace(/[:：]\s*$/,'').trim();
    extra=extra.replace(/^[·,.;:—–-]\s*/,'').trim();
    const sp=splitPage(linkText);
    return {el,url:a.href,attrs:[...a.attributes].filter(x=>/^data-/.test(x.name)).map(x=>` ${x.name}="${esc(x.value)}"`).join(''),title:(prefix&&!sp.title.startsWith(prefix)?`${prefix} — `:'')+sp.title,page:sp.page||pageOfUrl(a.href),extra};
  });
}
function entryHtml(e,i){
  const page=e.page?`, trang ${esc(e.page)}`:'';
  const extra=e.extra?`. ${esc(e.extra.replace(/\.\s*$/,''))}`:'';
  return `<p class="cite-item"><span class="cite-no">[${i+1}]</span> <a href="${esc(e.url)}" target="_blank" rel="noopener noreferrer"${e.attrs||''}>${esc(e.title)}</a>${page}${extra}.</p>`;
}

function processDialog(dialog){
  if(!dialog||dialog.dataset.citeWorking)return;
  const body=sourceBody(dialog);
  const pending=[...dialog.querySelectorAll('sup.cite[data-cite-url]:not([data-cite-done])')];
  const hasList=body&&body.querySelector('.cite-list');
  if(!body&&!pending.length)return;
  if(hasList&&!pending.length)return;
  dialog.dataset.citeWorking='1';
  try{
    let entries=[],list=hasList||null;
    if(body&&!hasList){
      entries=readEntries(body);
      if(entries.length){
        list=document.createElement('div');list.className='cite-list';
        const first=entries[0].el,anchor=first.matches('li')?first.closest('ul, ol'):first;
        anchor.parentNode.insertBefore(list,anchor);
        entries.forEach(e=>{const ul=e.el.parentElement;e.el.remove();if(ul&&ul.matches('ul, ol')&&!ul.children.length)ul.remove();});
        // Nhãn "Nguồn:" đứng riêng còn sót lại.
        body.querySelectorAll('p, strong').forEach(x=>{if(/^\s*Nguồn\s*:?\s*$/i.test(x.textContent))x.remove();});
      }
    }else if(hasList){
      entries=[...hasList.querySelectorAll('.cite-item')].map(p=>{const a=p.querySelector('a');return {url:a?a.href:'',title:a?tidy(a.textContent):tidy(p.textContent),page:(p.textContent.match(/trang (?:PDF )?([\w–-]+)/)||[])[1]||null,extra:'',keep:p};});
    }
    // Điền số cho các chỗ dẫn nguồn trong nội dung.
    pending.forEach(sup=>{
      const url=sup.dataset.citeUrl,page=sup.dataset.citePage||null;
      let i=entries.findIndex(e=>baseUrl(e.url)===baseUrl(url)&&(!page||!e.page||String(e.page)===String(page)));
      if(i>=0&&page&&!entries[i].page&&!entries.some((e,k)=>k!==i&&baseUrl(e.url)===baseUrl(url)))entries[i].page=page;
      if(i<0){const same=entries.find(e=>baseUrl(e.url)===baseUrl(url));entries.push({url,title:sup.dataset.citeTitle||(same&&same.title)||url,page,extra:''});i=entries.length-1;}
      sup.textContent=`[${i+1}]`;sup.dataset.citeDone='';
    });
    // Chú thích trang trong ngoặc chen trong câu ghi chú, vd. "(trang PDF 17)": bỏ, vì danh sách nguồn đã ghi trang.
    const walker=document.createTreeWalker(dialog,NodeFilter.SHOW_TEXT);let node;
    while((node=walker.nextNode())){
      const host=node.parentElement;
      if(!host||host.closest('.cite-list, table, a, .detail-sidebar, summary'))continue;
      const next=node.nodeValue.replace(/\s*\((?:trang PDF|trang in|tr\.)\s*[\w–-]+(?:\s*[,;]\s*(?:trang in|trang PDF)\s*[\w–-]+)?\)/gi,'');
      if(next!==node.nodeValue)node.nodeValue=next;
    }
    if(!list&&entries.length&&body){list=document.createElement('div');list.className='cite-list';body.prepend(list);}
    if(list&&!hasList)list.innerHTML=entries.map(entryHtml).join('');
    else if(list&&hasList){const added=entries.filter(e=>!e.keep);if(added.length)list.insertAdjacentHTML('beforeend',added.map(e=>entryHtml(e,entries.indexOf(e))).join(''));}
  }finally{delete dialog.dataset.citeWorking;}
}

let queued=false;
function schedule(){if(queued)return;queued=true;Promise.resolve().then(()=>{queued=false;document.querySelectorAll('dialog[open]').forEach(processDialog);});}
new MutationObserver(records=>{for(const r of records){if(r.type==='attributes'||(r.target.closest&&r.target.closest('dialog'))){schedule();return;}}})
  .observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
root.DetailCitations={processDialog,splitPage};
})(typeof window!=='undefined'?window:globalThis);
