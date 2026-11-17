document.querySelectorAll('[data-offline-download]').forEach(function(link){
  link.addEventListener('click',function(event){
    event.preventDefault();
    const data=window[link.dataset.offlineDownload];
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'}));
    const download=document.createElement('a');download.href=url;download.download=link.download;
    document.body.append(download);download.click();download.remove();
    setTimeout(function(){URL.revokeObjectURL(url);},30000);
  });
});