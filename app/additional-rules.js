(function(root){
  'use strict';
  const normName=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');

  /* ── Frenzelit: đường cong áp suất–nhiệt độ số theo từng môi chất (novaDISC) ──
     Dữ liệu đi kèm bộ vật liệu bổ sung. Không có thang A/B/C; không dùng một
     đường chung cho mọi môi chất; thiếu dữ liệu không phải "không tương thích". */
  function frenzelitPt(){return (root.ADDITIONAL_MATERIALS||{}).frenzelit_pt||null;}
  let mediaIndex=null;
  function frenzelitMedium(title){
    const pt=frenzelitPt();if(!pt)return null;
    if(!mediaIndex){mediaIndex=new Map();pt.media.forEach((m,i)=>{if(!mediaIndex.has(m.key))mediaIndex.set(m.key,i);});}
    const i=mediaIndex.get(normName(title));
    return i==null?null:{index:i,medium:pt.media[i]};
  }
  function frenzelitProfile(p,title){
    const pt=frenzelitPt();if(!pt)return null;
    const hit=frenzelitMedium(title);if(!hit)return {medium:null};
    const row=pt.links[p.id];
    const idx=row?row[hit.index]:-1;
    return {medium:hit.medium,profile:idx>=0?pt.profiles[idx]:null};
  }
  /* Áp suất cho phép tại nhiệt độ t, nội suy tuyến tính dọc đường cong theo đúng
     thứ tự điểm gốc (không sắp xếp lại). Lấy giá trị nhỏ nhất nếu nhiều đoạn phủ t. */
  function curvePressureAt(profile,t){
    const pts=profile.pts||[];let best=null;
    for(let i=1;i<pts.length;i++){
      const [x1,y1]=pts[i-1],[x2,y2]=pts[i];
      const lo=Math.min(x1,x2),hi=Math.max(x1,x2);
      if(t<lo||t>hi)continue;
      const y=x2===x1?Math.min(y1,y2):y1+(t-x1)*(y2-y1)/(x2-x1);
      best=best==null?y:Math.min(best,y);
    }
    return best;
  }
  function fmt(n){return Math.round(n*100)/100;}
  /* ── Hãng nhập từ catalogue PDF (JEIL, TOMBO, Valqua, TaeHwa) ─────────────
     Trần nhiệt độ/áp suất là giá trị rời rạc in trong catalogue; bảng kháng
     hóa chất chỉ đọc đúng CỘT của chính mã đó; điều kiện cấm ưu tiên hơn bảng. */
  const CATALOGUE_BRANDS=['JEIL','TOMBO','Valqua','TAEHWA'];
  const isCat=b=>CATALOGUE_BRANDS.indexOf(b)>=0;
  const catName=p=>p.catalogue_label||('catalogue '+(p.brand||''));
  /* Khi catalogue không in trần chung, biên sàng lọc là điều kiện khắt khe nhất. */
  function catCeilings(l){
    const env=l.conditional_envelope||null;
    return{
      tMin:l.temperature_min_c!=null?l.temperature_min_c:(env?env.temperature_min_c:null),
      tCeil:l.temperature_continuous_c!=null?l.temperature_continuous_c
        :l.temperature_max_c!=null?l.temperature_max_c:(env?env.temperature_max_c:null),
      pCeil:l.pressure_max_bar!=null?l.pressure_max_bar:(env?env.pressure_max_bar:null),
      envTxt:env&&l.temperature_max_c==null?` (theo điều kiện "${env.condition}")`:''
    };
  }
  /* Điều kiện cấm/loại trừ in trên trang sản phẩm — ưu tiên hơn mọi mức thử thuận lợi.
     Điều kiện cấm GẮN VỚI MÔI CHẤT chỉ áp dụng khi đúng môi chất đó được chọn;
     ngưỡng nhiệt độ đi kèm là điều kiện phụ, không phải một điều kiện cấm độc lập. */
  function matchMedium(pr,f){
    return !!(f.medium&&(pr.media||[]).some(m=>
      normName(f.medium.title).indexOf(normName(m))>=0||normName(m).indexOf(normName(f.medium.title))>=0));
  }
  function prohibitionChecks(p,f,t,add){
    for(const pr of p.prohibitions||[]){
      const hasMedia=(pr.media||[]).length>0;
      const overT=pr.temperature_min_c!=null&&t!==null&&t>=pr.temperature_min_c;
      if(hasMedia){
        if(!matchMedium(pr,f))continue;
        if(pr.temperature_min_c==null||overT)
          add('medium','fail',`ĐIỀU KIỆN CẤM trong ${catName(p)}: ${pr.text} Nguồn: ${pr.source}.`);
        else
          add('medium','review',`Môi chất này có điều kiện cấm trong ${catName(p)}: ${pr.text} Điều kiện đang chọn chưa chạm ngưỡng, cần kiểm tra nồng độ và nhiệt độ thực tế. Nguồn: ${pr.source}.`);
      }else if(pr.temperature_min_c!=null){
        if(overT)add('temperature','fail',`ĐIỀU KIỆN CẤM trong ${catName(p)}: ${pr.text} Điều kiện đang chọn là ${t} °C. Nguồn: ${pr.source}.`);
        else if(t===null)add('temperature','review',`Nguồn cấm dùng từ ${pr.temperature_min_c} °C trở lên: ${pr.text} Nguồn: ${pr.source}.`);
      }
      /* Loại trừ theo dạng môi chất (khí) hiển thị ở hồ sơ và tiêu chí ứng dụng,
         không áp vào sàng lọc thẻ vì STAMP chưa có ô trạng thái lưu chất. */
    }
  }
  function mediumCheck(p,f,add){
    const hasCol=isCat(p.brand)&&p.chemical_column&&Array.isArray(p.chemicals)&&p.chemicals.length;
    const row=hasCol?p.chemicals.find(x=>normName(x.title)===normName(f.medium.title)):null;
    const cond=row&&(row.concentration||row.temperature_c!=null)
      ?` Điều kiện thử in trong nguồn: ${[row.concentration,row.temperature_c!=null?row.temperature_c+' °C':null,row.duration_days?row.duration_days+' ngày':null].filter(Boolean).join(', ')}.`
      :' Catalogue chưa nêu nồng độ và nhiệt độ thử chung.';
    if(row&&row.rating==='A')add('medium','pass',`Bảng kháng hóa chất cột ${p.chemical_column}: "${row.title}" xếp mức A (phù hợp theo bảng).${cond}`);
    else if(row&&row.rating==='B')add('medium','review',`Bảng kháng hóa chất cột ${p.chemical_column}: "${row.title}" xếp mức B — phụ thuộc điều kiện vận hành. Cần xác nhận nồng độ và nhiệt độ.`);
    else if(row&&row.rating==='C')add('medium','fail',`Bảng kháng hóa chất cột ${p.chemical_column}: "${row.title}" xếp mức C — không phù hợp.`);
    else if(row)add('medium','review',`"${row.title}" có trong bảng của ${p.style} nhưng ô đánh giá để trống trong nguồn. Không suy ra mức từ mã khác.`);
    else if(hasCol)add('medium','review',`Môi chất "${f.medium.title}" không có trong ${p.chemicals.length} dòng của bảng kháng hóa chất ${catName(p)}. Không suy ra từ môi chất gần giống.`);
    else if(isCat(p.brand))add('medium','review',`${catName(p)} không có cột kháng hóa chất riêng cho ${p.style}. Không dùng cột của mã khác thay thế.`+
      (p.unsuitable_fluids_text?` Môi chất bị loại trừ theo nguyên văn nguồn: ${p.unsuitable_fluids_text}`:''));
    else add('medium','review','Chưa có ma trận tương thích hóa chất đúng cấp vật liệu này. Không dùng quy tắc của KLINGER hay Garlock thay thế.');
  }
  function assess(p,f){
    const checks=[],add=(key,status,text)=>checks.push({key,status,text});
    const t=f.temperature?+f.temperature.value:null,pres=f.pressure?+f.pressure.value:null,l=p.limits||{};
    const anyCriterion=t!==null||pres!==null||!!f.medium||!!(f.certificate&&f.certificate.length)||!!f.tightness||!!f.thickness;
    /* Loại sản phẩm chưa có bộ quy tắc đánh giá (packing, insulation, spiral wound, jacketed...):
       chỉ hiện hồ sơ tra cứu. Không áp quy tắc gioăng tấm, không kết luận phù hợp. */
    if(p.lookup_only){
      if(!anyCriterion)return {status:'unfiltered',checks};
      add('ruleset','review',(p.lookup_only_reason||'Loại sản phẩm này chưa có bộ quy tắc đánh giá trong ứng dụng.')+' Hồ sơ chỉ dùng để tra cứu; không áp quy tắc gioăng tấm và không kết luận phù hợp.');
      if(t!==null||pres!==null)add('limits','review','Giới hạn in trong catalogue chỉ để tham chiếu: '+(l.basis||'chưa nêu cơ sở')+' Cần kỹ sư đối chiếu đúng cấu hình thực tế.');
      if(f.medium)mediumCheck(p,f,add);
      return {status:checks.some(x=>x.status==='fail')?'fail':'review',checks};
    }
    /* Frenzelit: tra đúng đường cong của môi chất đang chọn, thay cho trần T/P độc lập. */
    if(p.brand==='FRENZELIT'&&frenzelitPt()){
      if(p.identity_status==='verified'&&!f.medium&&(t!==null||pres!==null))
        add('pt','review','Frenzelit công bố đường cong áp suất–nhiệt độ RIÊNG cho từng môi chất. Hãy chọn môi chất để tra đúng đường cong; không dùng trần T/P độc lập thay đường cong.');
      if(f.medium){
        const hit=frenzelitProfile(p,f.medium.title);
        if(!hit||!hit.medium)add('medium','review',`Môi chất "${f.medium.title}" không có trong ${frenzelitPt().media.length} môi chất của novaDISC. Không suy từ môi chất gần giống.`);
        else if(!hit.profile)add('medium','review',`novaDISC không trả đường cong của ${p.style} cho "${hit.medium.name}" (trạng thái nguồn: ${hit.medium.status}). Đây là thiếu dữ liệu, KHÔNG phải kết luận không tương thích.`);
        else{
          const pr=hit.profile;
          const noteTxt=(hit.medium.notes||[]).join(' ');
          if(t!==null&&(t<pr.tmin||t>pr.tmax))
            add('temperature','fail',`Đường cong novaDISC của ${p.style} với "${hit.medium.name}" chỉ có dải ${pr.tmin} … ${pr.tmax} °C; ${t} °C nằm ngoài dải này.`);
          else if(t!==null){
            const allowed=curvePressureAt(pr,t);
            if(allowed==null)add('temperature','review',`${t} °C nằm trong dải ${pr.tmin} … ${pr.tmax} °C nhưng không rơi vào đoạn nào của đường cong đã lưu. Cần tra lại trên novaDISC.`);
            else if(pres!==null)add('pt',pres>allowed?'fail':'pass',`Đường cong novaDISC (${p.style} · "${hit.medium.name}"): tại ${t} °C cho phép ${fmt(allowed)} bar; điều kiện đang chọn ${pres} bar.`);
            else add('pt','review',`Đường cong novaDISC (${p.style} · "${hit.medium.name}"): tại ${t} °C cho phép ${fmt(allowed)} bar. Hãy nhập áp suất để đối chiếu.`);
          }else if(pres!==null){
            add('pressure',pres>pr.peak?'fail':'review',`Đỉnh đường cong của ${p.style} với "${hit.medium.name}" là ${pr.peak} bar, chỉ đạt được trong một khoảng nhiệt độ nhất định (${pr.tmin} … ${pr.tmax} °C). Hãy nhập nhiệt độ để tra đúng điểm.`);
          }else{
            add('medium','review',`Có đường cong novaDISC cho ${p.style} với "${hit.medium.name}" (dải ${pr.tmin} … ${pr.tmax} °C, đỉnh ${pr.peak} bar). Hãy nhập nhiệt độ và áp suất để đối chiếu.`);
          }
          if(noteTxt)add('medium','review',`Ghi chú nguồn cho "${hit.medium.name}": ${noteTxt}`);
          if((pr.issues||[]).length)add('pt','review',`Đường cong này có bất nhất nguồn (${pr.issues.join(', ')}); cần thẩm định, không tự lấy số cao hơn.`);
          add('pt','review','Đường cong là kết quả selector của hãng theo bộ điều kiện đã ghi (Viet Nam/group 4, normal range, TA Luft = false), chưa phải đánh giá đủ cho mối ghép mặt bích.');
        }
      }
      if(f.certificate?.length){
        const labels=(p.certification_labels||[]);
        const miss=f.certificate.filter(rc=>!labels.some(cl=>normName(cl.label).includes(normName(String(rc.title||'').split(' ')[0]))));
        add('certificate',miss.length?'fail':'review',miss.length
          ?`TDS của ${p.style} không nêu: ${miss.map(m=>m.title).join(', ')}.`
          :`TDS của ${p.style} có nêu ${f.certificate.map(c=>c.title).join(', ')} nhưng là tuyên bố của hãng, chưa xác minh còn hiệu lực. "Planned"/"coming soon" không phải đã đạt.`);
      }
      return {status:checks.some(x=>x.status==='fail')?'fail':checks.some(x=>x.status==='review')?'review':checks.length?'pass':'unfiltered',checks};
    }
    if(p.identity_status==='generic')add('identity','review','Đây là tên vật liệu chung. Cần xác định hãng, mã/compound và datasheet của hàng thực tế trước khi đánh giá ứng dụng.');
    if(p.identity_unverified||p.identity_status==='unverified')add('identity','review','Chưa xác minh được đúng mã trong tài liệu chính thức của hãng. Không gán thông số từ mã khác.');
    if(p.record_kind==='family_pattern')add('identity','review','Đây là mẫu mã dòng chưa xác định alloy/cấu hình, không phải mã bán hàng hoàn chỉnh.');
    if(isCat(p.brand))prohibitionChecks(p,f,t,add);
    /* Catalogue PDF: dùng trần rời rạc đã in, kể cả khi trần đó đi kèm một điều kiện. */
    if(isCat(p.brand)&&(t!==null||pres!==null)){
      const cc=catCeilings(l),peakT=l.peak_temperature_c,peakP=l.peak_pressure_bar;
      const byFluid=(l.pressure_by_fluid||[]).filter(x=>x.maximum_bar!=null);
      const fluidBars=byFluid.map(x=>x.maximum_bar);
      const pFluidMin=fluidBars.length?Math.min.apply(null,fluidBars):null;
      const pFluidMax=fluidBars.length?Math.max.apply(null,fluidBars):null;
      const fluidTxt=byFluid.map(x=>x.fluid_group+' '+x.maximum_bar+' bar').join('; ');
      if(t!==null){
        if(Number.isFinite(cc.tMin)&&t<cc.tMin)add('temperature','fail',`${t} °C thấp hơn nhiệt độ tối thiểu ${cc.tMin} °C in trong ${catName(p)}${cc.envTxt}.`);
        else if(Number.isFinite(peakT)&&t>peakT)add('temperature','fail',`${t} °C vượt cả ngưỡng đỉnh ngắn hạn ${peakT} °C của ${catName(p)}.`);
        else if(Number.isFinite(cc.tCeil)&&t>cc.tCeil)add('temperature',Number.isFinite(peakT)?'review':'fail',`${t} °C cao hơn trần nhiệt độ ${cc.tCeil} °C in trong ${catName(p)}${cc.envTxt}`+
          (Number.isFinite(peakT)?`, chỉ còn trong vùng đỉnh ngắn hạn ${peakT} °C — vùng đỉnh không bảo đảm vận hành liên tục.`:'.'));
        else if(Number.isFinite(cc.tCeil))add('temperature','pass',`${t} °C nằm trong trần nhiệt độ ${Number.isFinite(cc.tMin)?cc.tMin+' … ':''}${cc.tCeil} °C in trong ${catName(p)}${cc.envTxt}.`);
        else add('temperature','review',`${catName(p)} không in trần nhiệt độ dạng số cho ${p.style}; chỉ có đồ thị miền sử dụng chưa số hóa.`);
      }
      if(pres!==null){
        if(Number.isFinite(cc.pCeil))add('pressure',pres>cc.pCeil?'fail':'pass',`Trần áp suất in trong ${catName(p)}: ${cc.pCeil} bar${cc.envTxt}.`);
        else if(Number.isFinite(pFluidMax)&&pres>pFluidMax)add('pressure','fail',`${pres} bar vượt cả trần cao nhất ${pFluidMax} bar trong bảng phân theo nhóm môi chất (${fluidTxt}).`);
        else if(Number.isFinite(pFluidMin)&&pres>pFluidMin)add('pressure','review',`Catalogue phân trần theo nhóm môi chất: ${fluidTxt}. ${pres} bar chỉ nằm trong các nhóm có trần cao hơn ${pFluidMin} bar — phải xác nhận đúng nhóm môi chất, không gộp các nhóm thành một Pmax chung.`);
        else if(Number.isFinite(pFluidMin))add('pressure','pass',`${pres} bar nằm trong mọi nhóm môi chất được in: ${fluidTxt}.`);
        else if(Number.isFinite(peakP))add('pressure',pres>peakP?'fail':'review',`Catalogue chỉ công bố áp suất đỉnh ngắn hạn ${l.peak_pressure_as_printed||peakP+' bar'}. Giá trị đỉnh không phải định mức vận hành.`);
        else add('pressure','review',`${catName(p)} không in trần áp suất dạng số cho ${p.style}.`);
      }
      if(f.medium)mediumCheck(p,f,add);
      add('pt','review',`${catName(p)} công bố các trần RỜI RẠC và chưa số hóa đường bao p–T. Không kết luận phù hợp chỉ từ các trần độc lập; đối chiếu bằng ảnh trang nguồn.`);
      return {status:checks.some(x=>x.status==='fail')?'fail':checks.some(x=>x.status==='review')?'review':checks.length?'pass':'unfiltered',checks};
    }
    if(t!==null){
      if(Number.isFinite(l.temperature_max_c))add('temperature',t>l.temperature_max_c?'fail':t>l.temperature_continuous_c?'review':'pass',`T nguồn: liên tục ${l.temperature_continuous_c??'chưa xác định'} °C; ngắn hạn ${l.temperature_max_c} °C. Đây là trần riêng của cấp cơ sở trong TDS.`);
      else if(Number.isFinite(l.temperature_continuous_c)&&Number.isFinite(l.peak_temperature_c))add('temperature',t>l.peak_temperature_c?'fail':t>l.temperature_continuous_c?'review':'pass',`T nguồn: liên tục ${l.temperature_continuous_c} °C; đỉnh ngắn hạn ${l.peak_temperature_c} °C. Giá trị đỉnh không phải nhiệt độ vận hành liên tục.`);
      else if(Number.isFinite(l.temperature_continuous_c))add('temperature',t>l.temperature_continuous_c?'fail':'pass',`T nguồn: nhiệt độ liên tục ${l.temperature_continuous_c} °C. Catalogue chưa nêu ngưỡng ngắn hạn riêng.`);
      else add('temperature','review','Chưa có giới hạn nhiệt độ xác minh cho vật liệu thực tế.');
    }
    if(pres!==null){
      if(Number.isFinite(l.pressure_max_bar))add('pressure',pres>l.pressure_max_bar?'fail':'pass',`Trần áp suất riêng của cấp không kim loại theo TDS: ${l.pressure_max_bar} bar. Không áp số liệu biến thể có kim loại.`);
      else if(Number.isFinite(l.peak_pressure_bar))add('pressure',pres>l.peak_pressure_bar?'fail':'review',`Catalogue chỉ công bố áp suất đỉnh ngắn hạn ${l.peak_pressure_as_printed||l.peak_pressure_bar+' bar'}${l.peak_pressure_as_printed?' (tương đương khoảng '+l.peak_pressure_bar+' bar)':''}. Giá trị đỉnh không phải định mức vận hành; chưa có trần áp suất liên tục.`);
      else if(l.pressure_class_as_printed)add('pressure','review',`Catalogue chỉ nêu cấp danh nghĩa ${l.pressure_class_as_printed}. Class/lb không phải psi và không phải bar; không quy đổi thành áp suất làm việc.`);
      else add('pressure','review','Chưa có giới hạn áp suất xác minh cho vật liệu thực tế.');
    }
    if(f.medium)mediumCheck(p,f,add);
    if(t!==null||pres!==null)add('pt','review','Chưa có quy tắc áp suất–nhiệt độ kết hợp đủ điều kiện. Không kết luận phù hợp chỉ từ các trần độc lập.');
    return {status:checks.some(x=>x.status==='fail')?'fail':checks.some(x=>x.status==='review')?'review':checks.length?'pass':'unfiltered',checks};
  }
  const api={assess};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AdditionalRules=api;
})(typeof window!=='undefined'?window:globalThis);
