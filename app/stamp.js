(function(root){
  'use strict';
  const profiles={soft_gasket:{id:'soft_gasket',label:'Vật liệu gioăng mềm',stampEvaluated:['temperature','medium','pressure'],stampRecorded:['application'],specificFields:['certificate','tightness']}};
  function effectiveFilters(form,step){
    return {
      ...form,
      certificate: Array.isArray(form.certificate)?form.certificate:[],
      tightness: form.tightness||null,
      thickness: form.thickness||null
    };
  }
  function context(form){return [
    {letter:'T',key:'temperature',name:'Nhiệt độ',value:form.temperature?form.temperature.value+' °C':'',evaluated:true},
    {letter:'A',key:'application',name:'Ứng dụng',value:(form.application||'').trim(),evaluated:false},
    {letter:'M',key:'medium',name:'Môi chất',value:form.medium?.title||'',evaluated:true},
    {letter:'P',key:'pressure',name:'Áp suất',value:form.pressure?form.pressure.value+' bar':'',evaluated:true}
  ];}
  function serialize(form,step,view){
    return {
      version:3,
      brand:form.brand||'all',
      showRejected:!!form.showRejected,
      stamp:{temperature:form.temperature?.value??null,application:form.application||'',medium:form.medium?.id??null,pressure:form.pressure?.value??null},
      specific:{soft_gasket:{certificate:(form.certificate||[]).map(x=>x.id),tightness:form.tightness?.value??null},garlock:{thickness:form.thickness||null}},
      step:'criteria',
      view
    };
  }
  function restore(saved,resolve){
    const version2=saved?.version===2;
    const common=version2?saved.stamp||{}:saved||{};
    const specific=version2?saved.specific?.soft_gasket||{}:saved||{};
    return {
      form:{
        brand:['KLINGER','Garlock','Chesterton','Flexitallic','TEADIT','DONIT TESNIT','Champion','Valqua','TOMBO','TAEHWA','Chưa xác định'].includes(saved?.brand)?saved.brand:'all',
        showRejected:!!saved?.showRejected,
        thickness:['0.8','1.0','1.6','2.0','2.4','3.2','other'].includes(saved?.specific?.garlock?.thickness)?saved.specific.garlock.thickness:null,
        application:String(common.application||'').slice(0,500),
        medium:resolve.medium(common.medium),
        temperature:resolve.option('temperature',common.temperature),
        pressure:resolve.option('pressure',common.pressure),
        certificate:resolve.certificates(Array.isArray(specific.certificate)?specific.certificate:[]),
        tightness:resolve.option('performance',specific.tightness)
      },
      step:'criteria',
      view:saved?.view==='table'?'table':'grid'
    };
  }
  const api={profiles,effectiveFilters,context,serialize,restore};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.STAMPWorkflow=api;
})(typeof window!=='undefined'?window:globalThis);
