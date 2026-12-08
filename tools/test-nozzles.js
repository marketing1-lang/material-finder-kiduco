'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const app = path.join(root, 'app');
const vm = require('node:vm');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(app, 'nozzle-data.js'), 'utf8'), sandbox);
const data = JSON.parse(JSON.stringify(sandbox.window.NOZZLE_DATA)); // đối tượng thường, không mang prototype của sandbox
const engine = require(path.join(app, 'nozzle-catalog.js'));
const catalog = engine.create(data);
const product = id => data.products.find(p => p.id === id);
let checks = 0;
function test(name, callback) {callback(); checks++; console.log('PASS ' + name);}

test('250 unique records, 3 manufacturers and 8 traceable source PDFs', () => {
  assert.equal(data.products.length, 250);
  assert.equal(new Set(data.products.map(p => p.id)).size, 250);
  assert.deepEqual(data.counts, {'Lechler':114,'PNR Italia':82,'CYCO':54});
  assert.equal(data.sources.length, 8);
  for (const source of data.sources) {
    const bytes = fs.readFileSync(path.join(app, source.local_file));
    assert.equal(bytes.subarray(0, 5).toString(), '%PDF-');
    assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), source.sha256);
  }
  for (const p of data.products) {
    assert.ok(catalog.sources.has(p.source_id));
    assert.ok(p.source_page > 0);
    assert.ok(p.flow_points.length >= 5);
    if (p.image) assert.ok(fs.existsSync(path.join(app, p.image)));
    assert.equal(p.pressure_rating_bar, undefined, 'Table pressure range must not become a pressure rating');
  }
});
test('Lechler exact table values and manufacturer-only conversions', () => {
  const p = product('lechler-490-403');
  assert.equal(engine.flowAtPressure(p, 3).flow_l_min, 1.18);
  assert.equal(engine.flowAtPressure(p, 3).method, 'table');
  assert.equal(engine.flowAtPressure(p, 4).method, 'manufacturer_formula');
  assert.ok(Math.abs(engine.flowAtPressure(p, 4).flow_l_min - Math.pow(2, .4)) < 1e-10);
  assert.equal(engine.flowAtPressure(p, 11), null);
  assert.equal(engine.flowAtPressure(p, .1), null);
  assert.equal(engine.flowAtPressure(p, 0), null);
});
test('PNR source edition, square pattern and no invented interpolation', () => {
  const p = product('pnr-baq-0740');
  assert.equal(p.source_page, 25);
  assert.equal(engine.flowAtPressure(p, 3).flow_l_min, .74);
  assert.equal(engine.flowAtPressure(p, 5).flow_l_min, .96);
  assert.equal(engine.flowAtPressure(p, 4), null);
  assert.equal(product('pnr-bbq-1270').pattern, 'square_full_cone');
  assert.equal(product('pnr-baw-1200').angle_points[0].pressure_bar, .7);
  assert.equal(p.angle_points[0].pressure_bar, 1.5); // No data in the source at 0.5 bar.
});
test('Source anomalies preserved and conversion disabled', () => {
  const p = product('lechler-460-724');
  assert.equal(engine.flowAtPressure(p, 3).flow_l_min, 7.72);
  assert.equal(engine.flowAtPressure(p, 4), null);
  assert.ok(p.quality_flags.length);
  assert.equal(product('lechler-461-048').materials[0].id, 'pp');
});
test('Material and connection combination honors Lechler footnote', () => {
  const p = product('lechler-490-603');
  assert.equal(engine.assess(p, {material:'ss316l', connection:'male-bspt-3/8'}).status, 'fail');
  assert.equal(engine.assess(p, {material:'brass', connection:'male-bspt-3/8'}).status, 'pass');
});
test('CYCO source values and angles remain tied to their pressure', () => {
  const bb = product('cyco-bb-1-8-1');
  assert.equal(engine.flowAtPressure(bb, 3).flow_l_min, .74);
  assert.equal(engine.angleAtPressure(bb, 1.5).angle_deg, 58);
  assert.equal(engine.assess(bb, {pressure_bar:3, angle_deg:58}).status, 'review');
  const af = product('cyco-af-1-4-1');
  assert.equal(engine.flowAtPressure(af, 3).flow_l_min, 7.9);
  assert.equal(engine.assess(af, {pressure_bar:.7, angle_deg:120}).status, 'pass');
  assert.equal(engine.assess(af, {pressure_bar:3, angle_deg:120}).status, 'review');
  assert.equal(engine.assess(af, {material:'ss316l'}).status, 'review');
  assert.equal(engine.assess(af, {material:'brass'}).status, 'fail');
  assert.equal(engine.assess(bb, {connection:'male-bspt-3/8'}).status, 'fail');
  assert.equal(engine.assess(bb, {connection:'male-bspt-1/8'}).status, 'review');
  assert.equal(product('cyco-cc-11001').bore_diameter_mm, undefined);
  assert.equal(product('cyco-cc-11001').equivalent_orifice_diameter_mm, .66);
});
test('Flow filtering uses a common pressure and explicit tolerance', () => {
  const result = catalog.filter({pressure_bar:3, flow_l_min:.74, tolerance_percent:0, include_unknown:false});
  assert.ok(result.matches.some(row => row.product.id === 'cyco-bb-1-8-1'));
  assert.ok(result.matches.some(row => row.product.id === 'pnr-baq-0740'));
  assert.ok(result.matches.every(row => Math.abs(row.flow.flow_l_min - .74) < 1e-8));
  assert.ok(engine.validate({flow_l_min:1, pressure_bar:''}));
  assert.ok(engine.validate({pressure_bar:0}));
  assert.ok(engine.validate({pressure_bar:-1}));
  assert.ok(engine.validate({tolerance_percent:101}));
  assert.equal(catalog.filter({brand:'CYCO'}).matches.length,54);
  assert.equal(catalog.filter({query:'Lechler 490.403'}).matches.length,1);
});

if (process.argv.includes('--dom')) {
  const {JSDOM} = require(path.join(root, 'tmp/nozzle-validation/node_modules/jsdom'));
  const html = fs.readFileSync(path.join(root,'Material-Finder.html'),'utf8');
  const dom = new JSDOM(html, {url:'http://localhost:8765/', runScripts:'outside-only', pretendToBeVisual:true});
  const {window} = dom, document = window.document;
  window.HTMLElement.prototype.scrollIntoView = function() {};
  window.HTMLDialogElement.prototype.showModal = function() {this.setAttribute('open','');};
  window.HTMLDialogElement.prototype.close = function() {this.removeAttribute('open');};
  const errors = [];
  window.addEventListener('error', event => errors.push(event.error?.stack || event.message));
  const input = (selector, value) => {
    const node = document.querySelector(selector);assert.ok(node, selector);
    node.value = value;node.dispatchEvent(new window.Event('input',{bubbles:true}));
  };
  const choose = (selector, value) => {
    input(selector, value);
    document.querySelector(selector).dispatchEvent(new window.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
  };
  for (const script of document.querySelectorAll('script[src]')) {
    const file = script.getAttribute('src').split('?')[0];
    window.eval(fs.readFileSync(path.join(app,file),'utf8') + '\n//# sourceURL=' + file);
  }
  test('Existing gasket catalogue still initializes', () => {
    assert.equal(document.querySelector('#nozzleResults').hidden, true);
    assert.ok(document.querySelectorAll('#materials .material-card').length > 200);
    assert.match(document.querySelector('[data-line-id="nozzle"]').textContent, /250/);
  });
  test('Header selects nozzle catalogue with its own filters and count', () => {
    document.querySelector('#productLineToggle').click();
    document.querySelector('[data-line-id="nozzle"]').click();
    assert.equal(document.querySelector('#nozzleResults').hidden,false);
    assert.equal(document.querySelector('#nozzleFilters').hidden,false);
    assert.equal(document.querySelector('#filterForm').style.display,'none');
    assert.equal(document.querySelector('#linePlaceholder'),null);
    assert.equal(document.querySelector('#nozzleResultCount').textContent,'250');
    assert.equal(document.querySelectorAll('.nozzle-card').length,250);
    assert.doesNotMatch(document.querySelector('#liveStatus').textContent,/chưa có dữ liệu/);
  });
  test('Nozzle search, brand filtering and header reset work', () => {
    input('#nozzleSearch','490.403');
    assert.equal(document.querySelector('#nozzleResultCount').textContent,'1');
    input('#nozzleSearch','');choose('#nozzleBrand','CYCO');
    assert.equal(document.querySelector('#nozzleResultCount').textContent,'54');
    document.querySelector('#resetBtn').click();
    assert.equal(document.querySelector('#nozzlePressure').value,'3 bar');
    assert.equal(document.querySelector('#nozzleBrand').value,'');
    assert.equal(document.querySelector('#nozzleResultCount').textContent,'250');
  });
  test('Nozzle table, detail source links and compare modal work', () => {
    document.querySelector('[data-nozzle-view="table"]').click();
    assert.equal(document.querySelectorAll('#nozzleCards tbody tr').length,250);
    document.querySelector('[data-nozzle-detail="pnr-baq-0740"]').click();
    assert.equal(document.querySelector('#nozzleDetailDialog').hasAttribute('open'),true);
    assert.match(document.querySelector('#nozzleDetailContent').textContent,/trang 25/);
    document.querySelector('[data-nozzle-close="nozzleDetailDialog"]').click();
    document.querySelector('[data-nozzle-compare="lechler-490-403"]').click();
    document.querySelector('[data-nozzle-compare="cyco-bb-1-8-1"]').click();
    document.querySelector('[data-nozzle-open-compare]').click();
    assert.equal(document.querySelector('#nozzleCompareDialog').hasAttribute('open'),true);
    assert.match(document.querySelector('#nozzleCompareContent').textContent,/Lechler/);
    assert.match(document.querySelector('#nozzleCompareContent').textContent,/CYCO/);
  });
  test('Switching back preserves gasket functionality; lines without data are not listed', () => {
    document.querySelector('#productLineToggle').click();
    document.querySelector('[data-line-id="gasket_sheet"]').click();
    assert.equal(document.querySelector('#nozzleResults').hidden,true);
    assert.equal(document.querySelector('#filterForm').style.display,'');
    assert.equal(document.querySelector('#nozzleCompareDialog').hasAttribute('open'),false);
    assert.ok(document.querySelectorAll('#materials .material-card').length > 200);
    document.querySelector('#productLineToggle').click();document.querySelector('[data-line-id="nozzle"]').click();
    assert.equal(document.querySelector('#nozzleResultCount').textContent,'250');
    assert.equal(document.querySelector('[data-line-id="expansion_joint"]'),null);
    assert.deepEqual(errors,[]);
  });
  if (process.argv.includes('--presentation')) {
    for (const file of ['styles.css','nozzles.css']) {
      const style=document.createElement('style');
      style.textContent=fs.readFileSync(path.join(app,file),'utf8').replace(/@import[^;]+;/g,'');
      document.head.append(style);
    }
    const chooseLine=id=>{document.querySelector('#productLineToggle').click();document.querySelector(`[data-line-id="${id}"]`).click();};
    const appearance=(selector,properties)=>{
      const element=document.querySelector(selector);assert.ok(element,selector);
      const computed=window.getComputedStyle(element);
      return Object.fromEntries(properties.map(property=>[property,computed.getPropertyValue(property)]));
    };
    const compare=(a,b,properties)=>assert.deepEqual(appearance(a,properties),appearance(b,properties),`${a} and ${b} must use the same presentation`);
    test('Nozzle and gasket controls/cards share computed presentation',()=>{
      chooseLine('gasket_sheet');chooseLine('nozzle');
      document.querySelector('[data-nozzle-view="grid"]').click();
      const base='#materials .material-card:not(.is-in-stock)';
      compare('#brandSelect','#nozzleBrand',['font-size','height','min-height','border']);
      compare('#pressure','#nozzlePressure',['font-size','height','min-height','border']);
      compare('label[for="brandSelect"] .criterion-tag','label[for="nozzleBrand"] .criterion-tag',['font-size','font-weight','color','margin-bottom']);
      compare('#productSearch','#nozzleSearch',['font-size','border-radius','border','padding','background-color','box-shadow']);
      compare(base,'.nozzle-card',['border','border-radius','box-shadow','display','flex-direction']);
      compare(`${base} .material-image`,'.nozzle-card .material-image',['height','border-radius','padding','margin','background-color']);
      compare(`${base} .card-content`,'.nozzle-card .card-content',['padding','display','flex-direction']);
      compare(`${base} .garlock-limits`,'.nozzle-card .garlock-limits',['font-size','padding','border','border-radius','background-color']);
      compare(`${base} .compare-button`,'.nozzle-card .compare-button',['font-size','padding','border','border-radius']);
      compare('#compareTray','#nozzleCompareTray',['position','bottom','left','transform','border','border-radius','padding','box-shadow']);
      compare('#detailDialog','#nozzleDetailDialog',['width','max-width','max-height','border-radius','box-shadow']);
      compare('#compareDialog','#nozzleCompareDialog',['width','padding','border-radius','box-shadow']);
      assert.equal(document.querySelectorAll('.nozzle-card .material-image').length,250);
      assert.equal(document.querySelectorAll('.nozzle-card .material-image img').length,250);
      assert.equal(document.querySelector('#nozzleResultCount').className,'matched-badge-count');
      assert.equal(document.querySelectorAll('#nozzleResults .view-switch button svg').length,2);
      assert.equal(document.querySelector('.nozzle-heading'),null);
    });
    test('Both catalogue tables use the same headers, cells and detail buttons',()=>{
      chooseLine('gasket_sheet');document.querySelector('#tableBtn').click();
      chooseLine('nozzle');document.querySelector('[data-nozzle-view="table"]').click();
      compare('#materials .material-table th','#nozzleCards .material-table th',['font-size','font-weight','padding','background-color','text-transform','border-bottom']);
      compare('#materials .material-table td','#nozzleCards .material-table td',['font-size','padding','vertical-align','border-bottom']);
      compare('#materials .table-detail','#nozzleCards .table-detail',['font-size','padding','border','border-radius','background-color']);
      assert.equal(document.querySelectorAll('#nozzleCards thead th').length,8);
    });
    test('Toolbar review toggle, reset and comparison selection remain functional',()=>{
      const checkbox=document.querySelector('#nozzleIncludeUnknown');
      checkbox.checked=false;checkbox.dispatchEvent(new window.Event('change',{bubbles:true}));
      assert.equal(document.querySelector('#nozzleResultCount').textContent,'247');
      document.querySelector('#resetBtn').click();
      assert.equal(checkbox.checked,true);
      assert.equal(document.querySelector('#nozzleResultCount').textContent,'250');
      document.querySelector('[data-nozzle-view="grid"]').click();
      document.querySelector('[data-nozzle-open-compare]').click();
      assert.equal(document.querySelector('#nozzleCompareDialog').hasAttribute('open'),true);
      assert.ok(document.querySelector('#nozzleCompareDialog .comparison-table'));
      assert.deepEqual(errors,[]);
    });
  }
  dom.window.close();
}
console.log(`${checks} nozzle checks passed`);
