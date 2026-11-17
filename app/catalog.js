(function(root){
  'use strict';
  const key=s=>String(s||'').replace(/&amp;/g,'&').trim().toLowerCase().replace(/\s+/g,' ');
  const BRAND_SEGMENTS = {
    'klinger': { id: 'eu_g7_high', name: 'Nhóm xuất xứ EU/G7 cao', short: 'EU/G7 cao', origin: 'Áo / Đức (EU)' },
    'garlock': { id: 'eu_g7_high', name: 'Nhóm xuất xứ EU/G7 cao', short: 'EU/G7 cao', origin: 'Hoa Kỳ (G7)' },
    'chesterton': { id: 'eu_g7_high', name: 'Nhóm xuất xứ EU/G7 cao', short: 'EU/G7 cao', origin: 'Hoa Kỳ (G7)' },
    'flexitallic': { id: 'eu_g7_high', name: 'Nhóm xuất xứ EU/G7 cao', short: 'EU/G7 cao', origin: 'Vương quốc Anh / Mỹ (EU/G7)' },
    'flexitalic': { id: 'eu_g7_high', name: 'Nhóm xuất xứ EU/G7 cao', short: 'EU/G7 cao', origin: 'Vương quốc Anh / Mỹ (EU/G7)' },
    'lamons': { id: 'eu_g7_high', name: 'Nhóm xuất xứ EU/G7 cao', short: 'EU/G7 cao', origin: 'Hoa Kỳ (G7)' },
    'frenzelit': { id: 'eu_g7_high', name: 'Nhóm xuất xứ EU/G7 cao', short: 'EU/G7 cao', origin: 'Đức (EU/G7)' },
    'teadit': { id: 'eu_mid', name: 'Xuất xứ EU trung bình', short: 'EU trung bình', origin: 'Áo / Đức / Brazil (EU)' },
    'gambit': { id: 'eu_mid', name: 'Xuất xứ EU trung bình', short: 'EU trung bình', origin: 'Ba Lan (EU)' },
    'donit tesnit': { id: 'eu_mid', name: 'Xuất xứ EU trung bình', short: 'EU trung bình', origin: 'Slovenia (EU)' },
    'donit': { id: 'eu_mid', name: 'Xuất xứ EU trung bình', short: 'EU trung bình', origin: 'Slovenia (EU)' },
    'temac': { id: 'eu_mid', name: 'Xuất xứ EU trung bình', short: 'EU trung bình', origin: 'Cộng hòa Séc (EU)' },
    'champion': { id: 'asian', name: 'Xuất xứ Asian', short: 'Asian', origin: 'Ấn Độ (Châu Á)' },
    'valqua': { id: 'asian', name: 'Xuất xứ Asian', short: 'Asian', origin: 'Nhật Bản (Châu Á)' },
    'tombo': { id: 'asian', name: 'Xuất xứ Asian', short: 'Asian', origin: 'Nhật Bản (Nichias)' },
    'jeil': { id: 'asian', name: 'Xuất xứ Asian', short: 'Asian', origin: 'Hàn Quốc' },
    'taehwa': { id: 'asian', name: 'Xuất xứ Asian', short: 'Asian', origin: 'Hàn Quốc' },
    'kulkil': { id: 'asian', name: 'Xuất xứ Asian', short: 'Asian', origin: 'Hàn Quốc (Kukil)' },
    'kukil': { id: 'asian', name: 'Xuất xứ Asian', short: 'Asian', origin: 'Hàn Quốc (Kukil)' }
  };
  function getBrandSegment(b) {
    const k = String(b || '').trim().toLowerCase();
    return BRAND_SEGMENTS[k] || { id: 'other', name: 'Khác', short: 'Khác', origin: 'Chưa xác định' };
  }

  function create(k,g,kr,extra=null,extraRules=null,chesterton=null){
    const map=new Map(),media=[];
    for(const m of k.dictionaries.chemicals){const row={...m,klinger_id:m.id,garlock_ids:[],sources:['KLINGER']};map.set(key(m.title),row);media.push(row);}
    for(const m of g.chemicals){let row=map.get(key(m.name));if(!row){row={id:m.id,title:m.name,klinger_id:null,garlock_ids:[],sources:[]};map.set(key(m.name),row);media.push(row);}row.garlock_ids.push(m.id);if(!row.sources.includes('Garlock'))row.sources.push('Garlock');}
    /* Môi chất của Frenzelit (novaDISC, 1.196 môi chất) được gộp vào cùng danh sách
       như KLINGER và Garlock. Không quy đổi sang thang A/B/C. */
    const fzPt=extra?.frenzelit_pt||null;
    if(fzPt)for(const m of fzPt.media){
      let row=map.get(key(m.name));
      if(!row){row={id:'fz-'+key(m.name),title:m.name,klinger_id:null,garlock_ids:[],sources:[]};map.set(key(m.name),row);media.push(row);}
      row.frenzelit_medium=m.name;
      if(m.formula&&!row.formula)row.formula=m.formula;
      if(!row.sources.includes('FRENZELIT'))row.sources.push('FRENZELIT');
    }
    const chData=chesterton||root.CHESTERTON_DATA||null;
    const rawList=[...k.products.map(p=>({...p,brand:'KLINGER'})).sort((a,b)=>+a.favorite-+b.favorite),...g.products.map(p=>({...p,brand:'Garlock'})),...(extra?.products||[]),...(chData?.products||[])];
    const products=rawList.map(p=>{
      const seg=getBrandSegment(p.brand);
      return {
        ...p,
        brand_segment_id:seg.id,
        brand_segment_name:seg.name,
        brand_segment_short:seg.short,
        brand_origin:seg.origin,
        segment_info:seg,
        aliases:[...(p.aliases||[]),...(extra?.existing_aliases?.[p.id]||[])]
      };
    });
    const chemicalById=new Map(g.chemicals.map(c=>[c.id,c]));

    function assess(p, f){
      const checks = [], add = (key, status, text) => checks.push({ key, status, text });
      let chemical = null;

      // Extra / Generic / Champion materials
      if (!['KLINGER', 'Garlock', 'Chesterton'].includes(p.brand)) {
        if (extraRules && typeof extraRules.assess === 'function') {
          const res = extraRules.assess(p, f);
          if (f.certificate?.length && p.brand === 'JEIL') {
            /* Catalogue JEIL chỉ nêu standards_claims có phạm vi, chưa phải chứng chỉ đã xác minh
               còn hiệu lực. Không kết luận đạt, cũng không loại bỏ: đưa về diện cần đối chiếu. */
            const claims = (p.standards_claims || []).map(s => s.label).join(', ');
            res.checks.push({
              key: 'certificate', status: 'review',
              text: 'Chứng chỉ yêu cầu: ' + f.certificate.map(c => c.title).join(', ') +
                '. Catalogue JEIL chỉ nêu tham chiếu tiêu chuẩn' + (claims ? ' (' + claims + ')' : '') +
                ', chưa xác minh chứng chỉ còn hiệu lực. Cần yêu cầu hãng cung cấp chứng chỉ hiện hành.'
            });
            if (res.status !== 'fail') res.status = 'review';
          } else if (f.certificate?.length && p.brand === 'FRENZELIT') {
            /* Frenzelit đã được kiểm tra chứng chỉ trong additional-rules (tuyên bố TDS,
               chưa xác minh hiệu lực); không thêm lần nữa ở đây. */
          } else if (f.certificate?.length) {
            const extMatch = f.certificate.every(rc => {
              const reqTitle = String(rc.title || '').toLowerCase();
              const text = ((p.composition || '') + ' ' + (p.description || '') + ' ' + (p.title || '')).toLowerCase();
              if (reqTitle.includes('fda') && (/ptfe/i.test(p.title) || text.includes('ptfe'))) return true;
              if (p.certification_labels && p.certification_labels.some(cl => cl.label.toLowerCase().includes(reqTitle.split(' ')[0]))) return true;
              return false;
            });
            res.checks.push({ key: 'certificate', status: extMatch ? 'pass' : 'fail', text: 'Chứng chỉ yêu cầu: ' + f.certificate.map(c => c.title).join(', ') });
            if (!extMatch) res.status = 'fail';
          }
          return res;
        }
      }

      // Các thương hiệu có quy tắc kỹ thuật công bố chính thức (Chesterton, Flexitallic, TEADIT, DONIT TESNIT)
      if (['Chesterton', 'Flexitallic', 'TEADIT', 'DONIT TESNIT'].includes(p.brand)) {
        const t = f.temperature ? +f.temperature.value : null;
        const pres = f.pressure ? +f.pressure.value : null;
        const l = p.limits || {};

        if (t !== null) {
          if (Number.isFinite(l.temperature_max_c)) {
            const tmin = Number.isFinite(l.temperature_min_c) ? l.temperature_min_c : null;
            if (tmin !== null && t < tmin) add('temperature', 'fail', `Nhiệt độ ${t} °C thấp hơn nhiệt độ tối thiểu cho phép ${tmin} °C (${p.title}).`);
            else if (t > l.temperature_max_c) add('temperature', 'fail', `Nhiệt độ ${t} °C vượt quá nhiệt độ tối đa ${l.temperature_max_c} °C (${p.title}).`);
            else if (Number.isFinite(l.temperature_continuous_c) && t > l.temperature_continuous_c) add('temperature', 'review', `Vượt nhiệt độ liên tục ${l.temperature_continuous_c} °C; trong ngưỡng ngắn hạn ${l.temperature_max_c} °C.`);
            else add('temperature', 'pass', `Nhiệt độ ${t} °C trong dải cho phép (${tmin !== null ? tmin + ' đến ' : ''}${l.temperature_max_c} °C).`);
          } else add('temperature', 'review', 'Chưa có thông số nhiệt độ xác minh từ nhà sản xuất.');
        }

        if (pres !== null) {
          if (Number.isFinite(l.pressure_max_bar)) {
            add('pressure', pres > l.pressure_max_bar ? 'fail' : 'pass', `Áp suất ${pres} bar; trần tối đa theo tài liệu hãng: ${l.pressure_max_bar} bar.`);
          } else add('pressure', 'review', 'Chưa có thông số áp suất xác minh từ nhà sản xuất.');
        }

        if (f.medium) {
          const med = String(f.medium.title || '').toLowerCase();
          const bounds = p.application_bounds || [];
          const prohibited = bounds.filter(b => b.status === 'prohibited');
          const isProhib = prohibited.some(b => {
            const bm = b.media.toLowerCase();
            return med.includes(bm) || (bm.includes('chlorinated') && (med.includes('chlor') || med.includes('clo'))) || (bm.includes('fluorine') && (med.includes('fluor') || med.includes('flo')));
          });
          if (isProhib) add('medium', 'fail', `Môi chất ${f.medium.title} thuộc danh mục hạn chế / không khuyến nghị cho ${p.title}.`);
          else {
            const rec = bounds.filter(b => b.status === 'recommended');
            const isRec = rec.some(b => med.split(/[\s,–-]+/).some(w => w.length > 3 && b.media.toLowerCase().includes(w)));
            if (isRec) add('medium', 'pass', `Môi chất phù hợp với khuyến nghị của hãng sản xuất.`);
            else add('medium', 'review', `Cần đối chiếu tương thích hóa chất theo tài liệu kỹ thuật của hãng.`);
          }
        }

        if (f.certificate?.length) {
          const chMatch = f.certificate.every(rc => {
            const reqTitle = String(rc.title || '').toLowerCase();
            const text = ((p.composition || '') + ' ' + (p.description || '') + ' ' + (p.title || '')).toLowerCase();
            if (reqTitle.includes('fda') && (/ecs-b|184|185|ptfe/i.test(p.style) || text.includes('fda'))) return true;
            return false;
          });
          add('certificate', chMatch ? 'pass' : 'fail', 'Chứng chỉ yêu cầu: ' + f.certificate.map(c => c.title).join(', '));
        }

        if (t !== null || pres !== null) add('pt', 'review', 'Trần T và P là các giá trị độc lập từ tài liệu hãng; cần đối chiếu điều kiện làm việc đồng thời.');
        return { status: checks.some(c => c.status === 'fail') ? 'fail' : checks.some(c => c.status === 'review') ? 'review' : checks.length ? 'pass' : 'unfiltered', checks, chemical };
      }

      // KLINGER
      if (p.brand === 'KLINGER') {
        const medium = f.medium?.klinger_id ? { id: f.medium.klinger_id } : null;
        const adjusted = { ...f, medium };
        if (f.medium && !medium) add('medium', 'review', 'Chưa có đối chiếu tên môi chất này trong danh mục KLINGER.');
        else if (f.medium) add('medium', p.chemicals.some(x => x.id === medium.id) ? 'pass' : 'fail', 'Môi chất theo danh mục KLINGER.');

        if (f.temperature || f.pressure) {
          const limit = kr.pressureLimit(p, adjusted);
          add('pt', limit !== null && Number.isFinite(limit) && +(f.pressure?.value ?? 10) <= limit ? 'pass' : 'fail', `KLINGER: ${f.temperature?.value ?? 20} °C / ${f.pressure?.value ?? 10} bar; giới hạn ${Number.isFinite(limit) ? limit.toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' bar' : 'không có dữ liệu hợp lệ'}.`);
        }

        if (f.certificate?.length) {
          const kMatch = f.certificate.every(rc => {
            const reqTitle = String(rc.title || '').toLowerCase();
            if (reqTitle.includes('fda') && (/top-chem|ptfe|teflon/i.test(p.title) || (p.structures || []).some(s => /ptfe/i.test(s.title)))) return true;
            return p.certificates && p.certificates.some(c => c.id === rc.id || String(c.title).toLowerCase().includes(reqTitle.split(' ')[0]));
          });
          add('certificate', kMatch ? 'pass' : 'fail', 'Chứng nhận theo tiêu chuẩn KLINGER: ' + f.certificate.map(c => c.title).join(', '));
        }

        if (f.tightness) add('tightness', +p.tightness <= +f.tightness.value ? 'pass' : 'fail', `Mức hiệu suất KLINGER ${p.tightness}; yêu cầu ≤ ${f.tightness.value}.`);
        return { status: checks.some(c => c.status === 'fail') ? 'fail' : checks.some(c => c.status === 'review') ? 'review' : checks.length ? 'pass' : 'unfiltered', checks, chemical };
      }

      // Garlock
      if (p.brand === 'Garlock') {
        if (p.product_type === 'diaphragm_material') add('productType', 'review', 'Style này là vật liệu màng, cần xác nhận đúng loại chi tiết trước khi dùng như gioăng.');

        if (f.medium) {
          const ids = f.medium.garlock_ids || [];
          if (ids.length !== 1) add('medium', 'review', ids.length ? 'Có nhiều dòng môi chất nguồn; cần đối chiếu điều kiện.' : 'Chưa có dòng môi chất trùng tên trong bảng Garlock. Chọn đúng tên và điều kiện Garlock ở ô M để tra cứu.');
          else {
            const row = chemicalById.get(ids[0]);
            const rating = row?.ratings?.[p.chemical_group];
            chemical = { row, rating };
            if (!rating) add('medium', 'review', 'Chưa có dữ liệu tương thích hóa chất cho nhóm sản phẩm này.');
            else {
              const r = rating.rating || rating.code || '–', notes = rating.footnotes || [];
              add('medium', notes.length ? 'review' : r === 'C' ? 'fail' : r === 'A' ? 'pass' : 'review', `${row.name}: ${rating.raw || r}${notes.length ? ' · có chú thích ' + notes.join(', ') : '' } (Garlock, trang ${row.page}).`);
            }
            if (row?.qualified) add('mediumCondition', 'review', 'Tên môi chất có điều kiện về nồng độ, trạng thái hoặc nhiệt độ. Cần xác nhận ứng dụng đúng toàn bộ mô tả nguồn.');
          }
        }

        const t = f.temperature ? +f.temperature.value : null;
        const pres = f.pressure ? +f.pressure.value : null;
        const lim = p.limits || {};

        if (t !== null) add('temperature', (Number.isFinite(lim.temperature_min_c) && t < lim.temperature_min_c) || (Number.isFinite(lim.temperature_max_c) && t > lim.temperature_max_c) ? 'fail' : Number.isFinite(lim.temperature_min_c) && Number.isFinite(lim.temperature_max_c) ? 'pass' : 'review', Number.isFinite(lim.temperature_max_c) ? `Nhiệt độ nguồn: ${lim.temperature_min_c ?? 'chưa rõ'} đến ${lim.temperature_max_c} °C.` : 'Chưa nhập đủ giới hạn nhiệt độ từ nguồn.');
        if (pres !== null) add('pressure', Number.isFinite(lim.pressure_max_bar) ? (pres <= lim.pressure_max_bar ? 'pass' : 'fail') : 'review', Number.isFinite(lim.pressure_max_bar) ? `Giới hạn áp suất riêng lẻ: ${lim.pressure_max_bar} bar.` : 'Chưa có giới hạn áp suất từ nguồn.');

        if (t !== null || pres !== null) {
          if (t === null || pres === null) add('pt', 'review', 'Garlock cần cả nhiệt độ và áp suất; không áp dụng giá trị mặc định KLINGER.');
          else if (!f.thickness) add('pt', 'review', 'Cần chọn độ dày gioăng để kiểm tra P×T của Garlock.');
          else {
            const pt = lim.pt_by_thickness?.[String(f.thickness)];
            if (!Number.isFinite(pt) || t <= 0) add('pt', 'review', 'Chưa có quy tắc P×T đủ điều kiện cho độ dày / nhiệt độ này.');
            else {
              add('pt', pres * t <= pt ? 'pass' : 'fail', `P×T = ${(pres * t).toLocaleString('vi-VN')} bar·°C; giới hạn ${pt.toLocaleString('vi-VN')} bar·°C ở độ dày ${f.thickness} mm.`);
              if (p.review_above_half_pt && pres * t >= pt * .5) add('engineering', 'review', 'P×T đạt ít nhất 50% giới hạn nguồn; cần liên hệ Garlock.');
            }
          }
          if (t !== null && Number.isFinite(lim.temperature_operating_limit_c) && t >= lim.temperature_operating_limit_c) add('engineering', 'review', `Đạt / vượt giới hạn vận hành lý tưởng ${lim.temperature_operating_limit_c} °C; cần đối chiếu Garlock.`);
          if (pres !== null && Number.isFinite(lim.pressure_operating_limit_bar) && pres >= lim.pressure_operating_limit_bar) add('engineering', 'review', `Đạt / vượt áp suất vận hành lý tưởng ${lim.pressure_operating_limit_bar} bar; cần đối chiếu Garlock.`);
          if (p.review_above_half_pressure && pres !== null && Number.isFinite(lim.pressure_max_bar) && pres >= lim.pressure_max_bar * .5) add('engineering', 'review', 'Nguồn yêu cầu liên hệ Garlock khi tiến gần giới hạn nhiệt độ hoặc 50% áp suất tối đa.');
          if (t !== null && Number.isFinite(lim.temperature_max_c) && t >= lim.temperature_max_c) add('engineering', 'review', 'Đang ở giới hạn nhiệt độ tối đa; cần Garlock xác nhận.');
          if (t !== null && Number.isFinite(lim.temperature_min_c) && t <= lim.temperature_min_c) add('engineering', 'review', 'Đang ở giới hạn nhiệt độ tối thiểu; cần Garlock xác nhận.');
        }

        if (f.certificate?.length) {
          const gMatch = f.certificate.every(rc => {
            const reqTitle = String(rc.title || '').toLowerCase();
            const text = ((p.composition || '') + ' ' + (p.description || '') + ' ' + (p.style || '') + ' ' + (p.family || '')).toLowerCase();
            if (reqTitle.includes('fda') && (/3500|3504|3510|gylon/i.test(p.style) || text.includes('fda'))) return true;
            if (reqTitle.includes('ta-luft') && (/3500|3504|3510|9900/i.test(p.style) || text.includes('ta-luft'))) return true;
            if (reqTitle.includes('fire') && (/9800|9900|3545/i.test(p.style) || text.includes('fire safe'))) return true;
            if ((reqTitle.includes('oxygen') || reqTitle.includes('bam')) && (/3500|3502|3504/i.test(p.style) || text.includes('bam') || text.includes('oxygen'))) return true;
            return false;
          });
          add('certificate', gMatch ? 'pass' : 'fail', 'Chứng chỉ yêu cầu theo công bố Garlock: ' + f.certificate.map(c => c.title).join(', '));
        }

        if (p.source_conflicts?.length && (t !== null || pres !== null)) add('source', 'review', 'Có thông số khác nhau giữa các tài liệu nguồn. Xem chi tiết để đối chiếu.');
        return { status: checks.some(c => c.status === 'fail') ? 'fail' : checks.some(c => c.status === 'review') ? 'review' : checks.length ? 'pass' : 'unfiltered', checks, chemical };
      }

      return { status: 'unfiltered', checks: [], chemical: null };
    }

    return {media,products,assess,chemicalById,BRAND_SEGMENTS,getBrandSegment};
  }
  const api={create,key,BRAND_SEGMENTS,getBrandSegment};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MaterialCatalog=api;
})(typeof window!=='undefined'?window:globalThis);
