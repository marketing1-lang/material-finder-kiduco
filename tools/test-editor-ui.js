'use strict';

/*
 * Trình biên tập dữ liệu cục bộ (tools/editor/) — Chrome headless, cổng 9356, máy chủ cổng 4398 trên BẢN SAO dự án tạm
 * (tools + database/_system + database/catalogs + app/assets), --no-build: không dựng lại, không commit, không đụng dữ liệu thật.
 * Sửa một trường → Lưu (chạy validator + database-foundation thật trên bản sao) → sổ sửa có mục; Đánh dấu Đã kiểm tra → status reviewed;
 * nhập phiếu (dòng mới + dòng migrate id runtime "2") → tìm đúng bản ghi, chấp nhận → sổ sửa gioăng tấm có mục proposalId.
 *   node tools/test-editor-ui.js
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const CDP = 9356, PORT = 4398;
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'editor-ui-'));
for (const rel of ['tools', 'database/_system', 'database/catalogs', 'app/assets']) fs.cpSync(path.join(root, rel), path.join(tmp, rel), { recursive: true });
fs.rmSync(path.join(tmp, 'database', 'corrections'), { recursive: true, force: true });
fs.writeFileSync(path.join(tmp, 'tools', 'editor', '.local.json'), JSON.stringify({ by: 'Kiểm thử', autoBuild: false, autoCommit: false }));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'editor-ui-chrome-'));
const server = spawn(process.execPath, [path.join(tmp, 'tools', 'editor', 'serve.js'), '--root', tmp, '--port', String(PORT), '--no-build'], { stdio: 'ignore' });
const chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', `--remote-debugging-port=${CDP}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });

async function scenario() {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (fn, ms = 60000) => { const t0 = Date.now(); while (!fn()) { if (Date.now() - t0 > ms) throw new Error('timeout ' + fn); await wait(100); } };
  await until(() => window.__editorReady);
  const out = {};
  out.categories = document.querySelectorAll('#edCategory option').length;
  const sel = document.getElementById('edCategory'); sel.value = 'gear-motor'; sel.dispatchEvent(new Event('change'));
  await wait(400);
  const s = document.getElementById('edSearch'); s.value = 'MAX Geared'; s.dispatchEvent(new Event('input')); await wait(600);
  [...document.querySelectorAll('#edProducts button')].find((b) => b.dataset.id === 'nara-samyang-ns-max').click();
  await until(() => document.querySelector('[data-path="specifications.gear_type"]'));
  out.pdfLinks = document.querySelectorAll('.ed-sources a[data-pdf]').length;
  out.readonlyTables = document.querySelectorAll('#edTree .ed-readonly').length > 0;
  const field = document.querySelector('[data-path="specifications.gear_type"]');
  field.value = 'Bánh răng trụ nghiêng (helical) — đã đối chiếu'; field.dispatchEvent(new Event('input', { bubbles: true }));
  const pmax = document.querySelector('[data-path="specifications.power_kw.max"]');
  pmax.value = 'abc'; pmax.dispatchEvent(new Event('input', { bubbles: true }));
  out.invalidBlocksSave = document.getElementById('edSave').disabled && pmax.classList.contains('invalid');
  pmax.value = '15'; pmax.dispatchEvent(new Event('input', { bubbles: true }));
  out.diffRows = document.querySelectorAll('#edDiff tbody tr').length;
  document.getElementById('edReason').value = 'Kiểm thử trình biên tập';
  document.getElementById('edSource').value = '[1] trang 2';
  document.getElementById('edProgressResult').textContent = ''; document.getElementById('edSave').click();
  await until(() => /Đã lưu|✗/.test(document.getElementById('edProgressResult').textContent), 120000);
  out.save = document.getElementById('edProgressResult').textContent;
  out.steps = [...document.querySelectorAll('#edSteps li')].map((li) => li.className + ' ' + li.firstChild.textContent);
  document.getElementById('edProgressClose').click();
  await until(() => document.querySelector('.ed-history li') && /đã đối chiếu/.test(document.querySelector('.ed-history').textContent));
  document.getElementById('edReason').value = 'Đã đối chiếu catalogue MAX';
  document.getElementById('edSource').value = '[1] trang 2';
  document.getElementById('edProgressResult').textContent = ''; document.getElementById('edReview').click();
  await until(() => /Đã lưu|✗/.test(document.getElementById('edProgressResult').textContent), 120000);
  out.review = document.getElementById('edProgressResult').textContent;
  out.reviewSteps = [...document.querySelectorAll('#edSteps li')].map((li) => li.className + ' ' + li.textContent.slice(0, 300));
  document.getElementById('edProgressClose').click();
  try { await until(() => /Đã kiểm tra/.test(document.querySelector('.ed-head').textContent), 8000); } catch (e) { out.headAfterReview = document.querySelector('.ed-head').textContent; return out; }
  out.headAfterReview = document.querySelector('.ed-head').textContent.replace(/\s+/g, ' ').trim();
  // nhập phiếu: một dòng mới, một dòng migrate (id runtime "2")
  const proposals = { schema: 'kiduco-proposals/1', proposals: [
    { id: 'p-1', lineId: 'gear_motor', productId: 'hyundai-hhi30-18-286ts', fieldLabel: 'Điện áp', currentValue: '230/460 V', proposedValue: '208-230/460 V', source: 'Catalogue Crown Triton trang 3', reporter: 'Kỹ sư A', createdAt: '2026-11-30' },
    { id: 'p-2', lineId: 'gasket_sheet', productId: '2', fieldLabel: 'Tên', currentValue: 'KLINGERSIL® C-4430plus', proposedValue: 'KLINGERSIL® C-4430plus', source: 'Datasheet', reporter: 'Kỹ sư B', createdAt: '2026-11-30' } ] };
  const input = document.getElementById('edImportFile');
  const dt = new DataTransfer(); dt.items.add(new File([JSON.stringify(proposals)], 'phieu.json', { type: 'application/json' }));
  input.files = dt.files; input.dispatchEvent(new Event('change'));
  await until(() => document.querySelectorAll('.ed-proposal').length === 2);
  const boxes = [...document.querySelectorAll('.ed-proposal')];
  out.proposalNames = boxes.map((b) => b.querySelector('strong').textContent);
  out.suggest = boxes.map((b) => b.querySelector('[data-target]')?.value || '');
  document.getElementById('edProgressResult').textContent = ''; boxes[0].querySelector('[data-accept]').click();
  await until(() => /Đã lưu|✗/.test(document.getElementById('edProgressResult').textContent), 120000);
  out.accept = document.getElementById('edProgressResult').textContent;
  document.getElementById('edProgressClose').click();
  return out;
}

/* Kho phiếu Cloudflare giả: Worker chạy tại chỗ + proxy đóng vai Cloudflare Access (service token → chữ ký JWT) */
async function fakeCloud() {
  const http = require('node:http');
  const { createLocalServer } = require('./cloud/local-server.js');
  const cloud = await createLocalServer({ webDir: path.join(root, 'app') });
  const proxy = http.createServer(async (req, res) => {
    const chunks = []; for await (const c of req) chunks.push(c);
    const headers = { 'Content-Type': 'application/json', 'X-Requested-With': req.headers['x-requested-with'] || '' };
    if (req.headers['cf-access-client-id'] === 'svc-local.access' && req.headers['cf-access-client-secret'] === 'sec-test') headers['Cf-Access-Jwt-Assertion'] = await cloud.adminToken({ common_name: 'svc-local.access' });
    const r = await fetch(`http://127.0.0.1:${cloud.port}${req.url}`, { method: req.method, headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) });
    res.writeHead(r.status, { 'Content-Type': 'application/json' }); res.end(Buffer.from(await r.arrayBuffer()));
  });
  await new Promise((r) => proxy.listen(0, '127.0.0.1', r));
  const seeded = await (await fetch(`http://127.0.0.1:${cloud.port}/api/feedback`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Device': 'dev-cloudtest00000000' }, body: JSON.stringify({ lineId: 'gear_motor', productId: 'nara-samyang-ns-max', productName: 'MAX Geared Motor', fieldLabel: 'Dải model', currentValue: 'MG88 – MG270', proposedValue: 'MG88 – MG270 (đối chiếu)', source: 'Catalogue MAX trang 2', reporter: 'Kỹ sư Cloud' }) })).json();
  fs.writeFileSync(path.join(tmp, 'tools', 'editor', '.local.json'), JSON.stringify({ by: 'Kiểm thử', autoBuild: false, autoCommit: false, cloudUrl: `http://127.0.0.1:${proxy.address().port}`, cfClientId: 'svc-local.access', cfClientSecret: 'sec-test' }));
  return { cloud, proxy, seededId: seeded.id, close: async () => { proxy.close(); await cloud.close(); } };
}

async function cloudScenario() {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (fn, ms = 60000) => { const t0 = Date.now(); while (!fn()) { if (Date.now() - t0 > ms) throw new Error('timeout ' + fn); await wait(100); } };
  const out = {};
  out.settingsSecret = JSON.stringify(await (await fetch('/api/settings')).json());
  document.getElementById('edProposals').close?.();
  document.getElementById('edPull').click();
  await until(() => [...document.querySelectorAll('.ed-proposal')].some((b) => /Phiếu Cloudflare/.test(b.textContent)));
  const box = [...document.querySelectorAll('.ed-proposal')].find((b) => /Phiếu Cloudflare/.test(b.textContent));
  out.target = box.querySelector('[data-target]').value;
  document.getElementById('edProgressResult').textContent = '';
  box.querySelector('[data-accept]').click();
  await until(() => /Đã lưu|✗/.test(document.getElementById('edProgressResult').textContent), 120000);
  out.accept = document.getElementById('edProgressResult').textContent;
  document.getElementById('edProgressClose').click();
  await until(() => box.classList.contains('done'));
  const rn = await fetch('/api/release-notes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: 'Thử ghi chú phát hành' }) });
  out.releaseNote = rn.status;
  return out;
}

async function run() {
  const fc = await fakeCloud();
  let page;
  for (let i = 0; i < 80 && !page; i += 1) { try { page = (await fetch(`http://127.0.0.1:${CDP}/json/list`).then((r) => r.json())).find((p) => p.type === 'page'); } catch {} if (!page) await delay(100); }
  for (let i = 0; i < 80; i += 1) { try { await fetch(`http://127.0.0.1:${PORT}/api/settings`); break; } catch { await delay(100); } }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
  let id = 0; const pending = new Map(); const errors = [];
  ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); if (m.method === 'Page.javascriptDialogOpening') send('Page.handleJavaScriptDialog', { accept: true }); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); } });
  const send = (method, params = {}) => new Promise((res, rej) => { const rid = ++id; pending.set(rid, { resolve: res, reject: rej }); ws.send(JSON.stringify({ id: rid, method, params })); });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1400, height: 950, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/` });
  await delay(1500);
  const e = await send('Runtime.evaluate', { expression: `(${scenario.toString()})()`, awaitPromise: true, returnByValue: true });
  assert.ok(!e.exceptionDetails, JSON.stringify(e.exceptionDetails || e.result).slice(0, 900));
  const r = e.result.value;
  if (process.argv.includes('--print')) console.log(JSON.stringify(r, null, 1));
  const ce = await send('Runtime.evaluate', { expression: `(${cloudScenario.toString()})()`, awaitPromise: true, returnByValue: true });
  assert.ok(!ce.exceptionDetails, JSON.stringify(ce.exceptionDetails || ce.result).slice(0, 900));
  const c = ce.result.value;
  if (process.argv.includes('--print')) console.log(JSON.stringify(c, null, 1));
  ws.close();
  assert.ok(!c.settingsSecret.includes('sec-test') && /"cfClientSecretSet":true/.test(c.settingsSecret), 'service token secret never sent to the browser');
  assert.equal(c.target, 'specifications.model_range');
  assert.match(c.accept, /Đã lưu/);
  const cloudRec = await fc.cloud.env.FEEDBACK.get(`fb:${fc.seededId}`, 'json');
  assert.equal(cloudRec.status, 'done', 'cloud proposal marked done after accept');
  assert.equal(cloudRec.handledBy, 'svc-local.access');
  assert.equal(c.releaseNote, 200);
  assert.equal(JSON.parse(fs.readFileSync(path.join(tmp, 'database', '_system', 'release-notes.json'), 'utf8'))[0].items.slice(-1)[0], 'Thử ghi chú phát hành');
  await fc.close();
  assert.deepEqual(errors, []);
  assert.ok(r.categories >= 20, `categories ${r.categories}`);
  assert.ok(r.pdfLinks >= 1, 'saved PDF opens from the editor');
  assert.ok(r.readonlyTables, 'large tables are read-only');
  assert.equal(r.invalidBlocksSave, true, 'non-numeric value in a number field blocks saving');
  assert.equal(r.diffRows, 1);
  assert.match(r.save, /Đã lưu/, JSON.stringify(r.steps));
  assert.ok(r.steps.some((s) => /ok Kiểm tra: tools\/validators/.test(s)), 'real validator ran on the copy');
  assert.match(r.review, /Đã lưu/);
  assert.match(r.headAfterReview, /Đã kiểm tra · Kiểm thử/);
  assert.deepEqual(r.proposalNames, ['Động cơ điện Hyundai HHI30-18-286TS', 'KLINGERSIL® C-4430plus'], 'runtime id "2" resolves to klinger-2');
  assert.equal(r.suggest[0], 'specifications.voltage');
  assert.match(r.accept, /Đã lưu/);
  const led = (cat) => JSON.parse(fs.readFileSync(path.join(tmp, 'database', 'corrections', `${cat}.json`), 'utf8'));
  const gm = led('gear-motor');
  assert.deepEqual(gm.map((x) => x.type), ['set', 'review', 'set', 'set'], 'edit, review, file proposal, Cloudflare proposal');
  assert.equal(gm[3].proposalId, fc.seededId); assert.equal(gm[3].path, 'specifications.model_range');
  assert.equal(gm[0].path, 'specifications.gear_type'); assert.equal(gm[0].by, 'Kiểm thử'); assert.equal(gm[0].source.page, 2);
  assert.equal(gm[2].proposalId, 'p-1'); assert.equal(gm[2].new, '208-230/460 V');
  const prod = JSON.parse(fs.readFileSync(path.join(tmp, 'database', 'catalogs', 'industrial', 'gear-motor', 'products.json'), 'utf8')).find((p) => p.id === 'nara-samyang-ns-max');
  assert.equal(prod.status, 'reviewed');
  assert.ok(!fs.existsSync(path.join(root, 'database', 'corrections', 'gear-motor.json')), 'real database untouched');
  console.log('PASS editor UI on a temp copy: edit + validation + save to ledger, number check blocks save, mark reviewed, proposals import (new + legacy id) and accept, PDF link, read-only tables, pull from Cloudflare store (service token, secret not exposed) + mark done, release note');
}

run().catch((err) => { console.error(err.stack || err.message); process.exitCode = 1; }).finally(() => {
  chrome.kill(); server.kill();
  setTimeout(() => { for (const d of [tmp, profile]) { try { fs.rmSync(d, { recursive: true, force: true }); } catch {} } }, 500);
});
