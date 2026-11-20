(function (root) {
  'use strict';

  /*
   * Xuất PDF theo mẫu văn bản KIDUCO — dùng chung cho mọi dòng sản phẩm.
   *   • Hộp so sánh (dialog.comparison-dialog): nút "Xuất PDF" → BẢNG SO SÁNH KỸ THUẬT, A4 ngang.
   *   • Hộp chi tiết (dialog.detail-dialog): nút "Xuất PDF tài liệu kỹ thuật" → TÀI LIỆU KỸ THUẬT, A4 dọc.
   * Trình bày: băng đầu/chân trang + watermark lấy từ mẫu Word của phòng MKT (app/assets/brand/), nội dung formal
   * đen/xám, Times New Roman 13pt (bảng 11pt); không số trang; bảng so sánh không có chân trang; bỏ thông tin nội bộ (phân khúc, tồn kho);
   * bảng hóa chất chỉ liệt kê hóa chất phù hợp theo ABC; biểu đồ p–T lớn kèm chú thích các vùng.
   * In bằng hộp thoại in của trình duyệt → "Lưu dưới dạng PDF". Không cần thư viện, chạy được khi không có mạng.
   */

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const fmtDate = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  const stamp = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const slug = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'San-pham';
  const text = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');

  // Thông tin chỉ dùng nội bộ, không đưa vào tài liệu gửi khách.
  const INTERNAL = /phân khúc|tồn kho|tình trạng kho|stock|trạng thái dữ liệu|trạng thái xác minh/i;
  const isInternal = (label) => INTERNAL.test(label);

  // Làm sạch một nút DOM để in: bỏ nút bấm/ô nhập/biểu tượng, bỏ style inline, mở mọi <details>, bỏ hàng thông tin nội bộ.
  function clean(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('tr').forEach((tr) => { const th = tr.querySelector('th'); if (th && tr.cells.length === 2 && isInternal(text(th))) tr.remove(); });
    copy.querySelectorAll('button, input, select, textarea, dialog, script, [hidden], svg.search-icon, .chem-search, .chem-filter').forEach((el) => el.remove());
    copy.querySelectorAll('[style]').forEach((el) => el.removeAttribute('style'));
    copy.querySelectorAll('details').forEach((el) => el.setAttribute('open', ''));
    copy.querySelectorAll('a').forEach((a) => { a.textContent = a.textContent.replace(/\s*↗\s*/g, ''); });
    return copy;
  }

  // Bảng tương thích hóa chất → chỉ giữ hóa chất PHÙ HỢP, sắp theo bảng chữ cái (tên quốc tế), dạng danh sách 2 cột để tra.
  // Trả về số hóa chất phù hợp (null nếu mục không có bảng hóa chất).
  const SUITABLE = /✓|phù hợp|đạt|resistant|suitable/i;
  const NOT_SUITABLE = /không phù hợp|không đạt|✗|✕|×/i;
  function chemicalList(container) {
    const table = container.querySelector('table.chem-table') ||
      [...container.querySelectorAll('table')].find((t) => t.rows.length > 20 && /tương thích/i.test(text(t.rows[0])));
    if (!table) return null;
    const header = [...table.rows[0].cells].map(text);
    const iIntl = Math.max(0, header.findIndex((h) => /quốc tế|môi chất|chemical|medium/i.test(h)));
    const iVi = header.findIndex((h) => /tiếng việt/i.test(h));
    const iOk = header.length - 1;
    const items = [...table.rows].slice(1).map((r) => ({
      intl: text(r.cells[iIntl]), vi: iVi >= 0 ? text(r.cells[iVi]) : '', ok: text(r.cells[iOk])
    })).filter((x) => x.intl && SUITABLE.test(x.ok) && !NOT_SUITABLE.test(x.ok));
    items.sort((a, b) => a.intl.localeCompare(b.intl, 'en', { sensitivity: 'base', numeric: true }));
    // Bảng có khung: mỗi hàng 2 hóa chất (STT | Tên quốc tế | Tên tiếng Việt) × 2, đánh số theo thứ tự chữ cái.
    const cell = (x, n) => (x ? `<td class="kp-n">${n}</td><td><b>${esc(x.intl)}</b></td><td>${esc(x.vi || '')}</td>` : '<td class="kp-n"></td><td></td><td></td>');
    let rows = '';
    for (let i = 0; i < items.length; i += 2) rows += `<tr>${cell(items[i], i + 1)}${cell(items[i + 1], i + 2)}</tr>`;
    const list = document.createElement('div');
    list.innerHTML = `<p class="kp-chem-note">Danh sách gồm <b>${items.length}</b> hóa chất được nhà sản xuất đánh giá là phù hợp, sắp xếp theo thứ tự chữ cái của tên quốc tế (đọc từ trái sang phải, từ trên xuống dưới).</p>
      <table class="kp-chem"><thead><tr><th class="kp-n">STT</th><th>Tên quốc tế</th><th>Tên tiếng Việt</th><th class="kp-n">STT</th><th>Tên quốc tế</th><th>Tên tiếng Việt</th></tr></thead><tbody>${rows}</tbody></table>`;
    (table.closest('.chem-table-container') || table).replaceWith(...list.childNodes);
    container.querySelectorAll('p').forEach((p) => { if (/môi chất hóa chất được kiểm tra/i.test(text(p))) p.remove(); });
    return items.length;
  }

  // Biểu đồ p–T: ảnh lớn bên trái, giải thích các vùng (khối .pt-areas-grid ngay sau) đưa vào bên phải trong cùng ô.
  function ptDiagram(container) {
    container.querySelectorAll('.pt-diagram-card').forEach((card) => {
      const img = card.querySelector('.pt-img-wrap img, img');
      let areas = card.nextElementSibling;
      if (!areas || !areas.classList.contains('pt-areas-grid')) areas = null;
      const zones = areas ? [...areas.querySelectorAll('.pt-area-card')].map((a) => ({
        badge: text(a.querySelector('.area-badge')), title: text(a.querySelector('strong')), body: text(a.querySelector('p'))
      })) : [];
      const head = card.querySelector('.pt-diagram-header');
      const box = document.createElement('div');
      box.className = 'kp-pt';
      box.innerHTML = `${head ? `<div class="kp-pt-head">${head.innerHTML}</div>` : ''}
        <div class="kp-pt-grid"><div class="kp-pt-img">${img ? img.outerHTML : ''}</div>
        ${zones.length ? `<div class="kp-pt-zones"><b>Chú thích:</b>${zones.map((z, i) => `<p><b>${'①②③④⑤'[i] || i + 1} ${esc(z.badge.replace(/^VÙNG\s*\d+\s*·\s*/i, '').toLowerCase().replace(/^./, (c) => c.toUpperCase()))}</b> – ${esc(z.title)}. ${esc(z.body)}</p>`).join('')}</div>` : ''}</div>`;
      box.querySelectorAll('img').forEach((i) => { i.removeAttribute('width'); i.removeAttribute('height'); i.removeAttribute('title'); });
      card.replaceWith(box);
      if (areas) areas.remove();
    });
  }

  // Thông số chủ chốt: lấy từ các cặp nhãn/giá trị theo mẫu nhãn kỹ thuật thường gặp.
  const KEY_PATTERNS = [
    [/nhiệt độ.*(tối đa|max|đỉnh|liên tục|làm việc|vận hành)|^T liên tục/i, 'Nhiệt độ tối đa'],
    [/^T đỉnh/i, 'Nhiệt độ đỉnh'],
    [/nhiệt độ|^T tối thiểu/i, 'Nhiệt độ'],
    [/áp suất.*(max|tối đa|cực đại|làm việc)|^áp suất|^P tối đa/i, 'Áp suất'],
    [/mô-men|torque/i, 'Mô-men'],
    [/đường kính trục|cỡ trục/i, 'Đường kính trục'],
    [/tốc độ|vận tốc/i, 'Tốc độ'],
    [/\bpH\b/, 'Dải pH'],
    [/độ dày/i, 'Độ dày'],
    [/tiêu chuẩn|chứng nhận/i, 'Tiêu chuẩn'],
    [/vật liệu nền|vật liệu chính|vật liệu/i, 'Vật liệu']
  ];
  const BLANK = /chưa công bố|chưa xác minh|chưa ghi nhận|không có|^—$|^-$/i;
  const factLabel = (label, key) => (/^T liên tục/i.test(key) ? 'Nhiệt độ liên tục' : /^T tối thiểu/i.test(key) ? 'Nhiệt độ tối thiểu'
    : label === 'Nhiệt độ' ? key.replace(/\s*\(.*\)$/, '') : label);
  function pickFacts(pairs, max) {
    const facts = [];
    for (const [re, label] of KEY_PATTERNS) {
      if (label === 'Nhiệt độ' && facts.some((f) => f.label !== 'Nhiệt độ tối thiểu' && /^Nhiệt độ/.test(f.label))) continue;
      const hit = pairs.find(([k, v]) => re.test(k) && v && !BLANK.test(v) && v.length < 60 && !facts.some((f) => f.key === k || f.value === v));
      if (hit) facts.push({ label: factLabel(label, hit[0]), key: hit[0], value: hit[1] });
      if (facts.length >= max) break;
    }
    return facts;
  }
  function keyFacts(sections, max = 6) {
    const pairs = [];
    sections.forEach((s) => s.body.querySelectorAll('tr').forEach((tr) => {
      const th = tr.querySelector('th'), td = tr.querySelector('td');
      if (th && td && tr.cells.length === 2) pairs.push([text(th), text(td)]);
    }));
    return pickFacts(pairs, max);
  }

  function extractDetail(dialog) {
    const top = dialog.querySelector('.detail-top') || dialog;
    const img = dialog.querySelector('.detail-sidebar-image img, .detail-sidebar img');
    const docs = [...dialog.querySelectorAll('.detail-sidebar a[href^="http"]')].map((a) => ({ label: text(a).replace(/↗/g, '').trim(), url: a.href }));
    const sections = [...dialog.querySelectorAll('.profile-section-card')].map((card, i) => {
      const summary = card.querySelector('summary');
      const num = text(summary?.querySelector('.ps-number')) || String(i + 1);
      let title = text(summary).replace(new RegExp('^' + num), '').trim();
      const body = clean(card.querySelector('.ps-body') || card);
      if (chemicalList(body) !== null) title = 'Hóa chất phù hợp';
      ptDiagram(body);
      body.querySelectorAll('a[href^="http"]').forEach((a) => docs.some((d) => d.url === a.href) || docs.push({ label: text(a), url: a.href }));
      return { num, title, body };
    });
    return {
      eyebrow: text(top.querySelector('.eyebrow')),
      title: text(top.querySelector('h2')),
      subtitle: [...(top.querySelector('.detail-subtitle')?.childNodes || [])].map((n) => n.textContent).join('').split('/').map((s) => s.trim()).filter((s) => s && !isInternal(s)),
      image: img ? img.getAttribute('src') : '',
      docs,
      sections
    };
  }

  // ---------------- Kiểu chữ & trình bày chung (formal, đen/xám) ----------------
  const FONT = '"Times New Roman", Times, serif';
  const BASE_CSS = `
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: ${FONT}; color: #000; font-size: 13pt; line-height: 1.35; }
  a { color: #000; text-decoration: none; }
  .kp-band { display: flex; justify-content: space-between; align-items: baseline; gap: 14px; padding: 0 0 3px; border-bottom: 1.2pt solid #000; margin: 0 0 10px; }
  .kp-band img { height: 44px; }
  .kp-doc { font-size: 11pt; text-align: right; }
  .kp-doctype { font-size: 13.5pt; font-weight: bold; text-transform: uppercase; }
  .kp-section { margin: 0 0 12px; }
  .kp-section-head { font-weight: bold; font-size: 13.5pt; text-transform: uppercase; padding: 0; margin: 4px 0 5px; break-after: avoid; }
  .kp-section-body p { margin: 3px 0 6px; text-align: justify; }
  table { width: 100%; border-collapse: collapse; margin: 0 0 8px; font-size: 11pt; line-height: 1.25; }
  th, td { border: 0.5pt solid #555; padding: 3px 6px; vertical-align: top; text-align: left; }
  tbody tr > th:first-child { width: 42%; background: #f0f0f0; font-weight: bold; }
  thead th, thead td { background: #e0e0e0; font-weight: bold; }
  tr { break-inside: avoid; }
  h1, h2, h3, h4, .kp-pt-head, .kp-chem-note { break-after: avoid; }
  .pt-curve-table-wrap { break-inside: avoid; }
  img { max-width: 100%; }
  .kp-chem-note { font-style: italic; }
  table.kp-chem { table-layout: fixed; font-size: 11pt; line-height: 1.25; }
  table.kp-chem th, table.kp-chem td { padding: 2px 5px; }
  table.kp-chem tbody tr > th:first-child { width: auto; }
  table.kp-chem .kp-n { width: 7%; text-align: center; }
  table.kp-chem th:nth-child(2), table.kp-chem td:nth-child(2), table.kp-chem th:nth-child(5), table.kp-chem td:nth-child(5) { width: 23%; }
  table.kp-chem th:nth-child(3), table.kp-chem td:nth-child(3), table.kp-chem th:nth-child(6), table.kp-chem td:nth-child(6) { width: 20%; }
  table.kp-chem td:nth-child(4), table.kp-chem th:nth-child(4) { border-left: 1.2pt solid #000; }
  .kp-pt { border: 0.5pt solid #555; padding: 8px 10px; margin: 6px 0 10px; break-inside: avoid; }
  .kp-pt-head strong { display: block; }
  .kp-pt-head span { font-size: 11.5pt; font-style: italic; }
  .kp-pt-grid { display: grid; grid-template-columns: 112mm 1fr; gap: 12px; align-items: center; margin-top: 6px; }
  .kp-pt-img img { display: block; width: 100%; height: auto; }
  .kp-pt-zones { font-size: 10.5pt; line-height: 1.3; font-style: italic; color: #222; }
  .kp-pt-zones > b { font-style: normal; display: block; margin-bottom: 2px; }
  .kp-pt-zones p { margin: 0 0 4px; text-align: left; }
  .kp-pt-zones p b { font-style: normal; }
  .kp-disclaimer { border: 0.5pt solid #000; padding: 6px 9px; font-size: 11pt; font-style: italic; margin: 10px 0; break-inside: avoid; text-align: justify; }
  .kp-refs, .kp-end { break-inside: avoid; page-break-inside: avoid; }
  .kp-end .kp-disclaimer { margin-bottom: 0; }
  .kp-refs ol { margin: 2px 0 0 20px; padding: 0; font-size: 11.5pt; }
  .kp-refs li { margin: 0 0 3px; }
  .kp-refs li a { color: #0b4f9c; text-decoration: underline; }
  .cite-list .cite-item { margin: 0 0 3px; padding-left: 2.2em; text-indent: -2.2em; text-align: left; font-size: 11.5pt; }
  .cite-list .cite-no { display: inline-block; min-width: 2em; text-indent: 0; }
  .cite-list a { color: #0b4f9c; text-decoration: underline; }
  sup.cite { font-size: 8pt; }
  `;

  /*
   * Bộ nhận diện văn bản KIDUCO (lấy từ mẫu Word VN_WORD_PORTRAIL / VN_WORD_LANDSCAPE của phòng MKT):
   * băng đầu trang + băng chân trang tràn hết khổ giấy, watermark khiên mờ giữa trang. Kích thước đúng như trong mẫu Word.
   *   brand = { portrait: { header, footer }, landscape: { header, footer }, watermark }  (data URI ảnh PNG)
   */
  const LAYOUT = {
    portrait: { size: 'A4 portrait', side: 20, top: 19, header: [210.2, 12.42], footer: [212.4, 25.3], footerShift: -2.3, mark: [129.7, 213.5] },
    landscape: { size: 'A4 landscape', side: 18, top: 19, header: [296.8, 12.73], footer: null, footerShift: 0, bottom: 8, mark: [81.0, 133.4] }
  };
  // Ảnh trong ô lề trang hiển thị theo kích thước gốc của ảnh → bọc PNG trong SVG có kích thước bằng mm để in đúng cỡ, sắc nét.
  const sized = (png, [w, h]) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}"><image width="${w}" height="${h}" preserveAspectRatio="none" xlink:href="${png}"/></svg>`);

  function pageRules(orientation, brand) {
    const L = LAYOUT[orientation];
    const set = brand && brand[orientation];
    const withFooter = Boolean(set && set.footer && L.footer);
    // Lề trái = lề phải để ảnh băng (canh từ mép vùng nội dung, lùi lại bằng text-indent âm) phủ đúng mép giấy.
    // Mọi ô lề không dùng đều khai báo nội dung rỗng: Chrome sẽ không chèn đầu/chân trang mặc định của trình duyệt
    // (ngày, tiêu đề, đường dẫn file:///…, số trang) kể cả khi người dùng bật "Đầu trang và chân trang" trong hộp thoại in.
    const header = set ? `@top-center { content: url("${sized(set.header, L.header)}"); vertical-align: top; line-height: 0; font-size: 0; text-align: left; text-indent: -${L.side}mm; }` : '@top-center { content: ""; }';
    const footer = withFooter ? `@bottom-left { content: url("${sized(set.footer, L.footer)}"); vertical-align: bottom; line-height: 0; font-size: 0; text-align: left; text-indent: ${-L.side + L.footerShift}mm; }` : '@bottom-left { content: ""; }';
    return `@page { size: ${L.size}; margin: ${L.top}mm ${L.side}mm ${withFooter ? L.footer[1] + 6 : (L.bottom || 14)}mm ${L.side}mm;
      ${header}
      ${footer}
      @top-left { content: ""; } @top-right { content: ""; } @bottom-center { content: ""; } @bottom-right { content: ""; } }
    .kp-watermark { position: fixed; left: 50%; top: 50%; width: ${L.mark[0]}mm; height: ${L.mark[1]}mm; transform: translate(-50%, -50%); opacity: .18; z-index: -1; }`;
  }

  /*
   * Chia trang cho các mục chính (chủ dự án quy định):
   *   • mục (tài liệu kỹ thuật: .kp-section; bảng so sánh: nhóm tiêu chí tr.kp-group) bị ngắt giữa chừng → sang trang mới;
   *   • TRỪ KHI mục dài hơn một trang (sang trang vẫn bị ngắt), hoặc nếu sang trang thì trang trước bỏ trống ≥ 1/3 chiều cao giấy.
   * CSS không diễn đạt được quy tắc 1/3 nên trang in tự chạy đoạn script này khi đã tải xong ảnh: đo chiều cao từng mục
   * theo đúng bề ngang vùng in, mô phỏng việc chia trang (tính cả hàng tiêu đề bảng lặp lại đầu mỗi trang) rồi gắn
   * break-before: page vào những mục cần chuyển.
   */
  function paginateScript(orientation, brand) {
    const L = LAYOUT[orientation];
    const set = brand && brand[orientation];
    const withFooter = Boolean(set && set.footer && L.footer);
    const paper = orientation === 'portrait' ? [210, 297] : [297, 210];
    const width = paper[0] - 2 * L.side;
    const height = paper[1] - L.top - (withFooter ? L.footer[1] + 6 : (L.bottom || 14));
    return `(function () {
  var W = ${width}, H = ${height}, PAPER = ${paper[1]}, PX = 96 / 25.4, done = false;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
  // "Nguyên tử" in ấn: phần tử Chrome không cắt đôi (hàng bảng, đoạn văn, ảnh…). Mỗi nguyên tử nhớ chiều cao tiêu đề bảng
  // (thead) sẽ được lặp lại nếu trang mới bắt đầu giữa bảng đó.
  function atomsOf(el, repeat, out) {
    if (el.matches('tr')) { out.push({ el: el, repeat: repeat }); return out; }
    if (el.matches('table')) {
      var head = el.tHead ? el.tHead.getBoundingClientRect().height : 0;
      if (el.tHead) each(el.tHead.rows, function (tr) { out.push({ el: tr, repeat: repeat }); });
      each(el.tBodies, function (tb) { each(tb.rows, function (tr) { out.push({ el: tr, repeat: head }); }); });
      return out;
    }
    var big = el.querySelector('table, p, li, .kp-pt, img');
    var keep = el.matches('.kp-pt, .kp-refs, .kp-end, .kp-disclaimer, .kp-hero, .kp-band, p, li, h1, h2, h3, h4, img');
    if (!big || keep || !el.children.length) { out.push({ el: el, repeat: repeat }); return out; }
    each(el.children, function (child) { atomsOf(child, repeat, out); });
    return out;
  }
  // Sang trang tại hàng "row": với bảng so sánh thì chèn dòng tiêu đề chỉ có tên (tpl) ngay trước, ngắt trang trước dòng đó.
  function newPage(row, tpl) {
    var at = row;
    if (tpl) { at = tpl.cloneNode(true); row.parentNode.insertBefore(at, row); }
    at.style.breakBefore = 'page';
    at.setAttribute('data-kp-break', '');
  }
  function paginate() {
    if (done) return; done = true;
    var body = document.body, oldWidth = body.style.width;
    body.style.width = W + 'mm';
    // Đơn vị xét quy tắc: mục (.kp-section), khối cuối (.kp-end) hoặc nhóm tiêu chí của bảng so sánh (tr.kp-group và các hàng sau nó).
    var units = [];
    each(body.children, function (el) {
      if (el.matches('.kp-watermark, script, style')) return;
      if (el.matches('table.kp-cmp')) {
        var rows = Array.prototype.slice.call(el.tBodies[0].rows);
        var first = rows[0], tpl = null, head = 0;
        if (first && first.classList.contains('kp-headrow')) {
          tpl = first.cloneNode(true);
          tpl.classList.remove('kp-head-first'); tpl.classList.add('kp-head-repeat');
          each(tpl.querySelectorAll('.kp-head-img'), function (x) { x.remove(); });
          first.parentNode.insertBefore(tpl, first.nextSibling);
          head = tpl.getBoundingClientRect().height;
          tpl.remove();
          units.push({ kind: 'block', repeat: 0, atoms: [{ el: first, repeat: 0 }] });
          rows = rows.slice(1);
        }
        var group = null;
        rows.forEach(function (tr) {
          if (tr.classList.contains('kp-group') || !group) { group = { kind: 'group', el: tr, repeat: head, tpl: tpl, atoms: [] }; units.push(group); }
          group.atoms.push({ el: tr, repeat: head, tpl: tpl });
        });
        return;
      }
      var kind = el.matches('.kp-end') ? 'end' : el.matches('.kp-section') ? 'section' : 'block';
      units.push({ kind: kind, el: el, repeat: 0, atoms: atomsOf(el, 0, []) });
    });
    // Chiều cao mỗi nguyên tử = khoảng cách tới đầu nguyên tử kế tiếp (đã gồm lề giữa các phần tử).
    var all = [];
    units.forEach(function (u) { u.atoms.forEach(function (a) { a.top = a.el.getBoundingClientRect().top; all.push(a); }); });
    var bottom = body.getBoundingClientRect().bottom;
    all.forEach(function (a, i) { a.h = (i + 1 < all.length ? all[i + 1].top : bottom) - a.top; });
    // Chừa 3 px an toàn: mô phỏng luôn sang trang sớm hơn (không muộn hơn) Chrome.
    var Hpx = H * PX - 3, maxGap = PAPER / 3 * PX, y = 0;
    var flow = function (atoms) {
      atoms.forEach(function (a) {
        if (y + a.h > Hpx && y > a.repeat + 1) { if (a.tpl) newPage(a.el, a.tpl); y = a.repeat + a.h; } else y += a.h;
      });
    };
    units.forEach(function (u) {
      var h = u.atoms.reduce(function (sum, a) { return sum + a.h; }, 0);
      if (y + h <= Hpx) { y += h; return; }
      var gap = Hpx - y;
      if (u.kind === 'end') { y = h; return; } // khối cuối luôn đi trọn (CSS break-inside: avoid)
      if ((u.kind === 'section' || u.kind === 'group') && h <= Hpx - u.repeat && gap < maxGap) {
        newPage(u.el, u.tpl);
        y = u.repeat + h;
        return;
      }
      flow(u.atoms);
    });
    body.style.width = oldWidth;
  }
  if (document.readyState === 'complete') paginate(); else window.addEventListener('load', paginate);
})();`;
  }



  function band(doctype, docCode, date, brand) {
    return `${brand && brand.watermark ? `<img class="kp-watermark" src="${esc(brand.watermark)}" alt="">` : ''}
    <header class="kp-band">
      <span class="kp-doctype">${esc(doctype)}</span><span class="kp-doc">Số: ${esc(docCode)}</span>
    </header>`;
  }

  const DISCLAIMER = 'Ghi chú: Thông tin trong tài liệu được KIDUCO tổng hợp từ catalogue, datasheet và website chính thức của nhà sản xuất tại thời điểm phát hành. Các giá trị giới hạn (nhiệt độ, áp suất, mô-men…) là giá trị độc lập theo công bố của hãng, không áp dụng đồng thời. Vui lòng liên hệ bộ phận kỹ thuật KIDUCO để được tư vấn lựa chọn theo điều kiện vận hành thực tế.';

  function refsBlock(docs, num) {
    if (!docs.length) return '';
    return `<section class="kp-section kp-refs"><div class="kp-section-head">${num}. Tài liệu tham chiếu của nhà sản xuất</div>
      <ol>${docs.map((d) => `<li><a href="${esc(d.url)}">${esc(d.label || 'Tài liệu của hãng')}</a></li>`).join('')}</ol></section>`;
  }

  // ---------------- Tờ dữ liệu chi tiết ----------------
  const DATASHEET_CSS = `
  .kp-hero { display: grid; grid-template-columns: 1fr 58mm; gap: 14px; align-items: start; margin: 0 0 12px; }
  .kp-eyebrow { font-size: 11pt; text-transform: uppercase; letter-spacing: .6px; }
  .kp-title { font-size: 22pt; line-height: 1.15; margin: 2px 0 4px; font-weight: bold; }
  .kp-chips { font-size: 11.5pt; font-style: italic; margin: 0 0 8px; }
  table.kp-facts { font-size: 11pt; margin: 0; }
  table.kp-facts tbody tr > th:first-child { width: 42%; }
  .kp-photo { border: 0.5pt solid #555; display: grid; place-items: center; padding: 6px; min-height: 50mm; }
  .kp-photo img { max-height: 48mm; max-width: 100%; object-fit: contain; }
  .kp-photo em { font-size: 11pt; }
  .kp-toc { margin: 0 0 14px; font-size: 12pt; }
  .kp-toc b { display: block; text-transform: uppercase; margin-bottom: 2px; }
  .kp-toc ol { columns: 2; column-gap: 10mm; margin: 0; padding-left: 22px; }
  `;

  function buildDatasheet(data, { brand = null, date = new Date(), line = '' } = {}) {
    const docCode = `KDC-TDS-${slug(data.title).toUpperCase().slice(0, 28)}-${stamp(date)}`;
    const facts = keyFacts(data.sections);
    // Tài liệu đã có danh sách nguồn đánh số [n] (mục Nguồn dữ liệu) thì không thêm mục "Tài liệu tham chiếu" trùng lặp.
    if (data.sections.some((s) => s.body.querySelector('.cite-list'))) data.docs = [];
    const refNum = data.sections.length + 1;
    const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8">
<title>${esc(`KIDUCO — Tài liệu kỹ thuật — ${data.title}`)}</title>
<style>${pageRules('portrait', brand)}${BASE_CSS}${DATASHEET_CSS}</style></head><body>
${band('Tài liệu kỹ thuật', docCode, date, brand)}
<section class="kp-hero">
  <div>
    <div class="kp-eyebrow">${esc(data.eyebrow || line)}</div>
    <h1 class="kp-title">${esc(data.title)}</h1>
    ${data.subtitle.length ? `<div class="kp-chips">${data.subtitle.map(esc).join(' &nbsp;|&nbsp; ')}</div>` : ''}
    ${facts.length ? `<table class="kp-facts"><tbody>${facts.map((f) => `<tr><th>${esc(f.label)}</th><td>${esc(f.value)}</td></tr>`).join('')}</tbody></table>` : ''}
  </div>
  <div class="kp-photo">${data.image ? `<img src="${esc(data.image)}" alt="${esc(data.title)}">` : '<em>Chưa có ảnh từ nhà sản xuất</em>'}</div>
</section>
<nav class="kp-toc"><b>Nội dung tài liệu</b><ol>${data.sections.map((s) => `<li>${esc(s.title)}</li>`).join('')}${data.docs.length ? '<li>Tài liệu tham chiếu của nhà sản xuất</li>' : ''}</ol></nav>
${data.sections.map((s) => `<section class="kp-section"><div class="kp-section-head">${esc(s.num)}. ${esc(s.title)}</div><div class="kp-section-body">${s.body.innerHTML}</div></section>`).join('\n')}
<div class="kp-end">${refsBlock(data.docs, refNum)}
<div class="kp-disclaimer">${esc(DISCLAIMER)}</div></div>
<script>${paginateScript('portrait', brand)}<\/script>
</body></html>`;
    return { html, filename: `KIDUCO-Tai-lieu-ky-thuat-${slug(data.title)}-${stamp(date)}` };
  }

  // ---------------- Bảng so sánh ----------------
  function extractComparison(dialog) {
    const table = dialog.querySelector('table.comparison-table, table');
    const heading = text(dialog.querySelector('h2, h3')).replace(/×/g, '').trim();
    const headCells = [...table.tHead.rows[0].cells].slice(1);
    const products = headCells.map((th) => {
      const brand = text(th.querySelector('.cmp-brand'));
      const sub = text(th.querySelector('.cmp-sub'));
      const name = text(th).replace(brand, '').replace(sub, '').trim();
      return { brand, name, sub, image: '' };
    });
    const groups = [];
    let current = null;
    const docs = [];
    [...table.tBodies].flatMap((tb) => [...tb.rows]).forEach((tr) => {
      const cells = [...tr.cells];
      if (tr.classList.contains('compare-section-header') || (cells.length === 1 && cells[0].colSpan > 1)) {
        current = { title: text(tr).replace(/^\d+\s*/, '').replace(/^[·•\-–\s]+/, ''), rows: [] };
        groups.push(current);
        return;
      }
      const label = text(cells[0]);
      if (/^ảnh sản phẩm$/i.test(label)) {
        cells.slice(1).forEach((c, i) => { const img = c.querySelector('img'); if (img && products[i]) products[i].image = img.getAttribute('src'); });
        return;
      }
      if (isInternal(label)) return;
      if (!current) { current = { title: 'Thông số', rows: [] }; groups.push(current); }
      const values = cells.slice(1).map((c, ci) => {
        const copy = clean(c);
        copy.querySelectorAll('a[href^="http"]').forEach((a) => docs.some((d) => d.url === a.href) || docs.push({ label: `${products[ci] ? products[ci].name + " — " : ""}${text(a)}`, url: a.href }));
        return copy.innerHTML.trim();
      });
      current.rows.push({ label, values });
    });
    return { heading, products, groups: groups.filter((g) => g.rows.length), docs };
  }

  const COMPARE_CSS = `
  table.kp-cmp { table-layout: fixed; font-size: 11pt; }
  table.kp-cmp tbody tr > th:first-child { width: auto; }
  table.kp-cmp col.kp-label { width: 22%; }
  table.kp-cmp tr.kp-headrow th { background: #e0e0e0; font-weight: bold; vertical-align: bottom; }
  table.kp-cmp tr.kp-headrow .kp-sub { display: block; font-weight: normal; font-style: italic; font-size: 10.5pt; }
  table.kp-cmp .kp-head-cell { display: block; }
  table.kp-cmp .kp-head-img { height: 30mm; display: flex; align-items: center; justify-content: flex-start; margin: 0 0 5px; }
  table.kp-cmp .kp-head-name { line-height: 1.25; }
  /* Dòng ảnh + tên (trang 1): không khung lồng khung — nền trắng, không kẻ dọc, chỉ một đường kẻ đậm phía dưới. */
  table.kp-cmp tr.kp-head-first th { background: #fff; border-top: 0; border-left: 0; border-right: 0; border-bottom: 1.2pt solid #000; }
  table.kp-cmp .kp-head-img img { max-height: 100%; max-width: 100%; object-fit: contain; }
  table.kp-cmp tr.kp-group td { background: #d9d9d9; font-weight: bold; text-transform: uppercase; font-size: 11pt; }
  table.kp-cmp tr.kp-group, table.kp-cmp tr.kp-headrow { break-after: avoid; }
  table.kp-cmp tr.kp-diff > th::after { content: " (*)"; font-weight: normal; }
  .kp-legend { font-size: 11pt; font-style: italic; margin: 4px 0 0; }
  `;

  // Bảng so sánh: KHÔNG dùng <thead> (Chrome lặp nguyên thead ở mọi trang). Dòng tiêu đề có ảnh sản phẩm là hàng đầu của bảng
  // (chỉ ở trang 1); khi sang trang, script chia trang chèn dòng tiêu đề chỉ có tên (bản sao bỏ ảnh).
  function buildComparison(data, { brand = null, date = new Date(), line = '' } = {}) {
    const docCode = `KDC-CMP-${slug(line || data.heading).toUpperCase().slice(0, 24)}-${stamp(date)}`;
    const n = data.products.length;
    const norm = (v) => v.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
    // Mỗi cột: ảnh canh lề trái, tên sản phẩm ngay dưới ảnh (không ghi hãng — tên đã có thương hiệu).
    const head = `<tr class="kp-headrow kp-head-first"><th></th>${data.products.map((p) => `<th><div class="kp-head-cell">${p.image ? `<div class="kp-head-img"><img src="${esc(p.image)}" alt="${esc(p.name)}"></div>` : ''}<div class="kp-head-name">${esc(p.name)}${p.sub ? `<span class="kp-sub">${esc(p.sub)}</span>` : ''}</div></div></th>`).join('')}</tr>`;
    const body = data.groups.map((g, gi) => `<tr class="kp-group"><td colspan="${n + 1}">${gi + 1}. ${esc(g.title)}</td></tr>` +
      g.rows.map((r) => {
        const filled = r.values.map(norm).filter((v) => v && v !== '—');
        const diff = gi > 0 && filled.length > 1 && new Set(filled).size > 1;
        return `<tr class="${diff ? 'kp-diff' : ''}"><th>${esc(r.label)}</th>${r.values.map((v) => `<td>${v || '—'}</td>`).join('')}</tr>`;
      }).join('')).join('\n');
    const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8">
<title>${esc(`KIDUCO — Bảng so sánh kỹ thuật — ${data.heading}`)}</title>
<style>${pageRules('landscape', brand)}${BASE_CSS}${DATASHEET_CSS}${COMPARE_CSS}</style></head><body>
${band('Bảng so sánh kỹ thuật', docCode, date, brand)}
<table class="kp-cmp"><colgroup><col class="kp-label">${data.products.map(() => '<col>').join('')}</colgroup>
<tbody>${head}
${body}</tbody></table>
<p class="kp-legend">(*) Chỉ tiêu có giá trị khác nhau giữa các sản phẩm. Dấu “—”: hãng chưa công bố hoặc không áp dụng.</p>
<div class="kp-end">${refsBlock(data.docs, data.groups.length + 1)}
<div class="kp-disclaimer">${esc(DISCLAIMER)}</div></div>
<script>${paginateScript('landscape', brand)}<\/script>
</body></html>`;
    return { html, filename: `KIDUCO-So-sanh-${slug(line || data.heading)}-${stamp(date)}` };
  }


  // =====================================================================================
  // Tích hợp vào Material Finder: nút "Xuất PDF" trong hộp so sánh và hộp chi tiết của mọi dòng.
  // =====================================================================================
  // Ảnh nhận diện (mẫu Word VN_WORD_PORTRAIL / VN_WORD_LANDSCAPE). Khi build Material-Finder.html,
  // builder nhúng các ảnh trong thư mục app/assets/brand thành data URI để file chạy được không cần mạng.
  const BRAND_SRC = {
    portrait: { header: 'assets/brand/header-portrait.png', footer: 'assets/brand/footer-portrait.png' },
    landscape: { header: 'assets/brand/header-landscape.png' },
    watermark: 'assets/brand/watermark.png'
  };
  const SKIP_DIALOGS = new Set(['requestedDialog']); // hộp đối chiếu danh mục trong ảnh, không phải so sánh sản phẩm

  // Ảnh đặt trong SVG (băng đầu/chân trang) phải là data URI; khi chạy từ thư mục app/ thì đọc file và chuyển đổi.
  const dataUriCache = new Map();
  async function toDataUri(src) {
    if (!src || /^data:/.test(src)) return src;
    if (!dataUriCache.has(src)) {
      dataUriCache.set(src, fetch(src).then((r) => r.blob()).then((blob) => new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => resolve(src);
        reader.readAsDataURL(blob);
      })).catch(() => src));
    }
    return dataUriCache.get(src);
  }
  async function brandAssets() {
    return {
      portrait: { header: await toDataUri(BRAND_SRC.portrait.header), footer: await toDataUri(BRAND_SRC.portrait.footer) },
      landscape: { header: await toDataUri(BRAND_SRC.landscape.header) },
      watermark: BRAND_SRC.watermark
    };
  }

  function print(html, filename) {
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    const previousTitle = document.title;
    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      document.title = previousTitle;
      setTimeout(() => frame.remove(), 1000);
    };
    frame.addEventListener('load', () => {
      const win = frame.contentWindow;
      document.title = filename; // Chrome lấy tên file PDF đề xuất từ tiêu đề trang
      win.document.title = filename;
      win.addEventListener('afterprint', cleanup);
      setTimeout(cleanup, 60000);
      // Chờ ảnh (ảnh sản phẩm, watermark) tải xong rồi mới mở hộp thoại in.
      const images = [...win.document.images].filter((img) => !img.complete);
      Promise.all(images.map((img) => new Promise((done) => { img.onload = img.onerror = done; }))).then(() => {
        win.focus();
        win.print();
      });
    }, { once: true });
    frame.srcdoc = html;
    document.body.append(frame);
  }

  const currentLine = () => document.getElementById('currentLineLabel')?.textContent.trim() || '';

  async function exportDialog(dialog) {
    if (!dialog?.querySelector('table')) return false;
    const built = buildComparison(extractComparison(dialog), { brand: await brandAssets(), line: currentLine() });
    api.print(built.html, built.filename);
    return true;
  }

  async function exportDetail(dialog) {
    if (!dialog?.querySelector('.profile-section-card')) return false;
    const built = buildDatasheet(extractDetail(dialog), { brand: await brandAssets(), line: currentLine() });
    api.print(built.html, built.filename);
    return true;
  }

  function ensureButton(dialog) {
    if (!dialog.matches || SKIP_DIALOGS.has(dialog.id)) return;
    if (dialog.matches('dialog.comparison-dialog')) {
      const heading = dialog.querySelector('.modal-heading');
      if (!heading || heading.querySelector('[data-compare-pdf]')) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'secondary-button compare-pdf-button';
      button.dataset.comparePdf = '';
      button.title = 'Xuất bảng so sánh kỹ thuật ra PDF (A4 ngang, mẫu văn bản KIDUCO)';
      button.textContent = 'Xuất PDF';
      const close = heading.querySelector('.icon-button, [data-close], [aria-label^="Đóng"]');
      close ? heading.insertBefore(button, close) : heading.append(button);
      return;
    }
    if (dialog.matches('dialog.detail-dialog')) {
      const sidebar = dialog.querySelector('.detail-sidebar');
      if (!sidebar || sidebar.querySelector('[data-detail-pdf]') || !dialog.querySelector('.profile-section-card')) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'secondary-button detail-pdf-button';
      button.dataset.detailPdf = '';
      button.title = 'Xuất tài liệu kỹ thuật của sản phẩm ra PDF (A4 dọc, mẫu văn bản KIDUCO)';
      button.textContent = 'Xuất PDF tài liệu kỹ thuật';
      const note = sidebar.querySelector(':scope > small');
      note ? sidebar.insertBefore(button, note) : sidebar.append(button);
    }
  }

  document.addEventListener('click', (event) => {
    const compare = event.target.closest?.('[data-compare-pdf]');
    if (compare) { api.exportDialog(compare.closest('dialog')); return; }
    const detail = event.target.closest?.('[data-detail-pdf]');
    if (detail) api.exportDetail(detail.closest('dialog'));
  });

  // Hộp so sánh / chi tiết được tạo và vẽ lại ở nhiều nơi: gắn nút mỗi khi một hộp mở hoặc nội dung đổi.
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'attributes' && record.target.open) ensureButton(record.target);
      if (record.type === 'childList') {
        const dialog = record.target.closest?.('dialog[open]');
        if (dialog) ensureButton(dialog);
      }
    }
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });

  const api = { exportDialog, exportDetail, print, ensureButton, extractDetail, extractComparison, buildDatasheet, buildComparison, brandAssets, keyFacts };
  root.ComparePdf = api;
  root.KiducoPdf = api;
})(window);
