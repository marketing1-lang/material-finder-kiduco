(function(root){'use strict';
/*
 * Thay chữ hiển thị tiếng Anh bằng tiếng Việt cho các dòng dữ liệu runtime cũ (gioăng tấm, gioăng xoắn, dây tết chèn…).
 * Bảng dịch: window.DISPLAY_TRANSLATIONS_VI (sinh bởi tools/build-display-translations.js từ database/catalogs/** /translations.vi.json, mode "display").
 * Chỉ thay NỘI DUNG CHỮ của text node khớp nguyên văn (sau khi bỏ khoảng trắng hai đầu); không đổi dữ liệu, thuộc tính, value của input/option,
 * nên bộ lọc, STAMP, bảng hóa chất và tìm kiếm vẫn chạy trên dữ liệu gốc. Vùng có [data-no-translate] được bỏ qua.
 */
const DICT=root.DISPLAY_TRANSLATIONS_VI||{};
if(typeof document==='undefined'||!Object.keys(DICT).length)return;
const SKIP=new Set(['SCRIPT','STYLE','TEXTAREA','INPUT','CODE','PRE','NOSCRIPT']);
const allowed=node=>{const p=node.parentNode;return !!p&&!SKIP.has(p.nodeName)&&!(p.closest&&p.closest('[data-no-translate]'));};
const has=key=>Object.prototype.hasOwnProperty.call(DICT,key)&&DICT[key]&&DICT[key]!==key;
// Khớp nguyên văn cả text node; nếu không, khớp từng đoạn ngăn bởi " — " hoặc " · " (vd. " — Nitrile elastomer · PDF trang 61").
function translateText(node){
  const text=node.nodeValue;if(!text)return;
  const key=text.trim();if(!key)return;
  if(has(key)){node.nodeValue=text.replace(key,DICT[key]);return;}
  if(!/ (—|·) /.test(text))return;
  const parts=text.split(/( — | · )/);
  let changed=false;
  const out=parts.map(part=>{const k=part.trim();if(k&&has(k)){changed=true;return part.replace(k,DICT[k]);}return part;});
  if(changed)node.nodeValue=out.join('');
}
function translateTree(start){
  if(!start)return;
  if(start.nodeType===3){if(allowed(start))translateText(start);return;}
  if(start.nodeType!==1&&start.nodeType!==9&&start.nodeType!==11)return;
  if(start.nodeType===1&&(SKIP.has(start.nodeName)||(start.closest&&start.closest('[data-no-translate]'))))return;
  const walker=document.createTreeWalker(start,NodeFilter.SHOW_TEXT);
  let node;while((node=walker.nextNode())){if(allowed(node))translateText(node);}
}
function start(){
  translateTree(document.body);
  new MutationObserver(records=>{
    for(const r of records){
      if(r.type==='characterData'){if(allowed(r.target))translateText(r.target);}
      else r.addedNodes.forEach(translateTree);
    }
  }).observe(document.body,{childList:true,subtree:true,characterData:true});
}
root.DisplayTranslator={translateTree,size:Object.keys(DICT).length};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(typeof window!=='undefined'?window:globalThis);
